import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const projectsDir = path.resolve("public/projects");
const thumbsDir = path.join(projectsDir, "thumbs");
const skip = new Set(["manifest.json", "readme.md"]);

fs.mkdirSync(thumbsDir, { recursive: true });

const files = fs.readdirSync(projectsDir).filter((name) => {
  if (skip.has(name.toLowerCase())) return false;
  return /\.(jpe?g|png|webp)$/i.test(name);
});

let written = 0;
for (const name of files) {
  const input = path.join(projectsDir, name);
  const output = path.join(thumbsDir, `${name.replace(/\.[^.]+$/, "")}.jpg`);
  const inputStat = fs.statSync(input);
  if (fs.existsSync(output) && fs.statSync(output).mtimeMs >= inputStat.mtimeMs) {
    continue;
  }
  await sharp(input)
    .rotate()
    .resize({ width: 480, height: 480, fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 68, mozjpeg: true })
    .toFile(output);
  written += 1;
}

console.log(`Project thumbnails ready (${files.length} photos, ${written} updated).`);
