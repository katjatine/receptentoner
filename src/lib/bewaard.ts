import { useEffect, useState } from "react";

// Bewaart een waarde in deze browser (localStorage), zodat een verdeling er nog is na het herladen
// van de pagina of als de coach de verdeling vooraf klaarzet op hetzelfde toestel.
export function useBewaard<T>(sleutel: string, beginwaarde: T) {
  const [waarde, setWaarde] = useState<T>(() => {
    try {
      const ruw = localStorage.getItem(sleutel);
      if (!ruw) return beginwaarde;
      const gelezen = JSON.parse(ruw);
      return typeof beginwaarde === "object" && beginwaarde !== null ? { ...beginwaarde, ...gelezen } : gelezen;
    } catch {
      return beginwaarde;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(sleutel, JSON.stringify(waarde));
    } catch {
      /* privévenster of opslag uitgeschakeld: dan gewoon niet bewaren */
    }
  }, [sleutel, waarde]);
  return [waarde, setWaarde] as const;
}
