import { initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";
import { firebaseConfig, isFirebaseConfigured } from "./firebaseConfig";

/**
 * The full Firebase SDK, used only by the admin dashboard for signing in and
 * writing products. Customers read the catalogue over REST (see
 * `firestoreRest.ts`) so they never download any of this.
 */

let app: FirebaseApp | null = null;
let db: Firestore | null = null;
let auth: Auth | null = null;

function getApp() {
  if (!isFirebaseConfigured) return null;
  if (!app) app = initializeApp(firebaseConfig);
  return app;
}

export function getDb() {
  const instance = getApp();
  if (!instance) return null;
  if (!db) db = getFirestore(instance);
  return db;
}

export function getFirebaseAuth() {
  const instance = getApp();
  if (!instance) return null;
  if (!auth) auth = getAuth(instance);
  return auth;
}
