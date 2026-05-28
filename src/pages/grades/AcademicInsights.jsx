/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from "react";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { useAuth } from "../../context/AuthContext";
import { computeGPA } from "../../utils/formatters";

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);

export default function AcademicInsights({ grades }) {
  const { profile } = useAuth();
  const [insight, setInsight] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!grades || grades.length === 0) {
      setLoading(false);
      return;
    }

    const cacheKey = `ai_academic_insight_${grades.map(g => g.id).join("_")}`;
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) {
      setInsight(cached);
      setLoading(false);
      return;
    }

    async function fetchInsight() {
      try {
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        const gradeList = grades
          .map((g) => `${g.unitCode} (${g.unitName}): ${g.grade ?? "Pending"}`)
          .join("\n");

        const gpa = computeGPA(grades);

        const prompt = `
You are an academic advisor at USIU-Africa.
Student: ${profile?.displayName ?? "Student"}
Programme: ${profile?.programme ?? "Unknown"}
Year: ${profile?.yearOfStudy ?? "Unknown"}
Current semester GPA: ${gpa ? gpa.toFixed(2) : "Unknown"}

Grades this semester:
${gradeList}

Write 2 short, specific, encouraging sentences of academic feedback.
Identify one strength and one area to improve based on the grades.
Do not use bullet points. Do not repeat the grades back.
`.trim();

        const result = await model.generateContent(prompt);
        const text = result.response.text();
        setInsight(text);
        sessionStorage.setItem(cacheKey, text);
      } catch (err) {
        console.error("Gemini insight error:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    }

    fetchInsight();
  }, [grades, profile]);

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