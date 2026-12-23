"use client";
import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import type { Kans, Woningrapport as Rapport } from "@/lib/woningrapport";
import { BOUWPERIODE_LABEL } from "@/lib/energie-schatting";
import { FINANCIEEL_BRONNEN } from "@/lib/content/verduurzaming-financieel";
import { MC_BRONNEN } from "@/lib/content/milieu-centraal";
import { zoekSubsidies } from "@/app/subsidiecheck/actions";
import { BRON_MILIEU_CENTRAAL, type SubsidieRegeling } from "@/lib/milieu-centraal/types";
import { RegelingenInScan } from "@/components/subsidie/RegelingenInScan";
import { Checkbox } from "@/components/ds/forms/Checkbox";
import { Icon } from "@/components/ds/core/Icon";
// Bewust dezelfde stijlklassen als de rest van de woningscan (WoningFlow), zodat het rapport er hetzelfde
// uitziet als de bestaande stap 3.
import flow from "./WoningFlow.module.css";
import styles from "./Woningrapport.module.css";

// Stap 3 van de woningscan (25-11-2026): subsidies voor het adres, je energiekosten nu en na isolatie,
// installaties en isolaties naast elkaar om aan te vinken, daarna het aanvraagformulier, waarom Gijs en bronnen.
// Subsidie komt UITSLUITEND uit de koppeling met de Energiesubsidiewijzer van Milieu Centraal (zoekSubsidies,
// per adres); Gijs rekent zelf geen subsidiebedragen uit. Geen investeringsprijzen: die volgen na controle.

const KANS_GROEPEN = [
  { label: "Installaties", ids: ["zonnepanelen", "warmtepomp", "vloerverwarming", "thuisbatterij"] },
  { label: "Isolaties", ids: ["dakisolatie", "gevelisolatie", "vloerisolatie", "glas-kozijnen"] },
];

/** Subsidies en regelingen voor dit adres uit de Energiesubsidiewijzer. regelingen null = (nog) niet beschikbaar;
 *  geladen = de koppeling gaf antwoord (ook "geen data" of een storing telt). Eén opvraging per adres. */
function useRegelingen(postcode: string, huisnummer: string) {
  const [uitkomst, setUitkomst] = useState<{ voor: string; regelingen: SubsidieRegeling[] | null } | null>(null);
  const sleutel = `${postcode}|${huisnummer}`;
  useEffect(() => {
    if (!postcode) return;
    let weg = false;
    zoekSubsidies(postcode, huisnummer)
      .then(u => { if (!weg) setUitkomst({ voor: sleutel, regelingen: u.status === "ok" ? u.regelingen : null }); })
      .catch(() => { if (!weg) setUitkomst({ voor: sleutel, regelingen: null }); });
    return () => { weg = true; };
  }, [postcode, huisnummer, sleutel]);
  const actueel = uitkomst && uitkomst.voor === sleutel ? uitkomst : null;
  return { regelingen: actueel ? actueel.regelingen : null, geladen: actueel !== null };
}

/** Stap 2, onderdeel 4 (Max, 25-11-2026): installaties en isolaties die de woning nog niet heeft, om aan te
 *  vinken wat de bewoner wil laten doen. Naast elkaar, compact en zonder foto. */
export function KansenKeuze({ rapport, naamVan, slugVan, gekozen, deels, onKies, onBekijk, postcode, huisnummer }: {
  rapport: Rapport;
  naamVan: (id: string) => string;
  slugVan: (id: string) => string;
  /** Kansen die de bewoner met Gijs wil bespreken (scan.measures). */
  gekozen: string[];
  /** Onderdelen die er al deels zijn: de indicatie geldt dan voor het hele onderdeel. */
  deels: string[];
  onKies: (id: string) => void;
  /** Laat een kans in de 3D-woning zien (hover of toetsenbordfocus); null = hele woning. */
  onBekijk: (id: string | null) => void;
  postcode: string;
  huisnummer: string;
}) {
  const { regelingen } = useRegelingen(postcode, huisnummer);
  const regelingenVoor = (id: string) => (regelingen ?? []).filter(r => r.voor.includes(id));
  return (
    <div className={styles.kansKolommen}>
      {KANS_GROEPEN.map(groep => {
        const kansen = rapport.kansen.filter(kans => groep.ids.includes(kans.id));
        if (!kansen.length) return null;
        return (
          <div key={groep.label} className={flow.keuzeGroep} onPointerLeave={() => onBekijk(null)}>
            <h4>{groep.label}</h4>
            <ul className={flow.keuzeRijen}>
              {kansen.map(kans => <KansRij key={kans.id} kans={kans} naam={naamVan(kans.id)} slug={slugVan(kans.id)} regelingen={regelingen ? regelingenVoor(kans.id) : null} gekozen={gekozen.includes(kans.id)} deels={deels.includes(kans.id)} onKies={() => onKies(kans.id)} onBekijk={() => onBekijk(kans.id)} />)}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

export function Woningrapport({ rapport, naamVan, gekozen, energiekosten, woningplan, formulier, postcode, huisnummer }: {
  rapport: Rapport;
  naamVan: (id: string) => string;
  /** Kansen die de bewoner in stap 2 heeft gekozen (scan.measures). */
  gekozen: string[];
  /** Je energiekosten nu en na isolatie (uit WoningFlow), direct onder de subsidies. */
  energiekosten?: ReactNode;
  /** Het woningplan achter de e-mailgate (uit WoningFlow): prijsindicatie, besparing, terugverdientijd. */
  woningplan?: ReactNode;
  /** De waardepropositie en het aanvraagformulier (uit WoningFlow), direct zichtbaar onder de CTA. */
  formulier: ReactNode;
  postcode: string;
  huisnummer: string;
}) {
  const { regelingen, geladen: regelingenGeladen } = useRegelingen(postcode, huisnummer);

  return (
    <section className={styles.rapport}>
      <h3 className={styles.hoofdKop}>Wat levert verduurzamen jou op?</h3>
      <p className={flow.uitleg}>
        De subsidies voor jouw adres en je energiekosten nu en na isolatie. Gijs controleert wat echt past en welke combinatie het meeste oplevert.
      </p>

      {/* Bovenaan (Max, 19-11-2026): de subsidies en regelingen voor dit adres, rechtstreeks uit de
          Energiesubsidiewijzer van Milieu Centraal. Gijs rekent zelf geen subsidiebedragen uit. Zonder antwoord
          van de koppeling (bv. lokaal zonder API-sleutel) een korte regel dat de adviseur het uitzoekt. */}
      {postcode && rapport.kansen.length > 0 && (
        <section aria-label="Subsidies voor jouw adres" className={styles.subsidieBovenaan}>
          <RegelingenInScan
            postcode={postcode} huisnummer={huisnummer} mogelijk={rapport.kansen.map(k => k.id)} gekozen={gekozen}
            toelichting="Uit de Energiesubsidiewijzer van Milieu Centraal. Of je voor een regeling in aanmerking komt, hangt af van de voorwaarden; die controleert je adviseur voordat je iets aanvraagt."
          />
          {regelingen === null && regelingenGeladen && (
            <p className={styles.subsidieLeeg}><strong>Subsidies voor jouw adres:</strong> welke regelingen er voor jouw woning gelden, zoekt je adviseur voor je uit.</p>
          )}
        </section>
      )}

      {/* Op de plek van het "Eerste advies" (Max, 25-11-2026): je energiekosten nu en na isolatie. */}
      {energiekosten}

      {/* Eerst de kleine stap: alleen een e-mailadres voor het volledige woningplan (prijsindicatie, besparing,
          terugverdientijd, woningwaarde). Daarna de grotere: de energiescan aan huis. */}
      {woningplan}

      {/* Het aanvraagblok (uit WoningFlow): Thom en Naud, wat je na de energiescan weet, en het formulier. */}
      {formulier}

      {/* De vergelijking ondersteunt de keuze, maar staat ná de directe waarde en het formulier. */}
      <section className={styles.integraal} aria-labelledby="integraal-kop">
        <h4 id="integraal-kop" className={styles.blokKop}>Waarom eerst Gijs uitnodigen?</h4>
        <p className={styles.integraalIntro}>Een vakspecialist kijkt vooral naar zijn eigen product. Gijs vergelijkt isolatie en installaties voor de hele woning en adviseert eerst wat voor jou het meeste oplevert.</p>
        <div className={styles.vergelijking}>
          <div className={styles.kolomLos}>
            <p className={styles.kolomKop}>Losse vakspecialist</p>
            <ul>
              {["Adviseert over één product", "Kijkt naar één onderdeel", "Volgorde en subsidie zoek je zelf uit"].map(t => (
                <li key={t}><span className={styles.streep} aria-hidden="true"><Icon name="minus" size="sm" /></span>{t}</li>
              ))}
            </ul>
          </div>
          <div className={styles.kolomGijs}>
            <p className={styles.kolomKop}>Gijs</p>
            <ul>
              {["Vergelijkt isolatie én installaties", "Kijkt naar de hele woning", "Regelt advies, subsidie, uitvoering en nazorg"].map(t => (
                <li key={t}><span className={styles.vink} aria-hidden="true"><Icon name="check" size="sm" /></span>{t}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {rapport.nietToepasbaar.map(n => (
        <p key={n.id} className={flow.kleineNoot}><strong>{naamVan(n.id)}</strong> staat er niet tussen. {n.reden}</p>
      ))}



      <details className={flow.bron}>
        <summary>Waar komen deze cijfers vandaan?</summary>
        <p>
          Alle bedragen zijn indicaties. Bouwjaarperiode: {BOUWPERIODE_LABEL[rapport.periode]}.
          Gasbesparing door isolatie: <a href={FINANCIEEL_BRONNEN.milieuCentraal.url} target="_blank" rel="noopener noreferrer">Milieu Centraal</a> per woningtype, alleen bij een cv-ketel.
          Terugverdientijd: investering volgens de tarieven van Gijs per woningtype gedeeld door de besparing, zonder subsidie. Warmtepomp: ervaringscijfers van Gijs.
          Verbruik: <a href={MC_BRONNEN.gemiddeld} target="_blank" rel="noopener noreferrer">Milieu Centraal</a> en ervaringscijfers van Gijs.
          Subsidies en regelingen: <a href={BRON_MILIEU_CENTRAAL.url} target="_blank" rel="noopener noreferrer">{BRON_MILIEU_CENTRAAL.naam}</a>, voor jouw adres.
          Een prijs of definitief subsidiebedrag volgt pas na controle van je woning en de voorwaarden. Hieraan kunnen geen rechten worden ontleend.
        </p>
      </details>
    </section>
  );
}

const subsidieTekst = (regelingen: SubsidieRegeling[] | null) =>
  regelingen === null ? "Bekijkt je adviseur" : regelingen.length ? `${regelingen.length} ${regelingen.length === 1 ? "regeling" : "regelingen"} voor jouw adres` : "Geen regeling gevonden";

/** Overige kansen: compacte aanvinkkaart met "Meer info", zonder foto. */
function KansRij({ kans, naam, slug, regelingen, gekozen, deels, onKies, onBekijk }: { kans: Kans; naam: string; slug: string; regelingen: SubsidieRegeling[] | null; gekozen: boolean; deels: boolean; onKies: () => void; onBekijk: () => void }) {
  const cijfers = [
    deels ? "Nu deels aanwezig" : "",
    kans.kort.besparing ? `${deels ? "Indicatie voor het hele onderdeel" : "Indicatie"}: besparing ${kans.kort.besparing}${kans.voorbeeld ? " (voorbeeld)" : ""}` : "",
    kans.kort.terugverdientijd ? `terugverdientijd ${kans.kort.terugverdientijd}` : "",
    regelingen && regelingen.length ? subsidieTekst(regelingen) : "",
  ].filter(Boolean).join(" · ");
  return (
    <li className={styles.kans} onPointerEnter={onBekijk} onFocus={onBekijk}>
      <div className={`${flow.keuzeRij} ${styles.kansRij}`}>
        <Checkbox card label={naam} description={cijfers || undefined} checked={gekozen} onChange={onKies} />
        {slug && <Link className={flow.infoLink} href={`/maatregelen/${slug}`}>Meer info<span className="sr-only"> over {naam.toLowerCase()}</span></Link>}
      </div>
    </li>
  );
}

