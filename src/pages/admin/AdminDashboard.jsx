import { useState } from "react";
import {
  useAllUsers,
  useUpdateUserRole,
  useAllApplications,
  useUpdateApplicationStatus,
  usePublishAnnouncement,
} from "../../hooks/useAdmin";
import { useGrades } from "../../hooks/useStudentData";
// import { formatDate } from "../../utils/formatters";
import Skeleton from "../../components/ui/Skeleton";

const ROLES = ["student", "lecturer", "admin"];

const STATUS_OPTIONS = ["processing", "review", "ready", "rejected"];

const STATUS_COLORS = {
  processing: "bg-blue-100 text-blue-700",
  review:     "bg-yellow-100 text-yellow-700",
  ready:      "bg-green-100 text-green-700",
  rejected:   "bg-red-100 text-red-600",
};

const TABS = ["overview", "users", "applications", "announcements"];

function StatCard({ icon, label, value, sub }) {
  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-4">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-lg">{icon}</span>
        <p className="text-xs text-gray-500 font-medium">{label}</p>
      </div>
      <p className="text-2xl font-semibold text-gray-900">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  );
}

export default function AdminDashboard() {
  const [tab,   setTab]   = useState("overview");
  const [toast, setToast] = useState("");

  const { data: users,        isLoading: usersLoading }   = useAllUsers();
  const { data: applications, isLoading: appsLoading }    = useAllApplications();
  const updateRole    = useUpdateUserRole();
  const updateStatus  = useUpdateApplicationStatus();
  const publishAnn    = usePublishAnnouncement();

  const [annForm, setAnnForm] = useState({ title: "", body: "", priority: "normal" });

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }

  async function handleRoleChange(uid, role) {
    await updateRole.mutateAsync({ uid, role });
    showToast(`✓ Role updated to ${role}.`);
  }

  async function handleStatusChange(id, status) {
    await updateStatus.mutateAsync({ id, status });
    showToast(`✓ Application status updated to ${status}.`);
  }

  async function handlePublish() {
    if (!annForm.title.trim() || !annForm.body.trim()) return;
    await publishAnn.mutateAsync(annForm);
    setAnnForm({ title: "", body: "", priority: "normal" });
    showToast("✓ Announcement published to all students.");
  }

  const studentCount  = (users ?? []).filter((u) => u.role === "student").length;
  const lecturerCount = (users ?? []).filter((u) => u.role === "lecturer").length;
  const pendingApps   = (applications ?? []).filter(
    (a) => a.status === "processing" || a.status === "review"
  ).length;

  return (
    <div className="max-w-5xl mx-auto">

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-sm px-5 py-3 rounded-2xl shadow-lg z-50">
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="mb-5">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-lg">🛡️</span>
          <h1 className="text-xl font-semibold text-gray-900">Admin Panel</h1>
        </div>
        <p className="text-sm text-gray-500">
          Manage users, applications, and announcements
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-shrink-0 text-sm font-medium px-4 py-2 rounded-full border transition capitalize ${
              tab === t
                ? "bg-usiu-navy text-white border-usiu-navy"
                : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
            }`}
          >
            {t}
            {t === "applications" && pendingApps > 0 && (
              <span className="ml-2 bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full">
                {pendingApps}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── Overview ── */}
      {tab === "overview" && (
        <div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
            <StatCard
              icon="🎓"
              label="Total students"
              value={usersLoading ? "…" : studentCount}
              sub="Active accounts"
            />
            <StatCard
              icon="👤"
              label="Lecturers"
              value={usersLoading ? "…" : lecturerCount}
              sub="Teaching staff"
            />
            <StatCard
              icon="📋"
              label="Pending applications"
              value={appsLoading ? "…" : pendingApps}
              sub="Awaiting review"
            />
            <StatCard
              icon="👥"
              label="Total accounts"
              value={usersLoading ? "…" : (users ?? []).length}
              sub="All roles"
            />
          </div>

          {/* Quick actions */}
          <div className="bg-white border border-gray-200 rounded-2xl p-4">
            <h2 className="text-sm font-semibold text-gray-900 mb-3">
              Quick actions
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                { label: "Manage users",        tab: "users",         icon: "👥" },
                { label: "Review applications", tab: "applications",  icon: "📋" },
                { label: "Post announcement",   tab: "announcements", icon: "📢" },
              ].map((action) => (
                <button
                  key={action.tab}
                  onClick={() => setTab(action.tab)}
                  className="flex items-center gap-2 border border-gray-200 rounded-xl px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
                >
                  <span>{action.icon}</span>
                  {action.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Users ── */}
      {tab === "users" && (
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-900">
              All users ({(users ?? []).length})
            </h2>
          </div>

          {usersLoading ? (
            <div className="p-4 space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-gray-400 border-b border-gray-100">
                    <th className="px-4 py-3 font-medium">Name</th>
                    <th className="px-4 py-3 font-medium">Email</th>
                    <th className="px-4 py-3 font-medium">Programme</th>
                    <th className="px-4 py-3 font-medium">Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {(users ?? []).map((u) => (
                    <tr key={u.id} className="hover:bg-gray-50 transition">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-usiu-navy flex items-center justify-center flex-shrink-0">
                            <span className="text-white text-xs font-medium">
                              {u.displayName?.[0] ?? "?"}
                            </span>
                          </div>
                          <span className="font-medium text-gray-800 truncate max-w-[120px]">
                            {u.displayName ?? "Unknown"}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-500 truncate max-w-[160px]">
                        {u.email}
                      </td>
                      <td className="px-4 py-3 text-gray-500 truncate max-w-[140px]">
                        {u.programme ?? "—"}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={u.role ?? "student"}
                          onChange={(e) =>
                            handleRoleChange(u.id, e.target.value)
                          }
                          className="border border-gray-200 rounded-lg px-2 py-1 text-xs outline-none focus:border-usiu-navy bg-white"
                        >
                          {ROLES.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ── Applications ── */}
      {tab === "applications" && (
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-900">
              All applications ({(applications ?? []).length})
            </h2>
            {pendingApps > 0 && (
              <span className="text-xs bg-red-100 text-red-600 px-2.5 py-0.5 rounded-full font-medium">
                {pendingApps} pending
              </span>
            )}
          </div>

          {appsLoading ? (
            <div className="p-4 space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : (applications ?? []).length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-gray-400">
              No applications yet.
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {(applications ?? []).map((app) => (
                <li
                  key={app.id}
                  className="flex items-center gap-3 px-4 py-3 flex-wrap"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">
                      {app.title}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {formatDate(app.createdAt)}
                      {app.body && ` · ${app.body.slice(0, 60)}…`}
                    </p>
                  </div>
                  <select
                    value={app.status ?? "processing"}
                    onChange={(e) =>
                      handleStatusChange(app.id, e.target.value)
                    }
                    className={`border rounded-lg px-2 py-1 text-xs outline-none font-medium ${
                      STATUS_COLORS[app.status] ?? "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* ── Announcements ── */}
      {tab === "announcements" && (
        <div className="bg-white border border-gray-200 rounded-2xl p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">
            Publish announcement
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1 uppercase tracking-wide">
                Title
              </label>
              <input
                type="text"
                value={annForm.title}
                onChange={(e) =>
                  setAnnForm((p) => ({ ...p, title: e.target.value }))
                }
                placeholder="e.g. Exam timetable released"
                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-usiu-navy"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1 uppercase tracking-wide">
                Body
              </label>
              <textarea
                value={annForm.body}
                onChange={(e) =>
                  setAnnForm((p) => ({ ...p, body: e.target.value }))
                }
                placeholder="Write the full announcement text here…"
                rows={4}
                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-usiu-navy resize-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1 uppercase tracking-wide">
                Priority
              </label>
              <select
                value={annForm.priority}
                onChange={(e) =>
                  setAnnForm((p) => ({ ...p, priority: e.target.value }))
                }
                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-usiu-navy bg-white"
              >
                <option value="low">Low</option>
                <option value="normal">Normal</option>
                <option value="high">High — shown prominently</option>
              </select>
            </div>
            <button
              onClick={handlePublish}
              disabled={
                !annForm.title.trim() ||
                !annForm.body.trim() ||
                publishAnn.isPending
              }
              className="w-full bg-usiu-navy text-white rounded-xl py-3 text-sm font-medium hover:bg-blue-950 transition disabled:opacity-50"
            >
              {publishAnn.isPending
                ? "Publishing…"
                : "📢 Publish to all students"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}