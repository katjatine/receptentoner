import { useEffect, useState } from "react";

/** De grootte van het browservenster, bijgehouden bij elke wijziging (ook bij volledig scherm). */
export function useVenster() {
  const lees = () => ({ breedte: window.innerWidth, hoogte: window.innerHeight });
  const [maat, setMaat] = useState(lees);
  useEffect(() => {
    const wijzig = () => setMaat(lees());
    window.addEventListener("resize", wijzig);
    return () => window.removeEventListener("resize", wijzig);
  }, []);
  return maat;
}
