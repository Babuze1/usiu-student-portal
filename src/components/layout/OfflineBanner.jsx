import { useOnlineStatus } from "../../hooks/useOnlineStatus";

export default function OfflineBanner() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="bg-yellow-50 border-b border-yellow-200 px-4 py-2.5 flex items-center gap-2">
      <span className="text-yellow-500 text-sm flex-shrink-0">⚠</span>
      <p className="text-xs text-yellow-800 leading-relaxed">
        You're offline — showing saved grades and timetable. Payments, AI
        assistant, and registration require internet.
      </p>
    </div>
  );
}