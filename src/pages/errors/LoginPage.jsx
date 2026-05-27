import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { signInWithGoogle, signInWithStudentId } from "../../firebase/auth";

export default function LoginPage() {
  const navigate = useNavigate();
  const [studentId, setStudentId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  async function handleGoogleLogin() {
    setError("");
    setLoading(true);
    try {
      await signInWithGoogle();
      navigate("/dashboard");
    } catch (err) {
      setError(
        "Google sign-in failed. Make sure you use your @usiu.ac.ke account.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleStudentLogin(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await signInWithStudentId(studentId, password);
      navigate("/dashboard");
    } catch (err) {
      setError(
        "Invalid student ID or password. Try again or reset your password.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo + header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-usiu-navy rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-white text-2xl font-bold">U</span>
          </div>
          <h1 className="text-2xl font-semibold text-gray-900">USIU-Africa</h1>
          <p className="text-gray-500 text-sm mt-1">Student Portal</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
          {/* Error message */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3 mb-6">
              {error}
            </div>
          )}

          {/* Reset sent message */}
          {resetSent && (
            <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-lg px-4 py-3 mb-6">
              Password reset email sent. Check your student email inbox.
            </div>
          )}

          {/* Google SSO */}
          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 border border-gray-300 rounded-xl py-3 px-4 text-sm font-medium text-gray-700 hover:bg-gray-50 transition disabled:opacity-50 mb-6">
            <svg width="18" height="18" viewBox="0 0 48 48">
              <path
                fill="#EA4335"
                d="M24 9.5c3.1 0 5.9 1.1 8.1 2.9l6-6C34.5 3.1 29.5 1 24 1 14.8 1 7 6.7 3.7 14.6l7 5.4C12.5 13.7 17.8 9.5 24 9.5z"
              />
              <path
                fill="#4285F4"
                d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h12.7c-.6 3-2.3 5.5-4.8 7.2l7.4 5.7c4.3-4 6.8-9.9 6.8-16.9z"
              />
              <path
                fill="#FBBC05"
                d="M10.7 28.6A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.8-4.6l-7-5.4A23.5 23.5 0 0 0 .5 24c0 3.8.9 7.4 2.5 10.6l7.7-6z"
              />
              <path
                fill="#34A853"
                d="M24 47c5.4 0 10-1.8 13.3-4.8l-7.4-5.7c-1.8 1.2-4.2 1.9-5.9 1.9-6.2 0-11.5-4.2-13.3-9.8l-7.7 6C7 41.3 14.8 47 24 47z"
              />
            </svg>
            Continue with Google (@usiu.ac.ke)
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3 mb-6">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-xs text-gray-400">
              or sign in with student ID
            </span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          {/* Student ID form */}
          <form onSubmit={handleStudentLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Student ID
              </label>
              <input
                type="text"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="e.g. USI-2021-0045"
                required
                className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-usiu-navy focus:ring-1 focus:ring-usiu-navy"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Your password"
                required
                className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-usiu-navy focus:ring-1 focus:ring-usiu-navy"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-usiu-navy text-white rounded-xl py-3 text-sm font-medium hover:bg-blue-950 transition disabled:opacity-50">
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>

          {/* Forgot password */}
          <p className="text-center text-xs text-gray-400 mt-4">
            Forgot your password?{" "}
            <button
              className="text-usiu-navy underline"
              onClick={async () => {
                if (!studentId) {
                  setError("Enter your student ID above first.");
                  return;
                }
                const { resetPassword } = await import("../../firebase/auth");
                await resetPassword(studentId);
                setResetSent(true);
              }}>
              Reset it
            </button>
          </p>
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          USIU-Africa · Nairobi, Kenya
        </p>
      </div>
    </div>
  );
}
