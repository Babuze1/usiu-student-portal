import { useState } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../../firebase/config";
import { useAuth } from "../../context/AuthContext";
import { signOut } from "../../firebase/auth";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "../../utils/routes";

function ToggleRow({ label, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
      <div className="pr-4">
        <p className="text-sm font-medium text-gray-800">{label}</p>
        {description && (
          <p className="text-xs text-gray-400 mt-0.5">{description}</p>
        )}
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`relative w-10 h-6 rounded-full transition-colors flex-shrink-0 ${
          checked ? "bg-usiu-navy" : "bg-gray-200"
        }`}
        role="switch"
        aria-checked={checked}
      >
        <span
          className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${
            checked ? "translate-x-5" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  );
}

export default function SettingsPage() {
  const { user, profile } = useAuth();
  const navigate          = useNavigate();
  const [toast, setToast] = useState("");
  const [confirmSignOut, setConfirmSignOut] = useState(false);

  const [notifs, setNotifs] = useState({
    gradeReleases:   profile?.notifs?.gradeReleases   ?? true,
    feeReminders:    profile?.notifs?.feeReminders    ?? true,
    deadlines:       profile?.notifs?.deadlines       ?? true,
    announcements:   profile?.notifs?.announcements   ?? true,
    registrationOpen:profile?.notifs?.registrationOpen?? true,
    paymentConfirm:  profile?.notifs?.paymentConfirm  ?? true,
  });

  const [prefs, setPrefs] = useState({
    darkMode:        profile?.prefs?.darkMode        ?? false,
    compactSidebar:  profile?.prefs?.compactSidebar  ?? false,
  });

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }

  async function saveNotifs(updated) {
    setNotifs(updated);
    try {
      await updateDoc(doc(db, "users", user.uid), { notifs: updated });
      showToast("✓ Notification preferences saved.");
    } catch {
      showToast("Failed to save. Try again.");
    }
  }

  async function savePrefs(updated) {
    setPrefs(updated);
    try {
      await updateDoc(doc(db, "users", user.uid), { prefs: updated });
      showToast("✓ Preferences saved.");
    } catch {
      showToast("Failed to save. Try again.");
    }
  }

  async function handleSignOut() {
    await signOut();
    navigate(ROUTES.LOGIN);
  }

  return (
    <div className="max-w-2xl mx-auto">

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-sm px-5 py-3 rounded-2xl shadow-lg z-50">
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="mb-5">
        <h1 className="text-xl font-semibold text-gray-900">Settings</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Notifications, preferences, and account
        </p>
      </div>

      {/* Account info */}
      <div className="bg-white border border-gray-200 rounded-2xl p-5 mb-4">
        <h2 className="text-sm font-semibold text-gray-900 mb-3">Account</h2>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-usiu-navy flex items-center justify-center">
            <span className="text-white text-sm font-semibold">
              {profile?.displayName?.[0] ?? "S"}
            </span>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">
              {profile?.displayName ?? "Student"}
            </p>
            <p className="text-xs text-gray-400">{user?.email}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => navigate(ROUTES.PROFILE)}
            className="text-sm text-usiu-navy border border-usiu-navy rounded-xl px-4 py-2 hover:bg-blue-50 transition"
          >
            Edit profile
          </button>
          <button
            onClick={() => setConfirmSignOut(true)}
            className="text-sm text-red-600 border border-red-200 rounded-xl px-4 py-2 hover:bg-red-50 transition"
          >
            Sign out
          </button>
        </div>
      </div>

      {/* Notification preferences */}
      <div className="bg-white border border-gray-200 rounded-2xl p-5 mb-4">
        <h2 className="text-sm font-semibold text-gray-900 mb-1">
          Notifications
        </h2>
        <p className="text-xs text-gray-400 mb-3">
          Choose which push notifications you receive
        </p>
        <ToggleRow
          label="Grade releases"
          description="When a lecturer posts your grades"
          checked={notifs.gradeReleases}
          onChange={(v) => saveNotifs({ ...notifs, gradeReleases: v })}
        />
        <ToggleRow
          label="Fee reminders"
          description="7 days and 1 day before your fee due date"
          checked={notifs.feeReminders}
          onChange={(v) => saveNotifs({ ...notifs, feeReminders: v })}
        />
        <ToggleRow
          label="Deadline reminders"
          description="24 hours before assignments and CATs"
          checked={notifs.deadlines}
          onChange={(v) => saveNotifs({ ...notifs, deadlines: v })}
        />
        <ToggleRow
          label="Announcements"
          description="University-wide news and notices"
          checked={notifs.announcements}
          onChange={(v) => saveNotifs({ ...notifs, announcements: v })}
        />
        <ToggleRow
          label="Registration opens"
          description="When course registration window opens"
          checked={notifs.registrationOpen}
          onChange={(v) => saveNotifs({ ...notifs, registrationOpen: v })}
        />
        <ToggleRow
          label="Payment confirmations"
          description="Confirmation when M-Pesa payment is received"
          checked={notifs.paymentConfirm}
          onChange={(v) => saveNotifs({ ...notifs, paymentConfirm: v })}
        />
      </div>

      {/* Display preferences */}
      <div className="bg-white border border-gray-200 rounded-2xl p-5 mb-4">
        <h2 className="text-sm font-semibold text-gray-900 mb-1">
          Display
        </h2>
        <p className="text-xs text-gray-400 mb-3">
          Customise how the portal looks
        </p>
        <ToggleRow
          label="Dark mode"
          description="Coming soon — not yet available"
          checked={prefs.darkMode}
          onChange={(v) => savePrefs({ ...prefs, darkMode: v })}
        />
        <ToggleRow
          label="Compact sidebar"
          description="Show icons only in the navigation sidebar"
          checked={prefs.compactSidebar}
          onChange={(v) => savePrefs({ ...prefs, compactSidebar: v })}
        />
      </div>

      {/* About */}
      <div className="bg-white border border-gray-200 rounded-2xl p-5">
        <h2 className="text-sm font-semibold text-gray-900 mb-3">About</h2>
        <div className="space-y-2 text-sm text-gray-500">
          <div className="flex justify-between">
            <span>Portal version</span>
            <span className="font-mono text-xs">1.0.0</span>
          </div>
          <div className="flex justify-between">
            <span>AI engine</span>
            <span className="font-mono text-xs">Gemini 2.5 Pro</span>
          </div>
          <div className="flex justify-between">
            <span>Institution</span>
            <span>USIU-Africa</span>
          </div>
          <div className="flex justify-between">
            <span>Support</span>
            <
            href="mailto:ict@usiu.ac.ke"
              className="text-usiu-navy hover:underline"
            
              ict@usiu.ac.ke
              </a>
          </div>
        </div>
      </div>

      {/* Sign out confirmation modal */}
      {confirmSignOut && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center px-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 text-center">
            <div className="text-3xl mb-3">👋</div>
            <h3 className="text-base font-semibold text-gray-900 mb-2">
              Sign out?
            </h3>
            <p className="text-sm text-gray-500 mb-5">
              You will be taken back to the login page.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmSignOut(false)}
                className="flex-1 border border-gray-200 rounded-xl py-2.5 text-sm text-gray-600 hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSignOut}
                className="flex-1 bg-red-600 text-white rounded-xl py-2.5 text-sm font-medium hover:bg-red-700 transition"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}