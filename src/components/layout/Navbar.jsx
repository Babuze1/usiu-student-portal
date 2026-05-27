import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { ROUTES } from "../../utils/routes";

export default function Navbar({ onMenuClick }) {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  function handleSearch(e) {
    e.preventDefault();
    // Will wire to Gemini smart search in Step 7
    console.log("Search:", search);
  }

  return (
    <header className="h-12 bg-usiu-navy flex items-center px-4 gap-3 flex-shrink-0">
      {/* Mobile menu button */}
      <button
        onClick={onMenuClick}
        className="lg:hidden text-white/70 hover:text-white transition p-1 -ml-1"
        aria-label="Open menu">
        <svg
          width="20"
          height="20"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4 6h16M4 12h16M4 18h16"
          />
        </svg>
      </button>

      {/* Search bar */}
      <form onSubmit={handleSearch} className="flex-1 max-w-xs">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Ask anything…"
          className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-1.5 text-sm text-white placeholder-white/50 outline-none focus:bg-white/15 focus:border-white/40 transition"
        />
      </form>

      <div className="ml-auto flex items-center gap-2">
        {/* Notification bell */}
        <button
          className="relative text-white/70 hover:text-white transition p-1"
          aria-label="Notifications">
          <svg
            width="18"
            height="18"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 10-12 0v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
            />
          </svg>
          {/* Unread dot */}
          <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-yellow-400 rounded-full" />
        </button>

        {/* Avatar */}
        <button
          onClick={() => navigate(ROUTES.PROFILE)}
          className="w-7 h-7 rounded-full bg-blue-200 flex items-center justify-center text-blue-800 text-xs font-semibold hover:ring-2 hover:ring-white/40 transition"
          aria-label="Profile">
          {profile?.displayName?.[0] ?? "S"}
        </button>
      </div>
    </header>
  );
}
