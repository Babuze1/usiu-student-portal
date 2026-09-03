// scripts/seedSupabase.js
// Run with: node scripts/seedSupabase.js
// Seeds the Supabase database with the same demo data previously in Firestore.

import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "fs";

const envFile = readFileSync(".env.local", "utf8");
const envVars = Object.fromEntries(
  envFile
    .split("\n")
    .filter((line) => line.trim() && !line.startsWith("#"))
    .map((line) => {
      const idx = line.indexOf("=");
      return [line.slice(0, idx).trim(), line.slice(idx + 1).trim()];
    }),
);

const supabase = createClient(
  envVars.VITE_SUPABASE_URL,
  envVars.VITE_SUPABASE_SERVICE_ROLE_KEY ?? envVars.VITE_SUPABASE_ANON_KEY,
  { auth: { persistSession: false, autoRefreshToken: false } },
);

const STUDENT_UID = process.env.STUDENT_UID ?? "REPLACE_WITH_SUPABASE_USER_UUID";

const now = () => new Date().toISOString();
const daysFromNow = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString();
};
const daysAgo = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
};
const monthsAgo = (n) => {
  const d = new Date();
  d.setMonth(d.getMonth() - n);
  return d.toISOString();
};

const grades = [
  { unit_code: "CIT 3100", unit_name: "Software Engineering",  grade: "A",  credits: 3, semester: "Sem 2 2025" },
  { unit_code: "CIT 3200", unit_name: "Database Systems",       grade: "A-", credits: 3, semester: "Sem 2 2025" },
  { unit_code: "MAT 2100", unit_name: "Calculus II",            grade: "B+", credits: 3, semester: "Sem 2 2025" },
  { unit_code: "BUS 3200", unit_name: "Entrepreneurship",       grade: "A",  credits: 3, semester: "Sem 2 2025" },
  { unit_code: "CIT 3300", unit_name: "Computer Networks",      grade: "B+", credits: 3, semester: "Sem 2 2025" },
  { unit_code: "COM 2100", unit_name: "Technical Writing",      grade: "A",  credits: 3, semester: "Sem 2 2025" },
  { unit_code: "CIT 2100", unit_name: "Algorithms",             grade: "B+", credits: 3, semester: "Sem 1 2025" },
  { unit_code: "CIT 2200", unit_name: "Operating Systems",      grade: "A-", credits: 3, semester: "Sem 1 2025" },
  { unit_code: "MAT 2000", unit_name: "Linear Algebra",         grade: "B",  credits: 3, semester: "Sem 1 2025" },
  { unit_code: "BUS 2100", unit_name: "Business Communication", grade: "A",  credits: 3, semester: "Sem 1 2025" },
  { unit_code: "CIT 2300", unit_name: "Web Development",        grade: "A",  credits: 3, semester: "Sem 1 2025" },
  { unit_code: "CIT 1200", unit_name: "Data Structures",        grade: "B+", credits: 3, semester: "Sem 2 2024" },
  { unit_code: "MAT 1100", unit_name: "Calculus I",             grade: "B",  credits: 3, semester: "Sem 2 2024" },
  { unit_code: "CIT 1300", unit_name: "Computer Architecture",  grade: "A-", credits: 3, semester: "Sem 2 2024" },
  { unit_code: "COM 1100", unit_name: "Communication Skills",   grade: "A",  credits: 3, semester: "Sem 2 2024" },
  { unit_code: "CIT 1100", unit_name: "Intro to Programming",   grade: "A",  credits: 3, semester: "Sem 1 2024" },
  { unit_code: "MAT 1000", unit_name: "Discrete Mathematics",   grade: "B+", credits: 3, semester: "Sem 1 2024" },
  { unit_code: "BUS 1100", unit_name: "Intro to Business",      grade: "B",  credits: 3, semester: "Sem 1 2024" },
  { unit_code: "COM 1000", unit_name: "Academic Writing",       grade: "A-", credits: 3, semester: "Sem 1 2024" },
];

const timetable = [
  { unit_code: "CIT 3100", unit_name: "Software Engineering", day: "Monday",    time: "8:00 AM",  venue: "LT 3",   lecturer: "Dr. Omondi" },
  { unit_code: "CIT 3100", unit_name: "Software Engineering", day: "Wednesday", time: "8:00 AM",  venue: "LT 3",   lecturer: "Dr. Omondi" },
  { unit_code: "MAT 2100", unit_name: "Calculus II",          day: "Tuesday",   time: "10:00 AM", venue: "Rm 204", lecturer: "Prof. Wanjiku" },
  { unit_code: "MAT 2100", unit_name: "Calculus II",          day: "Thursday",  time: "10:00 AM", venue: "Rm 204", lecturer: "Prof. Wanjiku" },
  { unit_code: "BUS 3200", unit_name: "Entrepreneurship",     day: "Monday",    time: "12:00 PM", venue: "LT 1",   lecturer: "Dr. Mutua" },
  { unit_code: "BUS 3200", unit_name: "Entrepreneurship",     day: "Thursday",  time: "12:00 PM", venue: "LT 1",   lecturer: "Dr. Mutua" },
  { unit_code: "CIT 3300", unit_name: "Computer Networks",    day: "Tuesday",   time: "2:00 PM",  venue: "Lab 2",  lecturer: "Dr. Ngugi" },
  { unit_code: "CIT 3300", unit_name: "Computer Networks",    day: "Friday",    time: "2:00 PM",  venue: "Lab 2",  lecturer: "Dr. Ngugi" },
  { unit_code: "CIT 3200", unit_name: "Database Systems",     day: "Wednesday", time: "2:00 PM",  venue: "LT 3",   lecturer: "Dr. Otieno" },
  { unit_code: "CIT 3200", unit_name: "Database Systems",     day: "Friday",    time: "4:00 PM",  venue: "LT 3",   lecturer: "Dr. Otieno" },
  { unit_code: "COM 2100", unit_name: "Technical Writing",    day: "Wednesday", time: "4:00 PM",  venue: "Rm 110", lecturer: "Dr. Achieng" },
];

const deadlines = [
  { title: "CIT 3100 CAT 2",           due_date: daysFromNow(2),  type: "exam" },
  { title: "Fee payment deadline",     due_date: daysFromNow(8),  type: "fee" },
  { title: "MAT 2100 Assignment 3",    due_date: daysFromNow(10), type: "assignment" },
  { title: "Sem 3 Registration closes", due_date: daysFromNow(15), type: "admin" },
  { title: "BUS 3200 Group project",   due_date: daysFromNow(18), type: "assignment" },
  { title: "CIT 3300 Lab report",      due_date: daysFromNow(22), type: "assignment" },
  { title: "COM 2100 Final essay",     due_date: daysFromNow(25), type: "assignment" },
  { title: "Semester 2 exams begin",   due_date: daysFromNow(30), type: "exam" },
];

const announcements = [
  { title: "Exam timetable released",         body: "Semester 2 exam timetable is now available. Check your portal timetable page.", priority: "high",   created_at: daysAgo(0) },
  { title: "Dean's List — Semester 1 results", body: "Congratulations to all students on the Dean's List for Semester 1 2025.",     priority: "normal", created_at: daysAgo(1) },
  { title: "Library extended hours during exams", body: "The Chandaria Library will be open until midnight from Monday 2 June.",     priority: "normal", created_at: daysAgo(2) },
  { title: "Student Council elections — 10 June", body: "Nominations for Student Council positions are now open. Submit via the portal services page.", priority: "normal", created_at: daysAgo(8) },
  { title: "Campus Wi-Fi upgrade — Saturday maintenance", body: "There will be a network outage on Saturday 31 May from 10pm to 2am for infrastructure upgrades.", priority: "low", created_at: daysAgo(10) },
  { title: "Counselling services — free walk-in sessions", body: "Free walk-in counselling is available every Tuesday and Thursday 9am–12pm at the Health Centre.", priority: "normal", created_at: daysAgo(14) },
];

const units = [
  { code: "CIT 4100", name: "Software Project",              faculty: "Computing & Engineering", credits: 3, level: "400", day: "Monday",    time: "8:00 AM",  venue: "LT 3",   lecturer: "Dr. Omondi",     capacity: 40, enrolled: 28, prerequisites: ["CIT 3100"], description: "Capstone software engineering project in teams of four." },
  { code: "CIT 4200", name: "Artificial Intelligence & ML", faculty: "Computing & Engineering", credits: 3, level: "400", day: "Tuesday",   time: "10:00 AM", venue: "Lab 1",  lecturer: "Dr. Kamau",      capacity: 35, enrolled: 30, prerequisites: ["MAT 2100"], description: "Machine learning foundations, neural networks, and real-world AI applications." },
  { code: "CIT 4300", name: "Cybersecurity",                 faculty: "Computing & Engineering", credits: 3, level: "400", day: "Wednesday", time: "2:00 PM",  venue: "Lab 2",  lecturer: "Dr. Ngugi",      capacity: 30, enrolled: 12, prerequisites: [],            description: "Network security, ethical hacking, cryptography, and incident response." },
  { code: "CIT 4400", name: "Cloud Computing",               faculty: "Computing & Engineering", credits: 3, level: "400", day: "Thursday",  time: "8:00 AM",  venue: "Lab 1",  lecturer: "Dr. Otieno",     capacity: 35, enrolled: 20, prerequisites: ["CIT 3300"], description: "AWS, GCP, and Azure fundamentals. Serverless, containers, and DevOps." },
  { code: "BUS 4100", name: "Strategic Management",          faculty: "Business",               credits: 3, level: "400", day: "Thursday",  time: "10:00 AM", venue: "LT 1",   lecturer: "Dr. Mutua",      capacity: 50, enrolled: 45, prerequisites: ["BUS 3200"], description: "Corporate strategy, competitive analysis, and strategic decision making." },
  { code: "BUS 4200", name: "Financial Management",          faculty: "Business",               credits: 3, level: "400", day: "Friday",    time: "8:00 AM",  venue: "LT 2",   lecturer: "Prof. Njoroge",  capacity: 45, enrolled: 33, prerequisites: ["BUS 2100"], description: "Corporate finance, valuation, capital structure, and investment decisions." },
  { code: "COM 3100", name: "Research Methods",              faculty: "Arts & Sciences",        credits: 3, level: "300", day: "Friday",    time: "12:00 PM", venue: "Rm 110", lecturer: "Prof. Achieng",  capacity: 40, enrolled: 20, prerequisites: [],            description: "Quantitative and qualitative research design, data collection, and analysis." },
  { code: "MAT 3100", name: "Statistics & Probability",      faculty: "Arts & Sciences",        credits: 3, level: "300", day: "Monday",    time: "2:00 PM",  venue: "Rm 204", lecturer: "Prof. Wanjiku",  capacity: 40, enrolled: 18, prerequisites: ["MAT 2100"], description: "Probability theory, statistical inference, hypothesis testing, and regression." },
];

const applications = [
  { type: "letter",        subtype: "introduction", status: "ready",      title: "Introduction letter request",     body: "Requested for internship application at Safaricom PLC.",       created_at: daysAgo(5) },
  { type: "accommodation",                       status: "review",     title: "Accommodation application",        body: "Requesting on-campus housing for Semester 3 2025.",            created_at: daysAgo(3) },
  { type: "transcript",                          status: "processing", title: "Official transcript request",       body: "Required for postgraduate application to Strathmore University.", created_at: daysAgo(1) },
];

const borrowings = [
  { book_title: "Clean Code",                   author: "Robert C. Martin",          borrowed_on: daysAgo(14), due_date: daysFromNow(7),  returned: false },
  { book_title: "The Pragmatic Programmer",     author: "David Thomas & Andrew Hunt", borrowed_on: daysAgo(30), due_date: daysAgo(2),      returned: false, overdue: true },
  { book_title: "Introduction to Algorithms",   author: "Cormen et al.",              borrowed_on: daysAgo(60), due_date: daysAgo(30),     returned: true  },
];

const notifications = [
  { title: "Grade released: CIT 3200",    body: "Your Database Systems grade has been posted. Check your grades page.", read: false, created_at: daysAgo(1), link: "/grades" },
  { title: "Fee reminder",                body: "Your fee balance of KES 45,000 is due in 8 days.",                        read: false, created_at: daysAgo(0), link: "/fees" },
  { title: "Exam timetable available",    body: "Semester 2 exam timetable has been published.",                            read: true,  created_at: daysAgo(2), link: "/timetable" },
];

async function clear(table) {
  const { error } = await supabase.from(table).delete().neq("id", "00000000-0000-0000-0000-000000000000");
  if (error) console.warn(`  ! clear ${table}: ${error.message}`);
}

async function main() {
  if (STUDENT_UID.startsWith("REPLACE")) {
    console.error("Set STUDENT_UID env var to the Supabase auth user UUID before running.");
    process.exit(1);
  }

  console.log("Seeding Supabase...");

  await supabase.from("users").upsert({
    id: STUDENT_UID,
    email: "j.kamau@student.usiu.ac.ke",
    display_name: "James Kamau",
    photo_url: null,
    role: "student",
    student_id: STUDENT_UID,
    programme: "BSc Computer Science",
    year_of_study: 3,
    created_at: monthsAgo(18),
  });
  console.log("+ user profile");

  await clear("grades");
  await supabase.from("grades").insert(grades.map((g) => ({ ...g, student_id: STUDENT_UID })));
  console.log(`+ ${grades.length} grades`);

  await supabase.from("fees").upsert({
    student_id: STUDENT_UID,
    total_fees: 130000,
    amount_paid: 85000,
    due_date: daysFromNow(8),
    tuition: 120000,
    activity_levy: 5000,
    library_fee: 3000,
    ict_levy: 2000,
    payments: [
      { amount: 45000, method: "M-Pesa", ref: "QHX7829KL", date: daysAgo(95) },
      { amount: 25000, method: "M-Pesa", ref: "QRT9921MM", date: daysAgo(75) },
      { amount: 15000, method: "M-Pesa", ref: "QAB4410ZZ", date: daysAgo(50) },
    ],
  });
  console.log("+ fees record");

  await clear("timetable");
  await supabase.from("timetable").insert(timetable.map((t) => ({ ...t, student_id: STUDENT_UID })));
  console.log(`+ ${timetable.length} timetable slots`);

  await clear("deadlines");
  await supabase.from("deadlines").insert(deadlines.map((d) => ({ ...d, student_id: STUDENT_UID })));
  console.log(`+ ${deadlines.length} deadlines`);

  await clear("announcements");
  await supabase.from("announcements").insert(announcements);
  console.log(`+ ${announcements.length} announcements`);

  await clear("units");
  await supabase.from("units").insert(units);
  console.log(`+ ${units.length} units`);

  await supabase.from("registrations").upsert({
    student_id: STUDENT_UID,
    units: [],
    updated_at: now(),
  });
  console.log("+ registrations (empty)");

  await clear("applications");
  await supabase.from("applications").insert(applications.map((a) => ({ ...a, student_id: STUDENT_UID })));
  console.log(`+ ${applications.length} applications`);

  await clear("borrowings");
  await supabase.from("borrowings").insert(borrowings.map((b) => ({ ...b, student_id: STUDENT_UID })));
  console.log(`+ ${borrowings.length} borrowings`);

  await clear("notifications");
  await supabase.from("notifications").insert(notifications.map((n) => ({ ...n, student_id: STUDENT_UID })));
  console.log(`+ ${notifications.length} notifications`);

  console.log("Done.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
