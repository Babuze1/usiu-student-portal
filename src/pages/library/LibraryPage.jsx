import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../../supabase/client";
import { useAuth } from "../../context/AuthContext";
import Skeleton from "../../components/ui/Skeleton";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "../../utils/routes";

const CATEGORIES = [
  "All",
  "Computer Science",
  "Engineering",
  "Business",
  "Mathematics",
  "Science",
  "Literature",
  "History",
];

export default function LibraryPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [borrowingId, setBorrowingId] = useState(null);

  const { data: books = [], isLoading: booksLoading } = useQuery({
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

  const { data: borrowings = [], isLoading: borrowingsLoading } = useQuery({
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

  const borrowMutation = useMutation({
    mutationFn: async (book) => {
      const { error } = await supabase.from("borrowings").insert({
        student_id: user.id,
        book_title: book.title,
        author: book.author,
        isbn: book.isbn,
        borrowed_on: new Date().toISOString(),
        due_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
        returned: false,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["borrowings", user.id]);
    },
  });

  const filteredBooks = useMemo(() => {
    const term = search.toLowerCase().trim();
    return books.filter((book) => {
      const matchesSearch =
        !term ||
        book.title?.toLowerCase().includes(term) ||
        book.author?.toLowerCase().includes(term) ||
        book.isbn?.toLowerCase().includes(term) ||
        book.category?.toLowerCase().includes(term);

      const matchesCategory =
        category === "All" || book.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [books, search, category]);

  const borrowedBookIds = useMemo(
    () => new Set(borrowings.filter((b) => !b.returned).map((b) => b.isbn)),
    [borrowings],
  );

  const activeBorrowings = borrowings.filter((b) => !b.returned);
  const pastBorrowings = borrowings.filter((b) => b.returned);

  function handleBorrow(book) {
    setBorrowingId(book.isbn);
    borrowMutation.mutate(book, {
      onSettled: () => setBorrowingId(null),
    });
  }

  function isOverdue(dueDate) {
    return new Date(dueDate) < new Date();
  }

  function formatDueDate(dueDate) {
    return new Date(dueDate).toLocaleDateString("en-KE", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Search + categories */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, author, or ISBN..."
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 placeholder-gray-400 outline-none focus:border-usiu-navy focus:ring-1 focus:ring-usiu-navy transition"
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-2 mt-3">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${
                category === cat
                  ? "bg-usiu-navy text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}>
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Available books */}
      <div>
        <h2 className="text-sm font-semibold text-gray-900 mb-3">
          Available Books ({filteredBooks.length})
        </h2>
        {booksLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </div>
        ) : filteredBooks.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center">
            <p className="text-sm text-gray-400">No books found matching your criteria.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredBooks.map((book) => {
              const borrowed = borrowedBookIds.has(book.isbn);
              const isBorrowing = borrowingId === book.isbn;
              return (
                <div
                  key={book.id ?? book.isbn}
                  className="bg-white border border-gray-200 rounded-2xl p-4 flex flex-col gap-2 hover:shadow-sm transition">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {book.title}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {book.author}
                      </p>
                    </div>
                    <span className="text-xs text-gray-400 flex-shrink-0">
                      {book.category}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs text-gray-400">
                      ISBN: {book.isbn}
                    </span>
                    {borrowed ? (
                      <span className="text-xs font-medium text-gray-400">
                        Borrowed
                      </span>
                    ) : (
                      <button
                        onClick={() => handleBorrow(book)}
                        disabled={isBorrowing}
                        className="px-3 py-1.5 text-xs font-medium bg-usiu-navy text-white rounded-lg hover:bg-blue-900 transition disabled:opacity-50">
                        {isBorrowing ? "Borrowing..." : "Borrow"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* My borrowings */}
      <div>
        <h2 className="text-sm font-semibold text-gray-900 mb-3">
          My Borrowings ({activeBorrowings.length} active)
        </h2>
        {borrowingsLoading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        ) : activeBorrowings.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-2xl p-6 text-center">
            <p className="text-sm text-gray-400">
              You have no active borrowings.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {activeBorrowings.map((b) => {
              const overdue = isOverdue(b.due_date);
              return (
                <div
                  key={b.id}
                  className={`bg-white border rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                    overdue ? "border-red-200" : "border-gray-200"
                  }`}>
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {b.book_title}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {b.author}
                    </p>
                    <p
                      className={`text-xs mt-1 font-medium ${
                        overdue ? "text-red-500" : "text-gray-400"
                      }`}>
                      {overdue ? "Overdue — " : ""}Due{" "}
                      {formatDueDate(b.due_date)}
                    </p>
                  </div>
                  {overdue && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-700">
                      Overdue
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Library info */}
      <div className="bg-usiu-navy text-white rounded-2xl p-5">
        <h3 className="text-sm font-semibold mb-2">Chandaria Library</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-white/80">
          <div>
            <p className="text-white/50 uppercase tracking-wider mb-1">Hours</p>
            <p>Mon–Fri: 7:30 AM – 11:00 PM</p>
            <p>Sat–Sun: 9:00 AM – 10:00 PM</p>
          </div>
          <div>
            <p className="text-white/50 uppercase tracking-wider mb-1">Contact</p>
            <p>+254 20 444 4444</p>
            <p>library@usiu.ac.ke</p>
          </div>
          <div>
            <p className="text-white/50 uppercase tracking-wider mb-1">Location</p>
            <p>Main Campus, 2nd Floor</p>
            <p>USIU-Africa</p>
          </div>
        </div>
      </div>
    </div>
  );
}
