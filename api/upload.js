import { put } from "@vercel/blob";
import { requireAdmin } from "../lib/server/adminAuth.mjs";

function readBody(req) {
  // Depending on the runtime the body may already be buffered, or still be a
  // stream. Handle both so uploads work locally and on Vercel.
  if (Buffer.isBuffer(req.body)) return Promise.resolve(req.body);
  if (typeof req.body === "string") return Promise.resolve(Buffer.from(req.body));

  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

export default async function handler(req, res) {
  res.setHeader("Content-Type", "application/json");

  if (req.method !== "POST") {
    res.statusCode = 405;
    return res.end(JSON.stringify({ error: "Method not allowed" }));
  }

  try {
    await requireAdmin(req);
  } catch (error) {
    res.statusCode = 401;
    return res.end(JSON.stringify({ error: error.message }));
  }

  try {
    const url = new URL(req.url, `https://${req.headers.host}`);
    const filename = (url.searchParams.get("filename") || "image.webp").replace(/[^a-zA-Z0-9._-]/g, "_");
    const contentType = req.headers["content-type"] || "application/octet-stream";

    const body = await readBody(req);
    if (!body?.length) {
      res.statusCode = 400;
      return res.end(JSON.stringify({ error: "Empty upload" }));
    }

    const blob = await put(`products/${filename}`, body, {
      access: "public",
      contentType,
      addRandomSuffix: true,
    });

    res.statusCode = 200;
    return res.end(JSON.stringify({ url: blob.url }));
  } catch (error) {
    res.statusCode = 500;
    return res.end(JSON.stringify({ error: error?.message || "Upload failed" }));
  }
}
