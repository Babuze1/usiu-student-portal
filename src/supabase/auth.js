import { supabase } from "./client";

// ── Sign in with USIU email + password ───────────────────────────────────────
export async function signInWithEmail(email, password) {
  const allowedDomains = ["@usiu.ac.ke", "@student.usiu.ac.ke", "@lecturer.usiu.ac.ke"];
  if (!allowedDomains.some((domain) => email.endsWith(domain))) {
    throw new Error("You must use your USIU email address (@usiu.ac.ke, @student.usiu.ac.ke, or @lecturer.usiu.ac.ke).");
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });

  if (error) throw error;
  return data;
}

// ── Sign up new student ───────────────────────────────────────────────────────
export async function signUpWithEmail(email, password, displayName) {
  const allowedDomains = ["@usiu.ac.ke", "@student.usiu.ac.ke", "@lecturer.usiu.ac.ke"];
  if (!allowedDomains.some((domain) => email.endsWith(domain))) {
    throw new Error("You must use your USIU email address.");
  }

  const { data, error } = await supabase.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: {
      data: {
        full_name: displayName,
      },
    },
  });

  if (error) throw error;
  return data;
}

// ── Sign out ──────────────────────────────────────────────────────────────────
export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

// ── Password reset ────────────────────────────────────────────────────────────
export async function resetPassword(email) {
  const allowedDomains = ["@usiu.ac.ke", "@student.usiu.ac.ke", "@lecturer.usiu.ac.ke"];
  if (!allowedDomains.some((domain) => email.endsWith(domain))) {
    throw new Error("Enter your USIU email address.");
  }

  const { error } = await supabase.auth.resetPasswordForEmail(
    email.trim().toLowerCase(),
    {
      redirectTo: `${window.location.origin}/reset-password`,
    },
  );

  if (error) throw error;
}

// ── Get or create user profile in public.users ────────────────────────────────
export async function getOrCreateProfile(user) {
  // Try to fetch existing profile
  const { data: existing, error: fetchError } = await supabase
    .from("users")
    .select("*")
    .eq("id", user.id)
    .single();

  // Return if found
  if (existing) return existing;

  // PGRST116 = row not found — expected for new users
  // Any other error is a real problem
  if (fetchError && fetchError.code !== "PGRST116") {
    throw fetchError;
  }

  // Create new profile
  const displayName =
    user.user_metadata?.full_name ?? user.email.split("@")[0].replace(".", " ");

  const { data, error: insertError } = await supabase
    .from("users")
    .insert({
      id: user.id,
      email: user.email,
      display_name: displayName,
      photo_url: null,
      role: "student",
    })
    .select()
    .single();

  if (insertError) throw insertError;
  return data;
}
