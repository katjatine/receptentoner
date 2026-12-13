// Laat de receptentoner werken bij slechte of geen wifi in de klas, na een eerste bezoek op dat toestel.
// - Pagina: altijd eerst van het net (zo komt elke wijziging uit Pages CMS meteen door), anders uit de cache.
// - Scripts, stijl en afbeeldingen: meteen uit de cache als ze er zijn, en op de achtergrond vernieuwd.
const CACHE = "receptentoner-v1";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const kopie = res.clone();
          caches.open(CACHE).then((c) => c.put(req, kopie));
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match("./"))),
    );
    return;
  }

  e.respondWith(
    caches.open(CACHE).then(async (c) => {
      const hit = await c.match(req);
      const vernieuw = fetch(req)
        .then((res) => {
          if (res.ok) c.put(req, res.clone());
          return res;
        })
        .catch(() => hit);
      if (hit) {
        e.waitUntil(vernieuw);
        return hit;
      }
      return vernieuw;
    }),
  );
});
