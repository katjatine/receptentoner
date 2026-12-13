import type { Language } from "./workshops";

// Alle vaste woorden van de app, in het Nederlands en het Frans.
const T = {
  terug: { nl: "Terug naar de workshops", fr: "Retour aux ateliers" },
  tafel: { nl: "Tafel", fr: "Table" },
  tafels: { nl: "Tafels", fr: "Tables" },
  verdeel: { nl: "Verdeel de recepten", fr: "Répartissez les recettes" },
  automatisch: { nl: "Verdeel automatisch", fr: "Répartir automatiquement" },
  automatischUitleg: {
    nl: "Verdeelt de recepten die nog niet verdeeld zijn eerlijk over de tafels, hoogstens 2 per tafel",
    fr: "Répartit équitablement les recettes restantes entre les tables, 2 maximum par table",
  },
  allesTerug: { nl: "Alles terug", fr: "Tout reprendre" },
  tonen: { nl: "Toon aan de klas", fr: "Montrer à la classe" },
  nogTeVerdelen: { nl: "Nog te verdelen", fr: "À répartir" },
  allesVerdeeld: { nl: "Alle recepten zijn verdeeld.", fr: "Toutes les recettes sont réparties." },
  tikOpRecept: {
    nl: "Tik op een recept en kies een tafel, of tik op een lege plaats aan een tafel.",
    fr: "Touchez une recette et choisissez une table, ou touchez une place libre à une table.",
  },
  leeg: { nl: "Nog niets", fr: "Rien encore" },
  kiesTafel: { nl: "Naar welke tafel? Hoogstens 2 recepten per tafel.", fr: "Vers quelle table ? 2 recettes maximum par table." },
  vol: { nl: "vol", fr: "complète" },
  kiesRecept: { nl: "Kies een recept", fr: "Choisir une recette" },
  welkRecept: { nl: "Welk recept?", fr: "Quelle recette ?" },
  allesVol: {
    nl: "Alle tafels hebben 2 recepten. Kies meer tafels of leg een recept terug.",
    fr: "Toutes les tables ont 2 recettes. Choisissez plus de tables ou remettez une recette.",
  },
  terugNaarLijst: { nl: "Terug naar nog te verdelen", fr: "Remettre à répartir" },
  annuleer: { nl: "Annuleer", fr: "Annuler" },
  link: { nl: "Link voor je presentatie", fr: "Lien pour votre présentation" },
  gekopieerd: { nl: "Link gekopieerd", fr: "Lien copié" },
  sluiten: { nl: "Terug naar verdelen", fr: "Retour à la répartition" },
  volledigScherm: { nl: "Volledig scherm", fr: "Plein écran" },
  nogNietsVerdeeld: { nl: "Er zijn nog geen recepten verdeeld.", fr: "Aucune recette n'est encore répartie." },
  tikOmInTeZoomen: { nl: "Tik op een tafel om in te zoomen", fr: "Touchez une table pour l'agrandir" },
  vorige: { nl: "Vorige tafel", fr: "Table précédente" },
  volgende: { nl: "Volgende tafel", fr: "Table suivante" },
  overzicht: { nl: "Alle tafels", fr: "Toutes les tables" },
} satisfies Record<string, Record<Language, string>>;

export type TekstSleutel = keyof typeof T;
export const tekst = (k: TekstSleutel, taal: Language) => T[k][taal];
