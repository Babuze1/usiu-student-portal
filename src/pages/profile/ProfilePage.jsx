import { useMemo } from "react";
import { useAuth } from "../../context/AuthContext";
import { useGrades } from "../../hooks/useStudentData";
import Skeleton from "../../components/ui/Skeleton";
import { ROUTES } from "../../utils/routes";
import { useNavigate } from "react-router-dom";

const GRADE_POINTS = {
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

function initials(name) {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function formatDate(dateStr) {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-KE", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function ProfilePage() {
  const { profile, user } = useAuth();
  const { data: grades, isLoading: gradesLoading } = useGrades();
  const navigate = useNavigate();
  const isAdmin = profile?.role === "admin";

  const gpa = useMemo(() => {
    if (!grades?.length) return null;
    const sum = grades.reduce((acc, g) => acc + (GRADE_POINTS[g.grade] ?? 0), 0);
    return (sum / grades.length).toFixed(2);
  }, [grades]);

  const totalCredits = useMemo(() => {
    if (!grades?.length) return 0;
    return grades.reduce((acc, g) => acc + (g.credits ?? 3), 0);
  }, [grades]);

  const memberSince = useMemo(() => {
    return user?.created_at
      ? formatDate(user.created_at)
      : profile?.created_at
        ? formatDate(profile.created_at)
        : null;
  }, [user, profile]);

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Header card */}
      <div className="bg-white border border-gray-200 rounded-2xl p-5 flex flex-col sm:flex-row items-center gap-4">
        {/* Avatar */}
        <div className="w-20 h-20 rounded-full bg-usiu-navy flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
          {initials(profile?.display_name)}
        </div>

        <div className="flex-1 text-center sm:text-left">
          <h1 className="text-xl font-semibold text-gray-900">
            {profile?.display_name ?? "Student"}
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {profile?.email ?? user?.email}
          </p>
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-2">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-usiu-navy capitalize">
              {profile?.role ?? "student"}
            </span>
            {profile?.programme && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                {profile.programme}
              </span>
            )}
            {profile?.year_of_study && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                Year {profile.year_of_study}
              </span>
            )}
          </div>
        </div>

        {isAdmin && (
          <button
            onClick={() => navigate(ROUTES.SETTINGS)}
            className="px-4 py-2 text-sm font-medium text-usiu-navy border border-usiu-navy rounded-lg hover:bg-blue-50 transition flex-shrink-0">
            Edit Profile
          </button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard label="GPA" value={gradesLoading ? null : gpa} loading={gradesLoading} />
        <StatCard label="Units Completed" value={grades?.length ?? 0} loading={gradesLoading} />
        <StatCard label="Credits Earned" value={totalCredits} loading={gradesLoading} />
        <StatCard label="Year of Study" value={profile?.year_of_study ?? "—"} loading={false} />
      </div>

      {/* Details */}
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
        <h2 className="text-sm font-semibold text-gray-900 px-5 py-3 border-b border-gray-100">
          Personal Information
        </h2>
        <dl className="divide-y divide-gray-100">
          <DetailRow label="Full Name" value={profile?.display_name} />
          <DetailRow label="Email Address" value={profile?.email} />
          <DetailRow label="Student ID" value={profile?.student_id} />
          <DetailRow label="Programme" value={profile?.programme} />
          <DetailRow label="Year of Study" value={profile?.year_of_study ? `Year ${profile.year_of_study}` : null} />
          <DetailRow label="Role" value={profile?.role} capitalize />
          <DetailRow label="Member Since" value={memberSince} />
        </dl>
      </div>
    </div>
  );
}

function StatCard({ label, value, loading }) {
  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-4">
      <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">{label}</p>
      {loading ? (
        <Skeleton className="h-7 w-12 mt-2" />
      ) : (
        <p className="text-2xl font-semibold text-gray-900 mt-1">
          {value ?? "—"}
        </p>
      )}
    </div>
  );
}

function DetailRow({ label, value, capitalize }) {
  return (
    <div className="flex items-center justify-between px-5 py-3">
      <dt className="text-sm text-gray-500">{label}</dt>
      <dd className={`text-sm font-medium text-gray-900 ${capitalize ? "capitalize" : ""}`}>
        {value || "—"}
      </dd>
    </div>
  );
}
