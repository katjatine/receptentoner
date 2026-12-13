import { type Recept, type Language, receptTitel, afbeelding } from "@/lib/workshops";
import { cn } from "@/lib/utils";

/** De foto van een recept, bijgesneden om het vak te vullen. Zonder foto: een zacht vlak. */
export function Foto({ recept, taal, className }: { recept: Recept; taal: Language; className?: string }) {
  if (!recept.foto) return <div className={cn("bg-black/5", className)} />;
  return (
    <img
      src={afbeelding(recept.foto)}
      alt={receptTitel(recept, taal)}
      draggable={false}
      className={cn("block select-none object-cover", className)}
    />
  );
}
