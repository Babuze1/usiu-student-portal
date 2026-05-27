// scripts/seedFirestore.js
// Run with: node scripts/seedFirestore.js
// Make sure your .env.local is filled with real Firebase values before running.

import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  addDoc,
  Timestamp,
} from "firebase/firestore";
import * as dotenv from "dotenv";
import { readFileSync } from "fs";

// Load .env.local manually (dotenv only reads .env by default)
const envFile = readFileSync(".env.local", "utf8");
const envVars = Object.fromEntries(
  envFile
    .split("\n")
    .filter((line) => line.trim() && !line.startsWith("#"))
    .map((line) => line.split("=").map((s) => s.trim())),
);

const firebaseConfig = {
  apiKey: envVars.VITE_FIREBASE_API_KEY,
  authDomain: envVars.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: envVars.VITE_FIREBASE_PROJECT_ID,
  storageBucket: envVars.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: envVars.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: envVars.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// ─── CHANGE THIS to your real Firebase Auth UID ───────────────────────────────
// Find it: Firebase Console → Authentication → Users → copy the UID column
const STUDENT_UID = "YfGLcyPaNXaT09lFSgcSFlNnrXr1";
// ─────────────────────────────────────────────────────────────────────────────

function daysFromNow(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return Timestamp.fromDate(d);
}

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return Timestamp.fromDate(d);
}

function monthsAgo(n) {
  const d = new Date();
  d.setMonth(d.getMonth() - n);
  return Timestamp.fromDate(d);
}

// ══════════════════════════════════════════════════════════════════════════════
// SEED DATA
// ══════════════════════════════════════════════════════════════════════════════

// ── 1. USER PROFILE ───────────────────────────────────────────────────────────
async function seedUser() {
  await setDoc(doc(db, "users", STUDENT_UID), {
    uid: STUDENT_UID,
    email: "j.kamau@student.usiu.ac.ke",
    displayName: "James Kamau",
    photoURL: null,
    role: "student",
    studentId: "YfGLcyPaNXaT09lFSgcSFlNnrXr1",
    programme: "BSc Computer Science",
    yearOfStudy: 3,
    createdAt: monthsAgo(18),
  });
  console.log("✓ User profile seeded");
}

// ── 2. GRADES ─────────────────────────────────────────────────────────────────
const grades = [
  // Semester 2 2025 (current)
  {
    unitCode: "CIT 3100",
    unitName: "Software Engineering",
    grade: "A",
    credits: 3,
    semester: "Sem 2 2025",
  },
  {
    unitCode: "CIT 3200",
    unitName: "Database Systems",
    grade: "A-",
    credits: 3,
    semester: "Sem 2 2025",
  },
  {
    unitCode: "MAT 2100",
    unitName: "Calculus II",
    grade: "B+",
    credits: 3,
    semester: "Sem 2 2025",
  },
  {
    unitCode: "BUS 3200",
    unitName: "Entrepreneurship",
    grade: "A",
    credits: 3,
    semester: "Sem 2 2025",
  },
  {
    unitCode: "CIT 3300",
    unitName: "Computer Networks",
    grade: "B+",
    credits: 3,
    semester: "Sem 2 2025",
  },
  {
    unitCode: "COM 2100",
    unitName: "Technical Writing",
    grade: "A",
    credits: 3,
    semester: "Sem 2 2025",
  },

  // Semester 1 2025
  {
    unitCode: "CIT 2100",
    unitName: "Algorithms",
    grade: "B+",
    credits: 3,
    semester: "Sem 1 2025",
  },
  {
    unitCode: "CIT 2200",
    unitName: "Operating Systems",
    grade: "A-",
    credits: 3,
    semester: "Sem 1 2025",
  },
  {
    unitCode: "MAT 2000",
    unitName: "Linear Algebra",
    grade: "B",
    credits: 3,
    semester: "Sem 1 2025",
  },
  {
    unitCode: "BUS 2100",
    unitName: "Business Communication",
    grade: "A",
    credits: 3,
    semester: "Sem 1 2025",
  },
  {
    unitCode: "CIT 2300",
    unitName: "Web Development",
    grade: "A",
    credits: 3,
    semester: "Sem 1 2025",
  },

  // Semester 2 2024
  {
    unitCode: "CIT 1200",
    unitName: "Data Structures",
    grade: "B+",
    credits: 3,
    semester: "Sem 2 2024",
  },
  {
    unitCode: "MAT 1100",
    unitName: "Calculus I",
    grade: "B",
    credits: 3,
    semester: "Sem 2 2024",
  },
  {
    unitCode: "CIT 1300",
    unitName: "Computer Architecture",
    grade: "A-",
    credits: 3,
    semester: "Sem 2 2024",
  },
  {
    unitCode: "COM 1100",
    unitName: "Communication Skills",
    grade: "A",
    credits: 3,
    semester: "Sem 2 2024",
  },

  // Semester 1 2024
  {
    unitCode: "CIT 1100",
    unitName: "Intro to Programming",
    grade: "A",
    credits: 3,
    semester: "Sem 1 2024",
  },
  {
    unitCode: "MAT 1000",
    unitName: "Discrete Mathematics",
    grade: "B+",
    credits: 3,
    semester: "Sem 1 2024",
  },
  {
    unitCode: "BUS 1100",
    unitName: "Intro to Business",
    grade: "B",
    credits: 3,
    semester: "Sem 1 2024",
  },
  {
    unitCode: "COM 1000",
    unitName: "Academic Writing",
    grade: "A-",
    credits: 3,
    semester: "Sem 1 2024",
  },
];

async function seedGrades() {
  for (const grade of grades) {
    await addDoc(collection(db, "grades"), {
      ...grade,
      studentId: STUDENT_UID,
    });
  }
  console.log(`✓ ${grades.length} grade records seeded`);
}

// ── 3. FEES ───────────────────────────────────────────────────────────────────
async function seedFees() {
  await setDoc(doc(db, "fees", STUDENT_UID), {
    studentId: STUDENT_UID,
    totalFees: 130000,
    amountPaid: 85000,
    dueDate: daysFromNow(8),
    tuition: 120000,
    activityLevy: 5000,
    libraryFee: 3000,
    ictLevy: 2000,
    payments: [
      {
        amount: 45000,
        method: "M-Pesa",
        ref: "QHX7829KL",
        date: daysAgo(95),
      },
      {
        amount: 25000,
        method: "M-Pesa",
        ref: "QRT9921MM",
        date: daysAgo(75),
      },
      {
        amount: 15000,
        method: "M-Pesa",
        ref: "QAB4410ZZ",
        date: daysAgo(50),
      },
    ],
  });
  console.log("✓ Fees record seeded");
}

// ── 4. TIMETABLE ──────────────────────────────────────────────────────────────
const timetable = [
  {
    unitCode: "CIT 3100",
    unitName: "Software Engineering",
    day: "Monday",
    time: "8:00 AM",
    venue: "LT 3",
    lecturer: "Dr. Omondi",
  },
  {
    unitCode: "CIT 3100",
    unitName: "Software Engineering",
    day: "Wednesday",
    time: "8:00 AM",
    venue: "LT 3",
    lecturer: "Dr. Omondi",
  },
  {
    unitCode: "MAT 2100",
    unitName: "Calculus II",
    day: "Tuesday",
    time: "10:00 AM",
    venue: "Rm 204",
    lecturer: "Prof. Wanjiku",
  },
  {
    unitCode: "MAT 2100",
    unitName: "Calculus II",
    day: "Thursday",
    time: "10:00 AM",
    venue: "Rm 204",
    lecturer: "Prof. Wanjiku",
  },
  {
    unitCode: "BUS 3200",
    unitName: "Entrepreneurship",
    day: "Monday",
    time: "12:00 PM",
    venue: "LT 1",
    lecturer: "Dr. Mutua",
  },
  {
    unitCode: "BUS 3200",
    unitName: "Entrepreneurship",
    day: "Thursday",
    time: "12:00 PM",
    venue: "LT 1",
    lecturer: "Dr. Mutua",
  },
  {
    unitCode: "CIT 3300",
    unitName: "Computer Networks",
    day: "Tuesday",
    time: "2:00 PM",
    venue: "Lab 2",
    lecturer: "Dr. Ngugi",
  },
  {
    unitCode: "CIT 3300",
    unitName: "Computer Networks",
    day: "Friday",
    time: "2:00 PM",
    venue: "Lab 2",
    lecturer: "Dr. Ngugi",
  },
  {
    unitCode: "CIT 3200",
    unitName: "Database Systems",
    day: "Wednesday",
    time: "2:00 PM",
    venue: "LT 3",
    lecturer: "Dr. Otieno",
  },
  {
    unitCode: "CIT 3200",
    unitName: "Database Systems",
    day: "Friday",
    time: "4:00 PM",
    venue: "LT 3",
    lecturer: "Dr. Otieno",
  },
  {
    unitCode: "COM 2100",
    unitName: "Technical Writing",
    day: "Wednesday",
    time: "4:00 PM",
    venue: "Rm 110",
    lecturer: "Dr. Achieng",
  },
];

async function seedTimetable() {
  for (const slot of timetable) {
    await addDoc(collection(db, "timetable"), {
      ...slot,
      studentId: STUDENT_UID,
    });
  }
  console.log(`✓ ${timetable.length} timetable slots seeded`);
}

// ── 5. DEADLINES ──────────────────────────────────────────────────────────────
const deadlines = [
  { title: "CIT 3100 CAT 2", dueDate: daysFromNow(2), type: "exam" },
  { title: "Fee payment deadline", dueDate: daysFromNow(8), type: "fee" },
  {
    title: "MAT 2100 Assignment 3",
    dueDate: daysFromNow(10),
    type: "assignment",
  },
  {
    title: "Sem 3 Registration closes",
    dueDate: daysFromNow(15),
    type: "admin",
  },
  {
    title: "BUS 3200 Group project",
    dueDate: daysFromNow(18),
    type: "assignment",
  },
  {
    title: "CIT 3300 Lab report",
    dueDate: daysFromNow(22),
    type: "assignment",
  },
  {
    title: "COM 2100 Final essay",
    dueDate: daysFromNow(25),
    type: "assignment",
  },
  { title: "Semester 2 exams begin", dueDate: daysFromNow(30), type: "exam" },
];

async function seedDeadlines() {
  for (const deadline of deadlines) {
    await addDoc(collection(db, "deadlines"), {
      ...deadline,
      studentId: STUDENT_UID,
    });
  }
  console.log(`✓ ${deadlines.length} deadlines seeded`);
}

// ── 6. ANNOUNCEMENTS ──────────────────────────────────────────────────────────
const announcements = [
  {
    title: "Exam timetable released",
    body: "Semester 2 exam timetable is now available. Check your portal timetable page.",
    createdAt: daysAgo(0),
    priority: "high",
  },
  {
    title: "Dean's List — Semester 1 results",
    body: "Congratulations to all students on the Dean's List for Semester 1 2025.",
    createdAt: daysAgo(1),
    priority: "normal",
  },
  {
    title: "Library extended hours during exams",
    body: "The Chandaria Library will be open until midnight from Monday 2 June.",
    createdAt: daysAgo(2),
    priority: "normal",
  },
  {
    title: "Student Council elections — 10 June",
    body: "Nominations for Student Council positions are now open. Submit via the portal services page.",
    createdAt: daysAgo(8),
    priority: "normal",
  },
  {
    title: "Campus Wi-Fi upgrade — Saturday maintenance",
    body: "There will be a network outage on Saturday 31 May from 10pm to 2am for infrastructure upgrades.",
    createdAt: daysAgo(10),
    priority: "low",
  },
  {
    title: "Counselling services — free walk-in sessions",
    body: "Free walk-in counselling is available every Tuesday and Thursday 9am–12pm at the Health Centre.",
    createdAt: daysAgo(14),
    priority: "normal",
  },
];

async function seedAnnouncements() {
  for (const ann of announcements) {
    await addDoc(collection(db, "announcements"), ann);
  }
  console.log(`✓ ${announcements.length} announcements seeded`);
}

// ── 7. AVAILABLE UNITS (for registration) ─────────────────────────────────────
const units = [
  {
    code: "CIT 4100",
    name: "Software Project",
    faculty: "Computing & Engineering",
    credits: 3,
    level: "400",
    day: "Monday",
    time: "8:00 AM",
    venue: "LT 3",
    lecturer: "Dr. Omondi",
    capacity: 40,
    enrolled: 28,
    prerequisites: ["CIT 3100"],
    description: "Capstone software engineering project in teams of four.",
  },
  {
    code: "CIT 4200",
    name: "Artificial Intelligence & ML",
    faculty: "Computing & Engineering",
    credits: 3,
    level: "400",
    day: "Tuesday",
    time: "10:00 AM",
    venue: "Lab 1",
    lecturer: "Dr. Kamau",
    capacity: 35,
    enrolled: 30,
    prerequisites: ["MAT 2100"],
    description:
      "Machine learning foundations, neural networks, and real-world AI applications.",
  },
  {
    code: "CIT 4300",
    name: "Cybersecurity",
    faculty: "Computing & Engineering",
    credits: 3,
    level: "400",
    day: "Wednesday",
    time: "2:00 PM",
    venue: "Lab 2",
    lecturer: "Dr. Ngugi",
    capacity: 30,
    enrolled: 12,
    prerequisites: [],
    description:
      "Network security, ethical hacking, cryptography, and incident response.",
  },
  {
    code: "CIT 4400",
    name: "Cloud Computing",
    faculty: "Computing & Engineering",
    credits: 3,
    level: "400",
    day: "Thursday",
    time: "8:00 AM",
    venue: "Lab 1",
    lecturer: "Dr. Otieno",
    capacity: 35,
    enrolled: 20,
    prerequisites: ["CIT 3300"],
    description:
      "AWS, GCP, and Azure fundamentals. Serverless, containers, and DevOps.",
  },
  {
    code: "BUS 4100",
    name: "Strategic Management",
    faculty: "Business",
    credits: 3,
    level: "400",
    day: "Thursday",
    time: "10:00 AM",
    venue: "LT 1",
    lecturer: "Dr. Mutua",
    capacity: 50,
    enrolled: 45,
    prerequisites: ["BUS 3200"],
    description:
      "Corporate strategy, competitive analysis, and strategic decision making.",
  },
  {
    code: "BUS 4200",
    name: "Financial Management",
    faculty: "Business",
    credits: 3,
    level: "400",
    day: "Friday",
    time: "8:00 AM",
    venue: "LT 2",
    lecturer: "Prof. Njoroge",
    capacity: 45,
    enrolled: 33,
    prerequisites: ["BUS 2100"],
    description:
      "Corporate finance, valuation, capital structure, and investment decisions.",
  },
  {
    code: "COM 3100",
    name: "Research Methods",
    faculty: "Arts & Sciences",
    credits: 3,
    level: "300",
    day: "Friday",
    time: "12:00 PM",
    venue: "Rm 110",
    lecturer: "Prof. Achieng",
    capacity: 40,
    enrolled: 20,
    prerequisites: [],
    description:
      "Quantitative and qualitative research design, data collection, and analysis.",
  },
  {
    code: "MAT 3100",
    name: "Statistics & Probability",
    faculty: "Arts & Sciences",
    credits: 3,
    level: "300",
    day: "Monday",
    time: "2:00 PM",
    venue: "Rm 204",
    lecturer: "Prof. Wanjiku",
    capacity: 40,
    enrolled: 18,
    prerequisites: ["MAT 2100"],
    description:
      "Probability theory, statistical inference, hypothesis testing, and regression.",
  },
];

async function seedUnits() {
  for (const unit of units) {
    await addDoc(collection(db, "units"), unit);
  }
  console.log(`✓ ${units.length} available units seeded`);
}

// ── 8. REGISTRATION (empty to start) ─────────────────────────────────────────
async function seedRegistration() {
  await setDoc(doc(db, "registrations", STUDENT_UID), {
    studentId: STUDENT_UID,
    units: [],
    updatedAt: Timestamp.now(),
  });
  console.log("✓ Registration document seeded (empty)");
}

// ── 9. SERVICES / APPLICATIONS ────────────────────────────────────────────────
const applications = [
  {
    type: "letter",
    subtype: "introduction",
    status: "ready",
    title: "Introduction letter request",
    body: "Requested for internship application at Safaricom PLC.",
    createdAt: daysAgo(5),
  },
  {
    type: "accommodation",
    status: "review",
    title: "Accommodation application",
    body: "Requesting on-campus housing for Semester 3 2025.",
    createdAt: daysAgo(3),
  },
  {
    type: "transcript",
    status: "processing",
    title: "Official transcript request",
    body: "Required for postgraduate application to Strathmore University.",
    createdAt: daysAgo(1),
  },
];

async function seedApplications() {
  for (const app of applications) {
    await addDoc(collection(db, "applications"), {
      ...app,
      studentId: STUDENT_UID,
    });
  }
  console.log(`✓ ${applications.length} service applications seeded`);
}

// ── 10. LIBRARY RECORDS ───────────────────────────────────────────────────────
const borrowings = [
  {
    bookTitle: "Clean Code",
    author: "Robert C. Martin",
    borrowedOn: daysAgo(14),
    dueDate: daysFromNow(7),
    returned: false,
  },
  {
    bookTitle: "The Pragmatic Programmer",
    author: "David Thomas & Andrew Hunt",
    borrowedOn: daysAgo(30),
    dueDate: daysAgo(2),
    returned: false,
    overdue: true,
  },
  {
    bookTitle: "Introduction to Algorithms",
    author: "Cormen et al.",
    borrowedOn: daysAgo(60),
    dueDate: daysAgo(30),
    returned: true,
  },
];

async function seedLibrary() {
  for (const record of borrowings) {
    await addDoc(collection(db, "borrowings"), {
      ...record,
      studentId: STUDENT_UID,
    });
  }
  console.log(`✓ ${borrowings.length} library borrowing records seeded`);
}

// ── 11. NOTIFICATIONS ─────────────────────────────────────────────────────────
const notifications = [
  {
    title: "Grade released: CIT 3200",
    body: "Your Database Systems grade has been posted. Check your grades page.",
    read: false,
    createdAt: daysAgo(1),
    link: "/grades",
  },
  {
    title: "Fee reminder",
    body: "Your fee balance of KES 45,000 is due in 8 days.",
    read: false,
    createdAt: daysAgo(0),
    link: "/fees",
  },
  {
    title: "Exam timetable available",
    body: "Semester 2 exam timetable has been published.",
    read: true,
    createdAt: daysAgo(2),
    link: "/timetable",
  },
];

async function seedNotifications() {
  for (const notif of notifications) {
    await addDoc(collection(db, "notifications"), {
      ...notif,
      studentId: STUDENT_UID,
    });
  }
  console.log(`✓ ${notifications.length} notifications seeded`);
}

// ══════════════════════════════════════════════════════════════════════════════
// RUN ALL SEEDS
// ══════════════════════════════════════════════════════════════════════════════

async function main() {
  if (STUDENT_UID === "PASTE_YOUR_FIREBASE_AUTH_UID_HERE") {
    console.error(
      "\n❌ ERROR: Open scripts/seedFirestore.js and replace PASTE_YOUR_FIREBASE_AUTH_UID_HERE with your real Firebase Auth UID.\n" +
        "   Find it: Firebase Console → Authentication → Users → copy the UID column.\n",
    );
    process.exit(1);
  }

  console.log("\n🌱 Seeding Firestore for USIU Student Portal...\n");

  try {
    await seedUser();
    await seedGrades();
    await seedFees();
    await seedTimetable();
    await seedDeadlines();
    await seedAnnouncements();
    await seedUnits();
    await seedRegistration();
    await seedApplications();
    await seedLibrary();
    await seedNotifications();

    console.log("\n✅ All data seeded successfully!\n");
    console.log("Collections created:");
    console.log("  • users");
    console.log("  • grades");
    console.log("  • fees");
    console.log("  • timetable");
    console.log("  • deadlines");
    console.log("  • announcements");
    console.log("  • units");
    console.log("  • registrations");
    console.log("  • applications");
    console.log("  • borrowings");
    console.log("  • notifications");
    console.log("\nLog in and all pages will have real data immediately.\n");
  } catch (err) {
    console.error("\n❌ Seed failed:", err.message);
    console.error(err);
  }

  process.exit(0);
}

main();
