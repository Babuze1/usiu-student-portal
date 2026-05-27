export function formatGPA(n) {
  if (n == null || isNaN(n)) return "—";
  return Number(n).toFixed(2);
}

export function formatKES(n) {
  if (n == null || isNaN(n)) return "—";
  return `KES ${Number(n).toLocaleString()}`;
}

export function formatDate(timestamp) {
  if (!timestamp) return "—";
  const ms = timestamp.toMillis ? timestamp.toMillis() : timestamp;
  return new Date(ms).toLocaleDateString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatShortDate(timestamp) {
  if (!timestamp) return "—";
  const ms = timestamp.toMillis ? timestamp.toMillis() : timestamp;
  return new Date(ms).toLocaleDateString("en-KE", {
    day: "numeric",
    month: "short",
  });
}

export function gradeToPoints(grade) {
  const map = {
    "A":  4.0, "A-": 3.7,
    "B+": 3.3, "B":  3.0, "B-": 2.7,
    "C+": 2.3, "C":  2.0, "C-": 1.7,
    "D+": 1.3, "D":  1.0,
    "F":  0.0,
  };
  return map[grade] ?? null;
}

export function computeGPA(gradesArray) {
  if (!gradesArray || gradesArray.length === 0) return null;
  const valid = gradesArray.filter((g) => gradeToPoints(g.grade) != null);
  if (valid.length === 0) return null;
  const totalPoints = valid.reduce((sum, g) => sum + gradeToPoints(g.grade) * (g.credits ?? 3), 0);
  const totalCredits = valid.reduce((sum, g) => sum + (g.credits ?? 3), 0);
  return totalCredits > 0 ? totalPoints / totalCredits : null;
}

export function gradeColor(grade) {
  if (!grade) return "bg-gray-100 text-gray-500";
  const p = gradeToPoints(grade);
  if (p == null)  return "bg-gray-100 text-gray-500";
  if (p >= 3.7)   return "bg-green-100 text-green-700";
  if (p >= 3.0)   return "bg-blue-100 text-blue-700";
  if (p >= 2.0)   return "bg-yellow-100 text-yellow-700";
  return "bg-red-100 text-red-600";
}