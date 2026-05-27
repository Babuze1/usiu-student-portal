import { useQuery } from "@tanstack/react-query";
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc,
} from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../context/AuthContext";

// Fetch grades for current user
export function useGrades() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["grades", user?.uid],
    queryFn: async () => {
      if (!user) return [];
      const q = query(
        collection(db, "grades"),
        where("studentId", "==", user.uid),
      );
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    },
    enabled: !!user,
  });
}

// Fetch fee record for current user
export function useFees() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["fees", user?.uid],
    queryFn: async () => {
      if (!user) return null;
      const q = query(
        collection(db, "fees"),
        where("studentId", "==", user.uid),
      );
      const snap = await getDocs(q);
      if (snap.empty) return null;
      return { id: snap.docs[0].id, ...snap.docs[0].data() };
    },
    enabled: !!user,
  });
}

// Fetch timetable for current user
export function useTimetable() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["timetable", user?.uid],
    queryFn: async () => {
      if (!user) return [];
      const q = query(
        collection(db, "timetable"),
        where("studentId", "==", user.uid),
      );
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    },
    enabled: !!user,
  });
}

// Fetch announcements (shared — no filter by user)
export function useAnnouncements() {
  return useQuery({
    queryKey: ["announcements"],
    queryFn: async () => {
      const snap = await getDocs(collection(db, "announcements"));
      return snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => b.createdAt?.toMillis() - a.createdAt?.toMillis());
    },
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
}

// Fetch deadlines for current user
export function useDeadlines() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["deadlines", user?.uid],
    queryFn: async () => {
      if (!user) return [];
      const q = query(
        collection(db, "deadlines"),
        where("studentId", "==", user.uid),
      );
      const snap = await getDocs(q);
      return snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => a.dueDate?.toMillis() - b.dueDate?.toMillis());
    },
    enabled: !!user,
  });
}
