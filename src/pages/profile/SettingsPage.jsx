import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../supabase/client";

export default function SettingsPage() {
  const { profile, setProfile } = useAuth();
  const isAdmin = profile?.role === "admin";
  const [form, setForm] = useState({
    display_name: "",
    email: "",
    programme: "",
    year_of_study: "",
    role: "",
    student_id: "",
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  useEffect(() => {
    if (profile) {
      setForm({
        display_name: profile.display_name ?? "",
        email: profile.email ?? "",
        programme: profile.programme ?? "",
        year_of_study: profile.year_of_study ?? "",
        role: profile.role ?? "",
        student_id: profile.student_id ?? "",
      });
    }
  }, [profile]);

  useEffect(() => {
    if (!isAdmin) return;
    async function loadUsers() {
      setLoadingUsers(true);
      const { data, error } = await supabase
        .from("users")
        .select("id, display_name, email, role, programme, year_of_study, student_id")
        .order("created_at", { ascending: false });
      if (!error && data) {
        setUsers(data);
        if (data.length > 0 && !selectedUserId) {
          setSelectedUserId(data[0].id);
          setForm({
            display_name: data[0].display_name ?? "",
            email: data[0].email ?? "",
            programme: data[0].programme ?? "",
            year_of_study: data[0].year_of_study ?? "",
            role: data[0].role ?? "",
            student_id: data[0].student_id ?? "",
          });
        }
      }
      setLoadingUsers(false);
    }
    loadUsers();
  }, [isAdmin]);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      const targetId = isAdmin ? selectedUserId : profile.id;
      const updatePayload = {
        display_name: form.display_name,
        programme: form.programme,
        year_of_study: form.year_of_study ? parseInt(form.year_of_study, 10) : null,
      };
      if (isAdmin) {
        updatePayload.role = form.role;
      }

      const { data, error } = await supabase
        .from("users")
        .update(updatePayload)
        .eq("id", targetId)
        .select()
        .single();

      if (error) throw error;

      if (!isAdmin) {
        setProfile(data);
      }

      if (isAdmin) {
        const { data: updated } = await supabase
          .from("users")
          .select("id, display_name, email, role, programme, year_of_study, student_id")
          .order("created_at", { ascending: false });
        if (updated) setUsers(updated);
      }

      setMessage("Profile updated successfully.");
    } catch (err) {
      setMessage(err.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  }

  if (!profile) {
    return <div className="text-gray-700 text-sm">Loading...</div>;
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-xl font-semibold text-gray-900 mb-1">Settings</h1>
      <p className="text-sm text-gray-500 mb-5">
        {isAdmin ? "Manage user profiles" : "View your profile information"}
      </p>

      {isAdmin && (
        <div className="bg-white border border-gray-200 rounded-2xl p-4 mb-5">
          <label className="block text-sm font-medium text-gray-700 mb-2">Select User</label>
          {loadingUsers ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-10 bg-gray-100 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : (
            <select
              value={selectedUserId || ""}
              onChange={(e) => {
                const user = users.find((u) => u.id === e.target.value);
                if (user) {
                  setSelectedUserId(user.id);
                  setForm({
                    display_name: user.display_name ?? "",
                    email: user.email ?? "",
                    programme: user.programme ?? "",
                    year_of_study: user.year_of_study ?? "",
                    role: user.role ?? "",
                    student_id: user.student_id ?? "",
                  });
                }
              }}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-usiu-navy focus:ring-1 focus:ring-usiu-navy bg-white">
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.display_name || u.email} ({u.role})
                </option>
              ))}
            </select>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-2xl p-5 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
          <input
            type="text"
            value={form.display_name}
            onChange={(e) => setForm({ ...form, display_name: e.target.value })}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-usiu-navy focus:ring-1 focus:ring-usiu-navy"
            readOnly={!isAdmin}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input
            type="email"
            value={form.email}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-usiu-navy focus:ring-1 focus:ring-usiu-navy bg-gray-50"
            readOnly
          />
          <p className="text-xs text-gray-400 mt-1">Email cannot be changed</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Programme</label>
          <input
            type="text"
            value={form.programme}
            onChange={(e) => setForm({ ...form, programme: e.target.value })}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-usiu-navy focus:ring-1 focus:ring-usiu-navy"
            readOnly={!isAdmin}
            placeholder="e.g. BSc Computer Science"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Year of Study</label>
          <input
            type="number"
            min="1"
            max="7"
            value={form.year_of_study}
            onChange={(e) => setForm({ ...form, year_of_study: e.target.value })}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-usiu-navy focus:ring-1 focus:ring-usiu-navy"
            readOnly={!isAdmin}
          />
        </div>

        {isAdmin && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-usiu-navy focus:ring-1 focus:ring-usiu-navy bg-white">
              <option value="student">Student</option>
              <option value="lecturer">Lecturer</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        )}

        {message && (
          <p className={`text-sm ${message.includes("success") ? "text-green-600" : "text-red-600"}`}>
            {message}
          </p>
        )}

        {isAdmin && (
          <button
            type="submit"
            disabled={saving}
            className="bg-usiu-navy text-white text-sm font-medium px-5 py-2.5 rounded-xl hover:bg-blue-900 transition disabled:opacity-50">
            {saving ? "Saving..." : "Save changes"}
          </button>
        )}

        {!isAdmin && (
          <p className="text-xs text-gray-400 italic">
            Contact an administrator to update your profile information.
          </p>
        )}
      </form>
    </div>
  );
}
