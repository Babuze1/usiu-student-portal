import { useState, useEffect } from "react";

export function NotificationToast({ notifs }) {
  const [dismissing, setDismissing] = useState(false);

  const unread = notifs.notifications?.filter((n) => !n.read) ?? [];
  const top = unread[0];

  useEffect(() => {
    if (top) {
      const timer = setTimeout(() => setDismissing(true), 5000);
      return () => clearTimeout(timer);
    }
  }, [top]);

  if (!top || dismissing) return null;

  function handleClick() {
    notifs.markRead(top.id);
    if (top.link) {
      window.location.href = top.link;
    }
  }

  return (
    <div className="fixed top-4 right-4 z-50 max-w-sm w-full transition-all duration-300">
      <div className="bg-white border border-gray-200 rounded-2xl shadow-lg p-4 flex items-start gap-3">
        <div className="w-9 h-9 rounded-full bg-usiu-navy flex items-center justify-center flex-shrink-0">
          <span className="text-white text-sm">🔔</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-900 truncate">
            {top.title}
          </p>
          <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
            {top.body}
          </p>
          {top.link && (
            <button
              onClick={handleClick}
              className="text-xs text-usiu-navy font-medium mt-1.5 hover:underline">
              View →
            </button>
          )}
        </div>
        <button
          onClick={() => {
            notifs.markRead(top.id);
            setDismissing(true);
          }}
          className="text-gray-300 hover:text-gray-500 transition text-lg leading-none flex-shrink-0">
          ×
        </button>
      </div>
    </div>
  );
}
