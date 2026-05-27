import { useNavigate } from "react-router-dom";

export default function UnauthorizedPage() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4">
      <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mb-4">
        <span className="text-red-600 text-2xl">⛔</span>
      </div>
      <h1 className="text-xl font-semibold text-gray-900 mb-2">
        Access denied
      </h1>
      <p className="text-sm text-gray-500 text-center max-w-xs mb-6">
        You don't have permission to view this page. Contact the registry if you
        think this is an error.
      </p>
      <button
        onClick={() => navigate("/dashboard")}
        className="bg-usiu-navy text-white px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-blue-950 transition">
        Back to dashboard
      </button>
    </div>
  );
}
