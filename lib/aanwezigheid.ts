// Wat heeft de woning nu al? Per onderdeel één antwoord (stap 2 van de woningscan, Thom, 22-12-2026):
// ja, deels, nee of weet ik niet. Niets ingevuld (null) is iets anders dan "nee" en mag niet stil doorgaan.
//
// `aanwezig` in ScanSession is de bron. De bestaande velden worden ervan afgeleid en houden hun betekenis:
//   bestaandeMaatregelen = alleen wat er helemaal is ("ja"); "deels" telt niet als aanwezig, want dan zou de kans
//                          uit het rapport verdwijnen
//   aanwezigOnbekend     = de bewoner weet het van minstens één onderdeel niet
//
// Zuivere functies zonder I/O; gebruikt in de browser én op de server (opslag, mail, Teamleader-notitie).

export const ISOLATIE_IDS = ["dakisolatie", "gevelisolatie", "glas-kozijnen", "vloerisolatie"] as const;
export const INSTALLATIE_IDS = ["zonnepanelen", "warmtepomp", "thuisbatterij", "vloerverwarming"] as const;
export const AANWEZIG_IDS = [...ISOLATIE_IDS, ...INSTALLATIE_IDS] as const;
export type IsolatieOnderdeel = (typeof ISOLATIE_IDS)[number];
export type InstallatieOnderdeel = (typeof INSTALLATIE_IDS)[number];
export type AanwezigOnderdeel = (typeof AANWEZIG_IDS)[number];

export const AANWEZIG_LABEL: Record<AanwezigOnderdeel, string> = {
  dakisolatie: "Dakisolatie",
  gevelisolatie: "Spouwmuurisolatie",
  "glas-kozijnen": "Isolatieglas en kozijnen",
  vloerisolatie: "Vloer- of bodemisolatie",
  zonnepanelen: "Zonnepanelen",
  warmtepomp: "Warmtepomp",
  thuisbatterij: "Thuisbatterij",
  vloerverwarming: "Vloerverwarming",
};

export type AanwezigStatus = "ja" | "deels" | "nee" | "onbekend";
export const STATUS_OPTIES: { waarde: AanwezigStatus; label: string }[] = [
  { waarde: "ja", label: "Ja" },
  { waarde: "deels", label: "Deels" },
  { waarde: "nee", label: "Nee" },
  { waarde: "onbekend", label: "Weet ik niet" },
];
/** null = (nog) niet beantwoord. */
export type Aanwezigheid = Record<AanwezigOnderdeel, AanwezigStatus | null>;

export const AFGIFTE_ONBEKEND = "Weet ik niet";

export type AanwezigTab = "isolatie" | "installaties" | "afgifte";
export const TAB_VOLGORDE: AanwezigTab[] = ["isolatie", "installaties", "afgifte"];

const maak = (f: (id: AanwezigOnderdeel) => AanwezigStatus | null) =>
  Object.fromEntries(AANWEZIG_IDS.map((id) => [id, f(id)])) as Aanwezigheid;
const isInstallatie = (id: AanwezigOnderdeel) => (INSTALLATIE_IDS as readonly string[]).includes(id);

export const leegAanwezig = (): Aanwezigheid => maak(() => null);

/** Leest een onbetrouwbare waarde (sessionStorage, server action): alleen bekende onderdelen en antwoorden. */
export function leesAanwezig(v: unknown): Aanwezigheid {
  const bron = v && typeof v === "object" ? (v as Record<string, unknown>) : {};
  return maak((id) => STATUS_OPTIES.find((o) => o.waarde === bron[id])?.waarde ?? null);
}

/**
 * Een scan van vóór 22-12-2026 kende alleen vinkjes. Een vinkje was "ja" en "Ik weet het niet precies" gold voor alles.
 * Een isolatieonderdeel zonder vinkje kan "nee" of overgeslagen zijn: dat vragen we opnieuw. Installaties hebben nog
 * dezelfde aanvinklijst, dus als daar iets is aangevinkt, was die vraag beantwoord.
 */
export function aanwezigUitOudFormaat(bestaande: string[], onbekend: boolean): Aanwezigheid {
  const installatiesIngevuld = INSTALLATIE_IDS.some((id) => bestaande.includes(id));
  return maak((id) => bestaande.includes(id) ? "ja" : onbekend ? "onbekend" : isInstallatie(id) && installatiesIngevuld ? "nee" : null);
}

/** Installaties is een aanvinklijst: wat je niet aanvinkt, heb je niet. Het laatste vinkje weg = weer onbeantwoord. */
export function wisselInstallatie(a: Aanwezigheid, id: InstallatieOnderdeel): Aanwezigheid {
  const aan = INSTALLATIE_IDS.filter((x) => (x === id ? a[x] !== "ja" : a[x] === "ja"));
  return maak((x) => !isInstallatie(x) ? a[x] : !aan.length ? null : (aan as readonly string[]).includes(x) ? "ja" : "nee");
}

/** "Geen van deze" (nee) of "Ik weet het niet precies" (onbekend) voor alle installaties; nogmaals kiezen wist het antwoord. */
export function wisselAlleInstallaties(a: Aanwezigheid, status: "nee" | "onbekend"): Aanwezigheid {
  const nieuw = alleInstallaties(a, status) ? null : status;
  return maak((x) => (isInstallatie(x) ? nieuw : a[x]));
}
export const alleInstallaties = (a: Aanwezigheid, status: AanwezigStatus) => INSTALLATIE_IDS.every((id) => a[id] === status);

export const metStatus = (a: Aanwezigheid, ...status: AanwezigStatus[]) =>
  AANWEZIG_IDS.filter((id) => a[id] !== null && status.includes(a[id]));
/** Voor de rekenmotor: isolatie waarvan de bewoner het niet weet maakt de besparing een voorbeeldscenario. */
export const isolatieOnbekend = (a: Aanwezigheid) => ISOLATIE_IDS.some((id) => a[id] === "onbekend");

/** Onderdelen van een tab zonder antwoord; leeg = tab compleet. */
export function ontbrekendInTab(tab: AanwezigTab, a: Aanwezigheid, afgifte: string[]): string[] {
  if (tab === "isolatie") return ISOLATIE_IDS.filter((id) => a[id] === null);
  if (tab === "installaties") return INSTALLATIE_IDS.some((id) => a[id] === null) ? ["installaties"] : [];
  return afgifte.length ? [] : ["afgifte"];
}
/** De eerste tab waar nog een antwoord ontbreekt; null = alles beantwoord. */
export const eersteOpenTab = (a: Aanwezigheid, afgifte: string[]) =>
  TAB_VOLGORDE.find((tab) => ontbrekendInTab(tab, a, afgifte).length > 0) ?? null;

const STATUS_TEKST: Record<AanwezigStatus, string> = {
  ja: "Ja",
  deels: "Deels",
  nee: "Nee",
  onbekend: "Weet ik niet (controleren bij de scan)",
};

/** Voor de adviseur: per onderdeel de status, wat er ontbreekt en wat bij de scan gecontroleerd moet worden. */
export function statusVoorAdviseur(a: Aanwezigheid, afgifte: string[]) {
  return {
    perOnderdeel: AANWEZIG_IDS.map((id) => `${AANWEZIG_LABEL[id]}: ${a[id] ? STATUS_TEKST[a[id]] : "Niet ingevuld"}`),
    ontbreekt: metStatus(a, "nee", "deels").map((id) => AANWEZIG_LABEL[id] + (a[id] === "deels" ? " (deels aanwezig)" : "")),
    controleren: [...metStatus(a, "onbekend").map((id) => AANWEZIG_LABEL[id]), ...(afgifte.includes(AFGIFTE_ONBEKEND) ? ["Warmteafgifte"] : [])],
  };
}
