import { useState, useCallback } from "react";
import { sendMessage, sendMessageWithDocument } from "../services/geminiService";
import { useAuth } from "../context/AuthContext";
import { useGrades, useFees } from "./useStudentData";

export function useGemini() {
  const { profile }           = useAuth();
  const { data: grades }      = useGrades();
  const { data: fees }        = useFees();
  const [messages, setMessages] = useState([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError]     = useState(null);

  const sendChat = useCallback(
    async (text, documentBase64 = null, mimeType = null) => {
      if (!text.trim() || isStreaming) return;

      setError(null);

      // Add user message immediately
      const userMsg = { role: "user", text, id: Date.now() };
      setMessages((prev) => [...prev, userMsg]);

      // Add empty assistant message that will be streamed into
      const assistantId = Date.now() + 1;
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "", id: assistantId },
      ]);

      setIsStreaming(true);

      try {
        let stream;

        if (documentBase64 && mimeType) {
          stream = await sendMessageWithDocument(
            messages,
            text,
            documentBase64,
            mimeType,
            profile,
            grades,
            fees
          );
        } else {
          stream = await sendMessage(
            messages,
            text,
            profile,
            grades,
            fees
          );
        }

        // Stream tokens into the assistant message
        let fullText = "";
        for await (const chunk of stream) {
          const token = chunk.text();
          fullText += token;
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, text: fullText } : m
            )
          );
        }
      } catch (err) {
        console.error("Gemini error:", err);
        setError("Something went wrong. Please try again.");
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? { ...m, text: "Sorry, I ran into an error. Please try again." }
              : m
          )
        );
      } finally {
        setIsStreaming(false);
      }
    },
    [messages, isStreaming, profile, grades, fees]
  );

  function clearChat() {
    setMessages([]);
    setError(null);
  }

  return { messages, sendChat, isStreaming, error, clearChat };
}