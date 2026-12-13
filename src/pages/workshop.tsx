import { useEffect, useState } from "react";
import { Verdelen } from "@/components/verdelen";
import { Tonen, type TafelMetRecepten } from "@/components/tonen";
import { type Language, type Recept, MAX_PER_TAFEL, vindWorkshop, receptSleutel, afbeelding, receptenIn } from "@/lib/workshops";
import { useBewaard } from "@/lib/bewaard";
import NotFound from "@/pages/not-found";
import { stijlVan } from "@/lib/stijl";

interface Verdeling {
  tafels: number;
  /** receptsleutel → tafelnummer */
  toewijzing: Record<string, number>;
}

export default function WorkshopPagina({ workshopId }: { workshopId: string }) {
  const [taal, setTaal] = useBewaard<Language>("receptentoner:taal", "nl");
  // Alleen de recepten van de gekozen taal: de Franse en Nederlandse versie van een workshop verschillen soms.
  const basis = vindWorkshop(workshopId);
  const workshop = basis && { ...basis, recepten: receptenIn(basis, taal) };
  const [verdeling, setVerdeling] = useBewaard<Verdeling>(`receptentoner:verdeling:${workshopId}`, {
    tafels: workshop?.max_tafels ?? 5,
    toewijzing: {},
  });
  const [tonen, setTonen] = useState(false);

  // Alle foto's van deze workshop alvast laden, zodat ze er meteen staan bij "Toon aan de klas"
  // (en, na een eerste bezoek, ook zonder wifi).
  useEffect(() => {
    basis?.recepten.forEach((r) => r.foto && (new Image().src = afbeelding(r.foto)));
  }, [basis]);

  if (!workshop) return <NotFound />;
  const stijl = stijlVan(workshop);

  // Het aantal tafels altijd binnen wat de workshop toelaat (Babette kan dat in Pages CMS veranderen).
  const tafels = Math.min(workshop.max_tafels, Math.max(workshop.min_tafels, verdeling.tafels));
  const tafelVan = (r: Recept) => {
    const t = verdeling.toewijzing[receptSleutel(r)];
    return t && t <= tafels ? t : undefined; // een recept op een weggevallen tafel is weer te verdelen
  };

  const geef = (r: Recept, tafel: number | null) =>
    setVerdeling((v) => {
      const toewijzing = { ...v.toewijzing };
      if (tafel) toewijzing[receptSleutel(r)] = tafel;
      else delete toewijzing[receptSleutel(r)];
      return { ...v, toewijzing };
    });

  // Eerlijk verdelen: elk recept dat nog niet verdeeld is, gaat naar een tafel met het minst recepten
  // (bij gelijkstand een willekeurige), in willekeurige volgorde, en nooit meer dan MAX_PER_TAFEL per tafel.
  // Zijn er meer recepten dan plaatsen, dan blijven de overige bij "Nog te verdelen".
  const verdeelAutomatisch = () =>
    setVerdeling((v) => {
      const toewijzing = { ...v.toewijzing };
      const telling = Array.from({ length: tafels }, (_, i) =>
        workshop.recepten.filter((r) => toewijzing[receptSleutel(r)] === i + 1).length,
      );
      const open = workshop.recepten.filter((r) => !tafelVan(r)).sort(() => Math.random() - 0.5);
      for (const r of open) {
        const minst = Math.min(...telling);
        if (minst >= MAX_PER_TAFEL) break;
        const kandidaten = telling.map((n, i) => (n === minst ? i : -1)).filter((i) => i >= 0);
        const i = kandidaten[Math.floor(Math.random() * kandidaten.length)];
        toewijzing[receptSleutel(r)] = i + 1;
        telling[i]++;
      }
      return { ...v, toewijzing };
    });

  const tafelsVoorKlas: TafelMetRecepten[] = Array.from({ length: tafels }, (_, i) => ({
    nummer: i + 1,
    recepten: workshop.recepten.filter((r) => tafelVan(r) === i + 1),
  })).filter((t) => t.recepten.length > 0);

  return (
    <>
      <Verdelen
        workshop={workshop}
        stijl={stijl}
        taal={taal}
        setTaal={setTaal}
        tafels={tafels}
        setTafels={(n) => setVerdeling((v) => ({ ...v, tafels: n }))}
        tafelVan={tafelVan}
        aantalOp={(n) => workshop.recepten.filter((r) => tafelVan(r) === n).length}
        geef={geef}
        verdeelAutomatisch={verdeelAutomatisch}
        allesTerug={() => setVerdeling((v) => ({ ...v, toewijzing: {} }))}
        onToon={() => setTonen(true)}
      />
      {tonen && <Tonen workshop={workshop} stijl={stijl} tafels={tafelsVoorKlas} taal={taal} onSluit={() => setTonen(false)} />}
    </>
  );
}
