import { useState } from "react";
import { Link } from "wouter";
import { HelpCircle } from "lucide-react";
import { WORKSHOPS, afbeelding } from "@/lib/workshops";
import { stijlVan, achtergrond, tafelKleur } from "@/lib/stijl";

const STAPPEN = [
  { nl: "Kies je workshop", fr: "Choisissez votre atelier" },
  { nl: "Verdeel de recepten over de tafels: zelf of automatisch", fr: "Répartissez les recettes entre les tables : vous-même ou automatiquement" },
  { nl: "Toon ze schermvullend aan de klas; tik op een tafel om in te zoomen", fr: "Montrez-les en plein écran à la classe ; touchez une table pour l'agrandir" },
];

// Startscherm: alle actieve workshops, in de volgorde uit Pages CMS.
// Een workshop met een apart Frans logo toont beide logo's onder elkaar.
export default function WorkshopSelection() {
  const actief = WORKSHOPS.filter((w) => w.actief);
  const [uitleg, setUitleg] = useState(false);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6" style={{ backgroundColor: "#d6e7f4" }}>
      <img src={import.meta.env.BASE_URL + "logo-goodplanet.png"} alt="GoodPlanet" className="mb-8 h-32 object-contain sm:h-40" />

      <div className="mb-10 text-center">
        <h1 className="mb-2 text-3xl font-bold sm:text-4xl">Kies je workshop</h1>
        <p className="text-3xl font-bold sm:text-4xl">Choisissez votre atelier</p>
      </div>

      <div className="flex w-full max-w-6xl flex-wrap justify-center gap-8">
        {actief.map((w) => {
          const logos = [w.logo_nl, w.logo_fr].filter((l, i, alle) => l && alle.indexOf(l) === i) as string[];
          const label = w.naam_fr && w.naam_fr !== w.naam_nl ? `${w.naam_nl} / ${w.naam_fr}` : w.naam_nl;
          const st = stijlVan(w);
          return (
            <Link
              key={w.id}
              href={`/${w.id}`}
              aria-label={label}
              className="flex aspect-square w-44 items-center justify-center rounded-3xl p-4 shadow-md transition hover:-translate-y-1 hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500 sm:w-52"
              style={{ ...achtergrond(st), boxShadow: `inset 0 0 0 5px ${tafelKleur(st, 1)}` }}
            >
              {logos.length > 1 ? (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2">
                  {logos.map((l, i) => (
                    <img key={l} src={afbeelding(l)} alt={i === 0 ? w.naam_nl : w.naam_fr} className="max-h-20 max-w-[88%] object-contain" />
                  ))}
                </div>
              ) : logos.length === 1 ? (
                <img src={afbeelding(logos[0])} alt={label} className="max-h-full max-w-full object-contain" />
              ) : (
                <span className="text-center text-2xl font-bold">{label}</span>
              )}
            </Link>
          );
        })}
      </div>

      <div className="mt-12 flex flex-col items-center">
        <button
          onClick={() => setUitleg((u) => !u)}
          aria-expanded={uitleg}
          className="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-slate-700 hover:bg-white/50"
        >
          <HelpCircle className="h-5 w-5" /> Zo werkt het · Comment ça marche
        </button>
        {uitleg && (
          <ol className="mt-4 grid max-w-4xl gap-4 sm:grid-cols-3">
            {STAPPEN.map((s, i) => (
              <li key={i} className="rounded-2xl bg-white/70 p-4 text-sm">
                <span className="mb-2 flex h-8 w-8 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground">{i + 1}</span>
                <p className="font-medium">{s.nl}</p>
                <p className="text-slate-600">{s.fr}</p>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
