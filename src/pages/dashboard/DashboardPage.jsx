import { useAuth } from "../../context/AuthContext";
import {
  useGrades,
  useFees,
  useDeadlines,
  useAnnouncements,
} from "../../hooks/useStudentData";
import AISummaryCard from "./AISummaryCard";
import Skeleton from "../../components/ui/Skeleton";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "../../utils/routes";

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function formatKES(n) {
  return `KES ${Number(n).toLocaleString()}`;
}

function daysUntil(timestamp) {
  if (!timestamp) return null;
  const ms = timestamp.toMillis ? timestamp.toMillis() : timestamp;
  const diff = ms - Date.now();
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
  return days;
}

function urgencyColor(days) {
  if (days == null) return "bg-gray-400";
  if (days <= 2) return "bg-red-500";
  if (days <= 7) return "bg-yellow-500";
  return "bg-blue-400";
}

function urgencyText(days) {
  if (days == null) return "";
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days < 0) return "Overdue";
  return `${days}d`;
}

export default function DashboardPage() {
  const { profile } = useAuth();
  const navigate = useNavigate();

  const { data: grades, isLoading: gradesLoading } = useGrades();
  const { data: fees, isLoading: feesLoading } = useFees();
  const { data: deadlines, isLoading: deadlinesLoading } = useDeadlines();
  const { data: announcements, isLoading: announcementsLoading } =
    useAnnouncements();

  // Compute current GPA from grades
  const gradePoints = {
    A: 4.0,
    "A-": 3.7,
    "B+": 3.3,
    B: 3.0,
    "B-": 2.7,
    "C+": 2.3,
    C: 2.0,
    "C-": 1.7,
    D: 1.0,
    F: 0,
  };
  const cgpa = grades?.length
    ? (
        grades.reduce((sum, g) => sum + (gradePoints[g.grade] ?? 0) * (g.credits ?? 3), 0) /
        grades.reduce((sum, g) => sum + (g.credits ?? 3), 0)
      ).toFixed(2)
    : null;

  const feeBalance = fees ? fees.totalFees - fees.amountPaid : null;
  const feeDue = fees?.dueDate ? daysUntil(fees.dueDate) : null;

  return (
    <div className="max-w-4xl mx-auto">
      {/* Page header */}
      <div className="mb-5">
        <h1 className="text-xl font-semibold text-gray-900">
          {greeting()}, {profile?.displayName?.split(" ")[0] ?? "Student"} 👋
        </h1>
        <p className="text-sm text-gray-500 mt-0.5">
          {new Date().toLocaleDateString("en-KE", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
          {profile?.programme && ` · ${profile.programme}`}
        </p>
      </div>

      {/* AI summary card */}
      <AISummaryCard grades={grades} fees={fees} deadlines={deadlines} />

      {/* Metric tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        {/* CGPA */}
        <button
          onClick={() => navigate(ROUTES.GRADES)}
          className="bg-white border border-gray-200 rounded-2xl p-4 text-left hover:shadow-sm transition">
          {gradesLoading ? (
            <Skeleton className="h-7 w-16 mb-1" />
          ) : (
            <p className="text-2xl font-semibold text-gray-900">
              {cgpa ?? "—"}
            </p>
          )}
          <p className="text-xs text-gray-500 mt-0.5">Current CGPA</p>
          {!gradesLoading && grades?.length > 0 && (
            <p className="text-xs text-green-600 mt-1">
              {grades.length} unit{grades.length !== 1 ? "s" : ""} this semester
            </p>
          )}
        </button>

        {/* Fee balance */}
        <button
          onClick={() => navigate(ROUTES.FEES)}
          className="bg-white border border-gray-200 rounded-2xl p-4 text-left hover:shadow-sm transition">
          {feesLoading ? (
            <Skeleton className="h-7 w-24 mb-1" />
          ) : (
            <p
              className={`text-xl font-semibold ${feeBalance > 0 ? "text-red-600" : "text-green-600"}`}>
              {feeBalance != null ? formatKES(feeBalance) : "—"}
            </p>
          )}
          <p className="text-xs text-gray-500 mt-0.5">Fee balance</p>
          {!feesLoading && feeDue != null && (
            <p
              className={`text-xs mt-1 ${feeDue <= 7 ? "text-red-500" : "text-gray-400"}`}>
              Due in {feeDue}d
            </p>
          )}
        </button>

        {/* Credits */}
        <div className="bg-white border border-gray-200 rounded-2xl p-4">
          {gradesLoading ? (
            <Skeleton className="h-7 w-12 mb-1" />
          ) : (
            <p className="text-2xl font-semibold text-gray-900">
              {(grades?.length ?? 0) * 3}
            </p>
          )}
          <p className="text-xs text-gray-500 mt-0.5">Credits enrolled</p>
        </div>

        {/* Deadlines */}
        <button
          onClick={() => navigate(ROUTES.TIMETABLE)}
          className="bg-white border border-gray-200 rounded-2xl p-4 text-left hover:shadow-sm transition">
          {deadlinesLoading ? (
            <Skeleton className="h-7 w-8 mb-1" />
          ) : (
            <p className="text-2xl font-semibold text-gray-900">
              {deadlines?.length ?? 0}
            </p>
          )}
          <p className="text-xs text-gray-500 mt-0.5">Upcoming deadlines</p>
        </button>
      </div>

      {/* Two column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Deadlines */}
        <div className="bg-white border border-gray-200 rounded-2xl p-4">
          <h2 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <span>⏰</span> Upcoming deadlines
          </h2>
          {deadlinesLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-8 w-full" />
              ))}
            </div>
          ) : deadlines?.length === 0 || !deadlines ? (
            <p className="text-sm text-gray-400 py-4 text-center">
              No deadlines found. Add some in Firestore.
            </p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {deadlines.slice(0, 6).map((dl) => {
                const days = daysUntil(dl.dueDate);
                return (
                  <li key={dl.id} className="flex items-center gap-3 py-2.5">
                    <span
                      className={`w-2 h-2 rounded-full flex-shrink-0 ${urgencyColor(days)}`}
                    />
                    <span className="flex-1 text-sm text-gray-800 truncate">
                      {dl.title}
                    </span>
                    <span
                      className={`text-xs font-medium flex-shrink-0 ${days <= 2 ? "text-red-500" : "text-gray-400"}`}>
                      {urgencyText(days)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Announcements */}
        <div className="bg-white border border-gray-200 rounded-2xl p-4">
          <h2 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <span>📢</span> Announcements
          </h2>
          {announcementsLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-8 w-full" />
              ))}
            </div>
          ) : announcements?.length === 0 || !announcements ? (
            <p className="text-sm text-gray-400 py-4 text-center">
              No announcements yet.
            </p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {announcements.slice(0, 6).map((ann) => (
                <li key={ann.id} className="py-2.5">
                  <p className="text-sm text-gray-800 font-medium truncate">
                    {ann.title}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {ann.createdAt
                      ? new Date(ann.createdAt.toMillis()).toLocaleDateString(
                          "en-KE",
                          {
                            day: "numeric",
                            month: "short",
                          },
                        )
                      : ""}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Quick actions */}
      <div className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "View grades", route: ROUTES.GRADES, icon: "📊" },
          { label: "Pay fees", route: ROUTES.FEES, icon: "💳" },
          { label: "My timetable", route: ROUTES.TIMETABLE, icon: "📅" },
          { label: "AI assistant", route: ROUTES.ASSISTANT, icon: "🤖" },
        ].map((action) => (
          <button
            key={action.route}
            onClick={() => navigate(action.route)}
            className="bg-white border border-gray-200 rounded-2xl px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:shadow-sm transition flex items-center gap-2">
            <span className="text-base">{action.icon}</span>
            {action.label}
          </button>
        ))}
      </div>
    </div>
  );
}
