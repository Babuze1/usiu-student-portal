import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  collection,
  getDocs,
  doc,
  updateDoc,
  addDoc,
  Timestamp,
} from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../context/AuthContext";

// Check if current user is admin
function useIsAdmin() {
  const { profile } = useAuth();
  return profile?.role === "admin";
}

export function useAllUsers() {
  const isAdmin = useIsAdmin();
  const { user } = useAuth();

  return useQuery({
    queryKey: ["allUsers"],
    queryFn: async () => {
      if (!user || !isAdmin) throw new Error("Unauthorized");
      const snap = await getDocs(collection(db, "users"));
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    },
    enabled: !!user && isAdmin,
  });
}

export function useUpdateUserRole() {
  const queryClient = useQueryClient();
  const isAdmin = useIsAdmin();

  return useMutation({
    mutationFn: async ({ uid, role }) => {
      if (!isAdmin) throw new Error("Unauthorized");
      await updateDoc(doc(db, "users", uid), { role });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allUsers"] });
    },
  });
}

export function useAllApplications() {
  const isAdmin = useIsAdmin();
  const { user } = useAuth();

  return useQuery({
    queryKey: ["allApplications"],
    queryFn: async () => {
      if (!user || !isAdmin) throw new Error("Unauthorized");
      const snap = await getDocs(collection(db, "applications"));
      return snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => b.createdAt?.toMillis() - a.createdAt?.toMillis());
    },
    enabled: !!user && isAdmin,
  });
}

export function useUpdateApplicationStatus() {
  const queryClient = useQueryClient();
  const isAdmin = useIsAdmin();

  return useMutation({
    mutationFn: async ({ id, status }) => {
      if (!isAdmin) throw new Error("Unauthorized");
      await updateDoc(doc(db, "applications", id), { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allApplications"] });
    },
  });
}

export function usePublishAnnouncement() {
  const queryClient = useQueryClient();
  const isAdmin = useIsAdmin();

  return useMutation({
    mutationFn: async ({ title, body, priority }) => {
      if (!isAdmin) throw new Error("Unauthorized");
      await addDoc(collection(db, "announcements"), {
        title,
        body,
        priority: priority ?? "normal",
        createdAt: Timestamp.now(),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["announcements"] });
    },
  });
}