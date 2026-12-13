# Receptentoner

Webapp van GoodPlanet Belgium om tijdens een workshop (GoodStart, GoodCook, GoodCook Quest, Kleine Stap Slimme Hap / Cap Collation …) de recepten over de tafels te verdelen en schermvullend aan de klas te tonen, in het Nederlands en het Frans. Verhuisd uit Replit in december 2026.

## Hoe het werkt in de klas

1. **Startscherm**: de coach kiest de workshop (of opent meteen de link uit de presentatie). Elke workshop staat er in zijn eigen kleuren.
2. **Verdelen**: op naam, met een klein fotootje. Tik op een recept en kies een tafel, of tik op een lege plaats aan een tafel en kies een recept. **Verdeel automatisch** verdeelt de rest eerlijk. Een tafel krijgt hoogstens 2 recepten (`MAX_PER_TAFEL` in `src/lib/workshops.ts`); zijn er meer recepten dan plaatsen, dan blijven de overige liggen. Het aantal tafels kies je bovenaan. De verdeling, het aantal tafels en de taal blijven bewaard in die browser, ook na herladen.
3. **Toon aan de klas**: volledig scherm met bovenaan groot het logo van de workshop, en per tafel een gekleurde cirkel met het nummer, de foto's en de namen van de recepten. Tot 4 tafels op één rij, vanaf 5 op twee rijen. Tik op een tafel (of druk op het cijfer) om die alleen te tonen, bv. bij het proeven; pijltjes, spatie of ← → gaan naar de vorige of volgende tafel, Esc gaat terug. De knoppen en de muisaanwijzer verdwijnen na drie seconden zonder beweging, en het scherm valt niet in slaap.

Foto's houden hun eigen verhouding: er wordt hoogstens een kwart weggesneden (`MARGE` in `src/components/tonen.tsx`). Alle namen op het scherm zijn even groot; een tafel met een heel lang woord krijgt hoogstens 30% kleinere letters, de rest breekt af met een streepje.

Licht en snel: de gepubliceerde site gebruikt WebP-versies van de foto's (`scripts/afbeeldingen.mjs`), de lettertypes staan op de site zelf (geen Google Fonts), en na een eerste bezoek werkt de toner ook zonder wifi (`public/sw.js`).

## Recepten en workshops aanpassen

Dat gebeurt in de browser met **Pages CMS** (app.pagescms.org), zonder code. Wat Pages CMS toont, staat in `.pages.yml`. Per workshop:

- naam (NL/FR), logo('s), tonen op het startscherm ja/nee, volgorde, minimum en maximum aantal tafels;
- **stijl**: lettertype (keuze uit vijf), achtergrondkleur, kleur van de namen, patroon (geen, stippen, perkament of gestreepte rand) en een kleur per tafel. Afgeleid van de receptkaarten in Canva;
- **recepten**: naam NL/FR, **foto van het gerecht** (zonder titel of logo's erop: de naam staat er in de klas groot onder) en **alleen in deze taal** (leeg = beide talen; NL of FR als de Nederlandse en Franse workshop verschillen, zoals bij GoodStart).

De foto's zijn in december 2026 uit de receptkaarten in Canva geknipt (mappen DLZ, GSA en VBL). Een nieuwe foto: in Canva de kaart of de foto downloaden en bijsnijden, dan opladen in Pages CMS.

Na elke opslag bouwt GitHub de site opnieuw en zet ze online (`.github/workflows/publiceer.yml`), meestal binnen twee minuten. Eerst loopt `scripts/controleer.mjs`: ontbreekt een foto, klopt een kleurcode of het aantal tafels niet, dan stopt de publicatie, blijft de vorige versie online en staat onder **Actions** in GitHub welke workshop en welk recept het probleem geven.

## Waar staat wat

| Wat | Waar |
| --- | --- |
| Eén workshop met al zijn recepten | `inhoud/workshops/<link>.json`. De bestandsnaam is de link: `goodcook.json` opent op `…/#/goodcook`. |
| Foto's en logo's | `public/afbeeldingen/<link>/` |
| GoodPlanet-logo (startscherm, tabblad) | `public/logo-goodplanet.png` |
| Gegevens inlezen | `src/lib/workshops.ts` |
| Startscherm (met "Zo werkt het") | `src/pages/workshop-selection.tsx` |
| Workshop: verdeling bewaren en eerlijk verdelen | `src/pages/workshop.tsx` |
| Scherm om te verdelen, keuzevenster | `src/components/verdelen.tsx`, `src/components/kiezer.tsx` |
| Schermvullend tonen en per tafel inzoomen | `src/components/tonen.tsx` |
| Stijl per workshop (lettertypes, kleuren, patronen) | `src/lib/stijl.ts` |
| Alle vaste woorden in NL en FR | `src/lib/teksten.ts` |
| Kleuren van de knoppen | `src/index.css`, blok `:root` (hoofdkleur oranje #E67E22) |

## Links per workshop

De workshop staat achter het hekje in het adres, zodat een presentatie meteen de juiste workshop opent: `…/receptentoner/#/goodstart`, `#/goodcook`, `#/goodcook-quest`, `#/kleine-stap-slimme-hap`. Een workshop die niet op het startscherm staat (uitgevinkt), blijft via zijn link bereikbaar. Daardoor werkt de site ook op elk adres zonder extra instellingen (`base: "./"` in `vite.config.ts`).

## Op je eigen computer

```bash
npm install
npm start          # voorvertoning op http://localhost:5173
npm run build      # controle + bouwen naar dist/ + lichte WebP-afbeeldingen
```

## Eenmalige instellingen in GitHub

- Settings > Pages > Source: **GitHub Actions**.
- De repository is openbaar: GitHub Pages werkt op het gratis plan alleen met openbare repositories. Voorlopig staat de repository op het account van Tine (katjatine); later kan ze naar de organisatie GoodPlanetBelgium (Settings > Transfer ownership). Er staat niets in dat niet al op de site zelf staat.
- Pages CMS: de app installeren op deze repository, daarna collega's uitnodigen per e-mail (geen GitHub-account nodig).
