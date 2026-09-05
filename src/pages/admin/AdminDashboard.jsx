import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../supabase/client";
import Skeleton from "../../components/ui/Skeleton";

export default function AdminDashboard() {
  const { profile } = useAuth();
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({ students: 0, lecturers: 0, admins: 0 });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("users");

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const { data: usersData, error } = await supabase
        .from("users")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && usersData) {
        setUsers(usersData);
        setStats({
          students: usersData.filter((u) => u.role === "student").length,
          lecturers: usersData.filter((u) => u.role === "lecturer").length,
          admins: usersData.filter((u) => u.role === "admin").length,
        });
      }
      setLoading(false);
    }
    loadData();
  }, []);

  const StatCard = ({ label, value, color }) => (
    <div className="bg-white border border-gray-200 rounded-2xl p-4">
      <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">{label}</p>
      {loading ? (
        <Skeleton className="h-8 w-12 mt-2" />
      ) : (
        <p className={`text-2xl font-semibold mt-1 ${color}`}>{value}</p>
      )}
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-5">
        <h1 className="text-xl font-semibold text-gray-900">Admin Dashboard</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Welcome back, {profile?.display_name || "Admin"}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        <StatCard label="Students" value={stats.students} color="text-blue-600" />
        <StatCard label="Lecturers" value={stats.lecturers} color="text-green-600" />
        <StatCard label="Admins" value={stats.admins} color="text-purple-600" />
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-4">
        {["users", "system"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`text-sm font-medium px-4 py-2 rounded-full border transition ${
              activeTab === tab
                ? "bg-usiu-navy text-white border-usiu-navy"
                : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
            }`}>
            {tab === "users" ? "User Management" : "System Health"}
          </button>
        ))}
      </div>

      {/* Users tab */}
      {activeTab === "users" && (
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-900">All Users ({users.length})</h2>
          </div>
          {loading ? (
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
                    <th className="px-4 py-2.5 font-medium">Name</th>
                    <th className="px-4 py-2.5 font-medium">Email</th>
                    <th className="px-4 py-2.5 font-medium">Role</th>
                    <th className="px-4 py-2.5 font-medium">Programme</th>
                    <th className="px-4 py-2.5 font-medium">Year</th>
                    <th className="px-4 py-2.5 font-medium">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-gray-50 transition">
                      <td className="px-4 py-3 font-medium text-gray-900">
                        {u.display_name || "—"}
                      </td>
                      <td className="px-4 py-3 text-gray-500">{u.email}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${
                            u.role === "admin"
                              ? "bg-purple-100 text-purple-700"
                              : u.role === "lecturer"
                                ? "bg-green-100 text-green-700"
                                : "bg-blue-100 text-blue-700"
                          }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-500">{u.programme || "—"}</td>
                      <td className="px-4 py-3 text-gray-500">
                        {u.year_of_study ? `Year ${u.year_of_study}` : "—"}
                      </td>
                      <td className="px-4 py-3 text-gray-400">
                        {u.created_at
                          ? new Date(u.created_at).toLocaleDateString("en-KE", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* System tab */}
      {activeTab === "system" && (
        <div className="space-y-4">
          <div className="bg-white border border-gray-200 rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Database Status</h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <span className="text-sm text-gray-600">Connection</span>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-green-600">
                  <span className="w-1.5 h-1.5 bg-green-500 rounded-full" /> Connected
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <span className="text-sm text-gray-600">Total Users</span>
                <span className="text-sm font-medium text-gray-900">{users.length}</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-gray-600">Environment</span>
                <span className="text-sm font-medium text-gray-900">Production</span>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-blue-900 mb-2">Quick Actions</h3>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => window.open("/settings", "_self")}
                className="px-4 py-2 text-xs font-medium bg-white border border-blue-200 text-blue-700 rounded-lg hover:bg-blue-100 transition">
                Edit Profiles
              </button>
              <button
                onClick={() => window.open("/library", "_self")}
                className="px-4 py-2 text-xs font-medium bg-white border border-blue-200 text-blue-700 rounded-lg hover:bg-blue-100 transition">
                Manage Library
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
