import { useNavigate } from "react-router-dom";

export default function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4">
      <h1 className="text-6xl font-bold text-usiu-navy mb-4">404</h1>
      <p className="text-gray-500 text-sm text-center max-w-xs mb-6">
        This page doesn't exist. Double-check the URL or go back to the portal.
      </p>
      <button
        onClick={() => navigate("/dashboard")}
        className="bg-usiu-navy text-white px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-blue-950 transition">
        Back to dashboard
      </button>
    </div>
  );
}
