// Leest de workshops uit inhoud/workshops/*.json. Die bestanden past Babette aan in Pages CMS
// (.pages.yml); de bestandsnaam is de link van de workshop: goodcook.json opent op …/#/goodcook.

export type Language = "nl" | "fr";

/** Een tafel (groepje) maakt nooit meer dan twee recepten. */
export const MAX_PER_TAFEL = 2;

export interface Recept {
  titel_nl: string;
  titel_fr: string;
  /** Eén foto van het gerecht, voor beide talen (zonder titel of logo's erop). */
  foto: string;
  /** Leeg: in beide talen. "nl" of "fr": alleen in die taal (de Franse en Nederlandse workshop verschillen soms). */
  alleen?: "" | "nl" | "fr";
}

export interface Stijl {
  lettertype?: string;
  achtergrond?: string;
  tekstkleur?: string;
  patroon?: string;
  tafelkleuren?: string[];
}

export interface Workshop {
  id: string;
  naam_nl: string;
  naam_fr: string;
  actief: boolean;
  volgorde: number;
  logo_nl: string;
  logo_fr?: string;
  min_tafels: number;
  max_tafels: number;
  stijl?: Stijl;
  recepten: Recept[];
}

const bestanden = import.meta.glob<Omit<Workshop, "id">>("/inhoud/workshops/*.json", {
  eager: true,
  import: "default",
});

export const WORKSHOPS: Workshop[] = Object.entries(bestanden)
  .map(([pad, data]) => {
    const min = Math.max(1, Number(data.min_tafels) || 3);
    const max = Math.max(min, Number(data.max_tafels) || 5);
    return {
      ...data,
      id: pad.split("/").pop()!.replace(/\.json$/, ""),
      actief: data.actief !== false,
      volgorde: Number(data.volgorde) || 99,
      min_tafels: min,
      max_tafels: max,
      recepten: (data.recepten || []).filter((r) => r && (r.titel_nl || r.titel_fr)),
    };
  })
  .sort((a, b) => a.volgorde - b.volgorde || a.naam_nl.localeCompare(b.naam_nl));

export function vindWorkshop(id: string): Workshop | undefined {
  return WORKSHOPS.find((w) => w.id === id);
}

/**
 * Een pad uit Pages CMS ("/afbeeldingen/x.png") omzetten naar een adres dat op elk webadres werkt.
 * In de gepubliceerde versie bestaat van elke afbeelding alleen een lichte WebP-versie
 * (scripts/afbeeldingen.mjs), dus vragen we die op.
 */
export function afbeelding(pad: string | undefined): string {
  if (!pad) return "";
  if (/^https?:\/\//.test(pad)) return pad;
  let rel = pad.replace(/^\/+/, "");
  if (import.meta.env.PROD && rel.startsWith("afbeeldingen/")) rel = rel.replace(/\.(png|jpe?g|webp)$/i, ".webp");
  return import.meta.env.BASE_URL + rel;
}

/** Vaste sleutel voor een recept, zodat een bewaarde verdeling klopt ook als de volgorde verandert. */
export function receptSleutel(r: Recept): string {
  // Foto én naam: twee recepten kunnen dezelfde foto hebben (bv. Boules d'énergie en Tartinade d'énergie).
  return `${r.foto}|${r.titel_nl}|${r.titel_fr}`;
}

export function naam(w: Workshop, taal: Language): string {
  return (taal === "fr" && w.naam_fr) || w.naam_nl;
}

export function logo(w: Workshop, taal: Language): string {
  return afbeelding((taal === "fr" && w.logo_fr) || w.logo_nl);
}

export function receptTitel(r: Recept, taal: Language): string {
  return (taal === "fr" && r.titel_fr) || r.titel_nl || r.titel_fr;
}

/** De recepten die in deze taal bij de workshop horen. */
export function receptenIn(w: Workshop, taal: Language): Recept[] {
  return w.recepten.filter((r) => !r.alleen || r.alleen === taal);
}
