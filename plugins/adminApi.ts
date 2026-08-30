import type { Plugin } from "vite";

/**
 * Makes `/api/upload` work during `npm run dev`.
 *
 * In production that route is the Vercel function in `api/upload.js`. Locally
 * there is no Vercel runtime, so this middleware runs the same two steps:
 * verify the Firebase sign-in token, then store the image in Vercel Blob.
 * It needs BLOB_READ_WRITE_TOKEN and ADMIN_EMAILS in `.env.local`.
 */
export function adminApi(): Plugin {
  return {
    name: "zela-admin-dev-api",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use("/api/upload", async (req, res) => {
        res.setHeader("Content-Type", "application/json");

        if (req.method !== "POST") {
          res.statusCode = 405;
          return res.end(JSON.stringify({ error: "Method not allowed" }));
        }

        try {
          const { requireAdmin } = await import("../lib/server/adminAuth.mjs");
          await requireAdmin(req);
        } catch (error) {
          res.statusCode = 401;
          return res.end(JSON.stringify({ error: (error as Error).message }));
        }

        try {
          if (!process.env.BLOB_READ_WRITE_TOKEN) {
            throw new Error("BLOB_READ_WRITE_TOKEN is missing from .env.local");
          }

          const url = new URL(req.url ?? "/", "http://localhost");
          const filename = (url.searchParams.get("filename") || "image.webp").replace(/[^a-zA-Z0-9._-]/g, "_");

          const chunks: Buffer[] = [];
          for await (const chunk of req) chunks.push(chunk as Buffer);
          const body = Buffer.concat(chunks);
          if (!body.length) throw new Error("Empty upload");

          const { put } = await import("@vercel/blob");
          const blob = await put(`products/${filename}`, body, {
            access: "public",
            contentType: req.headers["content-type"] || "image/webp",
            addRandomSuffix: true,
            token: process.env.BLOB_READ_WRITE_TOKEN,
          });

          res.statusCode = 200;
          return res.end(JSON.stringify({ url: blob.url }));
        } catch (error) {
          res.statusCode = 500;
          return res.end(JSON.stringify({ error: (error as Error).message }));
        }
      });
    },
  };
}
