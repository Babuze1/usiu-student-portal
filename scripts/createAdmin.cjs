// scripts/createAdmin.cjs
// Run with: node scripts/createAdmin.cjs
// Creates the first admin user for the portal

const { initializeApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const { getFirestore } = require("firebase-admin/firestore");

// Use application default credentials (Firebase CLI auth)
initializeApp();

const auth = getAuth();
const db = getFirestore();

async function createAdmin() {
  const adminEmail = "admin@usiu.ac.ke";
  const adminPassword = "admin123456"; // Change this password!
  const adminDisplayName = "System Administrator";

  try {
    // Check if admin already exists
    try {
      const existingUser = await auth.getUserByEmail(adminEmail);
      console.log("Admin user already exists:", existingUser.uid);
      return;
    } catch (e) {
      // User doesn't exist, continue
    }

    // Create admin auth user
    const userRecord = await auth.createUser({
      email: adminEmail,
      password: adminPassword,
      displayName: adminDisplayName,
    });

    // Create admin profile in Firestore
    await db.collection("users").doc(userRecord.uid).set({
      uid: userRecord.uid,
      email: adminEmail,
      displayName: adminDisplayName,
      role: "admin",
      createdAt: new Date(),
    });

    console.log("\n✅ Admin user created successfully!");
    console.log("Email:", adminEmail);
    console.log("Password:", adminPassword);
    console.log("UID:", userRecord.uid);
    console.log("\n⚠️ IMPORTANT: Change the password immediately and never expose .env files!");
  } catch (err) {
    console.error("Error creating admin:", err.message);
    console.error(err);
  }
  
  process.exit(0);
}

createAdmin();