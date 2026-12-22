import { describe, expect, it } from "vitest";
import {
  aanwezigUitOudFormaat, eersteOpenTab, leegAanwezig, leesAanwezig, ontbrekendInTab, wisselAlleInstallaties, wisselInstallatie, type Aanwezigheid,
} from "@/lib/aanwezigheid";
import { werkScanBij } from "@/lib/scan-kansen";
import { freshScan, readScan, scanMessage, STAP, type ScanSession } from "@/lib/scan-session";

const ISOLATIE_NEE = { dakisolatie: "nee", gevelisolatie: "nee", "glas-kozijnen": "nee", vloerisolatie: "nee" } as const;
const INSTALLATIES_NEE = { zonnepanelen: "nee", warmtepomp: "nee", thuisbatterij: "nee", vloerverwarming: "nee" } as const;
const antwoorden = (a: Partial<Aanwezigheid>): Aanwezigheid => ({ ...leegAanwezig(), ...a });
const scan = (p: Partial<ScanSession> = {}) =>
  werkScanBij({ ...freshScan("1234 AB", "1", "tussenwoning"), woningBevestigd: true, bouwjaar: "1965", step: 1, reached: 1, ...p });
/** Zoals een scan van vóór deze wijziging in sessionStorage staat. */
const oud = (p: Record<string, unknown>) => {
  const s: Record<string, unknown> = { ...freshScan("1234 AB", "1", "tussenwoning"), woningBevestigd: true, bouwjaar: "1965", ...p };
  delete s.aanwezig; delete s.kansKeuzes;
  return readScan(JSON.stringify(s))!;
};

describe("verplichte antwoorden", () => {
  it("noemt elk isolatieonderdeel zonder antwoord, en elk antwoord telt", () => {
    expect(ontbrekendInTab("isolatie", leegAanwezig(), [])).toEqual(["dakisolatie", "gevelisolatie", "glas-kozijnen", "vloerisolatie"]);
    expect(ontbrekendInTab("isolatie", antwoorden({ dakisolatie: "ja", gevelisolatie: "deels", vloerisolatie: "onbekend" }), [])).toEqual(["glas-kozijnen"]);
  });
  it("wijst de eerste onvolledige tab aan, in volgorde", () => {
    expect(eersteOpenTab(leegAanwezig(), [])).toBe("isolatie");
    expect(eersteOpenTab(antwoorden(ISOLATIE_NEE), [])).toBe("installaties");
    expect(eersteOpenTab(antwoorden({ ...ISOLATIE_NEE, ...INSTALLATIES_NEE }), [])).toBe("afgifte");
    expect(eersteOpenTab(antwoorden({ ...ISOLATIE_NEE, ...INSTALLATIES_NEE }), ["Weet ik niet"])).toBeNull();
  });
  it("installaties: niet aangevinkt is nee, het laatste vinkje weg is weer onbeantwoord", () => {
    const met = wisselInstallatie(leegAanwezig(), "zonnepanelen");
    expect(met).toMatchObject({ zonnepanelen: "ja", warmtepomp: "nee", thuisbatterij: "nee", vloerverwarming: "nee", dakisolatie: null });
    expect(ontbrekendInTab("installaties", wisselInstallatie(met, "zonnepanelen"), [])).toEqual(["installaties"]);
  });
  it("installaties: 'geen van deze' en 'weet ik niet' sluiten vinkjes uit en zijn weer uit te zetten", () => {
    const geen = wisselAlleInstallaties(wisselInstallatie(leegAanwezig(), "warmtepomp"), "nee");
    expect(geen).toMatchObject(INSTALLATIES_NEE);
    expect(wisselAlleInstallaties(geen, "onbekend").warmtepomp).toBe("onbekend");
    expect(wisselAlleInstallaties(geen, "nee").warmtepomp).toBeNull();
    expect(wisselInstallatie(wisselAlleInstallaties(geen, "onbekend"), "warmtepomp")).toMatchObject({ warmtepomp: "ja", zonnepanelen: "nee" });
  });
});

describe("vooraf aanvinken", () => {
  it("vinkt nee en deels aan, ja en weet ik niet niet", () => {
    const s = scan({ aanwezig: antwoorden({ dakisolatie: "nee", gevelisolatie: "deels", "glas-kozijnen": "ja", vloerisolatie: "onbekend" }) });
    expect(s.measures.toSorted()).toEqual(["dakisolatie", "gevelisolatie"]);
    expect(s.bestaandeMaatregelen).toEqual(["glas-kozijnen"]);
    expect(s.aanwezigOnbekend).toBe(true);
  });
  it("vinkt niets aan zolang er geen antwoord is", () => expect(scan().measures).toEqual([]));
  it("laat een eigen keuze staan als een antwoord later verandert", () => {
    const uit = scan({ aanwezig: antwoorden(ISOLATIE_NEE), kansKeuzes: { dakisolatie: false } });
    expect(uit.measures).not.toContain("dakisolatie");
    expect(werkScanBij({ ...uit, aanwezig: { ...uit.aanwezig, dakisolatie: "deels" } }).measures).not.toContain("dakisolatie");
    const aan = scan({ aanwezig: antwoorden({ ...ISOLATIE_NEE, dakisolatie: "onbekend" }), kansKeuzes: { dakisolatie: true } });
    expect(aan.measures).toContain("dakisolatie");
  });
  it("kiest nooit iets vooraf dat niet in de lijst staat (spouwmuur bij een woning van vóór 1930)", () => {
    const s = scan({ bouwjaar: "1910", aanwezig: antwoorden(ISOLATIE_NEE) });
    expect(s.measures).not.toContain("gevelisolatie");
    expect(s.measures).toContain("dakisolatie");
  });
  it("overleeft opslaan en teruglezen", () => {
    const s = scan({ aanwezig: antwoorden({ ...ISOLATIE_NEE, ...INSTALLATIES_NEE }), warmteafgifte: ["Convectorputten"], kansKeuzes: { zonnepanelen: false } });
    expect(werkScanBij(readScan(JSON.stringify(s))!)).toEqual(s);
  });
});

describe("bewaarde scan", () => {
  it("oud formaat: vinkjes en keuzes blijven, de rest wordt opnieuw gevraagd vanaf stap 2", () => {
    const s = oud({ step: STAP.plan, reached: STAP.plan, terugNaarPlan: true, bestaandeMaatregelen: ["dakisolatie", "zonnepanelen"], measures: ["warmtepomp"], email: "test@example.com" });
    expect(s).toMatchObject({ step: STAP.gegevens, reached: STAP.gegevens, terugNaarPlan: false, email: "test@example.com", kansKeuzes: { warmtepomp: true } });
    expect(s.aanwezig).toEqual(antwoorden({ ...INSTALLATIES_NEE, dakisolatie: "ja", zonnepanelen: "ja" }));
    expect(ontbrekendInTab("isolatie", s.aanwezig, [])).toHaveLength(3);
    expect(werkScanBij(s).measures).toContain("warmtepomp");
  });
  it("oud formaat: 'ik weet het niet precies' wordt weet ik niet voor alles", () => {
    expect(Object.values(aanwezigUitOudFormaat([], true)).every(v => v === "onbekend")).toBe(true);
    expect(oud({ step: 1, reached: 1, aanwezigOnbekend: true }).aanwezigOnbekend).toBe(true);
  });
  it("oud formaat: een verstuurde aanvraag blijft bij het woningplan", () => {
    expect(oud({ step: STAP.plan, reached: STAP.plan, scanAfgerond: true, measures: ["dakisolatie"] })).toMatchObject({ step: STAP.plan, measures: ["dakisolatie"] });
  });
  it("nieuw formaat: zonder alle antwoorden niet bij het woningplan", () => {
    const s = { ...scan({ aanwezig: antwoorden(ISOLATIE_NEE) }), step: STAP.plan, reached: STAP.plan };
    expect(readScan(JSON.stringify(s))!.step).toBe(STAP.gegevens);
    const compleet = { ...scan({ aanwezig: antwoorden({ ...ISOLATIE_NEE, ...INSTALLATIES_NEE }), warmteafgifte: ["Anders"] }), step: STAP.plan, reached: STAP.plan };
    expect(readScan(JSON.stringify(compleet))!.step).toBe(STAP.plan);
  });
  it("negeert onbekende onderdelen en antwoorden", () => {
    expect(leesAanwezig({ dakisolatie: "<b>x</b>", kelder: "ja", gevelisolatie: "deels" })).toEqual(antwoorden({ gevelisolatie: "deels" }));
    expect(leesAanwezig("kapot")).toEqual(leegAanwezig());
  });
});

describe("notitie voor de adviseur", () => {
  it("noemt per onderdeel de status, wat ontbreekt en wat gecontroleerd moet worden", () => {
    const tekst = scanMessage(scan({
      aanwezig: antwoorden({ dakisolatie: "ja", gevelisolatie: "deels", "glas-kozijnen": "nee", vloerisolatie: "onbekend", ...INSTALLATIES_NEE, zonnepanelen: "ja" }),
      warmteafgifte: ["Weet ik niet"],
    }));
    expect(tekst).toContain("Al aanwezig: Zonnepanelen, Dakisolatie");
    expect(tekst).toContain("- Spouwmuurisolatie: Deels");
    expect(tekst).toContain("- Isolatieglas en kozijnen: Nee");
    expect(tekst).toContain("- Vloer- of bodemisolatie: Weet ik niet (controleren bij de scan)");
    expect(tekst).toContain("Ontbreekt of deels: Spouwmuurisolatie (deels aanwezig), Isolatieglas en kozijnen, Warmtepomp");
    expect(tekst).toContain("Controleren bij de scan (klant weet het niet): Vloer- of bodemisolatie, Warmteafgifte");
  });
});
