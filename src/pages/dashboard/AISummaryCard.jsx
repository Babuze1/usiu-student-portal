import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);

export default function AISummaryCard({ grades, fees, deadlines }) {
  const { profile } = useAuth();
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    // Cache in sessionStorage — only fetch once per session
    const cached = sessionStorage.getItem("ai_daily_summary");
    if (cached) {
      setSummary(cached);
      setLoading(false);
      return;
    }

    async function fetchSummary() {
      try {
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-pro" });

        const feeBalance = fees ? fees.totalFees - fees.amountPaid : null;

        const upcomingDeadline = deadlines?.[0];

        const prompt = `
You are the USIU-Africa student portal assistant.
Student: ${profile?.displayName ?? "Student"}
Programme: ${profile?.programme ?? "Unknown"}
Year of study: ${profile?.yearOfStudy ?? "Unknown"}
Fee balance: ${feeBalance != null ? `KES ${feeBalance.toLocaleString()}` : "Unknown"}
Number of enrolled units this semester: ${grades?.length ?? 0}
Next deadline: ${
          upcomingDeadline
            ? `${upcomingDeadline.title} due ${new Date(upcomingDeadline.dueDate?.toMillis()).toDateString()}`
            : "None recorded"
        }

Write a friendly 2-sentence "What to do today" summary for this student.
Be specific, practical, and encouraging. Do not use bullet points.
Do not mention things you don't have data for.
`.trim();

        const result = await model.generateContent(prompt);
        const text = result.response.text();
        setSummary(text);
        sessionStorage.setItem("ai_daily_summary", text);
      } catch (err) {
        console.error("Gemini summary error:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    }

    // Only fetch when data is ready
    if (profile) fetchSummary();
  }, [profile, grades, fees, deadlines]);

  if (error) return null;

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 mb-5">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-base">✨</span>
        <p className="text-xs font-semibold text-blue-700 uppercase tracking-wide">
          Gemini · Today's summary
        </p>
      </div>
      {loading ? (
        <div className="space-y-2">
          <div className="h-3 bg-blue-200 animate-pulse rounded-full w-full" />
          <div className="h-3 bg-blue-200 animate-pulse rounded-full w-4/5" />
        </div>
      ) : (
        <p className="text-sm text-blue-900 leading-relaxed">{summary}</p>
      )}
    </div>
  );
}
