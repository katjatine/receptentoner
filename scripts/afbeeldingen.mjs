// Na het bouwen: maakt van elke afbeelding in dist/afbeeldingen een lichte WebP-versie
// (hoogstens 1600 pixels hoog) en haalt het zware origineel uit dist. In de repository blijven
// de originelen uit Pages CMS staan; alleen de gepubliceerde site krijgt de lichte versies.
// De app vraagt in de gepubliceerde versie altijd naam.webp op (zie afbeelding() in src/lib/workshops.ts).
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const map = "dist/afbeeldingen";
const MAX_HOOGTE = 1600;
let voor = 0, na = 0, aantal = 0;

function* bestanden(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* bestanden(p);
    else if (/\.(png|jpe?g|webp)$/i.test(e.name)) yield p;
  }
}

for (const bron of [...bestanden(map)]) {
  const doel = bron.replace(/\.(png|jpe?g|webp)$/i, ".webp");
  const invoer = fs.readFileSync(bron);
  const uit = await sharp(invoer)
    .resize({ height: MAX_HOOGTE, withoutEnlargement: true })
    .webp({ quality: 80, effort: 5 })
    .toBuffer();
  voor += invoer.length;
  na += uit.length;
  aantal++;
  if (bron !== doel) fs.rmSync(bron);
  fs.writeFileSync(doel, uit);
}

const mb = (b) => (b / 1024 / 1024).toFixed(1) + " MB";
console.log(`Afbeeldingen: ${aantal} omgezet naar WebP, ${mb(voor)} → ${mb(na)}.`);
