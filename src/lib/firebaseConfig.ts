/**
 * Firebase project details, kept free of any SDK imports so that pages which
 * only need to know "is Firebase set up?" do not pull the SDK into the main
 * bundle. The SDK itself is loaded in `firebase.ts`, used only by the admin.
 *
 * These values identify the project and are safe in frontend code — that is how
 * Firebase is designed. Protection comes from `firestore.rules`, which let
 * anyone read products but only a signed-in admin write them.
 */
export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

/**
 * When these are missing the site falls back to the products bundled in
 * `products.json`, so it still builds and runs before Firebase is connected.
 */
export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId,
);
