import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../../firebase/config";
import { useAuth } from "../../context/AuthContext";
import { formatDate } from "../../utils/formatters";
import { useGemini } from "../../hooks/useGemini";
import Skeleton from "../../components/ui/Skeleton";

function useBorrowings() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["borrowings", user?.uid],
    queryFn: async () => {
      if (!user) return [];
      const q = query(
        collection(db, "borrowings"),
        where("studentId", "==", user.uid)
      );
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    },
    enabled: !!user,
  });
}

const E_RESOURCES = [
  { name: "JSTOR",          url: "https://www.jstor.org",          desc: "Academic journals and books" },
  { name: "EBSCOhost",      url: "https://www.ebscohost.com",      desc: "Research databases" },
  { name: "ProQuest",       url: "https://www.proquest.com",       desc: "Dissertations and journals" },
  { name: "Google Scholar", url: "https://scholar.google.com",     desc: "Free academic search engine" },
  { name: "Emerald Insight", url: "https://www.emerald.com",       desc: "Business and management research" },
  { name: "Springer Link",  url: "https://link.springer.com",      desc: "Science and technology journals" },
];

function CitationGenerator() {
  const { sendChat, messages, isStreaming } = useGemini();
  const [title,  setTitle]  = useState("");
  const [author, setAuthor] = useState("");
  const [year,   setYear]   = useState("");
  const [style,  setStyle]  = useState("APA");
  const [generated, setGenerated] = useState(false);

  async function handleGenerate() {
    if (!title.trim() || !author.trim()) return;
    const prompt = `Generate a ${style} citation for:
Title: ${title}
Author: ${author}
Year: ${year || "n.d."}
Format it exactly as a ${style} reference. Only output the citation, nothing else.`;
    await sendChat(prompt);
    setGenerated(true);
  }

  const lastMsg = messages.filter((m) => m.role === "assistant").pop();

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-4">
      <h2 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
        <span>✨</span> AI Citation Generator
      </h2>
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Citation style
            </label>
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-usiu-navy bg-white"
            >
              <option>APA</option>
              <option>MLA</option>
              <option>Chicago</option>
              <option>Harvard</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Year
            </label>
            <input
              type="text"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              placeholder="e.g. 2023"
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-usiu-navy"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Book or article title"
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-usiu-navy"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Author(s)
          </label>
          <input
            type="text"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="e.g. Smith, J. & Doe, A."
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-usiu-navy"
          />
        </div>
        <button
          onClick={handleGenerate}
          disabled={!title.trim() || !author.trim() || isStreaming}
          className="w-full bg-usiu-navy text-white rounded-xl py-2.5 text-sm font-medium disabled:opacity-50"
        >
          {isStreaming ? "Generating…" : "Generate citation"}
        </button>

        {generated && lastMsg?.text && (
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-3">
            <p className="text-xs font-medium text-gray-500 mb-1">{style} citation:</p>
            <p className="text-sm text-gray-800 font-mono leading-relaxed">
              {lastMsg.text}
            </p>
            <button
              onClick={() => navigator.clipboard.writeText(lastMsg.text)}
              className="text-xs text-usiu-navy mt-2 hover:underline"
            >
              Copy to clipboard
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function isOverdueItem(borrowing) {
  const now = Date.now();
  const dueDate = borrowing?.dueDate;
  if (!dueDate) return false;
  const ms = dueDate.toMillis ? dueDate.toMillis() : dueDate;
  return ms < now;
}

export default function LibraryPage() {
  const { data: borrowings, isLoading } = useBorrowings();
  const [search, setSearch] = useState("");

  const active   = (borrowings ?? []).filter((b) => !b.returned);
  const returned = (borrowings ?? []).filter((b) => b.returned);

  return (
    <div className="max-w-4xl mx-auto">

      {/* Header */}
      <div className="mb-5">
        <h1 className="text-xl font-semibold text-gray-900">Library</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Chandaria Library · Digital resources · Borrowing history
        </p>
      </div>

      {/* Search bar */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 mb-5">
        <p className="text-sm font-medium text-gray-700 mb-2">Search catalogue</p>
        <div className="flex gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, author, or ISBN…"
            className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-usiu-navy"
          />
          <button
            onClick={() =>
              window.open(
                `https://catalog.usiu.ac.ke/search?q=${encodeURIComponent(search)}`,
                "_blank"
              )
            }
            className="bg-usiu-navy text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-blue-950 transition"
          >
            Search
          </button>
        </div>
        <p className="text-xs text-gray-400 mt-2">
          Opens the USIU library catalogue in a new tab
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-5">

        {/* Current borrowings */}
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-900">Books on loan</h2>
            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
              {active.length} book{active.length !== 1 ? "s" : ""}
            </span>
          </div>

          {isLoading ? (
            <div className="p-4 space-y-3">
              {[1, 2].map((i) => <Skeleton key={i} className="h-16 w-full" />)}
            </div>
          ) : active.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-gray-400">
              No books currently on loan.
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {active.map((b) => (
                <li key={b.id} className="px-4 py-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">
                        {b.bookTitle}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">{b.author}</p>
                    </div>
                    {isOverdueItem(b) && (
                      <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full flex-shrink-0">
                        Overdue
                      </span>
                    )}
                  </div>
                  <div className="flex gap-3 mt-1.5 text-xs text-gray-400">
                    <span>Borrowed: {formatDate(b.borrowedOn)}</span>
                    <span className={isOverdueItem(b) ? "text-red-500 font-medium" : ""}>
                      Due: {formatDate(b.dueDate)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Borrowing history */}
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-900">Borrowing history</h2>
          </div>

          {isLoading ? (
            <div className="p-4 space-y-3">
              {[1, 2].map((i) => <Skeleton key={i} className="h-14 w-full" />)}
            </div>
          ) : returned.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-gray-400">
              No returned books yet.
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {returned.map((b) => (
                <li key={b.id} className="px-4 py-3 flex items-center gap-3">
                  <span className="text-green-500 text-lg">✓</span>
                  <div className="min-w-0">
                    <p className="text-sm text-gray-700 truncate">{b.bookTitle}</p>
                    <p className="text-xs text-gray-400">{b.author}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* E-resources */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 mb-5">
        <h2 className="text-sm font-semibold text-gray-900 mb-3">
          E-resources & databases
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
          {E_RESOURCES.map((res) => (
            <div key={res.name}>
              <a
                href={res.url}
                target="_blank"
                rel="noopener noreferrer"
                className="border border-gray-200 rounded-xl p-3 hover:border-usiu-navy hover:bg-blue-50 transition block"
              >
                <p className="text-sm font-medium text-usiu-navy">{res.name}</p>
                <p className="text-xs text-gray-400 mt-0.5">{res.desc}</p>
              </a>
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-400 mt-3">
          Use your USIU student email to log in to subscription databases.
          Contact the library for access credentials.
        </p>
      </div>

      {/* Citation generator */}
      <CitationGenerator />
    </div>
  );
}