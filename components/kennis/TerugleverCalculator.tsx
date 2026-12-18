"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { track } from "@/lib/analytics";
import { Button } from "@/components/ds/core/Button";
import { ExterneLink } from "@/components/kennis/ArtikelOpmaak";
import { GestapeldeBalk, KLEUR_EIGEN, KLEUR_TERUG, Kleurvlak } from "@/components/kennis/TerugleverVisuals";
import { bereken, toonCent, toonEuro, toonKwh, toonProcent, VOORBEELD, type Invoer, type Uitkomst, type Veld } from "@/lib/teruglevering";

// Teruglevercalculator voor /kennis/stroom-terugleveren-zonnepanelen. Rekent volledig in de browser:
// geen opslag, geen API, geen persoonsgegevens. De voorbeeldwaarden worden server-side gerenderd, zodat
// het rekenvoorbeeld ook zonder JavaScript of interactie in de HTML staat.
//
// Analytics (via track(), dus alleen met statistieken-toestemming), elk event hooguit één keer per weergave
// en nooit bij het laden van het voorbeeld. Er gaan geen ingevulde waarden, tarieven of uitkomsten mee:
// - teruglever_calculator_used: eerste echte interactie (typen, keuze wijzigen, voorbeeld herstellen).
// - teruglever_calculator_completed: een geldige berekening met eigen invoer, zodra de bezoeker een veld
//   verlaat of een keuze maakt.
// - teruglever_calculator_advanced_opened: de uitgebreide berekening wordt geopend.

const MC_ZONDER_SALDERING = "https://www.milieucentraal.nl/energie-besparen/zonnepanelen/zonnestroom-als-de-saldering-stopt-dit-moet-je-weten/";
const NEGATIEF = "#a84f3e"; // zelfde rood als de EMS-rekentool

const INVOER = "w-[7.5rem] rounded-[10px] border bg-white px-3 py-2 text-right text-[16px] font-semibold tabular-nums text-[var(--gijs-donkergroen)] focus:outline-none focus:ring-2";

function Invoerveld({ id, label, hulp, eenheid, waarde, fout, hint, mobielTekst, onWaarde, onKlaar, extra }: {
  id: string; label: string; hulp: ReactNode; eenheid: string; waarde: string; fout?: string; hint?: string;
  mobielTekst?: boolean; onWaarde: (s: string) => void; onKlaar: () => void; extra?: ReactNode;
}) {
  const hulpId = id + "-hulp";
  const meldingId = id + "-melding";
  const melding = fout ?? hint;
  return (
    <div className="grid gap-x-6 gap-y-2 py-4 first:pt-0 last:pb-0 sm:grid-cols-[1fr_auto] sm:items-start">
      <div>
        <label htmlFor={id} className="block text-[15px] font-semibold text-zinc-800">{label}</label>
        <p id={hulpId} className="!m-0 mt-0.5 text-[14px] leading-snug text-zinc-600">{hulp}</p>
        {extra}
      </div>
      <div className="flex items-center gap-2 sm:justify-end sm:pt-0.5">
        <input
          id={id}
          type="text"
          inputMode={mobielTekst ? "text" : "decimal"}
          autoComplete="off"
          spellCheck={false}
          value={waarde}
          aria-invalid={fout ? true : undefined}
          aria-describedby={hulpId + (melding ? " " + meldingId : "")}
          onChange={e => onWaarde(e.target.value)}
          onBlur={onKlaar}
          onKeyDown={e => { if (e.key === "Enter") onKlaar(); }}
          className={INVOER + (fout ? " border-[#a84f3e] focus:ring-[#a84f3e33]" : " border-black/[0.14] focus:border-[var(--accent-600)] focus:ring-[var(--accent-200)]")}
        />
        <span className="min-w-[5.5rem] text-[14px] text-zinc-600">{eenheid}</span>
      </div>
      {melding && (
        <p id={meldingId} className={"!m-0 text-[14px] leading-snug sm:col-span-2 " + (fout ? "font-medium text-[#a84f3e]" : "text-zinc-700")}>
          {fout ? "Let op: " + fout.charAt(0).toLowerCase() + fout.slice(1) : melding}
        </p>
      )}
    </div>
  );
}

function Hoofdzin({ u }: { u: Uitkomst }) {
  const bedrag = toonEuro(Math.abs(u.nettoJaaropbrengst));
  const groot = "block py-1 text-[clamp(2.25rem,1.9rem+1.4vw,3rem)] font-bold leading-none tracking-[-0.03em] tabular-nums";
  const klein = "block text-[16px] text-zinc-700";
  if (u.soort === "positief") return <><span className={klein}>Je houdt jaarlijks ongeveer</span><span className={groot} style={{ color: "var(--accent-700)" }}>{bedrag}</span><span className={klein}>over aan het terugleveren van stroom.</span></>;
  if (u.soort === "negatief") return <><span className={klein}>Het terugleveren van stroom kost je in dit voorbeeld jaarlijks ongeveer</span><span className={groot} style={{ color: NEGATIEF }}>{bedrag}</span></>;
  if (u.soort === "neutraal") return <><span className={groot + " text-zinc-700"}>{toonEuro(0)}</span><span className={klein}>Je terugleververgoeding en terugleverkosten zijn in dit voorbeeld even hoog.</span></>;
  return <><span className={groot + " text-zinc-700"}>{toonEuro(0)}</span><span className={klein}>Je levert in dit voorbeeld geen stroom terug.</span></>;
}

const ONTBREKEND_TEKST: Record<Veld, string> = {
  opwek: "de jaarlijkse opbrengst van je zonnepanelen",
  teruglevering: "je jaarlijkse teruglevering",
  nettoCent: "je netto terugleververgoeding",
  brutoCent: "je terugleververgoeding",
  kostenCent: "je terugleverkosten per kWh",
  kostenJaarEuro: "je terugleverkosten per jaar",
};

function opsomming(delen: string[]) {
  return delen.length <= 1 ? delen.join("") : delen.slice(0, -1).join(", ") + " en " + delen[delen.length - 1];
}

export function TerugleverCalculator({ artikel }: { artikel: string }) {
  const basis = useId();
  const [w, setW] = useState<Invoer>(VOORBEELD);
  const gemeten = useRef({ gebruikt: false, berekend: false, uitgebreid: false });
  const gewijzigd = useRef(false);

  const r = bereken(w);
  const u = r.uitkomst;
  const isVoorbeeld = (Object.keys(VOORBEELD) as (keyof Invoer)[]).every(k => w[k] === VOORBEELD[k]);

  const eenmalig = (sleutel: keyof typeof gemeten.current, naam: "teruglever_calculator_used" | "teruglever_calculator_completed" | "teruglever_calculator_advanced_opened") => {
    if (gemeten.current[sleutel]) return;
    gemeten.current[sleutel] = true;
    track({ name: naam, artikel });
  };
  const wijzig = (nieuw: Partial<Invoer>) => {
    eenmalig("gebruikt", "teruglever_calculator_used");
    gewijzigd.current = true;
    setW(oud => ({ ...oud, ...nieuw }));
  };
  /** Na het verlaten van een veld of het maken van een keuze: telt als ingevulde berekening als die geldig is. */
  const klaar = (invoer: Invoer = w) => {
    if (!gewijzigd.current) return;
    const nu = bereken(invoer);
    const voorbeeld = (Object.keys(VOORBEELD) as (keyof Invoer)[]).every(k => invoer[k] === VOORBEELD[k]);
    if (nu.uitkomst && !voorbeeld) eenmalig("berekend", "teruglever_calculator_completed");
  };
  const kies = (nieuw: Partial<Invoer>) => {
    wijzig(nieuw);
    klaar({ ...w, ...nieuw });
  };

  /** Weergavegegevens per veld; de handlers staan in de JSX zelf. */
  const veld = (sleutel: Veld) => ({ id: `${basis}-${sleutel}`, waarde: w[sleutel], fout: r.fouten[sleutel], hint: r.hints[sleutel] });

  return (
    <section aria-labelledby={`${basis}-titel`} className="my-7 rounded-[var(--radius-lg)] bg-[var(--grey-050)] p-5 sm:p-7">
      <h3 id={`${basis}-titel`} className="!m-0 text-[1.1em] font-semibold leading-snug text-[var(--gijs-donkergroen)]">Wat levert jouw teruggeleverde stroom je op?</h3>
      <p className="!mb-5 !mt-1.5 text-[15px] leading-relaxed text-zinc-600">
        Vul de opbrengst van je zonnepanelen en je teruglevering in en ontdek hoeveel je jaarlijks overhoudt aan de stroom die je teruglevert. Je vindt deze gegevens in je zonnepanelenapp en op je jaarafrekening.
      </p>

      <div className="divide-y divide-black/[0.06] rounded-md bg-white px-4 py-5 sm:px-6">
        <Invoerveld {...veld("opwek")} onWaarde={s => wijzig({ opwek: s })} onKlaar={() => klaar()} label="Jaarlijkse opbrengst zonnepanelen" eenheid="kWh" hulp="Dit vind je in de app van je zonnepanelen of omvormer." />
        <Invoerveld {...veld("teruglevering")} onWaarde={s => wijzig({ teruglevering: s })} onKlaar={() => klaar()} label="Jaarlijks teruggeleverde stroom" eenheid="kWh" hulp="Dit vind je op je jaarafrekening. Vergelijk dezelfde periode als bij de opbrengst van je zonnepanelen." />
        {!w.uitgebreid && (
          <Invoerveld
            {...veld("nettoCent")} onWaarde={s => wijzig({ nettoCent: s })} onKlaar={() => klaar()}
            mobielTekst
            label="Netto terugleververgoeding"
            eenheid="cent per kWh"
            hulp="De vergoeding die je overhoudt nadat de terugleverkosten zijn afgetrokken."
            extra={
              <p className="!m-0 mt-2 rounded-md bg-[var(--accent-050)] px-3 py-2 text-[13px] leading-snug text-zinc-700">
                Voorbeeldwaarde: 1,25 cent per kWh (€ 0,0125) is een indicatief gemiddelde van <ExterneLink href={MC_ZONDER_SALDERING}>Milieu Centraal</ExterneLink>, geraadpleegd op 18 december 2026. Het is geen gegarandeerd tarief.
              </p>
            }
          />
        )}

        <div className="py-4 last:pb-0">
          <label className="flex cursor-pointer items-start gap-3 text-[15px] font-semibold leading-snug text-zinc-800">
            <input
              type="checkbox"
              checked={w.uitgebreid}
              aria-controls={`${basis}-uitgebreid`}
              onChange={e => {
                if (e.target.checked) eenmalig("uitgebreid", "teruglever_calculator_advanced_opened");
                kies({ uitgebreid: e.target.checked });
              }}
              className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-[var(--accent-700)]"
            />
            Ik wil mijn terugleververgoeding en terugleverkosten apart invullen
          </label>
          {w.uitgebreid && (
            <div id={`${basis}-uitgebreid`} className="mt-4 rounded-md border border-black/[0.08] px-4 py-4 sm:px-5">
              <p className="!m-0 pb-4 text-[14px] leading-snug text-zinc-600">
                Het veld voor de netto terugleververgoeding vervalt: die rekenen we hieronder voor je uit. Vul de bedragen uit je eigen energiecontract in.
              </p>
              <div className="divide-y divide-black/[0.06]">
                <Invoerveld {...veld("brutoCent")} onWaarde={s => wijzig({ brutoCent: s })} onKlaar={() => klaar()} label="Terugleververgoeding" eenheid="cent per kWh" hulp="Wat je energieleverancier je betaalt per teruggeleverde kWh, zonder de kosten." />
                <fieldset className="m-0 min-w-0 border-0 px-0 pb-4 pt-0">
                  <legend className="float-left w-full pt-4 text-[15px] font-semibold text-zinc-800">Hoe staan de terugleverkosten in je contract?</legend>
                  <div className="clear-both flex flex-col gap-2 pt-2 text-[15px] text-zinc-800">
                    {([["perKwh", "In cent per teruggeleverde kWh"], ["perJaar", "Als totaalbedrag in euro's per jaar"]] as const).map(([waarde, tekst]) => (
                      <label key={waarde} className="flex cursor-pointer items-center gap-3">
                        <input type="radio" name={`${basis}-kostensoort`} value={waarde} checked={w.kostenSoort === waarde} onChange={() => kies({ kostenSoort: waarde })} className="h-5 w-5 shrink-0 cursor-pointer accent-[var(--accent-700)]" />
                        {tekst}
                      </label>
                    ))}
                  </div>
                </fieldset>
                {w.kostenSoort === "perKwh"
                  ? <Invoerveld {...veld("kostenCent")} onWaarde={s => wijzig({ kostenCent: s })} onKlaar={() => klaar()} label="Terugleverkosten" eenheid="cent per kWh" hulp="Wat je energieleverancier rekent per teruggeleverde kWh." />
                  : <Invoerveld {...veld("kostenJaarEuro")} onWaarde={s => wijzig({ kostenJaarEuro: s })} onKlaar={() => klaar()} label="Terugleverkosten per jaar" eenheid="euro per jaar" hulp="Heb je een contract met staffels? Vul dan het totale bedrag aan terugleverkosten per jaar in." />}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6">
        <p aria-live="polite" aria-atomic="true" className="!m-0">
          {u ? <Hoofdzin u={u} /> : (
            <span className="block rounded-md bg-white px-4 py-3 text-[15px] leading-relaxed text-zinc-700">
              {Object.keys(r.fouten).length > 0
                ? "Pas je invoer aan om de uitkomst te zien."
                : `Vul ${opsomming(r.ontbrekend.map(v => ONTBREKEND_TEKST[v]))} in om de uitkomst te zien.`}
            </span>
          )}
        </p>

        {u && <>
          <GestapeldeBalk className="mt-5" schaal={u.opwek} delen={[{ waarde: u.directEigenVerbruik, kleur: KLEUR_EIGEN }, { waarde: u.teruglevering, kleur: KLEUR_TERUG }]} />
          <dl className="!m-0 mt-4 grid grid-cols-[1fr_auto] gap-x-4 text-[15px] tabular-nums">
            <Rij term={<><Kleurvlak kleur={KLEUR_EIGEN} />Zelf gebruikte zonnestroom</>} waarde={toonKwh(u.directEigenVerbruik)} />
            <Rij term={<><Kleurvlak kleur={KLEUR_TERUG} />Teruggeleverde zonnestroom</>} waarde={toonKwh(u.teruglevering)} />
            <Rij term="Eigen verbruik" waarde={u.eigenVerbruikPercentage === null ? "Niet te berekenen zonder opbrengst" : toonProcent(u.eigenVerbruikPercentage)} />
            <Rij term="Teruglevering" waarde={u.terugleverPercentage === null ? "Niet te berekenen zonder opbrengst" : toonProcent(u.terugleverPercentage)} />
            {u.brutoJaarvergoeding !== null && <Rij term="Terugleververgoeding per jaar" waarde={toonEuro(u.brutoJaarvergoeding)} />}
            {u.jaarlijkseTerugleverkosten !== null && <Rij term="Terugleverkosten per jaar" waarde={toonEuro(u.jaarlijkseTerugleverkosten)} />}
            <Rij term="Netto vergoeding" waarde={u.nettoVergoedingCent === null ? "Niet van toepassing" : toonCent(u.nettoVergoedingCent)} />
          </dl>
        </>}
      </div>

      <div className="mt-6 space-y-3 text-[14px] leading-relaxed text-zinc-600">
        <p className="!m-0">Deze berekening geeft een indicatie van de netto-opbrengst van je teruggeleverde elektriciteit vanaf 2027. De besparing doordat je minder elektriciteit hoeft in te kopen is hierin niet meegenomen. Je werkelijke opbrengst hangt af van je energiecontract. De berekening van je directe eigen verbruik gaat uit van een woning zonder thuisbatterij.</p>
        <p className="!m-0">Heb je dynamische tarieven? Gebruik dan een gewogen gemiddeld tarief over de betreffende periode. De calculator simuleert geen afzonderlijke uur- of kwartierprijzen en is geen exacte berekening van een dynamische energierekening.</p>
      </div>

      <Button
        type="button"
        variant="secondary"
        size="md"
        fullWidth
        className="mt-5"
        disabled={isVoorbeeld}
        onClick={() => { eenmalig("gebruikt", "teruglever_calculator_used"); setW(VOORBEELD); }}
      >
        Voorbeeld herstellen
      </Button>
    </section>
  );
}

function Rij({ term, waarde }: { term: ReactNode; waarde: string }) {
  return <>
    <dt className="flex items-center gap-2 border-t border-black/[0.08] py-2 text-zinc-700">{term}</dt>
    <dd className="m-0 border-t border-black/[0.08] py-2 text-right font-semibold text-[var(--gijs-donkergroen)]">{waarde}</dd>
  </>;
}
