// Verkoopkansen van de woningscan: wat ontbreekt ("nee") of maar deels is gedaan, staat vooraf aangevinkt bij
// "Wat wil je nog laten doen?". Een eigen keuze van de bewoner (kansKeuzes) wint altijd en blijft staan, ook als een
// antwoord later verandert. Zuivere functies: `scan.measures` wordt hier bij elke wijziging opnieuw afgeleid.

import { isolatieOnbekend, metStatus } from "./aanwezigheid";
import { leesGetal } from "./energie-schatting";
import { gebruiktGas, type ScanSession } from "./scan-session";
import { maakWoningrapport } from "./woningrapport";

const POMP_VOLLEDIG = "Volledig elektrische warmtepomp met boiler";
const POMP_HYBRIDE = "Hybride warmtepomp";

/**
 * Verwarming wordt niet gevraagd maar afgeleid uit stap 2: een aanwezige warmtepomp (hybride of volledig elektrisch),
 * anders een cv-ketel. Een eerder gekozen andere verwarming (bv. stadsverwarming uit een opgeslagen scan) blijft staan
 * zolang er geen warmtepomp is.
 */
export function afgeleideVerwarming(s: Pick<ScanSession, "verwarming" | "bestaandeMaatregelen">): string[] {
  if (s.bestaandeMaatregelen.includes("warmtepomp")) return [s.verwarming.includes(POMP_VOLLEDIG) ? POMP_VOLLEDIG : POMP_HYBRIDE];
  return s.verwarming.length && !s.verwarming.some((v) => v === POMP_VOLLEDIG || v === POMP_HYBRIDE) ? s.verwarming : ["Cv-ketel"];
}

export function rapportVoorScan(s: ScanSession) {
  const verwarming = afgeleideVerwarming(s);
  return maakWoningrapport({
    houseType: s.houseType, bouwjaar: leesGetal(s.bouwjaar), energielabel: s.energielabel,
    bestaande: s.bestaandeMaatregelen, aanwezigOnbekend: isolatieOnbekend(s.aanwezig), verwarming,
    kruipruimte: s.kruipruimte, warmteafgifte: s.warmteafgifte, gasverbruik: gebruiktGas(verwarming) ? leesGetal(s.gasverbruik) : null,
    gasprijs: leesGetal(s.gasprijs), stroomprijs: leesGetal(s.elektriciteitsprijs),
  });
}

/** Werkt alles bij wat uit de antwoorden volgt: de bestaande velden en de (vooraf) aangevinkte kansen. */
export function werkScanBij(s: ScanSession): ScanSession {
  const basis: ScanSession = {
    ...s,
    bestaandeMaatregelen: metStatus(s.aanwezig, "ja"),
    aanwezigOnbekend: metStatus(s.aanwezig, "onbekend").length > 0,
  };
  const ontbreekt: string[] = metStatus(s.aanwezig, "nee", "deels");
  // Alleen kansen die ook in de lijst staan: anders gaat er iets mee dat de bewoner niet ziet en niet kan uitvinken
  // (bv. spouwmuurisolatie bij een woning van vóór 1930).
  const kansen = rapportVoorScan(basis).kansen.map((k) => k.id as string).filter((id) => s.kansKeuzes[id] ?? ontbreekt.includes(id));
  // Iets dat al aanwezig is kan ook gekozen zijn: "Ik wil iets wijzigen aan wat ik al heb" bij de aanvraag.
  const wijzigen = s.measures.filter((id) => basis.bestaandeMaatregelen.includes(id));
  return { ...basis, measures: [...kansen, ...wijzigen] };
}
