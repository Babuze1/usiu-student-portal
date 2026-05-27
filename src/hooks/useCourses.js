import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  updateDoc,
  arrayUnion,
  arrayRemove,
  getDoc,
} from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../context/AuthContext";

// All available units for this semester
export function useAvailableUnits() {
  return useQuery({
    queryKey: ["availableUnits"],
    queryFn: async () => {
      const snap = await getDocs(collection(db, "units"));
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    },
    staleTime: 1000 * 60 * 10,
  });
}

// Units the student has already registered for
export function useRegisteredUnits() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["registeredUnits", user?.uid],
    queryFn: async () => {
      if (!user) return [];
      const ref = doc(db, "registrations", user.uid);
      const snap = await getDoc(ref);
      if (!snap.exists()) return [];
      return snap.data().units ?? [];
    },
    enabled: !!user,
  });
}

// Add a unit to the student's registration
export function useRegisterUnit() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (unit) => {
      const ref = doc(db, "registrations", user.uid);
      await updateDoc(ref, { units: arrayUnion(unit) }).catch(async () => {
        // Document doesn't exist yet — create it
        const { setDoc } = await import("firebase/firestore");
        await setDoc(ref, { studentId: user.uid, units: [unit] });
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["registeredUnits", user?.uid] });
    },
  });
}

// Remove a unit from the student's registration
export function useDropUnit() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (unit) => {
      const ref = doc(db, "registrations", user.uid);
      await updateDoc(ref, { units: arrayRemove(unit) }).catch(async () => {
        // Document doesn't exist — silently succeed
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["registeredUnits", user?.uid] });
    },
  });
}