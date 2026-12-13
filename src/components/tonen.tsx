import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, Shrink, X, LayoutGrid } from "lucide-react";
import { type Recept, type Language, type Workshop, receptSleutel, receptTitel, logo, naam, afbeelding } from "@/lib/workshops";
import { type WorkshopStijl, pastIn, achtergrond, heeftRuitjesrand, ruitjesrand, tafelKleur, titelLetter } from "@/lib/stijl";
import { tekst } from "@/lib/teksten";
import { useVenster } from "@/lib/maat";
import { cn } from "@/lib/utils";

export interface TafelMetRecepten {
  nummer: number;
  recepten: Recept[];
}

interface Props {
  workshop: Workshop;
  stijl: WorkshopStijl;
  tafels: TafelMetRecepten[];
  taal: Language;
  onSluit: () => void;
}

const klem = (x: number, min: number, max: number) => Math.max(min, Math.min(max, x));

/** Het tafelnummer: een gekleurde cirkel, in de kleur en het lettertype van de workshop. */
function Nummer({ nummer, stijl, maat, taal }: { nummer: number; stijl: WorkshopStijl; maat: number; taal: Language }) {
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-full text-white shadow-lg ring-4 ring-white"
      style={{ width: maat, height: maat, backgroundColor: tafelKleur(stijl, nummer) }}
      aria-label={`${tekst("tafel", taal)} ${nummer}`}
    >
      <span style={{ ...titelLetter(stijl, maat * 0.62), lineHeight: 1, textShadow: "0 2px 4px rgba(0,0,0,0.25)" }}>{nummer}</span>
    </div>
  );
}

// Foto's houden hun eigen verhouding: het vak mag hoogstens MARGE breder of smaller zijn dan de foto,
// zodat er nooit veel wordt weggesneden. Wat overblijft, wordt lege ruimte rond de foto.
const MARGE = 4 / 3; // minstens 75% van de foto blijft zichtbaar
const GEWONE_FOTO = 1.1; // breedte / hoogte van een gewone receptfoto, om te kiezen tussen naast of onder elkaar

/** Het grootste fotovak met een verhouding dicht bij die van de foto, binnen breedte × hoogte. */
function fotoVak(breedte: number, hoogte: number, verhouding: number) {
  const v = klem(breedte / Math.max(1, hoogte), verhouding / MARGE, verhouding * MARGE);
  let b = breedte;
  let h = b / v;
  if (h > hoogte) {
    h = hoogte;
    b = h * v;
  }
  return { b: Math.max(0, b), h: Math.max(0, h) };
}

/**
 * Hoe de recepten van één tafel in een vak passen: naast of onder elkaar, naargelang wat de grootste
 * foto's geeft (met plaats voor de naam eronder).
 */
function vakken(k: number, breedte: number, hoogte: number, tussen: number) {
  const opties = (k > 1 ? [false, true] : [false]).map((naast) => {
    const kolommen = naast ? k : 1;
    const rijen = naast ? 1 : Math.max(1, k);
    const vakBreedte = (breedte - (kolommen - 1) * tussen) / kolommen;
    const vakHoogte = (hoogte - (rijen - 1) * tussen) / rijen;
    const letter = klem(Math.min(vakBreedte / 7, vakHoogte / 5.5), 14, 64);
    const foto = fotoVak(vakBreedte, vakHoogte - 2.4 * letter, GEWONE_FOTO);
    return { kolommen, rijen, vakBreedte, vakHoogte, oppervlakte: foto.b * foto.h };
  });
  return opties.reduce((a, b) => (b.oppervlakte > a.oppervlakte ? b : a));
}

/** De lettergrootte voor de namen van één tafel: zo groot als het vak toelaat (gewoon), en zo dat het langste woord past. */
function letterVoor(stijl: WorkshopStijl, namen: string[], breedte: number, hoogte: number, tussen: number, max: number) {
  const v = vakken(namen.length, breedte, hoogte, tussen);
  const gewoon = klem(Math.min(v.vakBreedte / 7, v.vakHoogte / 5.5), 14, max);
  return { gewoon, past: klem(pastIn(stijl, namen, v.vakBreedte), 14, max) };
}

/** Eén recept: de foto in haar eigen verhouding, met de naam eronder, samen gecentreerd in het vak. */
function ReceptVak({
  recept,
  taal,
  stijl,
  breedte,
  hoogte,
  letter,
}: {
  recept: Recept;
  taal: Language;
  stijl: WorkshopStijl;
  breedte: number;
  hoogte: number;
  letter: number;
}) {
  const [verhouding, setVerhouding] = useState(GEWONE_FOTO);
  const titel = receptTitel(recept, taal);
  // Hoeveel regels de naam ongeveer inneemt, om de foto er niet mee te laten botsen.
  const l = stijl.lettertype;
  const regels = klem(Math.ceil((titel.length * l.teken * letter * 1.08) / Math.max(1, breedte)), 1, 3);
  const naamHoogte = (regels * 1.05 + 0.35) * letter * (l.schaal ?? 1);
  const foto = fotoVak(breedte, hoogte - naamHoogte, verhouding);
  return (
    <figure className="flex min-h-0 min-w-0 flex-col items-center justify-center">
      <div className="shrink-0 overflow-hidden rounded-xl bg-black/5" style={{ width: foto.b, height: foto.h }}>
        {recept.foto && (
          <img
            src={afbeelding(recept.foto)}
            alt={titel}
            draggable={false}
            onLoad={(e) => {
              const i = e.currentTarget;
              if (i.naturalWidth && i.naturalHeight) setVerhouding(i.naturalWidth / i.naturalHeight);
            }}
            className="block h-full w-full select-none object-cover"
          />
        )}
      </div>
      <figcaption
        lang={taal}
        className="shrink-0 pt-[0.3em] text-center [text-wrap:balance] [hyphens:auto] [overflow-wrap:break-word]"
        style={{ ...titelLetter(stijl, letter), color: stijl.tekstkleur, maxWidth: breedte }}
      >
        {titel}
      </figcaption>
    </figure>
  );
}

/** De recepten van één tafel: naast of onder elkaar. */
function Recepten({
  recepten,
  taal,
  stijl,
  breedte,
  hoogte,
  tussen,
  letter,
}: {
  recepten: Recept[];
  taal: Language;
  stijl: WorkshopStijl;
  breedte: number;
  hoogte: number;
  tussen: number;
  letter: number;
}) {
  const { kolommen, rijen, vakBreedte, vakHoogte } = vakken(recepten.length, breedte, hoogte, tussen);
  return (
    <div
      className="grid h-full w-full"
      style={{ gridTemplateColumns: `repeat(${kolommen}, minmax(0,1fr))`, gridTemplateRows: `repeat(${rijen}, minmax(0,1fr))`, gap: tussen }}
    >
      {recepten.map((r) => (
        <ReceptVak key={receptSleutel(r)} recept={r} taal={taal} stijl={stijl} breedte={vakBreedte} hoogte={vakHoogte} letter={letter} />
      ))}
    </div>
  );
}

/**
 * Schermvullende weergave voor de klas: het logo van de workshop, en per tafel een groot nummer met de
 * foto's en namen van de recepten. Geen knoppen om te verdelen. Tik op een tafel om die alleen te tonen
 * (bij het proeven, als elk groepje uitlegt wat het maakte); pijltjes gaan naar de vorige of volgende tafel.
 */
export function Tonen({ workshop, stijl, tafels, taal, onSluit }: Props) {
  const [uitvergroot, setUitvergroot] = useState<number | null>(null);
  const [volScherm, setVolScherm] = useState(!!document.fullscreenElement);
  const [tipZichtbaar, setTipZichtbaar] = useState(true);
  const venster = useVenster();

  // De knoppen (en de muisaanwijzer) verschijnen bij bewegen of tikken en verdwijnen na drie seconden.
  const [knoppenZichtbaar, setKnoppenZichtbaar] = useState(true);
  useEffect(() => {
    let t = setTimeout(() => setKnoppenZichtbaar(false), 3000);
    const toon = () => {
      setKnoppenZichtbaar(true);
      clearTimeout(t);
      t = setTimeout(() => setKnoppenZichtbaar(false), 3000);
    };
    const soorten = ["pointermove", "pointerdown", "keydown"] as const;
    soorten.forEach((s) => window.addEventListener(s, toon));
    return () => {
      clearTimeout(t);
      soorten.forEach((s) => window.removeEventListener(s, toon));
    };
  }, []);

  // Bij het openen meteen volledig scherm, en het scherm laten aanstaan zolang de recepten getoond worden.
  useEffect(() => {
    document.documentElement.requestFullscreen?.().catch(() => {});
    const wijzig = () => setVolScherm(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", wijzig);
    const t = setTimeout(() => setTipZichtbaar(false), 5000);
    let wakker: { release: () => Promise<void> } | null = null;
    const houdWakker = () =>
      (navigator as any).wakeLock
        ?.request("screen")
        .then((w: any) => (wakker = w))
        .catch(() => {});
    houdWakker();
    const zichtbaar = () => document.visibilityState === "visible" && houdWakker();
    document.addEventListener("visibilitychange", zichtbaar);
    return () => {
      document.removeEventListener("fullscreenchange", wijzig);
      document.removeEventListener("visibilitychange", zichtbaar);
      clearTimeout(t);
      wakker?.release().catch(() => {});
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    };
  }, []);

  const ga = useCallback(
    (stap: number) => setUitvergroot((i) => (i === null ? null : (i + stap + tafels.length) % tafels.length)),
    [tafels.length],
  );

  useEffect(() => {
    const toets = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (uitvergroot !== null) setUitvergroot(null);
        else onSluit();
      } else if (e.key === "ArrowRight" || e.key === " " || e.key === "PageDown") {
        e.preventDefault();
        if (uitvergroot === null) setUitvergroot(0);
        else ga(1);
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        if (uitvergroot === null) setUitvergroot(tafels.length - 1);
        else ga(-1);
      } else if (/^[1-9]$/.test(e.key)) {
        const i = tafels.findIndex((t) => t.nummer === Number(e.key));
        if (i >= 0) setUitvergroot(i);
      } else if (e.key.toLowerCase() === "f") {
        if (document.fullscreenElement) document.exitFullscreen();
        else document.documentElement.requestFullscreen?.();
      }
    };
    window.addEventListener("keydown", toets);
    return () => window.removeEventListener("keydown", toets);
  }, [uitvergroot, ga, onSluit, tafels]);

  const knop =
    "flex h-12 w-12 items-center justify-center rounded-full bg-white/85 text-slate-800 shadow-md ring-1 ring-black/10 transition hover:bg-white focus-visible:outline-none focus-visible:ring-4";
  const bediening = (
    <div
      className={cn(
        "absolute right-4 top-4 z-10 flex gap-2 transition-opacity duration-500",
        knoppenZichtbaar ? "opacity-100" : "pointer-events-none opacity-0",
      )}
    >
      {uitvergroot !== null && (
        <button className={knop} onClick={() => setUitvergroot(null)} title={tekst("overzicht", taal)} aria-label={tekst("overzicht", taal)}>
          <LayoutGrid className="h-6 w-6" />
        </button>
      )}
      {document.fullscreenEnabled && (
        <button
          className={knop}
          onClick={() => (volScherm ? document.exitFullscreen() : document.documentElement.requestFullscreen())}
          title={tekst("volledigScherm", taal)}
          aria-label={tekst("volledigScherm", taal)}
        >
          {volScherm ? <Shrink className="h-6 w-6" /> : <Expand className="h-6 w-6" />}
        </button>
      )}
      <button className={knop} onClick={onSluit} title={tekst("sluiten", taal)} aria-label={tekst("sluiten", taal)}>
        <X className="h-6 w-6" />
      </button>
    </div>
  );

  const rand = heeftRuitjesrand(stijl) ? 14 : 0;
  const B = venster.breedte - 2 * rand;
  const H = venster.hoogte - 2 * rand;
  const pad = klem(Math.min(B, H) * 0.03, 14, 40);
  const beeldmerk = logo(workshop, taal);

  const kop = (hoogte: number) => (
    <div className="flex shrink-0 items-center justify-center" style={{ height: hoogte }}>
      {beeldmerk ? (
        <img src={beeldmerk} alt={naam(workshop, taal)} className="h-full w-auto max-w-[60vw] object-contain drop-shadow-sm" />
      ) : (
        <h1 style={titelLetter(stijl, hoogte * 0.7)}>{naam(workshop, taal)}</h1>
      )}
    </div>
  );

  const scherm = (inhoud: React.ReactNode) => (
    <div
      className={cn("fixed inset-0 z-40 flex flex-col overflow-hidden", !knoppenZichtbaar && "cursor-none")}
      style={{ ...achtergrond(stijl), ...(rand ? ruitjesrand(stijl) : {}), padding: pad }}
    >
      {bediening}
      {inhoud}
    </div>
  );

  if (!tafels.length) {
    return scherm(
      <div className="flex flex-1 flex-col items-center justify-center gap-8 text-center">
        {kop(klem(H * 0.25, 80, 240))}
        <p className="text-2xl">{tekst("nogNietsVerdeeld", taal)}</p>
      </div>,
    );
  }

  // Eén tafel uitvergroot
  if (uitvergroot !== null) {
    const tafel = tafels[uitvergroot];
    const logoHoogte = klem(H * 0.14, 56, 160);
    const nummer = klem(Math.min(B, H) * 0.2, 80, 220);
    const pijl = tafels.length > 1 ? 72 : 0;
    const breedte = B - 2 * pad - nummer - pad - 2 * pijl;
    const hoogte = H - 2 * pad - logoHoogte - pad;
    return scherm(
      <>
        {kop(logoHoogte)}
        <div className="flex min-h-0 flex-1 items-center" style={{ gap: pad, marginTop: pad }}>
          {pijl > 0 && (
            <button className={cn(knop, "h-16 w-16 shrink-0")} onClick={() => ga(-1)} aria-label={tekst("vorige", taal)}>
              <ChevronLeft className="h-10 w-10" />
            </button>
          )}
          <div className="self-start">
            <Nummer nummer={tafel.nummer} stijl={stijl} maat={nummer} taal={taal} />
          </div>
          <div key={tafel.nummer} className="h-full min-w-0 flex-1 animate-in fade-in duration-300">
            <Recepten
              recepten={tafel.recepten}
              taal={taal}
              stijl={stijl}
              breedte={breedte}
              hoogte={hoogte}
              tussen={pad * 1.5}
              letter={(({ gewoon, past }) => Math.max(Math.min(gewoon, past), gewoon * 0.7))(
                letterVoor(stijl, tafel.recepten.map((r) => receptTitel(r, taal)), breedte, hoogte, pad * 1.5, 110),
              )}
            />
          </div>
          {pijl > 0 && (
            <button className={cn(knop, "h-16 w-16 shrink-0")} onClick={() => ga(1)} aria-label={tekst("volgende", taal)}>
              <ChevronRight className="h-10 w-10" />
            </button>
          )}
        </div>
      </>,
    );
  }

  // Overzicht: tot 4 tafels op één rij, vanaf 5 op twee rijen (3 + 2, 3 + 3 …).
  const n = tafels.length;
  const rijen = n <= 4 ? 1 : 2;
  const perRij = Math.ceil(n / rijen);
  const indeling = Array.from({ length: rijen }, (_, i) => tafels.slice(i * perRij, (i + 1) * perRij));
  const logoHoogte = klem(H * (rijen === 1 ? 0.2 : 0.16), 60, 220);
  const vakBreedte = (B - 2 * pad - (perRij - 1) * pad) / perRij;
  const vakHoogte = (H - 2 * pad - logoHoogte - rijen * pad) / rijen;
  const binnen = klem(Math.min(vakBreedte, vakHoogte) * 0.05, 8, 20);
  const nummer = klem(Math.min(vakBreedte, vakHoogte) * 0.2, 44, 130);
  // Alle namen op het scherm even groot; alleen een tafel met een heel lang woord krijgt kleinere letters.
  const maten = tafels.map((t) =>
    letterVoor(stijl, t.recepten.map((r) => receptTitel(r, taal)), vakBreedte - 2 * binnen, vakHoogte - 2 * binnen, binnen, 64),
  );
  const samen = Math.min(...maten.map((m) => m.gewoon));

  return scherm(
    <>
      {kop(logoHoogte)}
      <div className="flex min-h-0 flex-1 flex-col" style={{ gap: pad, marginTop: pad }}>
        {indeling.map((rij, r) => (
          <div key={r} className="flex min-h-0 flex-1 justify-center" style={{ gap: pad }}>
            {rij.map((tafel) => {
              // Een heel lang woord maakt de letters hoogstens 30% kleiner; de rest breekt af met een streepje.
              const letter = Math.max(Math.min(samen, maten[tafels.indexOf(tafel)].past), samen * 0.7);
              return (
              <button
                key={tafel.nummer}
                onClick={() => setUitvergroot(tafels.indexOf(tafel))}
                className="relative flex flex-col rounded-2xl bg-white text-left shadow-md transition hover:shadow-xl focus-visible:outline-none focus-visible:ring-4"
                style={{ width: vakBreedte, padding: binnen, boxShadow: `inset 0 0 0 4px ${tafelKleur(stijl, tafel.nummer)}` }}
                aria-label={`${tekst("tafel", taal)} ${tafel.nummer}`}
              >
                <div className="absolute z-10" style={{ left: -nummer * 0.18, top: -nummer * 0.18 }}>
                  <Nummer nummer={tafel.nummer} stijl={stijl} maat={nummer} taal={taal} />
                </div>
                <Recepten
                  recepten={tafel.recepten}
                  taal={taal}
                  stijl={stijl}
                  breedte={vakBreedte - 2 * binnen}
                  hoogte={vakHoogte - 2 * binnen}
                  tussen={binnen}
                  letter={letter}
                />
              </button>
              );
            })}
          </div>
        ))}
      </div>
      <div
        className={cn(
          "pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/70 px-4 py-2 text-white transition-opacity duration-700",
          tipZichtbaar ? "opacity-100" : "opacity-0",
        )}
      >
        {tekst("tikOmInTeZoomen", taal)}
      </div>
    </>,
  );
}
