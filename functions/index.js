const { onDocumentWritten } = require("firebase-functions/v2/firestore");
const { onSchedule } = require("firebase-functions/v2/scheduler");
const { onRequest } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
const { getMessaging } = require("firebase-admin/messaging");
const { getAuth } = require("firebase-admin/auth");
const axios = require("axios");

// Define secrets — Firebase injects these at runtime
const MPESA_CONSUMER_KEY = defineSecret("MPESA_CONSUMER_KEY");
const MPESA_CONSUMER_SECRET = defineSecret("MPESA_CONSUMER_SECRET");
const MPESA_SHORTCODE = defineSecret("MPESA_SHORTCODE");
const MPESA_PASSKEY = defineSecret("MPESA_PASSKEY");
const MPESA_CALLBACK_URL = defineSecret("MPESA_CALLBACK_URL");

initializeApp();

let db, messaging;
function getDb() {
  if (!db) db = getFirestore();
  return db;
}
function getMessagingClient() {
  if (!messaging) {
    try {
      messaging = getMessaging();
    } catch (e) {
      console.error("Messaging initialization failed:", e.message);
    }
  }
  return messaging;
}

// ── Helper: get FCM token for a student ──────────────────────────────────────
async function getStudentToken(studentId) {
  const snap = await getDb().collection("fcmTokens").doc(studentId).get();
  if (!snap.exists) return null;
  return snap.data().token ?? null;
}

// ── Helper: send a push notification to one student ──────────────────────────
async function sendToStudent(studentId, { title, body, link }) {
  const token = await getStudentToken(studentId);
  if (!token) return;

  const msgClient = getMessagingClient();
  if (!msgClient) return;

  try {
    await msgClient.send({
      token,
      notification: { title, body },
      data: { link: link ?? "/dashboard" },
      webpush: {
        notification: {
          title,
          body,
          icon: "/pwa-192x192.png",
          badge: "/pwa-192x192.png",
          requireInteraction: false,
        },
        fcmOptions: {
          link: link ?? "/dashboard",
        },
      },
    });
  } catch (err) {
    // Token is stale — remove it
    if (
      err.code === "messaging/invalid-registration-token" ||
      err.code === "messaging/registration-token-not-registered"
    ) {
      await getDb().collection("fcmTokens").doc(studentId).delete();
    }
    console.error(`Failed to send to ${studentId}:`, err.message);
  }
}

// ── Helper: broadcast to all students ────────────────────────────────────────
async function broadcastToAllStudents({ title, body, link }) {
  const snap = await getDb().collection("fcmTokens").get();
  const sends = snap.docs.map((doc) =>
    sendToStudent(doc.id, { title, body, link }),
  );
  await Promise.allSettled(sends);
}

// ════════════════════════════════════════════════════════════════════════════
// TRIGGER 1 — Grade released
// Fires when a grade document is written in Firestore
// ════════════════════════════════════════════════════════════════════════════
exports.onGradeRelease = onDocumentWritten(
  { region: "us-central1" },
  "grades/{gradeId}",
  async (event) => {
    const after = event.data?.after?.data();
    const before = event.data?.before?.data();

    if (!after) return; // document deleted — ignore

    // Only notify when grade is newly set (before had no grade, after does)
    const gradeJustSet = after.grade && (!before || !before.grade);

    if (!gradeJustSet) return;

    const studentId = after.studentId;
    if (!studentId) return;

    await sendToStudent(studentId, {
      title: `Grade posted — ${after.unitCode}`,
      body: `Your ${after.unitName ?? after.unitCode} grade is now available.`,
      link: "/grades",
    });
  },
);

// ════════════════════════════════════════════════════════════════════════════
// TRIGGER 2 — Payment confirmed
// Fires when a fee document is updated with a new payment
// ════════════════════════════════════════════════════════════════════════════
exports.onPaymentConfirmed = onDocumentWritten(
  { region: "us-central1" },
  "fees/{feeId}",
  async (event) => {
    const after = event.data?.after?.data();
    const before = event.data?.before?.data();

    if (!after || !before) return;

    const prevPayments = before.payments?.length ?? 0;
    const newPayments = after.payments?.length ?? 0;

    // A new payment was added
    if (newPayments <= prevPayments) return;

    const latestPayment = after.payments[after.payments.length - 1];
    const studentId = after.studentId;
    if (!studentId) return;

    const amount = latestPayment.amount?.toLocaleString() ?? "";

    await sendToStudent(studentId, {
      title: "Payment received ✓",
      body: `KES ${amount} received via ${latestPayment.method ?? "M-Pesa"}. Your balance has been updated.`,
      link: "/fees",
    });
  },
);

// ════════════════════════════════════════════════════════════════════════════
// TRIGGER 3 — Application status updated
// Fires when registry updates a student's application status
// ════════════════════════════════════════════════════════════════════════════
exports.onApplicationUpdate = onDocumentWritten(
  { region: "us-central1" },
  "applications/{appId}",
  async (event) => {
    const after = event.data?.after?.data();
    const before = event.data?.before?.data();

    if (!after || !before) return;

    // Only notify when status actually changes
    if (after.status === before.status) return;

    const studentId = after.studentId;
    if (!studentId) return;

    const statusMessages = {
      ready: "is ready for collection.",
      review: "is now under review.",
      rejected: "was not approved. Visit the registry for details.",
      processing: "is being processed.",
    };

    const statusMsg = statusMessages[after.status] ?? "has been updated.";

    await sendToStudent(studentId, {
      title: `Application update — ${after.title ?? "Your application"}`,
      body: `Your ${after.title ?? "application"} ${statusMsg}`,
      link: "/services",
    });
  },
);

// ════════════════════════════════════════════════════════════════════════════
// TRIGGER 4 — New announcement published
// Broadcasts to all students when admin posts an announcement
// ════════════════════════════════════════════════════════════════════════════
exports.onNewAnnouncement = onDocumentWritten(
  { region: "us-central1" },
  "announcements/{annId}",
  async (event) => {
    const after = event.data?.after?.data();
    const before = event.data?.before;

    // Only fire on creation — not updates
    if (before?.exists) return;
    if (!after) return;

    await broadcastToAllStudents({
      title: `📢 ${after.title}`,
      body: after.body?.slice(0, 100) ?? "",
      link: "/dashboard",
    });
  },
);

// ════════════════════════════════════════════════════════════════════════════
// TRIGGER 5 — Daily deadline reminders
// Runs every day at 7am East Africa Time (UTC+3 = 4am UTC)
// ════════════════════════════════════════════════════════════════════════════
exports.sendDeadlineReminders = onSchedule(
  { region: "us-central1", schedule: "0 4 * * *" },
  async () => {
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(23, 59, 59, 999);

  const inSevenDays = new Date(now);
  inSevenDays.setDate(inSevenDays.getDate() + 7);
  inSevenDays.setHours(23, 59, 59, 999);

  const { Timestamp } = require("firebase-admin/firestore");

// Find all deadlines due within the next 7 days
   const snap = await getDb()
     .collection("deadlines")
    .where("dueDate", ">=", Timestamp.fromDate(now))
    .where("dueDate", "<=", Timestamp.fromDate(inSevenDays))
    .get();

  for (const doc of snap.docs) {
    const deadline = doc.data();
    const studentId = deadline.studentId;
    if (!studentId) continue;

    const dueMs = deadline.dueDate?.toMillis();
    const daysLeft = Math.ceil((dueMs - Date.now()) / (1000 * 60 * 60 * 24));

    let urgency = "";
    if (daysLeft <= 1) urgency = "Due tomorrow";
    else if (daysLeft <= 3) urgency = `Due in ${daysLeft} days`;
    else urgency = `Due in ${daysLeft} days`;

    await sendToStudent(studentId, {
      title: `⏰ ${urgency} — ${deadline.title}`,
      body: `Don't miss your deadline for ${deadline.title}.`,
      link: "/dashboard",
    });
  }

  console.log(`Deadline reminders sent for ${snap.size} deadlines.`);
});

// ════════════════════════════════════════════════════════════════════════════
// TRIGGER 6 — Fee due reminders
// Runs daily — notifies students 7 days and 1 day before fee deadline
// ════════════════════════════════════════════════════════════════════════════
exports.sendFeeReminders = onSchedule(
  { region: "us-central1", schedule: "30 4 * * *" },
  async () => {
  const { Timestamp } = require("firebase-admin/firestore");

  const now = new Date();

  // Check for fees due in exactly 7 days or 1 day
  for (const daysAhead of [7, 1]) {
    const targetDate = new Date(now);
    targetDate.setDate(targetDate.getDate() + daysAhead);

    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

const snap = await getDb()
       .collection("fees")
       .where("dueDate", ">=", Timestamp.fromDate(startOfDay))
       .where("dueDate", "<=", Timestamp.fromDate(endOfDay))
       .get();

    for (const doc of snap.docs) {
      const fee = doc.data();
      const studentId = fee.studentId;
      const balance = fee.totalFees - fee.amountPaid;

      if (!studentId || balance <= 0) continue;

      await sendToStudent(studentId, {
        title:
          daysAhead === 1
            ? "⚠ Fee payment due tomorrow"
            : "Fee reminder — 7 days left",
        body: `Your fee balance of KES ${balance.toLocaleString()} is due in ${daysAhead} day${daysAhead > 1 ? "s" : ""}. Pay via M-Pesa to avoid registration block.`,
        link: "/fees",
      });
    }
  }

  console.log("Fee reminders sent.");
});
// ════════════════════════════════════════════════════════════════════════════
// M-PESA — STK Push + Callback
// ════════════════════════════════════════════════════════════════════════════

// ── Helper: get Daraja access token ─────────────────────────────────────────
async function getDarajaToken() {
  const key = MPESA_CONSUMER_KEY.value();
  const secret = MPESA_CONSUMER_SECRET.value();
  const auth = Buffer.from(`${key}:${secret}`).toString("base64");

  const res = await axios.get(
    "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials",
    { headers: { Authorization: `Basic ${auth}` } },
  );

  return res.data.access_token;
}

// ── STK Push — initiate payment request ─────────────────────────────────────
exports.mpesaSTKPush = onRequest(
  {
    cors: true,
    secrets: [
      MPESA_CONSUMER_KEY,
      MPESA_CONSUMER_SECRET,
      MPESA_SHORTCODE,
      MPESA_PASSKEY,
      MPESA_CALLBACK_URL,
    ],
  },
  async (req, res) => {
    if (req.method !== "POST") {
      return res.status(405).json({ error: "Method not allowed" });
    }

    const { phone, amount, studentId } = req.body;

    if (!phone || !amount || !studentId) {
      return res
        .status(400)
        .json({ error: "phone, amount, and studentId are required" });
    }

    try {
      const token = await getDarajaToken();

      // Format phone — strip leading 0, add 254
      const formattedPhone = phone.startsWith("0")
        ? `254${phone.slice(1)}`
        : phone;

      // Timestamp format required by Daraja: YYYYMMDDHHmmss
      const now = new Date();
      const timestamp = now
        .toISOString()
        .replace(/[-:T.Z]/g, "")
        .slice(0, 14);

      const shortcode = MPESA_SHORTCODE.value() ?? "174379";
      const passkey =
        MPESA_PASSKEY.value() ??
        "bfb279f9aa9bdbcf158e97dd71a467cd2e0c893059b10f78e6b72ada1ed2c919";
      const callbackUrl = MPESA_CALLBACK_URL.value();

      const password = Buffer.from(
        `${shortcode}${passkey}${timestamp}`,
      ).toString("base64");

      const stkRes = await axios.post(
        "https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest",
        {
          BusinessShortCode: shortcode,
          Password: password,
          Timestamp: timestamp,
          TransactionType: "CustomerPayBillOnline",
          Amount: Math.ceil(amount),
          PartyA: formattedPhone,
          PartyB: shortcode,
          PhoneNumber: formattedPhone,
          CallBackURL: callbackUrl,
          AccountReference: studentId,
          TransactionDesc: "USIU Fee Payment",
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      return res.json({
        success: true,
        checkoutRequestId: stkRes.data.CheckoutRequestID,
        merchantRequestId: stkRes.data.MerchantRequestID,
        responseCode: stkRes.data.ResponseCode,
        responseDescription: stkRes.data.ResponseDescription,
      });
    } catch (err) {
      console.error("STK Push error:", err.response?.data ?? err.message);
      return res.status(500).json({
        error: "STK Push failed",
        details: err.response?.data ?? err.message,
      });
    }
  },
);

// ── M-Pesa Callback — Safaricom calls this after payment ────────────────────
exports.mpesaCallback = onRequest(
  {
    cors: false,
    secrets: [MPESA_CONSUMER_KEY, MPESA_CONSUMER_SECRET],
  },
  async (req, res) => {
    // Acknowledge immediately — Safaricom expects a fast 200
    res.status(200).json({ ResultCode: 0, ResultDesc: "Success" });

    try {
      const body = req.body?.Body?.stkCallback;
      const resultCode = body?.ResultCode;

      if (resultCode !== 0) {
        // Payment was cancelled or failed
        console.log("Payment failed or cancelled:", body?.ResultDesc);
        return;
      }

      // Extract payment details
      const items = body?.CallbackMetadata?.Item ?? [];
      const getValue = (name) => items.find((i) => i.Name === name)?.Value;

      const amount = getValue("Amount");
      const mpesaRef = getValue("MpesaReceiptNumber");
      const phone = getValue("PhoneNumber");
      const studentId = body?.AccountReference;

      if (!studentId || !amount) return;

      const { Timestamp, FieldValue } = require("firebase-admin/firestore");

      // Update the student's fee record in Firestore
      const feesSnap = await getDb()
        .collection("fees")
        .where("studentId", "==", studentId)
        .get();

      if (feesSnap.empty) return;

      const feeDoc = feesSnap.docs[0];

      await feeDoc.ref.update({
        amountPaid: FieldValue.increment(amount),
        payments: FieldValue.arrayUnion({
          amount: amount,
          method: "M-Pesa",
          ref: mpesaRef ?? "N/A",
          phone: phone?.toString() ?? "",
          date: Timestamp.now(),
        }),
      });

      console.log(`Payment of KES ${amount} recorded for student ${studentId}`);
    } catch (err) {
      console.error("Callback processing error:", err);
    }
  },
);

// ── Generate transcript PDF ──────────────────────────────────────────────────
exports.generateTranscript = onRequest(
  { cors: true, region: "us-central1" },
  async (req, res) => {
  const { studentId } = req.query;
  if (!studentId) {
    return res.status(400).json({ error: "studentId required" });
  }

  try {
    // Fetch student profile
    const userDoc = await getDb().collection("users").doc(studentId).get();
    if (!userDoc.exists) {
      return res.status(404).json({ error: "Student not found" });
    }

    const profile = userDoc.data();

    // Fetch grades
    const gradesSnap = await getDb()
      .collection("grades")
      .where("studentId", "==", studentId)
      .get();

    const grades = gradesSnap.docs.map((d) => d.data());

    // Group by semester
    const grouped = grades.reduce((acc, g) => {
      const key = g.semester ?? "Unknown";
      if (!acc[key]) acc[key] = [];
      acc[key].push(g);
      return acc;
    }, {});

    // Build plain text transcript
    // In production replace with PDFKit for a proper PDF
    let transcript = `
UNITED STATES INTERNATIONAL UNIVERSITY — AFRICA
OFFICIAL ACADEMIC TRANSCRIPT

Student Name:  ${profile.displayName ?? ""}
Student ID:    ${profile.studentId ?? ""}
Programme:     ${profile.programme ?? ""}
Generated:     ${new Date().toDateString()}
${"─".repeat(60)}
`;

    const gradePoints = {
      A: 4.0,
      "A-": 3.7,
      "B+": 3.3,
      B: 3.0,
      "B-": 2.7,
      "C+": 2.3,
      C: 2.0,
      "C-": 1.7,
      D: 1.0,
      F: 0.0,
    };

    let totalPoints = 0;
    let totalCredits = 0;

    for (const [semester, semGrades] of Object.entries(grouped).sort()) {
      transcript += `\n${semester}\n${"─".repeat(40)}\n`;
      let semPoints = 0;
      let semCreds = 0;

      for (const g of semGrades) {
        const pts = gradePoints[g.grade] ?? 0;
        const creds = g.credits ?? 3;
        semPoints += pts * creds;
        semCreds += creds;
        transcript += `${g.unitCode.padEnd(12)} ${g.unitName.padEnd(30)} ${(g.grade ?? "—").padEnd(6)} ${pts.toFixed(1)}\n`;
      }

      const semGPA = semCreds > 0 ? (semPoints / semCreds).toFixed(2) : "N/A";
      transcript += `Semester GPA: ${semGPA}  Credits: ${semCreds}\n`;
      totalPoints += semPoints;
      totalCredits += semCreds;
    }

    const cgpa =
      totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : "N/A";

    transcript += `
${"─".repeat(60)}
Cumulative GPA: ${cgpa}
Total Credits:  ${totalCredits}

This is an official USIU-Africa academic transcript.
`;

    res.setHeader("Content-Type", "text/plain");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="transcript_${profile.studentId ?? studentId}.txt"`,
    );
    return res.send(transcript);
  } catch (err) {
    console.error("Transcript error:", err);
    return res.status(500).json({ error: "Failed to generate transcript" });
  }
});

// ════════════════════════════════════════════════════════════════════════════
// ADMIN FUNCTION — Create student/lecturer accounts
// Allows admin to add new users via API call
// ════════════════════════════════════════════════════════════════════════════
exports.adminCreateUser = onRequest(
  { cors: true, region: "us-central1" },
  async (req, res) => {
    // Only allow POST requests
    if (req.method !== "POST") {
      return res.status(405).json({ error: "Method not allowed" });
    }

    const { studentId, password, displayName, programme, yearOfStudy, role } = req.body;

    // Validate required fields
    if (!studentId || !password || !displayName || !role) {
      return res.status(400).json({
        error: "Missing required fields: studentId, password, displayName, role",
      });
    }

    // Validate role
    if (!["student", "lecturer"].includes(role)) {
      return res.status(400).json({
        error: "Invalid role. Must be 'student' or 'lecturer'",
      });
    }

    try {
      const auth = getAuth();

      // Create Firebase Auth user
      const userRecord = await auth.createUser({
        email: `${studentId.toLowerCase()}@student.usiu.ac.ke`,
        password: password,
        displayName: displayName,
      });

      // Create Firestore user profile
      await getDb().collection("users").doc(userRecord.uid).set({
        uid: userRecord.uid,
        email: userRecord.email,
        displayName: displayName,
        role: role,
        studentId: role === "student" ? studentId : null,
        staffId: role === "lecturer" ? studentId : null,
        programme: programme || "BSc Computer Science",
        yearOfStudy: yearOfStudy || 1,
        createdAt: new Date(),
      });

      return res.json({
        success: true,
        uid: userRecord.uid,
        email: userRecord.email,
        message: `${role.charAt(0).toUpperCase() + role.slice(1)} created successfully`,
      });
    } catch (err) {
      console.error("Create user error:", err);
      return res.status(500).json({
        error: "Failed to create user",
        details: err.message,
      });
    }
  },
);
