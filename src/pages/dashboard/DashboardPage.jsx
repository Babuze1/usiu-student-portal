import { useAuth } from "../../context/AuthContext";
import {
  useGrades,
  useFees,
  useDeadlines,
  useAnnouncements,
} from "../../hooks/useStudentData";
import Skeleton from "../../components/ui/Skeleton";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "../../utils/routes";

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function daysUntil(value) {
  if (!value) return null;
  const ms = typeof value === "string" ? new Date(value).getTime() : value;
  const diff = ms - Date.now();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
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

  const { data: grades } = useGrades();
  const { data: fees } = useFees();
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
        grades.reduce((sum, g) => sum + (gradePoints[g.grade] ?? 0), 0) /
        grades.length
      ).toFixed(2)
    : null;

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
              No deadlines found. Add some in the database.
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
