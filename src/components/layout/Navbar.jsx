import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useNotificationContext } from "../../context/NotificationContext";
import { ROUTES } from "../../utils/routes";

export default function Navbar({ onMenuClick }) {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [showNotifs, setShowNotifs] = useState(false);
  const { notifications, unreadCount, markRead, markAllRead } = useNotificationContext();

  function handleSearch(e) {
    e.preventDefault();
    console.log("Search:", search);
  }

  function handleNotifClick(notif) {
    markRead(notif.id);
    setShowNotifs(false);
    if (notif.link) {
      window.location.href = notif.link;
    }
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
        <div className="relative">
          <button
            onClick={() => setShowNotifs(!showNotifs)}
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
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {/* Dropdown */}
          {showNotifs && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setShowNotifs(false)}
              />
              <div className="absolute right-0 top-10 w-80 bg-white border border-gray-200 rounded-2xl shadow-xl z-50 max-h-96 overflow-y-auto">
                <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                  <p className="text-sm font-semibold text-gray-900">Notifications</p>
                  {unreadCount > 0 && (
                    <button
                      onClick={() => {
                        markAllRead();
                        setShowNotifs(false);
                      }}
                      className="text-xs text-usiu-navy font-medium">
                      Mark all read
                    </button>
                  )}
                </div>
                {notifications.length === 0 ? (
                  <div className="p-4 text-center text-sm text-gray-400">
                    No notifications yet.
                  </div>
                ) : (
                  <ul className="divide-y divide-gray-50">
                    {notifications.slice(0, 10).map((n) => (
                      <li key={n.id}>
                        <button
                          onClick={() => handleNotifClick(n)}
                          className={`w-full text-left px-4 py-3 hover:bg-gray-50 transition ${
                            !n.read ? "bg-blue-50/50" : ""
                          }`}>
                          <p className={`text-sm ${!n.read ? "font-semibold text-gray-900" : "text-gray-700"}`}>
                            {n.title}
                          </p>
                          <p className="text-xs text-gray-400 mt-0.5 line-clamp-2">
                            {n.body}
                          </p>
                          <p className="text-[10px] text-gray-400 mt-1">
                            {new Date(n.created_at).toLocaleDateString("en-KE", {
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          )}
        </div>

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
