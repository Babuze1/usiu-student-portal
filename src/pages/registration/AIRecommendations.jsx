/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from "react";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { useAuth } from "../../context/AuthContext";

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);

export default function AIRecommendations({ availableUnits, registeredCodes }) {
  const { profile } = useAuth();
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!availableUnits || availableUnits.length === 0) {
      setLoading(false);
      return;
    }

    const cacheKey = `ai_registration_recs_${profile?.uid}`;
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) {
      try {
        setRecommendations(JSON.parse(cached));
      } catch {
        // ignore parse error
      }
      setLoading(false);
      return;
    }

    async function fetchRecommendations() {
      try {
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        const unitList = availableUnits
          .map((u) => `${u.code}: ${u.name} (${u.credits ?? 3} credits, Level ${u.level ?? "300"})`)
          .join("\n");

        const alreadyRegistered = registeredCodes.join(", ") || "None";

        const prompt = `
You are an academic advisor at USIU-Africa.
Student programme: ${profile?.programme ?? "Unknown"}
Year of study: ${profile?.yearOfStudy ?? "Unknown"}
Already registered units: ${alreadyRegistered}

Available units to register:
${unitList}

Recommend exactly 3 units the student should register for next semester.
Reply ONLY with a valid JSON array — no markdown, no explanation, no backticks.
Format: [{"code":"CIT3100","reason":"Short reason under 12 words"},...]
`.trim();

        const result = await model.generateContent(prompt);
        let text = result.response.text().trim();

        // Strip any accidental markdown fences
        text = text.replace(/```json|```/g, "").trim();

        const parsed = JSON.parse(text);
        setRecommendations(parsed);
        sessionStorage.setItem(cacheKey, JSON.stringify(parsed));
      } catch (err) {
        console.error("Gemini recommendations error:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    }

    fetchRecommendations();
  }, [availableUnits, profile, registeredCodes]);

  if (error) return null;

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 mb-5">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-base">✨</span>
        <p className="text-xs font-semibold text-blue-700 uppercase tracking-wide">
          Gemini · Recommended for you
        </p>
      </div>

      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-4 bg-blue-200 animate-pulse rounded-full w-full" />
          ))}
        </div>
      ) : recommendations.length === 0 ? null : (
        <div className="flex flex-wrap gap-2">
          {recommendations.map((rec) => (
            <div
              key={rec.code}
              className="bg-white border border-blue-200 rounded-xl px-3 py-2"
            >
              <p className="text-xs font-semibold text-usiu-navy">{rec.code}</p>
              <p className="text-xs text-gray-500 mt-0.5">{rec.reason}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}