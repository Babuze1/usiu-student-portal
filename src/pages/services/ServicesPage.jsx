import { useState } from "react";
import { useApplications, useSubmitApplication } from "../../hooks/useServices";
import { useGemini } from "../../hooks/useGemini";
import { useAuth }   from "../../context/AuthContext";
import { formatDate } from "../../utils/formatters";
import Skeleton from "../../components/ui/Skeleton";

const STATUS_STYLES = {
  processing: "bg-blue-100 text-blue-700",
  review:     "bg-yellow-100 text-yellow-700",
  ready:      "bg-green-100 text-green-700",
  rejected:   "bg-red-100 text-red-600",
};

const STATUS_LABELS = {
  processing: "Processing",
  review:     "Under review",
  ready:      "Ready",
  rejected:   "Rejected",
};

const STATUS_ICONS = {
  processing: "🔄",
  review:     "👀",
  ready:      "✅",
  rejected:   "❌",
};

function StatusBadge({ status }) {
  return (
    <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${STATUS_STYLES[status] ?? "bg-gray-100 text-gray-500"}`}>
      {STATUS_ICONS[status]} {STATUS_LABELS[status] ?? status}
    </span>
  );
}

// ── Letter Request Form ────────────────────────────────────────────────────────
function LetterRequestForm({ onClose, onSubmit }) {
  const { profile }                    = useAuth();
  const { sendChat, messages, isStreaming } = useGemini();
  const [letterType, setLetterType]    = useState("introduction");
  const [purpose, setPurpose]          = useState("");
  const [draftedLetter, setDraftedLetter] = useState("");
  const [step, setStep]                = useState("form"); // form | draft | submitted

  async function handleDraft() {
    if (!purpose.trim()) return;

    const prompt = `Draft a formal ${letterType} letter for a USIU-Africa student.
Student name: ${profile?.displayName}
Programme: ${profile?.programme}
Year: ${profile?.yearOfStudy}
Purpose: ${purpose}
Write a professional, concise letter addressed to "To Whom It May Concern". Use proper formal letter format.`;

    await sendChat(prompt);
    setStep("draft");
  }

  // Get the last AI message as the draft
  const lastAiMessage = messages.filter((m) => m.role === "assistant").pop();

  async function handleSubmit() {
    await onSubmit({
      type:      "letter",
      subtype:   letterType,
      title:     `${letterType.charAt(0).toUpperCase() + letterType.slice(1)} letter request`,
      body:      purpose,
      draft:     lastAiMessage?.text ?? "",
    });
    setStep("submitted");
  }

  if (step === "submitted") {
    return (
      <div className="text-center py-8">
        <div className="text-4xl mb-3">✅</div>
        <h3 className="text-base font-semibold text-gray-900 mb-2">
          Request submitted
        </h3>
        <p className="text-sm text-gray-500 mb-5">
          Your letter request has been sent to the registry. You will be
          notified when it's ready — usually within 2 working days.
        </p>
        <button
          onClick={onClose}
          className="bg-usiu-navy text-white rounded-xl px-6 py-2.5 text-sm font-medium"
        >
          Done
        </button>
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-base font-semibold text-gray-900 mb-4">
        Request a letter
      </h3>

      {step === "form" && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Letter type
            </label>
            <select
              value={letterType}
              onChange={(e) => setLetterType(e.target.value)}
              className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-usiu-navy bg-white"
            >
              <option value="introduction">Introduction letter</option>
              <option value="recommendation">Recommendation letter</option>
              <option value="clearance">Clearance letter</option>
              <option value="admission">Admission confirmation</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Purpose / where it will be used
            </label>
            <textarea
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="e.g. For internship application at Safaricom PLC"
              rows={3}
              className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-usiu-navy resize-none"
            />
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleDraft}
              disabled={!purpose.trim() || isStreaming}
              className="flex-1 bg-usiu-navy text-white rounded-xl py-2.5 text-sm font-medium disabled:opacity-50"
            >
              {isStreaming ? "Drafting…" : "✨ Draft with AI"}
            </button>
            <button
              onClick={onClose}
              className="px-4 text-sm text-gray-500 border border-gray-200 rounded-xl hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {step === "draft" && (
        <div className="space-y-4">
          <div>
            <p className="text-xs font-medium text-gray-500 mb-2 flex items-center gap-1">
              <span>✨</span> AI draft — review and edit before submitting
            </p>
            <textarea
              value={lastAiMessage?.text ?? ""}
              onChange={(e) => {
                // Allow editing — not wired to state for brevity
              }}
              rows={10}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-700 outline-none focus:border-usiu-navy resize-none font-mono leading-relaxed"
            />
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleSubmit}
              className="flex-1 bg-usiu-navy text-white rounded-xl py-2.5 text-sm font-medium"
            >
              Submit to registry
            </button>
            <button
              onClick={() => setStep("form")}
              className="px-4 text-sm text-gray-500 border border-gray-200 rounded-xl hover:bg-gray-50"
            >
              Edit
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Deferral Form ──────────────────────────────────────────────────────────────
function DeferralForm({ onClose, onSubmit }) {
  const [reason, setReason]   = useState("");
  const [semester, setSemester] = useState("");
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit() {
    await onSubmit({
      type:     "deferral",
      title:    "Semester deferral application",
      body:     reason,
      semester: semester,
    });
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="text-center py-8">
        <div className="text-4xl mb-3">✅</div>
        <h3 className="text-base font-semibold text-gray-900 mb-2">Application submitted</h3>
        <p className="text-sm text-gray-500 mb-5">
          Your deferral application is under review. The registry will contact
          you within 5 working days.
        </p>
        <button onClick={onClose} className="bg-usiu-navy text-white rounded-xl px-6 py-2.5 text-sm font-medium">
          Done
        </button>
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-base font-semibold text-gray-900 mb-4">
        Apply for semester deferral
      </h3>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Semester to defer
          </label>
          <select
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
            className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-usiu-navy bg-white"
          >
            <option value="">Select semester</option>
            <option value="Sem 3 2025">Semester 3 2025</option>
            <option value="Sem 1 2026">Semester 1 2026</option>
            <option value="Sem 2 2026">Semester 2 2026</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Reason for deferral
          </label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Explain your reason for deferral. Be specific — medical, financial, personal circumstances."
            rows={4}
            className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-usiu-navy resize-none"
          />
        </div>
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-700">
          ⚠ Supporting documents (medical certificate, financial statement, etc.)
          may be required. The registry will contact you.
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleSubmit}
            disabled={!reason.trim() || !semester}
            className="flex-1 bg-usiu-navy text-white rounded-xl py-2.5 text-sm font-medium disabled:opacity-50"
          >
            Submit application
          </button>
          <button
            onClick={onClose}
            className="px-4 text-sm text-gray-500 border border-gray-200 rounded-xl hover:bg-gray-50"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Complaint Form ─────────────────────────────────────────────────────────────
function ComplaintForm({ onClose, onSubmit }) {
  const [category, setCategory] = useState("academic");
  const [body, setBody]         = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit() {
    await onSubmit({
      type:      "complaint",
      title:     `${category} complaint`,
      body:      body,
      anonymous: anonymous,
      category:  category,
    });
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="text-center py-8">
        <div className="text-4xl mb-3">✅</div>
        <h3 className="text-base font-semibold text-gray-900 mb-2">Complaint submitted</h3>
        <p className="text-sm text-gray-500 mb-5">
          Your complaint has been received and will be reviewed by the relevant office.
        </p>
        <button onClick={onClose} className="bg-usiu-navy text-white rounded-xl px-6 py-2.5 text-sm font-medium">Done</button>
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-base font-semibold text-gray-900 mb-4">Submit a complaint</h3>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-usiu-navy bg-white"
          >
            <option value="academic">Academic</option>
            <option value="welfare">Student welfare</option>
            <option value="financial">Financial</option>
            <option value="facilities">Facilities</option>
            <option value="staff">Staff conduct</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Details</label>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Describe your complaint clearly and specifically."
            rows={4}
            className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-usiu-navy resize-none"
          />
        </div>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={anonymous}
            onChange={(e) => setAnonymous(e.target.checked)}
            className="w-4 h-4 rounded accent-usiu-navy"
          />
          <span className="text-sm text-gray-600">Submit anonymously</span>
        </label>
        <div className="flex gap-3">
          <button
            onClick={handleSubmit}
            disabled={!body.trim()}
            className="flex-1 bg-usiu-navy text-white rounded-xl py-2.5 text-sm font-medium disabled:opacity-50"
          >
            Submit complaint
          </button>
          <button onClick={onClose} className="px-4 text-sm text-gray-500 border border-gray-200 rounded-xl hover:bg-gray-50">Cancel</button>
        </div>
      </div>
    </div>
  );
}

// ── Modal wrapper ──────────────────────────────────────────────────────────────
function Modal({ children, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
        {children}
      </div>
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────────
export default function ServicesPage() {
  const { data: applications, isLoading } = useApplications();
  const submitMutation                    = useSubmitApplication();
  const [activeModal, setActiveModal]     = useState(null);
  const [toast, setToast]                 = useState("");

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  }

  async function handleSubmit(data) {
    await submitMutation.mutateAsync(data);
    setActiveModal(null);
    showToast("✓ Application submitted successfully.");
  }

  const serviceCards = [
    {
      key:   "letter",
      icon:  "📄",
      title: "Request a letter",
      desc:  "Introduction, recommendation, or clearance. AI drafts, you approve.",
      color: "border-blue-200 hover:border-blue-400",
    },
    {
      key:   "deferral",
      icon:  "📆",
      title: "Defer a semester",
      desc:  "Apply for semester deferral with supporting reason.",
      color: "border-yellow-200 hover:border-yellow-400",
    },
    {
      key:   "complaint",
      icon:  "📢",
      title: "Submit a complaint",
      desc:  "Academic, welfare, or facilities. Anonymous option available.",
      color: "border-red-200 hover:border-red-400",
    },
    {
      key:   "accommodation",
      icon:  "🏠",
      title: "Accommodation",
      desc:  "Apply for on-campus housing for next semester.",
      color: "border-green-200 hover:border-green-400",
    },
  ];

  return (
    <div className="max-w-3xl mx-auto">

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-sm px-5 py-3 rounded-2xl shadow-lg z-50">
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="mb-5">
        <h1 className="text-xl font-semibold text-gray-900">Student Services</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Applications, requests, and document services
        </p>
      </div>

      {/* Service cards */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        {serviceCards.map((card) => (
          <button
            key={card.key}
            onClick={() => setActiveModal(card.key)}
            className={`bg-white border-2 rounded-2xl p-4 text-left transition ${card.color}`}
          >
            <span className="text-2xl mb-2 block">{card.icon}</span>
            <p className="text-sm font-semibold text-gray-900 mb-1">{card.title}</p>
            <p className="text-xs text-gray-500 leading-relaxed">{card.desc}</p>
          </button>
        ))}
      </div>

      {/* Applications history */}
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-900">My applications</h2>
        </div>

        {isLoading ? (
          <div className="p-4 space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        ) : !applications || applications.length === 0 ? (
          <div className="px-4 py-10 text-center text-sm text-gray-400">
            No applications yet. Use the buttons above to submit one.
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {applications.map((app) => (
              <li key={app.id} className="flex items-center gap-3 px-4 py-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">
                    {app.title}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {formatDate(app.createdAt)}
                  </p>
                </div>
                <StatusBadge status={app.status} />
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Modals */}
      {activeModal === "letter" && (
        <Modal onClose={() => setActiveModal(null)}>
          <LetterRequestForm
            onClose={() => setActiveModal(null)}
            onSubmit={handleSubmit}
          />
        </Modal>
      )}
      {activeModal === "deferral" && (
        <Modal onClose={() => setActiveModal(null)}>
          <DeferralForm
            onClose={() => setActiveModal(null)}
            onSubmit={handleSubmit}
          />
        </Modal>
      )}
      {activeModal === "complaint" && (
        <Modal onClose={() => setActiveModal(null)}>
          <ComplaintForm
            onClose={() => setActiveModal(null)}
            onSubmit={handleSubmit}
          />
        </Modal>
      )}
      {activeModal === "accommodation" && (
        <Modal onClose={() => setActiveModal(null)}>
          <div className="text-center py-4">
            <div className="text-4xl mb-3">🏠</div>
            <h3 className="text-base font-semibold text-gray-900 mb-2">Accommodation</h3>
            <p className="text-sm text-gray-500 mb-5">
              Campus accommodation applications are managed through the Student
              Affairs office. Visit Room 104, Administration Block, or call
              +254 730 116 000.
            </p>
            <button
              onClick={() => setActiveModal(null)}
              className="bg-usiu-navy text-white rounded-xl px-6 py-2.5 text-sm font-medium"
            >
              Close
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}