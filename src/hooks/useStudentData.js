import { useQuery } from "@tanstack/react-query";
import { supabase } from "../supabase/client";
import { useAuth } from "../context/AuthContext";

export function useGrades() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["grades", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("grades")
        .select("*")
        .eq("student_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data ?? [];
    },
    enabled: !!user,
  });
}

export function useFees() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["fees", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("fees")
        .select("*")
        .eq("student_id", user.id)
        .single();

      if (error && error.code !== "PGRST116") throw error;
      return data ?? null;
    },
    enabled: !!user,
  });
}

export function useTimetable() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["timetable", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("timetable")
        .select("*")
        .eq("student_id", user.id);

      if (error) throw error;
      return data ?? [];
    },
    enabled: !!user,
  });
}

export function useAnnouncements() {
  return useQuery({
    queryKey: ["announcements"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("announcements")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data ?? [];
    },
    staleTime: 1000 * 60 * 10,
  });
}

export function useDeadlines() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["deadlines", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("deadlines")
        .select("*")
        .eq("student_id", user.id)
        .order("due_date", { ascending: true });

      if (error) throw error;
      return data ?? [];
    },
    enabled: !!user,
  });
}
