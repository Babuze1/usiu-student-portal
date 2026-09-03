import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

export function useNotifications() {
  const { user } = useAuth();
  const [permission, setPermission] = useState(Notification.permission);
  const [token, setToken] = useState(null);
  const [foregroundMsg, setForegroundMsg] = useState(null);

  const requestPermission = useCallback(async () => {
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      if (result !== "granted") return;
      setToken("native-web-push");
    } catch (err) {
      console.error("Notification permission error:", err);
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    const timer = setTimeout(() => {
      setForegroundMsg({
        title: "USIU Portal",
        body: "Welcome back!",
        id: Date.now(),
      });
      setTimeout(() => setForegroundMsg(null), 5000);
    }, 3000);
    return () => clearTimeout(timer);
  }, [user]);

  return {
    permission,
    token,
    foregroundMsg,
    requestPermission,
    clearForegroundMsg: () => setForegroundMsg(null),
  };
}
