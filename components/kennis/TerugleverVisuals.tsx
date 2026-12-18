// Visuals voor het kennisartikel "Wat gebeurt er met stroom die je zonnepanelen terugleveren?", in de
// huisstijl van de andere kennisgrafieken: lichtgrijs vlak, titel als figcaption, teksten in HTML.
// Kleuren uit het designsysteem: Gijs-groen voor zelf gebruikte zonnestroom, lichtgroen voor
// teruglevering, grijs voor ingekochte stroom. Cijfers: rekenvoorbeeld van Gijs op basis van het
// gemiddelde eigen verbruik volgens Milieu Centraal (zo'n 30 procent, geraadpleegd op 18 december 2026).

import { FIGUUR, TITEL } from "@/components/kennis/ZonnepanelenOpbrengstVisuals";
import { ExterneLink } from "@/components/kennis/ArtikelOpmaak";

export const KLEUR_EIGEN = "var(--accent-700)";
export const KLEUR_TERUG = "var(--accent-200)";
export const KLEUR_INKOOP = "var(--grey-400)";

const ONDERTITEL = "!mt-0 !mb-5 text-[14px] text-zinc-500";
const VOETNOOT = "!m-0 mt-6 border-t border-black/10 pt-4 text-[16px] font-semibold text-[var(--accent-700)]";
const MC_ZELF = "https://www.milieucentraal.nl/energie-besparen/zonnepanelen/verbruik-zelf-meer-zonnestroom/";

export function Kleurvlak({ kleur }: { kleur: string }) {
  return <span aria-hidden className="inline-block h-3 w-3 shrink-0 rounded-[3px]" style={{ background: kleur }} />;
}

/**
 * Horizontale balk met gestapelde delen. `schaal` is de waarde die de volle breedte vult, zodat
 * meerdere balken dezelfde schaal kunnen delen. Puur visueel: de cijfers staan altijd ook als tekst ernaast.
 */
export function GestapeldeBalk({ delen, schaal, className = "" }: { delen: { waarde: number; kleur: string }[]; schaal: number; className?: string }) {
  return (
    <div aria-hidden className={"flex h-7 w-full overflow-hidden rounded-[6px] bg-white " + className}>
      {schaal > 0 && delen.map((d, i) => d.waarde > 0 && (
        <div key={i} className="h-full transition-[width] duration-300 ease-out motion-reduce:transition-none [&+&]:border-l-2 [&+&]:border-white" style={{ width: `${(d.waarde / schaal) * 100}%`, background: d.kleur }} />
      ))}
    </div>
  );
}

const VERDELING = [
  { label: "Direct gebruikt in je woning", kwh: "600 kWh", aandeel: "30%", waarde: 600, kleur: KLEUR_EIGEN },
  { label: "Teruggeleverd aan het elektriciteitsnet", kwh: "1.400 kWh", aandeel: "70%", waarde: 1400, kleur: KLEUR_TERUG },
];

/** Visual 1: verdeling van 2.000 kWh zonnestroom. Grafiek en tabel in één figuur; de tabel is de legenda én de toegankelijke gegevens. */
export function VerdelingZonnestroom() {
  const cel = "border-t border-black/[0.08] py-2.5 align-top";
  return (
    <figure className={FIGUUR}>
      <figcaption className={TITEL + " !mb-1"}>Waar blijft jouw zonnestroom?</figcaption>
      <p className={ONDERTITEL}>Rekenvoorbeeld bij 2.000 kWh opbrengst per jaar</p>
      <GestapeldeBalk delen={VERDELING} schaal={2000} />
      <table className="mt-5 w-full border-collapse text-[15px] leading-snug tabular-nums">
        <caption className="sr-only">Verdeling van 2.000 kWh zonnestroom bij een eigen verbruik van 30 procent</caption>
        <thead>
          <tr className="text-left text-[13px] text-zinc-500">
            <th scope="col" className="pb-2 pr-3 font-medium">Waar blijft jouw zonnestroom?</th>
            <th scope="col" className="pb-2 pr-3 text-right font-medium">Hoeveelheid</th>
            <th scope="col" className="pb-2 text-right font-medium">Aandeel</th>
          </tr>
        </thead>
        <tbody>
          {VERDELING.map(r => (
            <tr key={r.label}>
              <th scope="row" className={cel + " pr-3 text-left font-normal text-zinc-800"}>
                <span className="flex items-start gap-2"><span className="mt-[3px]"><Kleurvlak kleur={r.kleur} /></span>{r.label}</span>
              </th>
              <td className={cel + " whitespace-nowrap pr-3 text-right"}>{r.kwh}</td>
              <td className={cel + " text-right"}>{r.aandeel}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="font-semibold text-[var(--gijs-donkergroen)]">
            <th scope="row" className={cel + " pr-3 text-left"}><span className="pl-5">Totale opbrengst zonnepanelen</span></th>
            <td className={cel + " whitespace-nowrap pr-3 text-right"}>2.000 kWh</td>
            <td className={cel + " text-right"}>100%</td>
          </tr>
        </tfoot>
      </table>
      <p className="!mb-0 !mt-4 text-[13px] leading-relaxed text-zinc-500">
        Rekenvoorbeeld van Gijs op basis van het gemiddelde eigen verbruik volgens <ExterneLink href={MC_ZELF}>Milieu Centraal</ExterneLink>.
      </p>
    </figure>
  );
}

const BALANS = [
  {
    titel: "Opbrengst zonnepanelen",
    totaal: "2.000 kWh",
    delen: [
      { waarde: 600, kleur: KLEUR_EIGEN, tekst: "600 kWh direct zelf gebruikt" },
      { waarde: 1400, kleur: KLEUR_TERUG, tekst: "1.400 kWh teruggeleverd" },
    ],
  },
  {
    titel: "Elektriciteitsverbruik woning",
    totaal: "2.500 kWh",
    delen: [
      { waarde: 600, kleur: KLEUR_EIGEN, tekst: "600 kWh direct gebruikte zonnestroom" },
      { waarde: 1900, kleur: KLEUR_INKOOP, tekst: "1.900 kWh ingekocht" },
    ],
  },
];

/** Visual 3: opbrengst en verbruik op één schaal (2.500 kWh = volle breedte, dus de opbrengstbalk is 80 procent zo lang). */
export function Energiebalans() {
  return (
    <figure className={FIGUUR}>
      <figcaption className={TITEL}>Je verbruikt meer dan je opwekt en levert toch stroom terug</figcaption>
      <div className="space-y-6">
        {BALANS.map(b => (
          <div key={b.titel}>
            <p className="!m-0 flex items-baseline justify-between gap-3">
              <span className="text-[15px] font-semibold text-zinc-800">{b.titel}</span>
              <span className="text-[17px] font-bold tabular-nums text-[var(--gijs-donkergroen)]">{b.totaal}</span>
            </p>
            <GestapeldeBalk delen={b.delen} schaal={2500} className="mt-2 !bg-transparent" />
            <ul className="!m-0 mt-2.5 flex list-none flex-wrap gap-x-5 gap-y-1.5 !p-0 text-[14px] tabular-nums text-zinc-700">
              {b.delen.map(d => <li key={d.tekst} className="!m-0 flex items-center gap-2"><Kleurvlak kleur={d.kleur} />{d.tekst}</li>)}
            </ul>
          </div>
        ))}
      </div>
      <p className={VOETNOOT}>Hoewel je jaarlijks 500 kWh meer verbruikt dan je zonnepanelen opwekken, lever je in dit voorbeeld toch 1.400 kWh terug aan het elektriciteitsnet.</p>
    </figure>
  );
}
