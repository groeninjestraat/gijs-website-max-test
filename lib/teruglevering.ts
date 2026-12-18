// Rekenlogica van de teruglevercalculator in /kennis/stroom-terugleveren-zonnepanelen.
// Los van React en zonder imports, zodat de testgevallen met `node` te draaien zijn
// (de testgevallen uit de opdracht van 18 december 2026). Situatie: geen wettelijke saldering, vanaf 1 januari 2027,
// woning zonder thuisbatterij. Er wordt alleen afgerond bij het tonen van de resultaten.

export type Soort = "kwh" | "cent" | "euro";

/** Indicatieve netto terugleververgoeding van Milieu Centraal (geraadpleegd op 18 december 2026). */
export const MC_NETTO_CENT = 1.25;

export type Invoer = {
  opwek: string;
  teruglevering: string;
  nettoCent: string;
  uitgebreid: boolean;
  brutoCent: string;
  kostenSoort: "perKwh" | "perJaar";
  kostenCent: string;
  kostenJaarEuro: string;
};

/** Het rekenvoorbeeld uit het artikel. De uitgebreide velden starten leeg: geen verzonnen tarieven. */
export const VOORBEELD: Invoer = {
  opwek: "2.000",
  teruglevering: "1.400",
  nettoCent: "1,25",
  uitgebreid: false,
  brutoCent: "",
  kostenSoort: "perKwh",
  kostenCent: "",
  kostenJaarEuro: "",
};

/**
 * Leest Nederlandse en Engelse notaties: "1.400", "1400", "2.034,5", "1,25", "1.25", "€ 90", "-0,5".
 * Een punt met precies drie cijfers erachter is bij kWh en euro's een duizendtalscheiding (1.400 kWh),
 * bij centen altijd een decimaalteken (1.250 cent per kWh bestaat niet). Geeft null bij onleesbare invoer
 * en "leeg" bij een leeg veld.
 */
export function leesGetal(invoer: string, soort: Soort): number | null | "leeg" {
  let t = invoer.replace(/[\s\u00a0\u202f]/g, "").replace(/€|kwh|cent|ct/gi, "").replace(/[−–]/g, "-");
  if (t === "") return "leeg";
  let teken = 1;
  if (t.startsWith("-") || t.startsWith("+")) {
    if (t.startsWith("-")) teken = -1;
    t = t.slice(1);
  }
  if (!/^[0-9.,]+$/.test(t) || !/[0-9]/.test(t)) return null;

  const punten = (t.match(/\./g) ?? []).length;
  const kommas = (t.match(/,/g) ?? []).length;
  let genormaliseerd: string;

  if (punten > 0 && kommas > 0) {
    // Beide tekens: het laatste is het decimaalteken, het andere scheidt duizendtallen.
    const decimaal = t.lastIndexOf(",") > t.lastIndexOf(".") ? "," : ".";
    const duizend = decimaal === "," ? "." : ",";
    const [heel, deel, ...rest] = t.split(decimaal);
    if (rest.length > 0 || !deel) return null;
    const groepen = heel.split(duizend);
    if (!/^\d{1,3}$/.test(groepen[0]) || groepen.slice(1).some(g => !/^\d{3}$/.test(g))) return null;
    genormaliseerd = groepen.join("") + "." + deel;
  } else if (kommas > 0) {
    if (kommas > 1) return null;
    const [heel, deel] = t.split(",");
    if (!deel) return null;
    genormaliseerd = (heel || "0") + "." + deel;
  } else if (punten > 1) {
    if (!/^\d{1,3}(\.\d{3})+$/.test(t)) return null;
    genormaliseerd = t.replace(/\./g, "");
  } else if (punten === 1) {
    const [heel, deel] = t.split(".");
    if (!deel) return null;
    genormaliseerd = soort !== "cent" && /^\d{1,3}$/.test(heel) && /^\d{3}$/.test(deel) ? heel + deel : (heel || "0") + "." + deel;
  } else {
    genormaliseerd = t;
  }

  const n = teken * Number(genormaliseerd);
  return Number.isFinite(n) ? n : null;
}

export type Veld = "opwek" | "teruglevering" | "nettoCent" | "brutoCent" | "kostenCent" | "kostenJaarEuro";

export type Uitkomst = {
  opwek: number;
  teruglevering: number;
  directEigenVerbruik: number;
  eigenVerbruikPercentage: number | null;
  terugleverPercentage: number | null;
  brutoJaarvergoeding: number | null;
  jaarlijkseTerugleverkosten: number | null;
  nettoJaaropbrengst: number;
  nettoVergoedingCent: number | null;
  soort: "positief" | "negatief" | "neutraal" | "geenTeruglevering";
};

export type Resultaat = {
  fouten: Partial<Record<Veld, string>>;
  /** Niet-blokkerende hints, bijvoorbeeld bij een bedrag dat op euro's lijkt in plaats van centen. */
  hints: Partial<Record<Veld, string>>;
  /** Velden die nog leeg zijn en nodig zijn voor een uitkomst. */
  ontbrekend: Veld[];
  uitkomst: Uitkomst | null;
};

const MAX_KWH = 100_000;
const MAX_CENT = 100;
const MAX_EURO = 10_000;

const NIET_LEESBAAR: Record<Soort, string> = {
  kwh: "Vul een getal in, bijvoorbeeld 1400 of 1.400.",
  cent: "Vul een getal in, bijvoorbeeld 1,25.",
  euro: "Vul een bedrag in, bijvoorbeeld 90 of 90,50.",
};

const VELD_SOORT: Record<Veld, Soort> = {
  opwek: "kwh", teruglevering: "kwh", nettoCent: "cent", brutoCent: "cent", kostenCent: "cent", kostenJaarEuro: "euro",
};

/** Valideert de invoer en rekent de uitkomst uit volgens de formules in de opdracht. */
export function bereken(invoer: Invoer): Resultaat {
  const fouten: Resultaat["fouten"] = {};
  const hints: Resultaat["hints"] = {};
  const ontbrekend: Veld[] = [];

  const nodig: Veld[] = ["opwek", "teruglevering"];
  if (!invoer.uitgebreid) nodig.push("nettoCent");
  else {
    nodig.push("brutoCent");
    nodig.push(invoer.kostenSoort === "perKwh" ? "kostenCent" : "kostenJaarEuro");
  }

  const w: Partial<Record<Veld, number>> = {};
  for (const veld of nodig) {
    const soort = VELD_SOORT[veld];
    const n = leesGetal(invoer[veld], soort);
    if (n === "leeg") { ontbrekend.push(veld); continue; }
    if (n === null) { fouten[veld] = NIET_LEESBAAR[soort]; continue; }
    w[veld] = n;
  }

  const kwhVeld = (veld: "opwek" | "teruglevering", naam: string) => {
    const n = w[veld];
    if (n === undefined) return;
    if (n < 0) fouten[veld] = `${naam} kan niet negatief zijn.`;
    else if (n > MAX_KWH) fouten[veld] = `Vul een hoeveelheid in tot ${MAX_KWH.toLocaleString("nl-NL")} kWh per jaar.`;
  };
  kwhVeld("opwek", "De opbrengst");
  kwhVeld("teruglevering", "De teruglevering");
  if (w.opwek !== undefined && w.teruglevering !== undefined && !fouten.opwek && !fouten.teruglevering && w.teruglevering > w.opwek) {
    fouten.teruglevering = "Je teruglevering is hoger dan de opbrengst van je zonnepanelen. In deze berekening lever je alleen zonnestroom terug die je zelf hebt opgewekt. Controleer of beide getallen over dezelfde periode gaan.";
  }

  const centVeld = (veld: "nettoCent" | "brutoCent" | "kostenCent", magNegatief: boolean, negatiefFout: string) => {
    const n = w[veld];
    if (n === undefined) return;
    if (!magNegatief && n < 0) fouten[veld] = negatiefFout;
    else if (Math.abs(n) > MAX_CENT) fouten[veld] = "Vul het bedrag in cent per kWh in, bijvoorbeeld 1,25. Meer dan 100 cent (€ 1) per kWh is niet realistisch.";
    else if (n !== 0 && Math.abs(n) < 0.1) hints[veld] = "Klopt dit? Je vult hier cent per kWh in, geen euro's. Een bedrag van € 0,05 per kWh is 5 cent.";
  };
  centVeld("nettoCent", true, "");
  centVeld("brutoCent", false, "De terugleververgoeding kan in deze berekening niet negatief zijn. Gemiddeld over een maand mag die vanaf 2027 niet onder nul komen.");
  centVeld("kostenCent", false, "Terugleverkosten kunnen niet negatief zijn. Vul het bedrag zonder minteken in.");
  if (w.kostenJaarEuro !== undefined) {
    if (w.kostenJaarEuro < 0) fouten.kostenJaarEuro = "Terugleverkosten kunnen niet negatief zijn. Vul het bedrag zonder minteken in.";
    else if (w.kostenJaarEuro > MAX_EURO) fouten.kostenJaarEuro = `Vul een bedrag in tot € ${MAX_EURO.toLocaleString("nl-NL")} per jaar.`;
  }

  if (Object.keys(fouten).length > 0 || ontbrekend.length > 0) return { fouten, hints, ontbrekend, uitkomst: null };

  const opwek = w.opwek!;
  const teruglevering = w.teruglevering!;
  const directEigenVerbruik = opwek - teruglevering;
  const eigenVerbruikPercentage = opwek > 0 ? (directEigenVerbruik / opwek) * 100 : null;
  const terugleverPercentage = opwek > 0 ? (teruglevering / opwek) * 100 : null;

  let brutoJaarvergoeding: number | null = null;
  let jaarlijkseTerugleverkosten: number | null = null;
  let nettoJaaropbrengst: number;
  let nettoVergoedingCent: number | null;

  if (!invoer.uitgebreid) {
    nettoJaaropbrengst = teruglevering * (w.nettoCent! / 100);
    nettoVergoedingCent = w.nettoCent!;
  } else {
    // Uitgebreide modus: de kosten worden precies één keer afgetrokken, het nettoveld telt hier niet mee.
    brutoJaarvergoeding = teruglevering * (w.brutoCent! / 100);
    jaarlijkseTerugleverkosten = invoer.kostenSoort === "perKwh" ? teruglevering * (w.kostenCent! / 100) : w.kostenJaarEuro!;
    nettoJaaropbrengst = brutoJaarvergoeding - jaarlijkseTerugleverkosten;
    nettoVergoedingCent = teruglevering > 0 ? (nettoJaaropbrengst / teruglevering) * 100 : null;
  }

  const centen = Math.round(nettoJaaropbrengst * 100);
  const soort: Uitkomst["soort"] =
    teruglevering === 0 && (jaarlijkseTerugleverkosten ?? 0) === 0 ? "geenTeruglevering"
    : centen === 0 ? "neutraal"
    : centen > 0 ? "positief" : "negatief";

  return {
    fouten, hints, ontbrekend,
    uitkomst: { opwek, teruglevering, directEigenVerbruik, eigenVerbruikPercentage, terugleverPercentage, brutoJaarvergoeding, jaarlijkseTerugleverkosten, nettoJaaropbrengst, nettoVergoedingCent, soort },
  };
}

// Weergave: altijd nl-NL, en pas hier afronden.
const KWH = new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 1 });
const PROCENT = new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 1 });
const CENT = new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 2 });
const EURO = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", minimumFractionDigits: 2, maximumFractionDigits: 2 });

const minteken = (s: string) => s.replace("-", "−");
export const toonKwh = (n: number) => `${KWH.format(n)} kWh`;
export const toonProcent = (n: number) => `${PROCENT.format(n)}%`;
export const toonCent = (n: number) => `${minteken(CENT.format(n))} cent per kWh`;
/** Eurobedrag als "€ 17,50"; negatief als "−€ 20,00". */
export const toonEuro = (n: number) => {
  const afgerond = Math.round(n * 100) / 100;
  return (afgerond < 0 ? "−" : "") + EURO.format(Math.abs(afgerond));
};
