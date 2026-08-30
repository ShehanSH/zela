const MAX_WIDTH = 1400;
const QUALITY = 0.82;

/**
 * Shrinks and converts a photo to WebP in the browser before uploading.
 *
 * Phone photos are often 4-6 MB; this brings them down to roughly 100-200 KB,
 * which keeps the shop fast for customers and storage costs at zero.
 */
export async function compressImage(file: File): Promise<{ blob: Blob; filename: string }> {
  const bitmap = await createImageBitmap(file);

  const scale = Math.min(1, MAX_WIDTH / bitmap.width);
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not process this image.");
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close?.();

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/webp", QUALITY),
  );
  if (!blob) throw new Error("Could not convert this image.");

  const base = file.name.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9._-]/g, "-") || "image";
  return { blob, filename: `${base}.webp` };
}
