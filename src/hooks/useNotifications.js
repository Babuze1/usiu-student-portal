import { useCallback, useEffect, useState } from "react";
import { getToken, onMessage } from "firebase/messaging";
import { doc, setDoc } from "firebase/firestore";
import { messaging, db } from "../firebase/config";
import { useAuth } from "../context/AuthContext";

export function useNotifications() {
  const { user } = useAuth();
  const [permission,  setPermission]  = useState(Notification.permission);
  const [token,       setToken]       = useState(null);
  const [foregroundMsg, setForegroundMsg] = useState(null);

  const requestPermission = useCallback(async () => {
    try {
      const result = await Notification.requestPermission();
      setPermission(result);

      if (result !== "granted") return;

      // Get the FCM token using your VAPID key
      const fcmToken = await getToken(messaging, {
        vapidKey: import.meta.env.VITE_VAPID_KEY,
      });

      if (!fcmToken) return;

      setToken(fcmToken);

      // Save token to Firestore so Cloud Functions can send to this device
      if (user) {
        await setDoc(
          doc(db, "fcmTokens", user.uid),
          {
            token:     fcmToken,
            uid:       user.uid,
            updatedAt: new Date(),
            platform:  "web",
          },
          { merge: true }
        );
      }
    } catch (err) {
      console.error("FCM permission error:", err);
    }
  }, [user]);

  // Listen for foreground messages — app is open and focused
  useEffect(() => {
    if (!user) return;

    const unsubscribe = onMessage(messaging, (payload) => {
      console.log("Foreground message:", payload);
      setForegroundMsg({
        title: payload.notification?.title ?? "USIU Portal",
        body:  payload.notification?.body  ?? "",
        link:  payload.data?.link          ?? null,
        id:    Date.now(),
      });

      // Auto-clear the toast after 5 seconds
      setTimeout(() => setForegroundMsg(null), 5000);
    });

    return () => unsubscribe();
  }, [user]);

  // Auto-request permission once when user is logged in
  // Only ask if not already decided
  useEffect(() => {
    if (!user) return;
    if (Notification.permission === "default") {
      // Small delay so it doesn't fire immediately on login
      const timer = setTimeout(() => requestPermission(), 3000);
      return () => clearTimeout(timer);
    }
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    permission,
    token,
    foregroundMsg,
    requestPermission,
    clearForegroundMsg: () => setForegroundMsg(null),
  };
}