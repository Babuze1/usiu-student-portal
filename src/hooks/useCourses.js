import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../supabase/client";
import { useAuth } from "../context/AuthContext";

export function useAvailableUnits() {
  return useQuery({
    queryKey: ["availableUnits"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("units")
        .select("*")
        .order("code");

      if (error) throw error;
      return data ?? [];
    },
    staleTime: 1000 * 60 * 10,
  });
}

export function useRegisteredUnits() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["registeredUnits", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("registrations")
        .select("units")
        .eq("student_id", user.id)
        .single();

      if (error && error.code !== "PGRST116") throw error;
      return data?.units ?? [];
    },
    enabled: !!user,
  });
}

export function useRegisterUnit() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (unit) => {
      const { data: existing } = await supabase
        .from("registrations")
        .select("units")
        .eq("student_id", user.id)
        .single();

      const currentUnits = existing?.units ?? [];
      const updated = [...currentUnits, unit];

      const { error } = await supabase.from("registrations").upsert({
        student_id: user.id,
        units: updated,
        updated_at: new Date().toISOString(),
      });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["registeredUnits", user?.id],
      });
    },
  });
}

export function useDropUnit() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (unit) => {
      const { data: existing } = await supabase
        .from("registrations")
        .select("units")
        .eq("student_id", user.id)
        .single();

      const updated = (existing?.units ?? []).filter(
        (u) => (u.code ?? u) !== (unit.code ?? unit),
      );

      const { error } = await supabase.from("registrations").upsert({
        student_id: user.id,
        units: updated,
        updated_at: new Date().toISOString(),
      });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["registeredUnits", user?.id],
      });
    },
  });
}
