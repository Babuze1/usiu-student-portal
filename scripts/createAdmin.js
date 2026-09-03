// scripts/createAdmin.js
// Run with: SUPABASE_SERVICE_ROLE_KEY=... node scripts/createAdmin.js
// Creates the first admin user and matching profile row.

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

const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!serviceKey) {
  console.error("SUPABASE_SERVICE_ROLE_KEY env var is required (use the service_role JWT from your Supabase dashboard).");
  process.exit(1);
}

const supabase = createClient(envVars.VITE_SUPABASE_URL, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const ADMIN_EMAIL = "admin@usiu.ac.ke";
const ADMIN_PASSWORD = "admin123456";
const ADMIN_NAME = "System Administrator";

async function main() {
  const { data: created, error: createErr } = await supabase.auth.admin.createUser({
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
    email_confirm: true,
    user_metadata: { full_name: ADMIN_NAME },
  });

  let userId;
  if (createErr) {
    if (!createErr.message.toLowerCase().includes("already")) {
      console.error("createUser failed:", createErr.message);
      process.exit(1);
    }
    const { data: list } = await supabase.auth.admin.listUsers();
    const existing = list?.users?.find((u) => u.email === ADMIN_EMAIL);
    if (!existing) {
      console.error("User exists but could not be looked up.");
      process.exit(1);
    }
    userId = existing.id;
    console.log("Admin already exists:", userId);
  } else {
    userId = created.user.id;
    console.log("Admin auth user created:", userId);
  }

  const { error: profileErr } = await supabase.from("users").upsert({
    id: userId,
    email: ADMIN_EMAIL,
    display_name: ADMIN_NAME,
    role: "admin",
  });

  if (profileErr) {
    console.error("Profile upsert failed:", profileErr.message);
    process.exit(1);
  }

  console.log("\nAdmin ready:");
  console.log("  Email:   ", ADMIN_EMAIL);
  console.log("  Password:", ADMIN_PASSWORD, "(change immediately)");
}

main();
