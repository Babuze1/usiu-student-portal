import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  Timestamp,
} from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../context/AuthContext";

export function useApplications() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["applications", user?.uid],
    queryFn: async () => {
      if (!user) return [];
      const q = query(
        collection(db, "applications"),
        where("studentId", "==", user.uid)
      );
      const snap = await getDocs(q);
      return snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => b.createdAt?.toMillis() - a.createdAt?.toMillis());
    },
    enabled: !!user,
  });
}

export function useSubmitApplication() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (application) => {
      await addDoc(collection(db, "applications"), {
        ...application,
        studentId: user.uid,
        status:    "processing",
        createdAt: Timestamp.now(),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applications", user?.uid] });
    },
  });
}