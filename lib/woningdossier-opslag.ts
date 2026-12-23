"use server";
import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { readScan, UUID, dakkapelTekst, gebruiktWarmtenet, type ScanSession } from "@/lib/scan-session";
import { leesGetal } from "@/lib/energie-schatting";
import { EMAIL, schrijfMetOntbrekendeKolommen } from "@/lib/opslag-hulp";
import { magDoorgaan } from "@/lib/rate-limit";
import { verstuurWoningplanInteresseMail } from "@/lib/energiescan-mail";
import { geldigTelefoonnummer } from "@/lib/telefoon";
import { isLokaleOmgeving, meldGeblokkeerd } from "@/lib/lokale-omgeving";

// Slaat de woningscan op in Supabase: de vaste woning-/energiegegevens in
// public.woningdossier (één rij per scan, upsert op id — nooit een nieuwe
// rij per stap), en de meerkeuzevelden (wensen, bestaande maatregelen,
// gekozen maatregelen) als losse rijen in hun eigen tabel
// (woning_wensen / bestaande_maatregelen / gekozen_maatregelen), telkens
// gekoppeld via woningdossier_id.
//
// Waarom altijd de secret key: woningdossier stond al open voor een
// eenmalige INSERT door de anon-sleutel, maar de drie kindtabellen
// weigeren élke INSERT van anon (RLS-test bevestigd: 42501 "new row
// violates row-level security policy"). Zonder SUPABASE_SECRET_KEY (server-
// only, nooit naar de browser) kan er dus helemaal niets in die tabellen
// worden weggeschreven; dit bestand faalt dan stil (console.warn, geen
// crash) in plaats van te doen alsof het gelukt is.
//
// Het dossier-id is een willekeurige uuid die de browser zelf aanmaakt bij
// het bevestigen van het adres en in sessionStorage bewaart; dat id wordt
// bij elke stap hergebruikt (upsert), zodat er precies één woningdossier
// per scan ontstaat.
//
// Oude JSON-kolom: `woningkenmerken` (jsonb) bestaat nog op woningdossier
// en blijft gevuld met de velden die (nog) geen eigen kolom hebben in het
// nieuwe schema (zie hieronder) — er gaat dus niets verloren, en er wordt
// niets verwijderd voordat de nieuwe opslag bewezen werkt.

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SECRET_KEY = process.env.SUPABASE_SECRET_KEY ?? "";

function client(): SupabaseClient | null {
  if (!URL_ || !SECRET_KEY) return null;
  return createClient(URL_, SECRET_KEY, { auth: { persistSession: false } });
}

const leeg = (v: string) => (v.trim() === "" ? null : v);
/** "2" -> 2; "Meer" -> het ingevulde exacte aantal (aantalBewonersAantal), anders 7 als ondergrens; leeg -> null. De kolom aantal_bewoners is een geheel getal. */
const bewonersGetal = (aantalBewoners: string, aantalBewonersAantal: string) => {
  if (!aantalBewoners) return null;
  if (aantalBewoners === "Meer") { const n = leesGetal(aantalBewonersAantal); return n !== null && n > 0 ? Math.round(n) : 7; }
  const n = Number(aantalBewoners);
  return Number.isInteger(n) && n > 0 ? n : null;
};
/**
 * Alleen voor de opslag, niet voor de weergave/schatting elders: een
 * niet-plausibele waarde (bv. een woonoppervlakte van miljoenen m²) wordt
 * hier behandeld als "niet ingevuld" (null), net als een lege invoer.
 * `leesGetal` zelf (gedeeld met de rekenlogica) blijft ongewijzigd.
 */
const leesGetalBegrensd = (v: string, min: number, max: number) => {
  const n = leesGetal(v);
  return n !== null && n >= min && n <= max ? n : null;
};
/** Kommagescheiden en gesorteerd, zelfde vorm als in woningdossier_overzicht; leeg -> null. */
const lijstTekst = (lijst: string[]) => (lijst.length ? [...new Set(lijst)].sort().join(", ") : null);
/** "Anders" krijgt de vrije toelichting erbij, zoals ook al in scanMessage() gebeurt — geen nieuwe kolom nodig. */
const metToelichting = (lijst: string[], anders: string) => lijst.map((v) => (v === "Anders" && anders.trim() ? `Anders: ${anders.trim()}` : v));

function naarWoningdossierRij(s: ScanSession, afgerond: boolean) {
  return {
    id: s.dossierId,
    postcode: leeg(s.postcode),
    huisnummer: leeg(s.huisnummer),
    // straat/woonplaats komen los mee bij het bevestigen van het adres (PDOK of handmatig ingevuld).
    straat: leeg(s.straat),
    woonplaats: leeg(s.woonplaats),
    adres: leeg(s.addressLabel),
    handmatig_adres: s.manualAddress,
    woningtype: s.houseType,
    bouwjaar: leesGetalBegrensd(s.bouwjaar, 1000, 2100),
    woonoppervlakte: leesGetalBegrensd(s.woonoppervlakte, 1, 2000),
    monument: leeg(s.monument),
    energielabel: leeg(s.energielabel),
    hoek_zijde: leeg(s.hoekZijde),
    verwarmde_verdiepingen: leeg(s.verwarmdeVerdiepingen),
    // Alleen bij stads- of blokverwarming; anders staat er een standaardprijs die niets zegt.
    warmteverbruik: gebruiktWarmtenet(s.verwarming) ? leesGetalBegrensd(s.warmteverbruik, 0, 10000) : null,
    warmteprijs: gebruiktWarmtenet(s.verwarming) ? leesGetalBegrensd(s.warmteprijs, 0, 1000) : null,
    vloeroppervlakte: leesGetalBegrensd(s.vloeroppervlakte, 1, 5000),
    dakoppervlakte: leesGetalBegrensd(s.dakoppervlakte, 1, 5000),
    gevel_oppervlakte: leesGetalBegrensd(s.gevelOppervlakte, 1, 5000),
    woningtype_bron: leeg(s.woningtypeBron),
    dakkapel_aantal: leeg(s.dakkapelAantal),
    bag_opgehaald: s.bagOpgehaald,
    verwarming_anders: leeg(s.verwarmingAnders),
    warmteafgifte_anders: leeg(s.warmteafgifteAnders),
    bestaande_onbekend: s.aanwezigOnbekend,
    wensen_onbekend: s.wensenOnbekend,
    // Ook als leesbare tekst op het dossier zelf; de losse tabellen hieronder blijven de bron.
    wensen: lijstTekst(s.wishes),
    bestaande_maatregelen: lijstTekst(s.bestaandeMaatregelen),
    gekozen_maatregelen: lijstTekst(s.measures),
    wil_wijzigen: s.advice,
    wijzig_toelichting: s.advice ? leeg(s.wijzigToelichting) : null,
    // E-mailadres (en eventueel telefoonnummer) voor het uitgebreide woningplan (subsidieregelingen);
    // wordt overschreven zodra de echte energiescanaanvraag (met naam en telefoon) binnenkomt, maar
    // is los daarvan al bruikbaar.
    email: leeg(s.email),
    telefoon: leeg(s.telefoon),
    uitgebreid_plan_ontgrendeld: s.uitgebreidOntgrendeld,
    // Geen aparte dakkapel_aantal-kolom: "Meerdere: <toelichting>" gaat, net als op het scherm, in dakkapel zelf.
    dakkapel: s.dakkapel ? dakkapelTekst(s) : null,
    garage: leeg(s.garage),
    aanbouw: leeg(s.aanbouw),
    // "onbekend" blijft "onbekend", null = niet beantwoord; nooit stilzwijgend "nee".
    kruipruimte: s.kruipruimte,
    spouwmuur: s.spouwmuur,
    verwarming: metToelichting(s.verwarming, s.verwarmingAnders),
    warmteafgifte: metToelichting(s.warmteafgifte, s.warmteafgifteAnders),
    warm_water: s.warmWater,
    aantal_bewoners: bewonersGetal(s.aantalBewoners, s.aantalBewonersAantal),
    elektriciteitsverbruik: leesGetalBegrensd(s.elektriciteitsverbruik, 0, 200000),
    gasverbruik: leesGetalBegrensd(s.gasverbruik, 0, 100000),
    elektriciteitsprijs: leesGetalBegrensd(s.elektriciteitsprijs, 0, 10),
    gasprijs: leesGetalBegrensd(s.gasprijs, 0, 10),
    zonnepanelen_aantal: leesGetalBegrensd(s.zonnepanelenAantal, 0, 500),
    status: afgerond ? "afgerond" : "concept",
    scan_afgerond: afgerond,
    // Blijft gevuld als reservekopie; de meeste velden hebben inmiddels ook een eigen kolom.
    woningkenmerken: {
      addressLabel: leeg(s.addressLabel),
      manualAddress: s.manualAddress,
      woningBevestigd: s.woningBevestigd,
      hoekZijde: leeg(s.hoekZijde),
      dakkapelAantal: leeg(s.dakkapelAantal),
      bagOpgehaald: s.bagOpgehaald,
      vloeroppervlakte: leeg(s.vloeroppervlakte),
      dakoppervlakte: leeg(s.dakoppervlakte),
      gevelOppervlakte: leeg(s.gevelOppervlakte),
      verwarmingAnders: leeg(s.verwarmingAnders),
      verwarmdeVerdiepingen: leeg(s.verwarmdeVerdiepingen),
      aantalBewonersAantal: leeg(s.aantalBewonersAantal),
      warmteafgifteAnders: leeg(s.warmteafgifteAnders),
      warmteverbruik: leeg(s.warmteverbruik),
      warmteprijs: leeg(s.warmteprijs),
      aanwezigOnbekend: s.aanwezigOnbekend,
      // Per onderdeel ja/deels/nee/onbekend (null = niet beantwoord). In deze bestaande jsonb-kolom, dus geen migratie nodig.
      aanwezig: s.aanwezig,
      wensenOnbekend: s.wensenOnbekend,
      advice: s.advice,
    },
  };
}

/**
 * Vervangt alle rijen voor dit dossier in `tabel` door de actuele lijst:
 * eerst verwijderen (alleen de rijen met dit woningdossier_id, dus nooit
 * een ander dossier), dan de huidige keuzes opnieuw invoegen. Eenvoudige,
 * veilige manier om te synchroniseren zonder dubbele of verouderde rijen.
 */
async function syncKindTabel(db: SupabaseClient, tabel: string, kolom: string, dossierId: string, waarden: string[]) {
  const { error: verwijderFout } = await db.from(tabel).delete().eq("woningdossier_id", dossierId);
  if (verwijderFout) { console.error(`[opslag] kon ${tabel} niet opschonen voor dossier ${dossierId}:`, verwijderFout.message); return false; }
  const unieke = [...new Set(waarden)];
  if (!unieke.length) return true;
  const { error: invoegFout } = await db.from(tabel).insert(unieke.map((waarde) => ({ woningdossier_id: dossierId, [kolom]: waarde })));
  if (invoegFout) { console.error(`[opslag] kon ${tabel} niet vullen voor dossier ${dossierId}:`, invoegFout.message); return false; }
  return true;
}

export async function slaWoningdossierOp(ruweSessie: string, afgerond: boolean): Promise<{ opgeslagen: boolean }> {
  // Nooit de browser vertrouwen: dezelfde validatie als bij het inlezen van sessionStorage.
  const s = readScan(ruweSessie);
  if (!s || !UUID.test(s.dossierId) || !s.woningBevestigd) return { opgeslagen: false };
  // Lokaal geen rij in de echte Supabase; sessionStorage blijft de bron tijdens de scan.
  if (await isLokaleOmgeving()) { meldGeblokkeerd("Woningdossier opslaan (Supabase)"); return { opgeslagen: true }; }
  const db = client();
  if (!db) { console.warn("[woningdossier] SUPABASE_SECRET_KEY ontbreekt; niets opgeslagen (zie lib/woningdossier-opslag.ts)."); return { opgeslagen: false }; }
  try {
    const rij = naarWoningdossierRij(s, afgerond);
    const fout = await schrijfMetOntbrekendeKolommen(rij, (r) => db.from("woningdossier").upsert(r, { onConflict: "id" }));
    if (fout) { console.error("[woningdossier] opslaan mislukt:", fout.message); return { opgeslagen: false }; }
    const [wensenOk, aanwezigOk, gekozenOk] = await Promise.all([
      syncKindTabel(db, "woning_wensen", "wens", s.dossierId, s.wishes),
      syncKindTabel(db, "bestaande_maatregelen", "maatregel_id", s.dossierId, s.bestaandeMaatregelen),
      syncKindTabel(db, "gekozen_maatregelen", "maatregel_id", s.dossierId, s.measures),
    ]);
    return { opgeslagen: wensenOk && aanwezigOk && gekozenOk };
  } catch (e) {
    console.error("[woningdossier] onverwachte fout:", e);
    return { opgeslagen: false };
  }
}

const ONTGRENDEL_FOUT = "Kon niet worden opgeslagen. Probeer het opnieuw of bel Gijs.";

/**
 * E-mailadres (verplicht) en telefoonnummer (optioneel), om het uitgebreide woningplan
 * (subsidieregelingen met bedragen en voorwaarden) te ontgrendelen. Dit ís een lead — Gijs mag
 * en moet contact kunnen opnemen — maar nog geen volledige energiescan-aanvraag: er is geen
 * voor-/achternaam, dus wordt er (nog) geen rij in energiescanaanvraag geschreven (zie
 * lib/energiescan-opslag.ts voor die, zwaardere aanvraag). Wel: e-mailadres, telefoonnummer en
 * de ontgrendel-vlag op het bestaande woningdossier (dezelfde upsert als hierboven), en een
 * lichte interne meldmail naar Gijs (verstuurWoningplanInteresseMail) zodat iemand het echt kan
 * oppakken — telefonisch als er een nummer is, anders per e-mail.
 */
export async function ontgrendelWoningplan(ruweSessie: string, emailIn: string, telefoonIn: string, honeypot?: string): Promise<{ ontgrendeld: boolean; fout?: string; lokaal?: boolean }> {
  // Honeypot: zelfde patroon als bij de energiescan-aanvraag (zie WoningFlow.tsx/WoningplanGate.tsx).
  if (typeof honeypot === "string" && honeypot.trim()) return { ontgrendeld: true };
  if (!(await magDoorgaan("woningplan-ontgrendeling"))) return { ontgrendeld: false, fout: "Je hebt net veel aanvragen gedaan. Probeer het over een paar minuten opnieuw." };

  const s = readScan(ruweSessie);
  if (!s || !s.woningBevestigd || !UUID.test(s.dossierId)) return { ontgrendeld: false, fout: ONTGRENDEL_FOUT };
  const email = typeof emailIn === "string" ? emailIn.trim() : "";
  if (!EMAIL.test(email)) return { ontgrendeld: false, fout: "Vul een geldig e-mailadres in." };
  const telefoon = typeof telefoonIn === "string" ? telefoonIn.trim() : "";
  if (telefoon && !geldigTelefoonnummer(telefoon)) return { ontgrendeld: false, fout: "Vul een geldig telefoonnummer in, bijvoorbeeld 06 12345678." };

  // Lokaal: geen opslag en geen meldmail aan Gijs, wel het woningplan tonen (met lokale melding).
  if (await isLokaleOmgeving()) { meldGeblokkeerd("Woningplan ontgrendelen (Supabase, meldmail aan Gijs)"); return { ontgrendeld: true, lokaal: true }; }
  const { opgeslagen } = await slaWoningdossierOp(JSON.stringify({ ...s, email, telefoon, uitgebreidOntgrendeld: true }), s.scanAfgerond);
  if (!opgeslagen) return { ontgrendeld: false, fout: ONTGRENDEL_FOUT };

  // Net als bij de energiescan-aanvraag: de ontgrendeling staat al veilig in Supabase voordat
  // dit wordt geprobeerd, dus een mislukte mail verandert niets aan het resultaat hieronder.
  await verstuurWoningplanInteresseMail(s.dossierId, email, telefoon).catch((e) => {
    console.error("[woningdossier] interne meldmail (woningplan-interesse) kon niet worden verstuurd:", e);
  });
  return { ontgrendeld: true };
}
