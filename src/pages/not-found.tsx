import { Link } from "wouter";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-6 p-4 text-center" style={{ backgroundColor: "#d6e7f4" }}>
      <img src={import.meta.env.BASE_URL + "logo-goodplanet.png"} alt="GoodPlanet" className="h-24 object-contain" />
      <div>
        <h1 className="text-2xl font-bold">Deze workshop bestaat niet (meer)</h1>
        <p className="text-xl">Cet atelier n'existe pas (ou plus)</p>
      </div>
      <Link href="/" className="rounded-lg bg-primary px-5 py-3 font-semibold text-primary-foreground">
        Kies een workshop · Choisir un atelier
      </Link>
    </div>
  );
}
