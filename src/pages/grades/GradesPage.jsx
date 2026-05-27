import { useState } from "react";
import { useGrades } from "../../hooks/useStudentData";
import { useAuth } from "../../context/AuthContext";
import {
  formatGPA,
  gradeColor,
  gradeToPoints,
  computeGPA,
} from "../../utils/formatters";
import GPAChart from "./GPAChart";
import AcademicInsights from "./AcademicInsights";
import Skeleton from "../../components/ui/Skeleton";

// Group grades by semester
function groupBySemester(grades) {
  return grades.reduce((acc, g) => {
    const key = g.semester ?? "Unknown semester";
    if (!acc[key]) acc[key] = [];
    acc[key].push(g);
    return acc;
  }, {});
}

// Build chart data from grouped grades
function buildChartData(grouped) {
  return Object.entries(grouped).map(([semester, grades]) => ({
    semester,
    gpa: computeGPA(grades) ?? 0,
  }));
}

function GradeBadge({ grade }) {
  return (
    <span
      className={`inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full ${gradeColor(grade)}`}>
      {grade ?? "Pending"}
    </span>
  );
}

function GPABar({ gpa }) {
  const pct = Math.min((gpa / 4.0) * 100, 100);
  const color =
    gpa >= 3.7
      ? "bg-green-500"
      : gpa >= 3.0
        ? "bg-blue-500"
        : gpa >= 2.0
          ? "bg-yellow-500"
          : "bg-red-500";

  return (
    <div className="flex items-center gap-2 mt-1">
      <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs text-gray-500 w-8 text-right">
        {formatGPA(gpa)}
      </span>
    </div>
  );
}

export default function GradesPage() {
  const { profile, user } = useAuth();
  const { data: grades, isLoading } = useGrades();
  const [activeSemester, setActiveSemester] = useState(null);

  const grouped = grades ? groupBySemester(grades) : {};
  const semesters = Object.keys(grouped).sort().reverse(); // newest first

  // Default active tab to most recent semester
  const currentSemester = activeSemester ?? semesters[0];
  const currentGrades = grouped[currentSemester] ?? [];
  const currentGPA = computeGPA(currentGrades);
  const cgpa = computeGPA(grades ?? []);
  const chartData = buildChartData(grouped);

  const totalCredits = (grades ?? []).reduce(
    (sum, g) => sum + (g.credits ?? 3),
    0,
  );

  async function handleTranscriptDownload() {
    if (!user?.uid) return;

    // Get your generateTranscript function URL from Firebase Console
    const functionUrl = `https://YOUR_REGION-YOUR_PROJECT_ID.cloudfunctions.net/generateTranscript?studentId=${user.uid}`;

    window.open(functionUrl, "_blank");
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Page header */}
      <div className="flex items-start justify-between mb-5">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Grades & GPA</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {profile?.programme ?? "Programme"} ·{" "}
            {profile?.yearOfStudy ? `Year ${profile.yearOfStudy}` : ""}
          </p>
        </div>
        <button
          onClick={handleTranscriptDownload}
          className="flex items-center gap-2 text-sm font-medium text-usiu-navy border border-usiu-navy rounded-xl px-4 py-2 hover:bg-blue-50 transition">
          <span>⬇</span> Transcript
        </button>
      </div>

      {/* Summary tiles */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        <div className="bg-white border border-gray-200 rounded-2xl p-4">
          {isLoading ? (
            <Skeleton className="h-8 w-16 mb-1" />
          ) : (
            <p className="text-2xl font-semibold text-gray-900">
              {formatGPA(cgpa)}
            </p>
          )}
          <p className="text-xs text-gray-500 mt-0.5">Cumulative GPA</p>
          {!isLoading && cgpa && <GPABar gpa={cgpa} />}
        </div>
        <div className="bg-white border border-gray-200 rounded-2xl p-4">
          {isLoading ? (
            <Skeleton className="h-8 w-16 mb-1" />
          ) : (
            <p className="text-2xl font-semibold text-gray-900">
              {formatGPA(currentGPA)}
            </p>
          )}
          <p className="text-xs text-gray-500 mt-0.5">Semester GPA</p>
          {!isLoading && currentGPA && <GPABar gpa={currentGPA} />}
        </div>
        <div className="bg-white border border-gray-200 rounded-2xl p-4">
          {isLoading ? (
            <Skeleton className="h-8 w-12 mb-1" />
          ) : (
            <p className="text-2xl font-semibold text-gray-900">
              {totalCredits}
            </p>
          )}
          <p className="text-xs text-gray-500 mt-0.5">Credits completed</p>
        </div>
      </div>

      {/* AI insight */}
      {!isLoading && grades && grades.length > 0 && (
        <div className="mb-5">
          <AcademicInsights grades={currentGrades} />
        </div>
      )}

      {/* GPA trend chart */}
      {!isLoading && chartData.length > 1 && (
        <div className="bg-white border border-gray-200 rounded-2xl p-4 mb-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-3">
            GPA trend
          </h2>
          <GPAChart data={chartData} />
        </div>
      )}

      {/* Semester tabs */}
      {!isLoading && semesters.length > 0 && (
        <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
          {semesters.map((sem) => (
            <button
              key={sem}
              onClick={() => setActiveSemester(sem)}
              className={`flex-shrink-0 text-xs font-medium px-4 py-2 rounded-full border transition ${
                currentSemester === sem
                  ? "bg-usiu-navy text-white border-usiu-navy"
                  : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
              }`}>
              {sem}
            </button>
          ))}
        </div>
      )}

      {/* Grades table */}
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-900">
            {currentSemester ?? "Results"}
          </h2>
          {currentGPA && (
            <span className="text-xs text-gray-500">
              Semester GPA: <strong>{formatGPA(currentGPA)}</strong>
            </span>
          )}
        </div>

        {isLoading ? (
          <div className="p-4 space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : currentGrades.length === 0 ? (
          <div className="px-4 py-10 text-center text-sm text-gray-400">
            No grades recorded for this semester yet.
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-400 border-b border-gray-100">
                <th className="px-4 py-2.5 font-medium">Code</th>
                <th className="px-4 py-2.5 font-medium">Unit</th>
                <th className="px-4 py-2.5 font-medium text-center">Credits</th>
                <th className="px-4 py-2.5 font-medium text-center">Grade</th>
                <th className="px-4 py-2.5 font-medium text-center">Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {currentGrades.map((g) => (
                <tr key={g.id} className="hover:bg-gray-50 transition">
                  <td className="px-4 py-3 font-mono text-xs text-gray-500">
                    {g.unitCode}
                  </td>
                  <td className="px-4 py-3 text-gray-800">{g.unitName}</td>
                  <td className="px-4 py-3 text-center text-gray-500">
                    {g.credits ?? 3}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <GradeBadge grade={g.grade} />
                  </td>
                  <td className="px-4 py-3 text-center text-gray-500">
                    {gradeToPoints(g.grade) ?? "—"}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-gray-200 bg-gray-50">
                <td
                  colSpan={2}
                  className="px-4 py-2.5 text-xs text-gray-500 font-medium">
                  {currentGrades.length} unit
                  {currentGrades.length !== 1 ? "s" : ""}
                </td>
                <td className="px-4 py-2.5 text-center text-xs text-gray-500 font-medium">
                  {currentGrades.reduce((s, g) => s + (g.credits ?? 3), 0)}
                </td>
                <td className="px-4 py-2.5 text-center text-xs font-semibold text-usiu-navy">
                  GPA {formatGPA(currentGPA)}
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        )}
      </div>

      {/* Empty state */}
      {!isLoading && (!grades || grades.length === 0) && (
        <div className="bg-white border border-gray-200 rounded-2xl px-4 py-12 text-center mt-4">
          <p className="text-gray-400 text-sm">
            No grades found. Make sure your student ID is linked in Firestore.
          </p>
        </div>
      )}
    </div>
  );
}
