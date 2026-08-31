import sharp from "sharp";
import { mkdirSync, readdirSync, statSync, existsSync, copyFileSync } from "node:fs";
import { join, extname, basename } from "node:path";

const root = process.cwd();
const sourceDir = join(root, "images");
const publicDir = join(root, "public");
const outDir = join(publicDir, "images");

mkdirSync(outDir, { recursive: true });

async function toWebp(input, output, { width, quality = 78 } = {}) {
  mkdirSync(join(output, ".."), { recursive: true });
  let pipeline = sharp(input).rotate();
  if (width) {
    pipeline = pipeline.resize({ width, withoutEnlargement: true });
  }
  await pipeline.webp({ quality, effort: 4 }).toFile(output);
}

async function run() {
  const logoSrc = join(root, "newlogo.png");
  if (existsSync(logoSrc)) {
    await sharp(logoSrc)
      .resize({ width: 512, withoutEnlargement: true })
      .png({ compressionLevel: 9 })
      .toFile(join(publicDir, "newlogo.png"));
    await sharp(logoSrc)
      .resize({ width: 180, height: 180, fit: "cover" })
      .png()
      .toFile(join(publicDir, "favicon.png"));
  }

  // Homepage hero banner: wide desktop crop + tighter mobile crop.
  const bannerSrc = join(root, "homepagebanner.png");
  if (existsSync(bannerSrc)) {
    await toWebp(bannerSrc, join(publicDir, "hero-banner.webp"), { width: 2000, quality: 82 });
    await toWebp(bannerSrc, join(publicDir, "hero-banner-small.webp"), { width: 1100, quality: 80 });
  }

  const sizeChartCandidates = [
    join(root, "newsizechart.jpeg"),
    join(sourceDir, "sizechart.png"),
  ];
  for (const sizeChart of sizeChartCandidates) {
    if (!existsSync(sizeChart)) continue;
    await toWebp(sizeChart, join(outDir, "sizechart.webp"), { width: 1600, quality: 86 });
    break;
  }

  const items = readdirSync(sourceDir).filter((name) => {
    const full = join(sourceDir, name);
    return statSync(full).isDirectory();
  });

  for (const item of items) {
    const folder = join(sourceDir, item);
    const destFolder = join(outDir, item);
    mkdirSync(destFolder, { recursive: true });
    const files = readdirSync(folder).filter((file) =>
      [".png", ".jpg", ".jpeg", ".webp"].includes(extname(file).toLowerCase()),
    );

    for (const file of files) {
      const input = join(folder, file);
      const name = basename(file, extname(file));
      const output = join(destFolder, `${name}.webp`);
      await toWebp(input, output, { width: 1400, quality: 78 });
      console.log(`optimized ${item}/${file}`);
    }
  }

  const ogSource = join(publicDir, "hero-banner-small.webp");
  if (existsSync(ogSource)) {
    copyFileSync(ogSource, join(publicDir, "og-default.webp"));
  }

  console.log("Image optimization complete.");
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
