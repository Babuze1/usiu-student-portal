import { useState, useRef, useEffect } from "react";
import { useGemini } from "../../hooks/useGemini";
import { useAuth }   from "../../context/AuthContext";

const SUGGESTED_PROMPTS = [
  "What is my current GPA and how can I improve it?",
  "When does registration for next semester open?",
  "How do I apply for a deferral?",
  "What are the requirements to graduate from my programme?",
  "Help me write an introduction letter for an internship.",
  "Summarise my academic performance this semester.",
];

function MessageBubble({ message }) {
  const isUser = message.role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"} mb-3`}>
      {!isUser && (
        <div className="w-7 h-7 rounded-full bg-usiu-navy flex items-center justify-center flex-shrink-0 mr-2 mt-1">
          <span className="text-white text-xs">✨</span>
        </div>
      )}
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
          isUser
            ? "bg-usiu-navy text-white rounded-br-sm"
            : "bg-white border border-gray-200 text-gray-800 rounded-bl-sm"
        }`}
      >
        {message.text === "" && !isUser ? (
          // Typing indicator while streaming
          <div className="flex gap-1 items-center py-1">
            <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
            <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
            <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
          </div>
        ) : (
          // Render text with basic markdown — bold and line breaks
          message.text.split("\n").map((line, i) => (
            <p key={i} className={i > 0 ? "mt-2" : ""}>
              {line.split(/\*\*(.*?)\*\*/g).map((part, j) =>
                j % 2 === 1
                  ? <strong key={j}>{part}</strong>
                  : part
              )}
            </p>
          ))
        )}
      </div>
      {isUser && (
        <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 ml-2 mt-1">
          <span className="text-blue-700 text-xs font-semibold">
            {/* First letter of display name */}
          </span>
        </div>
      )}
    </div>
  );
}

function DocumentUpload({ onUpload }) {
  const inputRef = useRef(null);

  function handleFile(e) {
    const file = e.target.files[0];
    if (!file) return;

    const validTypes = ["application/pdf", "image/jpeg", "image/png"];
    if (!validTypes.includes(file.type)) {
      alert("Only PDF, JPG, and PNG files are supported.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("File must be under 5MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result.split(",")[1];
      onUpload(base64, file.type, file.name);
    };
    reader.readAsDataURL(file);

    // Reset input
    e.target.value = "";
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png"
        onChange={handleFile}
        className="hidden"
      />
      <button
        onClick={() => inputRef.current?.click()}
        className="p-2 text-gray-400 hover:text-usiu-navy hover:bg-gray-100 rounded-xl transition"
        title="Upload PDF or image for Gemini to analyse"
        type="button"
      >
        <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
        </svg>
      </button>
    </>
  );
}

export default function AssistantPage() {
  const { profile }                          = useAuth();
  const { messages, sendChat, isStreaming, clearChat } = useGemini();
  const [input, setInput]                    = useState("");
  const [pendingDoc, setPendingDoc]          = useState(null);
  const bottomRef                            = useRef(null);
  const inputRef                             = useRef(null);

  // Auto scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  function handleUpload(base64, mimeType, fileName) {
    setPendingDoc({ base64, mimeType, fileName });
  }

  async function handleSend() {
    const text = input.trim();
    if (!text) return;

    setInput("");

    if (pendingDoc) {
      await sendChat(text, pendingDoc.base64, pendingDoc.mimeType);
      setPendingDoc(null);
    } else {
      await sendChat(text);
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  function handleSuggestedPrompt(prompt) {
    setInput(prompt);
    inputRef.current?.focus();
  }

  const showWelcome = messages.length === 0;

  return (
    <div className="max-w-3xl mx-auto flex flex-col h-[calc(100vh-7rem)]">

      {/* Header */}
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">AI Assistant</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Powered by Gemini 2.5 Pro · Knows your programme and grades
          </p>
        </div>
        {messages.length > 0 && (
          <button
            onClick={clearChat}
            className="text-xs text-gray-400 hover:text-gray-600 border border-gray-200 rounded-xl px-3 py-1.5 transition"
          >
            Clear chat
          </button>
        )}
      </div>

      {/* Chat area */}
      <div className="flex-1 overflow-y-auto bg-gray-50 rounded-2xl border border-gray-200 p-4 mb-3">

        {/* Welcome screen */}
        {showWelcome && (
          <div className="flex flex-col items-center justify-center h-full text-center px-4">
            <div className="w-14 h-14 bg-usiu-navy rounded-full flex items-center justify-center mb-4">
              <span className="text-2xl">✨</span>
            </div>
            <h2 className="text-base font-semibold text-gray-900 mb-1">
              Hello {profile?.displayName?.split(" ")[0] ?? "there"}!
            </h2>
            <p className="text-sm text-gray-500 mb-6 max-w-xs">
              I'm your USIU-Africa academic assistant. I know your programme,
              grades, and fees. Ask me anything.
            </p>

            {/* Suggested prompts */}
            <div className="flex flex-col gap-2 w-full max-w-sm">
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => handleSuggestedPrompt(prompt)}
                  className="text-left text-sm text-gray-600 bg-white border border-gray-200 rounded-xl px-4 py-2.5 hover:border-usiu-navy hover:text-usiu-navy transition"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Messages */}
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}

        <div ref={bottomRef} />
      </div>

      {/* Pending document badge */}
      {pendingDoc && (
        <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-xl px-3 py-2 mb-2 flex-shrink-0">
          <span className="text-blue-600 text-xs">📎</span>
          <span className="text-xs text-blue-700 flex-1 truncate">
            {pendingDoc.fileName}
          </span>
          <button
            onClick={() => setPendingDoc(null)}
            className="text-blue-400 hover:text-blue-600 text-xs"
          >
            ✕
          </button>
        </div>
      )}

      {/* Input area */}
      <div className="flex items-end gap-2 flex-shrink-0">
        <div className="flex-1 bg-white border border-gray-200 rounded-2xl flex items-end gap-1 px-3 py-2 focus-within:border-usiu-navy focus-within:ring-1 focus-within:ring-usiu-navy transition">
          <DocumentUpload onUpload={handleUpload} />
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              pendingDoc
                ? "Ask Gemini about this document…"
                : "Ask about units, deadlines, policies…"
            }
            rows={1}
            className="flex-1 text-sm text-gray-800 outline-none resize-none bg-transparent placeholder-gray-400 max-h-32 py-1"
            style={{ fieldSizing: "content" }}
            disabled={isStreaming}
          />
        </div>
        <button
          onClick={handleSend}
          disabled={!input.trim() || isStreaming}
          className="w-10 h-10 bg-usiu-navy text-white rounded-2xl flex items-center justify-center hover:bg-blue-950 transition disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
        >
          {isStreaming ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          )}
        </button>
      </div>

      <p className="text-center text-xs text-gray-400 mt-2 flex-shrink-0">
        Press Enter to send · Shift+Enter for new line · Attach PDF or image with 📎
      </p>
    </div>
  );
}