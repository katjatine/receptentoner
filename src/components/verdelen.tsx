import { useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, Play, Shuffle, Undo2, Link2, Check, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Foto } from "@/components/foto";
import { Kiezer } from "@/components/kiezer";
import { type Workshop, type Recept, type Language, MAX_PER_TAFEL, logo, naam, receptSleutel, receptTitel } from "@/lib/workshops";
import { type WorkshopStijl, achtergrond, tafelKleur, titelLetter } from "@/lib/stijl";
import { tekst } from "@/lib/teksten";
import { cn } from "@/lib/utils";

interface Props {
  workshop: Workshop;
  stijl: WorkshopStijl;
  taal: Language;
  setTaal: (t: Language) => void;
  tafels: number;
  setTafels: (n: number) => void;
  tafelVan: (r: Recept) => number | undefined;
  aantalOp: (tafel: number) => number;
  geef: (r: Recept, tafel: number | null) => void;
  verdeelAutomatisch: () => void;
  allesTerug: () => void;
  onToon: () => void;
}

/** Een recept als knop: kleine foto en de naam. */
function ReceptKnop({ recept, taal, onClick, className }: { recept: Recept; taal: Language; onClick: () => void; className?: string }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex min-h-14 w-full items-center gap-3 rounded-xl bg-white p-1.5 pr-3 text-left shadow-sm ring-1 ring-black/10 transition hover:shadow-md hover:ring-black/20 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/40",
        className,
      )}
    >
      <Foto recept={recept} taal={taal} className="h-12 w-12 shrink-0 rounded-lg" />
      <span className="text-base font-semibold leading-tight">{receptTitel(recept, taal)}</span>
    </button>
  );
}

/** Het tafelnummer als gekleurde cirkel. */
function Nummer({ n, stijl, maat = 44 }: { n: number; stijl: WorkshopStijl; maat?: number }) {
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-full text-white shadow"
      style={{ width: maat, height: maat, backgroundColor: tafelKleur(stijl, n), ...titelLetter(stijl, maat * 0.6), lineHeight: 1 }}
    >
      {n}
    </span>
  );
}

/** Het scherm voor de coach: recepten over de tafels verdelen, op naam. */
export function Verdelen(p: Props) {
  const { workshop, stijl, taal, tafels } = p;
  // Ofwel kies je eerst een recept (en dan een tafel), ofwel een lege plaats aan een tafel (en dan een recept).
  const [gekozenRecept, setGekozenRecept] = useState<Recept | null>(null);
  const [gekozenTafel, setGekozenTafel] = useState<number | null>(null);
  const [gekopieerd, setGekopieerd] = useState(false);

  const nogTeVerdelen = workshop.recepten.filter((r) => !p.tafelVan(r));
  const aantallen = Array.from({ length: workshop.max_tafels - workshop.min_tafels + 1 }, (_, i) => workshop.min_tafels + i);
  const ietsVerdeeld = nogTeVerdelen.length < workshop.recepten.length;
  const vol = (n: number) => p.aantalOp(n) >= MAX_PER_TAFEL;
  const vrijePlaatsen = Array.from({ length: tafels }, (_, i) => Math.max(0, MAX_PER_TAFEL - p.aantalOp(i + 1))).reduce((a, b) => a + b, 0);
  const beeldmerk = logo(workshop, taal);

  const kopieerLink = async () => {
    const adres = `${location.origin}${location.pathname}#/${workshop.id}`;
    try {
      await navigator.clipboard.writeText(adres);
    } catch {
      window.prompt(tekst("link", taal), adres);
    }
    setGekopieerd(true);
    setTimeout(() => setGekopieerd(false), 2500);
  };

  const keuzeKnop = (actief: boolean) =>
    cn("min-w-10 px-3 py-2 text-sm font-semibold", actief ? "bg-primary text-primary-foreground" : "bg-white hover:bg-slate-50");

  return (
    <div className="min-h-screen" style={achtergrond(stijl)}>
      {/* Bovenbalk */}
      <header className="sticky top-0 z-30 border-b bg-white/95 text-slate-900 backdrop-blur">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-3 px-4 py-3">
          <Link href="/" className="rounded-full p-2 hover:bg-slate-100" title={tekst("terug", taal)} aria-label={tekst("terug", taal)}>
            <ArrowLeft className="h-6 w-6" />
          </Link>
          {beeldmerk ? (
            <img src={beeldmerk} alt={naam(workshop, taal)} className="h-14 max-w-40 object-contain" />
          ) : (
            <span className="text-xl font-bold">{naam(workshop, taal)}</span>
          )}

          <div className="flex overflow-hidden rounded-lg border" role="group" aria-label="Taal / Langue">
            {(["nl", "fr"] as const).map((t) => (
              <button key={t} onClick={() => p.setTaal(t)} className={keuzeKnop(taal === t)} aria-pressed={taal === t}>
                {t.toUpperCase()}
              </button>
            ))}
          </div>

          {aantallen.length > 1 && (
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-muted-foreground">{tekst("tafels", taal)}</span>
              <div className="flex overflow-hidden rounded-lg border" role="group" aria-label={tekst("tafels", taal)}>
                {aantallen.map((n) => (
                  <button key={n} onClick={() => p.setTafels(n)} className={keuzeKnop(tafels === n)} aria-pressed={tafels === n}>
                    {n}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="ml-auto flex flex-wrap items-center gap-2">
            <Button variant="ghost" size="sm" onClick={kopieerLink} title={tekst("link", taal)}>
              {gekopieerd ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
              <span className="hidden lg:inline">{gekopieerd ? tekst("gekopieerd", taal) : tekst("link", taal)}</span>
            </Button>
            {ietsVerdeeld && (
              <Button variant="outline" onClick={p.allesTerug}>
                <Undo2 className="h-4 w-4" /> {tekst("allesTerug", taal)}
              </Button>
            )}
            {nogTeVerdelen.length > 0 && vrijePlaatsen > 0 && (
              <Button variant="outline" onClick={p.verdeelAutomatisch} title={tekst("automatischUitleg", taal)}>
                <Shuffle className="h-4 w-4" /> {tekst("automatisch", taal)}
              </Button>
            )}
            <Button size="lg" onClick={p.onToon} disabled={!ietsVerdeeld} className="text-base">
              <Play className="h-5 w-5" /> {tekst("tonen", taal)}
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-[1400px] gap-6 px-4 py-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* De tafels, elk met twee plaatsen */}
        <section className="grid content-start gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label={tekst("tafels", taal)}>
          {Array.from({ length: tafels }, (_, i) => i + 1).map((n) => {
            const hier = workshop.recepten.filter((r) => p.tafelVan(r) === n);
            const lege = Math.max(0, MAX_PER_TAFEL - hier.length);
            return (
              <div
                key={n}
                className="rounded-2xl bg-white/90 p-3 shadow-sm"
                style={{ boxShadow: `inset 0 0 0 3px ${tafelKleur(stijl, n)}` }}
              >
                <div className="mb-2 flex items-center gap-2">
                  <Nummer n={n} stijl={stijl} />
                  <span className="sr-only">
                    {tekst("tafel", taal)} {n}
                  </span>
                </div>
                <div className="space-y-2">
                  {hier.map((r) => (
                    <ReceptKnop key={receptSleutel(r)} recept={r} taal={taal} onClick={() => setGekozenRecept(r)} />
                  ))}
                  {Array.from({ length: lege }, (_, j) => (
                    <button
                      key={j}
                      onClick={() => nogTeVerdelen.length && setGekozenTafel(n)}
                      disabled={!nogTeVerdelen.length}
                      className="flex min-h-14 w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 text-sm text-slate-500 transition enabled:hover:border-slate-400 enabled:hover:bg-slate-50 disabled:opacity-50"
                    >
                      <Plus className="h-4 w-4" /> {tekst("kiesRecept", taal)}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </section>

        {/* Nog te verdelen */}
        <section className="h-fit rounded-2xl bg-white/90 p-4 shadow-sm lg:sticky lg:top-24">
          <h2 className="text-xl font-semibold text-slate-900">
            {tekst("nogTeVerdelen", taal)} <span className="text-muted-foreground">({nogTeVerdelen.length})</span>
          </h2>
          {nogTeVerdelen.length > 0 ? (
            <>
              <p className="mb-3 mt-1 text-sm text-muted-foreground">
                {vrijePlaatsen > 0 ? tekst("tikOpRecept", taal) : tekst("allesVol", taal)}
              </p>
              <div className="space-y-2">
                {nogTeVerdelen.map((r) => (
                  <ReceptKnop key={receptSleutel(r)} recept={r} taal={taal} onClick={() => setGekozenRecept(r)} />
                ))}
              </div>
            </>
          ) : (
            <div className="mt-3 space-y-4">
              <p>{tekst("allesVerdeeld", taal)}</p>
              <Button size="lg" onClick={p.onToon} className="w-full text-base">
                <Play className="h-5 w-5" /> {tekst("tonen", taal)}
              </Button>
            </div>
          )}
        </section>
      </main>

      {/* Recept gekozen: naar welke tafel? */}
      {gekozenRecept && (
        <Kiezer
          onSluit={() => setGekozenRecept(null)}
          toets={(k) => {
            const n = Number(k);
            if (n >= 1 && n <= tafels && (n === p.tafelVan(gekozenRecept) || !vol(n))) {
              p.geef(gekozenRecept, n);
              setGekozenRecept(null);
            }
          }}
          titel={
            <div className="flex items-center gap-4">
              <Foto recept={gekozenRecept} taal={taal} className="h-20 w-20 shrink-0 rounded-xl" />
              <div>
                <h2 className="text-xl font-bold leading-tight">{receptTitel(gekozenRecept, taal)}</h2>
                <p className="text-sm text-muted-foreground">{tekst("kiesTafel", taal)}</p>
              </div>
            </div>
          }
        >
          <div className="grid grid-cols-3 gap-3">
            {Array.from({ length: tafels }, (_, i) => i + 1).map((n) => {
              const huidige = n === p.tafelVan(gekozenRecept);
              const kan = huidige || !vol(n);
              return (
                <button
                  key={n}
                  disabled={!kan}
                  onClick={() => {
                    p.geef(gekozenRecept, n);
                    setGekozenRecept(null);
                  }}
                  className={cn(
                    "flex flex-col items-center gap-1 rounded-xl p-3 ring-1 ring-black/10 transition enabled:hover:bg-slate-50 disabled:opacity-40",
                    huidige && "ring-4 ring-primary/50",
                  )}
                >
                  <Nummer n={n} stijl={stijl} maat={52} />
                  <span className="text-xs text-muted-foreground">{kan ? `${p.aantalOp(n)} / ${MAX_PER_TAFEL}` : tekst("vol", taal)}</span>
                </button>
              );
            })}
          </div>
          <div className="mt-4 flex flex-wrap justify-end gap-2">
            {p.tafelVan(gekozenRecept) && (
              <Button
                variant="outline"
                onClick={() => {
                  p.geef(gekozenRecept, null);
                  setGekozenRecept(null);
                }}
              >
                <Undo2 className="h-4 w-4" /> {tekst("terugNaarLijst", taal)}
              </Button>
            )}
            <Button variant="ghost" onClick={() => setGekozenRecept(null)}>
              {tekst("annuleer", taal)}
            </Button>
          </div>
        </Kiezer>
      )}

      {/* Lege plaats gekozen: welk recept? */}
      {gekozenTafel && (
        <Kiezer
          onSluit={() => setGekozenTafel(null)}
          titel={
            <div className="flex items-center gap-3">
              <Nummer n={gekozenTafel} stijl={stijl} maat={52} />
              <h2 className="text-xl font-bold">{tekst("welkRecept", taal)}</h2>
              <button className="ml-auto rounded-full p-2 hover:bg-slate-100" onClick={() => setGekozenTafel(null)} aria-label={tekst("annuleer", taal)}>
                <X className="h-5 w-5" />
              </button>
            </div>
          }
        >
          <div className="space-y-2">
            {nogTeVerdelen.map((r) => (
              <ReceptKnop
                key={receptSleutel(r)}
                recept={r}
                taal={taal}
                onClick={() => {
                  p.geef(r, gekozenTafel);
                  setGekozenTafel(null);
                }}
              />
            ))}
          </div>
        </Kiezer>
      )}
    </div>
  );
}
