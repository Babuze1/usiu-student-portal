import {
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "./config";

const googleProvider = new GoogleAuthProvider();

// NOTE: hd restriction removed for development.
// Add it back before going to production:
// googleProvider.setCustomParameters({ hd: "usiu.ac.ke" });

export async function signInWithGoogle() {
  const result = await signInWithPopup(auth, googleProvider);
  const user = result.user;

  const userRef = doc(db, "users", user.uid);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    await setDoc(userRef, {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      photoURL: user.photoURL,
      role: "student",
      studentId: null,
      programme: "BSc Computer Science",
      yearOfStudy: 3,
      createdAt: new Date(),
    });
  }

  return {
    user,
    profile: userSnap.exists() ? userSnap.data() : { role: "student" },
  };
}

export async function signInWithStudentId(studentId, password) {
  const email = `${studentId.toLowerCase()}@student.usiu.ac.ke`;
  const result = await signInWithEmailAndPassword(auth, email, password);

  const userRef = doc(db, "users", result.user.uid);
  const userSnap = await getDoc(userRef);

  return { user: result.user, profile: userSnap.data() };
}

export async function signOut() {
  await firebaseSignOut(auth);
}

export async function resetPassword(studentId) {
  const email = `${studentId.toLowerCase()}@student.usiu.ac.ke`;
  await sendPasswordResetEmail(auth, email);
}
