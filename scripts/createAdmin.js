// scripts/createAdmin.js
// Run with: node scripts/createAdmin.js
// Creates an admin user in Supabase Auth and sets the role claim.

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
  envVars.VITE_SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false, autoRefreshToken: false } },
);

const email = process.env.ADMIN_EMAIL ?? "admin@usiu.ac.ke";
const password = process.env.ADMIN_PASSWORD ?? "admin123456";
const displayName = process.env.ADMIN_NAME ?? "System Administrator";

async function main() {
  console.log(`Creating admin user: ${email}`);

  // Create auth user
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: displayName },
  });

  if (error) {
    console.error("Error creating user:", error.message);
    process.exit(1);
  }

  const userId = data.user.id;
  console.log(`+ Auth user created: ${userId}`);

  // Create profile
  const { error: profileError } = await supabase.from("users").upsert({
    id: userId,
    email,
    display_name: displayName,
    role: "admin",
    programme: "IT Department",
    created_at: new Date().toISOString(),
  });

  if (profileError) {
    console.error("Error creating profile:", profileError.message);
  } else {
    console.log("+ Admin profile created");
  }

  console.log("\nAdmin user created successfully!");
  console.log(`Email: ${email}`);
  console.log(`Password: ${password}`);
  console.log("\nYou can now log in with these credentials.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
