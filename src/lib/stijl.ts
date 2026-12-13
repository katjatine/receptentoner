import type { CSSProperties } from "react";
import type { Workshop } from "./workshops";

// De eigen stijl van elke workshop (lettertype, kleuren, patroon), afgeleid van de receptkaarten
// en in te stellen in Pages CMS. Een workshop zonder stijl krijgt de GoodPlanet-stijl.
import "@fontsource/amatic-sc/latin-700.css";
import "@fontsource/bebas-neue/latin-400.css";
import "@fontsource/fredoka/latin-600.css";
import "@fontsource/medievalsharp/latin-400.css";
import "@fontsource/montserrat/latin-800.css";

/** De lettertypes die Babette kan kiezen. De browser laadt alleen het lettertype dat gebruikt wordt. */
// "teken" is de gemiddelde breedte van een letter (in em, na de schaal), om lange woorden passend te maken.
export const LETTERTYPES: Record<string, { familie: string; gewicht: number; hoofdletters?: boolean; schaal?: number; teken: number }> = {
  "Amatic SC": { familie: '"Amatic SC", cursive', gewicht: 700, schaal: 1.25, teken: 0.5 },
  "Bebas Neue": { familie: '"Bebas Neue", sans-serif', gewicht: 400, hoofdletters: true, schaal: 1.15, teken: 0.5 },
  Fredoka: { familie: "Fredoka, sans-serif", gewicht: 600, teken: 0.6 },
  MedievalSharp: { familie: "MedievalSharp, serif", gewicht: 400, teken: 0.62 },
  Montserrat: { familie: "Montserrat, sans-serif", gewicht: 800, hoofdletters: true, schaal: 0.85, teken: 0.68 },
};

/** Hoe groot een naam hoogstens kan, zodat het langste woord in de gegeven breedte past. */
export function pastIn(st: WorkshopStijl, namen: string[], breedte: number) {
  const langste = Math.max(4, ...namen.flatMap((n) => n.split(/\s+/)).map((w) => w.length));
  return breedte / (langste * st.lettertype.teken * 1.08);
}

const STANDAARD = {
  lettertype: "Amatic SC",
  achtergrond: "#D6E7F4",
  tekstkleur: "#1F2937",
  patroon: "geen",
  tafelkleuren: ["#E67E22", "#4A9FD8", "#5A9E3A", "#9B59B6", "#E74C3C", "#16A085"],
};

const isKleur = (k?: string) => !!k && /^#[0-9a-f]{6}$/i.test(k);

export function stijlVan(w: Workshop) {
  const s = w.stijl || {};
  const lettertype = LETTERTYPES[s.lettertype || ""] ? s.lettertype! : STANDAARD.lettertype;
  const kleuren = (s.tafelkleuren || []).filter(isKleur);
  return {
    lettertype: LETTERTYPES[lettertype],
    achtergrond: isKleur(s.achtergrond) ? s.achtergrond! : STANDAARD.achtergrond,
    tekstkleur: isKleur(s.tekstkleur) ? s.tekstkleur! : STANDAARD.tekstkleur,
    patroon: s.patroon || STANDAARD.patroon,
    tafelkleuren: kleuren.length ? kleuren : STANDAARD.tafelkleuren,
  };
}

export type WorkshopStijl = ReturnType<typeof stijlVan>;

export const tafelKleur = (st: WorkshopStijl, tafel: number) => st.tafelkleuren[(tafel - 1) % st.tafelkleuren.length];

/** Tekst in het lettertype van de workshop; grootte in pixels. */
export function titelLetter(st: WorkshopStijl, grootte: number): CSSProperties {
  const l = st.lettertype;
  return {
    fontFamily: l.familie,
    fontWeight: l.gewicht,
    textTransform: l.hoofdletters ? "uppercase" : undefined,
    fontSize: Math.round(grootte * (l.schaal ?? 1)),
    lineHeight: 1.05,
    letterSpacing: l.hoofdletters ? "0.02em" : undefined,
  };
}

/** Achtergrond van de pagina, met het patroon van de workshop. */
export function achtergrond(st: WorkshopStijl): CSSProperties {
  const basis: CSSProperties = { backgroundColor: st.achtergrond, color: st.tekstkleur };
  switch (st.patroon) {
    case "stippen": // GoodCook: gestippelde achtergrond zoals op de kaarten
      return { ...basis, backgroundImage: "radial-gradient(rgba(0,0,0,0.07) 2px, transparent 2.5px)", backgroundSize: "26px 26px" };
    case "perkament": // GoodCook Quest: oud perkament
      return {
        ...basis,
        backgroundImage:
          "radial-gradient(ellipse at center, rgba(255,255,255,0.35) 0%, rgba(255,255,255,0) 55%, rgba(120,80,30,0.18) 100%)",
      };
    default:
      return basis;
  }
}

/** Kleine Stap Slimme Hap: de geruite rand van de kaarten rond het hele scherm. */
export function heeftRuitjesrand(st: WorkshopStijl) {
  return st.patroon === "ruitjesrand";
}

export function ruitjesrand(st: WorkshopStijl): CSSProperties {
  const a = st.tafelkleuren[0] || "#F08F2A";
  const b = st.tafelkleuren[1] || "#79BDDF";
  return {
    borderStyle: "solid",
    borderWidth: 14,
    borderImage: `repeating-linear-gradient(45deg, ${a} 0 14px, #fff 14px 28px, ${b} 28px 42px, #fff 42px 56px) 14`,
  };
}
