import { useState } from "react";
import { useFees } from "../../hooks/useStudentData";
import { useAuth } from "../../context/AuthContext";
import { formatKES, formatDate } from "../../utils/formatters";
import Skeleton from "../../components/ui/Skeleton";

function StatusBadge({ paid }) {
  return paid ? (
    <span className="text-xs font-medium bg-green-100 text-green-700 px-2.5 py-0.5 rounded-full">
      Paid
    </span>
  ) : (
    <span className="text-xs font-medium bg-red-100 text-red-600 px-2.5 py-0.5 rounded-full">
      Outstanding
    </span>
  );
}

function PaymentRow({ label, amount, paid }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
      <span className="text-sm text-gray-600">{label}</span>
      <div className="flex items-center gap-3">
        <span className="text-sm font-medium text-gray-900">
          {formatKES(amount)}
        </span>
        <StatusBadge paid={paid} />
      </div>
    </div>
  );
}

function MpesaModal({ balance, onClose, studentId, userUid }) {
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function handlePay() {
    if (!phone || phone.length < 10) {
      setError("Enter a valid Safaricom number e.g. 0712345678");
      return;
    }
    setError("");
    setLoading(true);

    try {
      const functionUrl =
        import.meta.env.VITE_MPESA_STKPUSH_URL ??
        "https://YOUR_REGION-YOUR_PROJECT_ID.cloudfunctions.net/mpesaSTKPush";

      const res = await fetch(functionUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: phone,
          amount: balance,
          studentId: studentId ?? userUid,
        }),
      });

      const data = await res.json();

      if (data.success) {
        setSent(true);
      } else {
        setError("Payment request failed. Try again.");
      }
    } catch {
      setError("Could not reach payment server. Check your connection.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
        {sent ? (
          <div className="text-center">
            <div className="text-4xl mb-3">📱</div>
            <h3 className="text-base font-semibold text-gray-900 mb-2">
              Check your phone
            </h3>
            <p className="text-sm text-gray-500 mb-5">
              An M-Pesa STK Push has been sent to <strong>{phone}</strong>.
              Enter your PIN to complete the payment of{" "}
              <strong>{formatKES(balance)}</strong>.
            </p>
            <button
              onClick={onClose}
              className="w-full bg-usiu-navy text-white rounded-xl py-3 text-sm font-medium">
              Done
            </button>
          </div>
        ) : (
          <>
            <h3 className="text-base font-semibold text-gray-900 mb-1">
              Pay via M-Pesa
            </h3>
            <p className="text-sm text-gray-500 mb-5">
              Amount: <strong>{formatKES(balance)}</strong>
            </p>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-xs rounded-lg px-3 py-2 mb-4">
                {error}
              </div>
            )}

            <label className="block text-sm font-medium text-gray-700 mb-1">
              Safaricom phone number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0712 345 678"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-usiu-navy focus:ring-1 focus:ring-usiu-navy mb-4"
            />

            <button
              onClick={handlePay}
              disabled={loading}
              className="w-full bg-green-600 text-white rounded-xl py-3 text-sm font-semibold hover:bg-green-700 transition disabled:opacity-50 mb-3">
              {loading ? "Sending request…" : "Send M-Pesa request"}
            </button>
            <button
              onClick={onClose}
              className="w-full text-sm text-gray-400 hover:text-gray-600 transition py-1">
              Cancel
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default function FeesPage() {
  const { profile, user } = useAuth();
  const { data: fees, isLoading } = useFees();
  const [showMpesa, setShowMpesa] = useState(false);

  const balance = fees ? fees.totalFees - fees.amountPaid : 0;
  const paidPercent = fees
    ? Math.min(Math.round((fees.amountPaid / fees.totalFees) * 100), 100)
    : 0;

  const lineItems = fees?.lineItems ?? [
    { label: "Tuition fees", amount: fees?.tuition ?? 120000 },
    { label: "Student activity levy", amount: fees?.activityLevy ?? 5000 },
    { label: "Library fee", amount: fees?.libraryFee ?? 3000 },
    { label: "ICT levy", amount: fees?.ictLevy ?? 2000 },
  ];

  const paymentHistory = fees?.payments ?? [];

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-5">
        <h1 className="text-xl font-semibold text-gray-900">Fees & Payments</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Academic Year 2024/25 · Semester 2
        </p>
      </div>

      {/* Balance card */}
      <div
        className={`rounded-2xl p-5 mb-5 ${
          balance > 0
            ? "bg-red-50 border border-red-200"
            : "bg-green-50 border border-green-200"
        }`}>
        {isLoading ? (
          <Skeleton className="h-10 w-40 mb-2" />
        ) : (
          <>
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">
              {balance > 0 ? "Amount due" : "All clear"}
            </p>
            <p
              className={`text-3xl font-bold mb-1 ${
                balance > 0 ? "text-red-600" : "text-green-600"
              }`}>
              {formatKES(balance)}
            </p>
            {fees?.dueDate && (
              <p className="text-xs text-gray-500">
                Due by {formatDate(fees.dueDate)}
              </p>
            )}

            {/* Progress bar */}
            <div className="mt-4">
              <div className="flex justify-between text-xs text-gray-500 mb-1">
                <span>Paid: {formatKES(fees?.amountPaid ?? 0)}</span>
                <span>Total: {formatKES(fees?.totalFees ?? 0)}</span>
              </div>
              <div className="h-2 bg-white/60 rounded-full overflow-hidden">
                <div
                  className="h-full bg-green-500 rounded-full transition-all duration-700"
                  style={{ width: `${paidPercent}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">{paidPercent}% paid</p>
            </div>

            {balance > 0 && (
              <button
                onClick={() => setShowMpesa(true)}
                className="mt-4 flex items-center gap-2 bg-green-600 text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-green-700 transition">
                <span>📱</span> Pay with M-Pesa
              </button>
            )}
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Fee breakdown */}
        <div className="bg-white border border-gray-200 rounded-2xl p-4">
          <h2 className="text-sm font-semibold text-gray-900 mb-3">
            Fee breakdown
          </h2>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-8 w-full" />
              ))}
            </div>
          ) : (
            <>
              {lineItems.map((item, i) => (
                <PaymentRow
                  key={i}
                  label={item.label}
                  amount={item.amount}
                  paid={fees?.amountPaid >= fees?.totalFees}
                />
              ))}
              <div className="flex items-center justify-between pt-3 mt-1 border-t border-gray-200">
                <span className="text-sm font-semibold text-gray-900">
                  Total
                </span>
                <span className="text-sm font-semibold text-gray-900">
                  {formatKES(fees?.totalFees ?? 0)}
                </span>
              </div>
            </>
          )}
        </div>

        {/* Payment history */}
        <div className="bg-white border border-gray-200 rounded-2xl p-4">
          <h2 className="text-sm font-semibold text-gray-900 mb-3">
            Payment history
          </h2>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-8 w-full" />
              ))}
            </div>
          ) : paymentHistory.length === 0 ? (
            <p className="text-sm text-gray-400 py-6 text-center">
              No payments recorded yet.
            </p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {paymentHistory.map((p, i) => (
                <li key={i} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm text-gray-800">
                      {p.method ?? "M-Pesa"}
                    </p>
                    <p className="text-xs text-gray-400">
                      {formatDate(p.date)} · Ref: {p.ref ?? "—"}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-green-600">
                    {formatKES(p.amount)}
                  </span>
                </li>
              ))}
            </ul>
          )}

          {/* AI payment plan suggestion */}
          {!isLoading && balance > 0 && (
            <div className="mt-4 bg-blue-50 border border-blue-200 rounded-xl p-3">
              <p className="text-xs font-semibold text-blue-700 mb-1">
                ✨ Suggested plan
              </p>
              <p className="text-xs text-blue-800 leading-relaxed">
                Split your balance into two payments of{" "}
                <strong>{formatKES(balance / 2)}</strong> — one now and one
                before the due date — to avoid exam registration being blocked.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* M-Pesa modal */}
      {showMpesa && (
        <MpesaModal
          balance={balance}
          onClose={() => setShowMpesa(false)}
          onConfirm={() => setShowMpesa(false)}
          studentId={profile?.studentId}
          userUid={user?.uid}
        />
      )}
    </div>
  );
}
