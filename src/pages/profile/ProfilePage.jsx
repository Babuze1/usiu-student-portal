import { useState } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../../firebase/config";
import { useAuth } from "../../context/AuthContext";
import Skeleton from "../../components/ui/Skeleton";

const PROGRAMMES = [
  "BSc Computer Science",
  "BSc Information Technology",
  "BSc Telecommunication",
  "BBA Business Administration",
  "BBA Finance",
  "BBA Marketing",
  "BBA Human Resource Management",
  "BA Communication",
  "BA International Relations",
  "BSc Nursing",
  "BSc Public Health",
  "BA Criminology",
];

const YEARS = [1, 2, 3, 4, 5];

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-500 mb-1 uppercase tracking-wide">
        {label}
      </label>
      {children}
    </div>
  );
}

export default function ProfilePage() {
  const { user, profile } = useAuth();

  const [editing, setEditing]   = useState(false);
  const [saving,  setSaving]    = useState(false);
  const [toast,   setToast]     = useState("");
  const [error,   setError]     = useState("");

  const [form, setForm] = useState({
    displayName:      profile?.displayName      ?? "",
    phone:            profile?.phone            ?? "",
    programme:        profile?.programme        ?? "",
    yearOfStudy:      profile?.yearOfStudy      ?? "",
    emergencyName:    profile?.emergencyName    ?? "",
    emergencyPhone:   profile?.emergencyPhone   ?? "",
    emergencyRelation:profile?.emergencyRelation ?? "",
  });

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }

  async function handleSave() {
    setSaving(true);
    setError("");
    try {
      await updateDoc(doc(db, "users", user.uid), {
        displayName:       form.displayName,
        phone:             form.phone,
        programme:         form.programme,
        yearOfStudy:       Number(form.yearOfStudy),
        emergencyName:     form.emergencyName,
        emergencyPhone:    form.emergencyPhone,
        emergencyRelation: form.emergencyRelation,
      });
      setEditing(false);
      showToast("✓ Profile updated successfully.");
    } catch (err) {
      console.error(err);
      setError("Failed to save. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  function handleCancel() {
    setForm({
      displayName:       profile?.displayName       ?? "",
      phone:             profile?.phone             ?? "",
      programme:         profile?.programme         ?? "",
      yearOfStudy:       profile?.yearOfStudy       ?? "",
      emergencyName:     profile?.emergencyName     ?? "",
      emergencyPhone:    profile?.emergencyPhone    ?? "",
      emergencyRelation: profile?.emergencyRelation ?? "",
    });
    setEditing(false);
    setError("");
  }

  const initials = profile?.displayName
    ? profile.displayName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()
    : "S";

  return (
    <div className="max-w-2xl mx-auto">

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-sm px-5 py-3 rounded-2xl shadow-lg z-50">
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between mb-5">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">My Profile</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Personal and academic details
          </p>
        </div>
        {!editing ? (
          <button
            onClick={() => setEditing(true)}
            className="text-sm font-medium text-usiu-navy border border-usiu-navy rounded-xl px-4 py-2 hover:bg-blue-50 transition"
          >
            Edit profile
          </button>
        ) : (
          <div className="flex gap-2">
            <button
              onClick={handleCancel}
              className="text-sm text-gray-500 border border-gray-200 rounded-xl px-4 py-2 hover:bg-gray-50 transition"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="text-sm font-medium bg-usiu-navy text-white rounded-xl px-4 py-2 hover:bg-blue-950 transition disabled:opacity-50"
            >
              {saving ? "Saving…" : "Save changes"}
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3 mb-4">
          {error}
        </div>
      )}

      {/* Avatar */}
      <div className="bg-white border border-gray-200 rounded-2xl p-5 mb-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-usiu-navy flex items-center justify-center flex-shrink-0">
            {profile?.photoURL ? (
              <img
                src={profile.photoURL}
                alt="Profile"
                className="w-16 h-16 rounded-full object-cover"
              />
            ) : (
              <span className="text-white text-xl font-semibold">{initials}</span>
            )}
          </div>
          <div>
            <p className="text-base font-semibold text-gray-900">
              {profile?.displayName ?? "Student"}
            </p>
            <p className="text-sm text-gray-500">{user?.email}</p>
            <span className="inline-block mt-1 text-xs bg-blue-100 text-blue-700 px-2.5 py-0.5 rounded-full font-medium capitalize">
              {profile?.role ?? "student"}
            </span>
          </div>
        </div>
      </div>

      {/* Personal details */}
      <div className="bg-white border border-gray-200 rounded-2xl p-5 mb-4">
        <h2 className="text-sm font-semibold text-gray-900 mb-4">
          Personal details
        </h2>
        <div className="space-y-4">
          <Field label="Full name">
            {editing ? (
              <input
                name="displayName"
                value={form.displayName}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-usiu-navy"
              />
            ) : (
              <p className="text-sm text-gray-800">
                {profile?.displayName ?? "—"}
              </p>
            )}
          </Field>

          <Field label="Email address">
            <p className="text-sm text-gray-800">{user?.email ?? "—"}</p>
            <p className="text-xs text-gray-400 mt-0.5">
              Email is managed through your Google account
            </p>
          </Field>

          <Field label="Student ID">
            <p className="text-sm text-gray-800">
              {profile?.studentId ?? "—"}
            </p>
          </Field>

          <Field label="Phone number">
            {editing ? (
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="e.g. 0712 345 678"
                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-usiu-navy"
              />
            ) : (
              <p className="text-sm text-gray-800">
                {profile?.phone ?? "Not set"}
              </p>
            )}
          </Field>
        </div>
      </div>

      {/* Academic details */}
      <div className="bg-white border border-gray-200 rounded-2xl p-5 mb-4">
        <h2 className="text-sm font-semibold text-gray-900 mb-4">
          Academic details
        </h2>
        <div className="space-y-4">
          <Field label="Programme">
            {editing ? (
              <select
                name="programme"
                value={form.programme}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-usiu-navy bg-white"
              >
                <option value="">Select programme</option>
                {PROGRAMMES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            ) : (
              <p className="text-sm text-gray-800">
                {profile?.programme ?? "—"}
              </p>
            )}
          </Field>

          <Field label="Year of study">
            {editing ? (
              <select
                name="yearOfStudy"
                value={form.yearOfStudy}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-usiu-navy bg-white"
              >
                <option value="">Select year</option>
                {YEARS.map((y) => (
                  <option key={y} value={y}>Year {y}</option>
                ))}
              </select>
            ) : (
              <p className="text-sm text-gray-800">
                {profile?.yearOfStudy ? `Year ${profile.yearOfStudy}` : "—"}
              </p>
            )}
          </Field>
        </div>
      </div>

      {/* Emergency contact */}
      <div className="bg-white border border-gray-200 rounded-2xl p-5">
        <h2 className="text-sm font-semibold text-gray-900 mb-4">
          Emergency contact
        </h2>
        <div className="space-y-4">
          <Field label="Full name">
            {editing ? (
              <input
                name="emergencyName"
                value={form.emergencyName}
                onChange={handleChange}
                placeholder="Parent or guardian name"
                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-usiu-navy"
              />
            ) : (
              <p className="text-sm text-gray-800">
                {profile?.emergencyName ?? "Not set"}
              </p>
            )}
          </Field>

          <Field label="Phone number">
            {editing ? (
              <input
                name="emergencyPhone"
                value={form.emergencyPhone}
                onChange={handleChange}
                placeholder="e.g. 0722 000 000"
                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-usiu-navy"
              />
            ) : (
              <p className="text-sm text-gray-800">
                {profile?.emergencyPhone ?? "Not set"}
              </p>
            )}
          </Field>

          <Field label="Relationship">
            {editing ? (
              <input
                name="emergencyRelation"
                value={form.emergencyRelation}
                onChange={handleChange}
                placeholder="e.g. Mother, Father, Guardian"
                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-usiu-navy"
              />
            ) : (
              <p className="text-sm text-gray-800">
                {profile?.emergencyRelation ?? "Not set"}
              </p>
            )}
          </Field>
        </div>
      </div>
    </div>
  );
}