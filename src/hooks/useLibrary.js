import { useQuery } from "@tanstack/react-query";
import { supabase } from "../supabase/client";
import { useAuth } from "../context/AuthContext";

export function useLibrary() {
  const { user } = useAuth();

  const booksQuery = useQuery({
    queryKey: ["library-books"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("library_books")
        .select("*")
        .order("title", { ascending: true });

      if (error) throw error;
      return data ?? [];
    },
    staleTime: 1000 * 60 * 10,
  });

  const borrowingsQuery = useQuery({
    queryKey: ["borrowings", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("borrowings")
        .select("*")
        .eq("student_id", user.id)
        .order("borrowed_on", { ascending: false });

      if (error) throw error;
      return data ?? [];
    },
    enabled: !!user,
  });

  return {
    books: booksQuery.data ?? [],
    borrowings: borrowingsQuery.data ?? [],
    isLoadingBooks: booksQuery.isLoading,
    isLoadingBorrowings: borrowingsQuery.isLoading,
  };
}
