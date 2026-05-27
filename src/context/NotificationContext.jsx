import { createContext, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { useNotifications } from "../hooks/useNotifications";

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const notifs = useNotifications();

  return (
    <NotificationContext.Provider value={notifs}>
      {children}

      {/* Foreground notification toast */}
      {notifs.foregroundMsg && (
        <ForegroundToast
          msg={notifs.foregroundMsg}
          onClose={notifs.clearForegroundMsg}
        />
      )}
    </NotificationContext.Provider>
  );
}

function ForegroundToast({ msg, onClose }) {
  const navigate = useNavigate();

  function handleClick() {
    if (msg.link) navigate(msg.link);
    onClose();
  }

  return (
    <div className="fixed top-4 right-4 z-50 max-w-sm w-full">
      <div className="bg-white border border-gray-200 rounded-2xl shadow-lg p-4 flex items-start gap-3">
        <div className="w-9 h-9 rounded-full bg-usiu-navy flex items-center justify-center flex-shrink-0">
          <span className="text-white text-sm">🔔</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-900 truncate">
            {msg.title}
          </p>
          <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
            {msg.body}
          </p>
          {msg.link && (
            <button
              onClick={handleClick}
              className="text-xs text-usiu-navy font-medium mt-1.5 hover:underline"
            >
              View →
            </button>
          )}
        </div>
        <button
          onClick={onClose}
          className="text-gray-300 hover:text-gray-500 transition text-lg leading-none flex-shrink-0"
        >
          ×
        </button>
      </div>
    </div>
  );
}

export const useNotificationContext = () => useContext(NotificationContext);