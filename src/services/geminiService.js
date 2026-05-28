import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);

export function buildSystemPrompt(profile, grades, fees) {
  const balance = fees ? fees.totalFees - fees.amountPaid : null;

  return `
You are the official academic assistant for USIU-Africa (United States International University Africa) in Nairobi, Kenya.
You are embedded inside the USIU student portal.

Student context:
- Name: ${profile?.displayName ?? "Student"}
- Programme: ${profile?.programme ?? "Unknown"}
- Year of study: ${profile?.yearOfStudy ?? "Unknown"}
- Student ID: ${profile?.studentId ?? "Unknown"}
- Fee balance: ${balance != null ? `KES ${balance.toLocaleString()}` : "Unknown"}
- Units enrolled this semester: ${grades?.length ?? 0}

Your role:
- Answer questions about USIU academic policies, deadlines, registration, fees, and student life
- Help students understand their grades and GPA
- Give study advice specific to their programme and year
- Help draft letters and applications
- Summarise uploaded documents like past papers or syllabi
- Be encouraging, concise, and specific to USIU-Africa

Rules:
- Never make up specific dates, fees, or policy details you are not sure about
- If unsure, tell the student to confirm with the relevant USIU office
- Keep responses under 200 words unless the student asks for detail
- Do not use excessive bullet points — write naturally
- Always refer to the university as USIU-Africa
`.trim();
}

export async function sendMessage(history, newMessage, profile, grades, fees) {
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  const systemPrompt = buildSystemPrompt(profile, grades, fees);

  // Build the chat history for Gemini
  const chat = model.startChat({
    history: [
      {
        role: "user",
        parts: [{ text: systemPrompt }],
      },
      {
        role: "model",
        parts: [{ text: `Understood. I am the USIU-Africa academic assistant for ${profile?.displayName ?? "this student"}. How can I help you today?` }],
      },
      ...history.map((msg) => ({
        role: msg.role === "user" ? "user" : "model",
        parts: [{ text: msg.text }],
      })),
    ],
  });

  const result = await chat.sendMessageStream(newMessage);
  return result.stream;
}

export async function sendMessageWithDocument(
  history,
  newMessage,
  documentBase64,
  mimeType,
  profile,
  grades,
  fees
) {
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
  const systemPrompt = buildSystemPrompt(profile, grades, fees);

  const chat = model.startChat({
    history: [
      {
        role: "user",
        parts: [{ text: systemPrompt }],
      },
      {
        role: "model",
        parts: [{ text: `Understood. I am ready to help ${profile?.displayName ?? "you"} with any documents or questions.` }],
      },
      ...history.map((msg) => ({
        role: msg.role === "user" ? "user" : "model",
        parts: [{ text: msg.text }],
      })),
    ],
  });

  const result = await chat.sendMessageStream([
    {
      inlineData: {
        data:     documentBase64,
        mimeType: mimeType,
      },
    },
    { text: newMessage },
  ]);

  return result.stream;
}