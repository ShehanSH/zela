import { createRemoteJWKSet, jwtVerify } from "jose";

/**
 * Verifies a Firebase ID token without needing a service account key, by
 * checking its signature against Google's public keys, then confirming the
 * signed-in email is one of the addresses listed in ADMIN_EMAILS.
 */
const JWKS = createRemoteJWKSet(
  new URL("https://www.googleapis.com/robot/v1/metadata/jwk/securetoken@system.gserviceaccount.com"),
);

export async function requireAdmin(req) {
  const projectId = process.env.VITE_FIREBASE_PROJECT_ID || process.env.FIREBASE_PROJECT_ID;
  if (!projectId) throw new Error("Firebase project is not configured on the server.");

  const header = req.headers?.authorization || req.headers?.get?.("authorization") || "";
  const token = String(header).replace(/^Bearer\s+/i, "").trim();
  if (!token) throw new Error("You need to sign in first.");

  const { payload } = await jwtVerify(token, JWKS, {
    issuer: `https://securetoken.google.com/${projectId}`,
    audience: projectId,
  });

  const allowed = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);

  const email = String(payload.email || "").toLowerCase();
  if (!allowed.length) throw new Error("ADMIN_EMAILS is not set on the server.");
  if (!allowed.includes(email)) throw new Error("This account is not allowed to manage products.");

  return { uid: payload.user_id || payload.sub, email };
}
