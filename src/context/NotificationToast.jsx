export function NotificationToast({ notifs }) {
  if (!notifs.foregroundMsg) return null;

  return (
    <div className="fixed top-4 right-4 z-50 max-w-sm w-full">
      <div className="bg-white border border-gray-200 rounded-2xl shadow-lg p-4 flex items-start gap-3">
        <div className="w-9 h-9 rounded-full bg-usiu-navy flex items-center justify-center flex-shrink-0">
          <span className="text-white text-sm">🔔</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-900 truncate">
            {notifs.foregroundMsg.title}
          </p>
          <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
            {notifs.foregroundMsg.body}
          </p>
          {notifs.foregroundMsg.link && (
            <button
              onClick={() => {
                if (notifs.foregroundMsg.link) window.location.href = notifs.foregroundMsg.link;
                notifs.clearForegroundMsg();
              }}
              className="text-xs text-usiu-navy font-medium mt-1.5 hover:underline"
            >
              View →
            </button>
          )}
        </div>
        <button
          onClick={notifs.clearForegroundMsg}
          className="text-gray-300 hover:text-gray-500 transition text-lg leading-none flex-shrink-0"
        >
          ×
        </button>
      </div>
    </div>
  );
}