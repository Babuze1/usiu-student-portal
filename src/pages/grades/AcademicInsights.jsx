import { useEffect, useState } from "react";
import { computeGPA } from "../../utils/formatters";

const ENDPOINT = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/academic-insight`;

export default function AcademicInsights({ grades }) {
  const [insight, setInsight] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!grades || grades.length === 0) return;
    const cacheKey = `ai_academic_insight_${grades.map((g) => g.id).join("_")}`;
    if (sessionStorage.getItem(cacheKey)) {
      setInsight(sessionStorage.getItem(cacheKey));
      setLoading(false);
      return;
    }
    let cancelled = false;
    async function fetchInsight() {
      try {
        const gpa = computeGPA(grades);
        const res = await fetch(ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ grades, gpa }),
        });
        if (!res.ok) throw new Error(`status ${res.status}`);
        const { text } = await res.json();
        if (cancelled) return;
        setInsight(text);
        sessionStorage.setItem(cacheKey, text);
      } catch (err) {
        if (!cancelled) setError(true);
        console.error("Insight error:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchInsight();
    return () => {
      cancelled = true;
    };
  }, [grades]);

  if (error || (!loading && !insight)) return null;

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-base">✨</span>
        <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide">
          Gemini · Academic insight
        </p>
      </div>
      {loading ? (
        <div className="space-y-2">
          <div className="h-3 bg-amber-200 animate-pulse rounded-full w-full" />
          <div className="h-3 bg-amber-200 animate-pulse rounded-full w-3/4" />
        </div>
      ) : (
        <p className="text-sm text-amber-900 leading-relaxed">{insight}</p>
      )}
    </div>
  );
}
