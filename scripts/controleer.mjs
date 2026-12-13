// Kijkt elke workshop in inhoud/workshops/ na vóór de site gebouwd wordt (lokaal en op GitHub).
// Klopt er iets niet, dan stopt de publicatie en blijft de vorige versie online. De melding zegt welk
// bestand en welk recept, zodat het in Pages CMS te herstellen is.
import fs from "node:fs";
import path from "node:path";

const map = "inhoud/workshops";
const fouten = [];
const bestanden = fs.readdirSync(map).filter((f) => f.endsWith(".json"));
if (!bestanden.length) fouten.push(`Geen enkele workshop gevonden in ${map}.`);

function bestaat(pad) {
  if (!pad) return false;
  return fs.existsSync(path.join("public", pad.replace(/^\/+/, "")));
}

for (const f of bestanden) {
  let w;
  try {
    w = JSON.parse(fs.readFileSync(path.join(map, f), "utf8"));
  } catch (e) {
    fouten.push(`${f}: geen geldige JSON (${e.message}).`);
    continue;
  }
  if (!/^[a-z0-9-]+$/.test(f.replace(/\.json$/, "")))
    fouten.push(`${f}: de bestandsnaam mag alleen kleine letters, cijfers en streepjes bevatten (het is de link).`);
  if (!w.naam_nl) fouten.push(`${f}: de naam (Nederlands) ontbreekt.`);
  if (w.logo_nl && !bestaat(w.logo_nl)) fouten.push(`${f}: logo NL niet gevonden: ${w.logo_nl}`);
  if (w.logo_fr && !bestaat(w.logo_fr)) fouten.push(`${f}: logo FR niet gevonden: ${w.logo_fr}`);
  const min = Number(w.min_tafels), max = Number(w.max_tafels);
  if (!(min >= 1)) fouten.push(`${f}: minimum aantal tafels moet 1 of meer zijn.`);
  if (!(max >= min)) fouten.push(`${f}: maximum aantal tafels (${w.max_tafels}) is kleiner dan het minimum (${w.min_tafels}).`);
  if (max > 12) fouten.push(`${f}: maximum aantal tafels is ${max}; meer dan 12 past niet op het scherm.`);
  const kleur = (k) => /^#[0-9a-f]{6}$/i.test(k);
  const st = w.stijl || {};
  for (const k of ["achtergrond", "tekstkleur"])
    if (st[k] && !kleur(st[k])) fouten.push(`${f}: stijl, ${k} "${st[k]}" is geen kleurcode zoals #F7A31C.`);
  (st.tafelkleuren || []).forEach((k, i) => {
    if (k && !kleur(k)) fouten.push(`${f}: stijl, tafelkleur ${i + 1} "${k}" is geen kleurcode zoals #F7A31C.`);
  });
  (w.recepten || []).forEach((r, i) => {
    const wie = `${f}, recept ${i + 1} (${r?.titel_nl || "zonder naam"})`;
    if (!r?.titel_nl) fouten.push(`${wie}: de naam (Nederlands) ontbreekt.`);
    if (r?.alleen && !["nl", "fr"].includes(r.alleen)) fouten.push(`${wie}: "alleen in" moet leeg, nl of fr zijn.`);
    if (r?.foto && !bestaat(r.foto)) fouten.push(`${wie}: foto niet gevonden: ${r.foto}`);
  });
}

if (fouten.length) {
  console.error("\nDe receptentoner wordt niet gepubliceerd. Te herstellen in Pages CMS:\n");
  for (const f of fouten) console.error("  - " + f);
  console.error("");
  process.exit(1);
}
console.log(`Controle in orde: ${bestanden.length} workshops.`);
