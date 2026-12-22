"use client";

import { useId, type ReactNode } from "react";
import { Button } from "@/components/ds/core/Button";
import { Icon } from "@/components/ds/core/Icon";
import {
  AANWEZIG_LABEL, AFGIFTE_ONBEKEND, INSTALLATIE_IDS, ISOLATIE_IDS, STATUS_OPTIES, TAB_VOLGORDE, alleInstallaties, ontbrekendInTab,
  type AanwezigStatus, type AanwezigTab, type Aanwezigheid, type InstallatieOnderdeel, type IsolatieOnderdeel,
} from "@/lib/aanwezigheid";

// Stap 2 van de woningscan ("Wat is al aan je woning gedaan?") in dezelfde vorm als het maatregelenblok op
// de regiopagina's (components/regio/IsolatieInstallatiesSectie.tsx): één lichtgroen paneel met de woning
// groot links en rechts pill-tabs met witte rijen. Met "Volgende" loop je tab voor tab door de woning:
// isolatie, installaties, warmteafgifte.
//
// Niets mag stil worden overgeslagen (Thom, 22-12-2026): elk isolatieonderdeel krijgt Ja / Deels / Nee / Weet ik
// niet, en de twee aanvinklijsten hebben altijd een uitweg ("Geen van deze", "Ik weet het niet precies"). Een
// ontbrekend antwoord geeft een melding bij de vraag zelf. Welke tab open is en wat er gecontroleerd is, beheert
// WoningFlow, omdat ook "Bekijk mijn woningrapport" de juiste tab moet kunnen openen.

type Rij = { id: string; naam: string; tekst?: string; icoon: string };

const PICTOGRAM: Record<string, string> = {
  dakisolatie: "house",
  gevelisolatie: "brick-wall",
  vloerisolatie: "layers",
  "glas-kozijnen": "app-window",
  zonnepanelen: "sun",
  warmtepomp: "fan",
  vloerverwarming: "waves",
  thuisbatterij: "battery-charging",
};

// Alle rijen even groot: één regel naam, één regel korte uitleg (Max, 17-11-2026).
const UITLEG: Record<string, string> = {
  dakisolatie: "Warmte blijft onder je dak.",
  gevelisolatie: "Isolatie in de spouwmuur.",
  "glas-kozijnen": "Glas dat de warmte binnenhoudt.",
  vloerisolatie: "Minder koude vloer.",
  zonnepanelen: "Eigen stroom van je dak.",
  warmtepomp: "Hybride of volledig elektrisch.",
  thuisbatterij: "Zonnestroom bewaren voor later.",
  vloerverwarming: "Warmte vanuit de vloer.",
};

const AFGIFTE_RIJEN: Rij[] = [
  { id: "Normale radiatoren (hoge temperatuur)", naam: "Normale radiatoren", tekst: "Werken op een hoge temperatuur.", icoon: "heater" },
  { id: "Vloerverwarming of lagetemperatuurradiatoren", naam: "Lage temperatuur", tekst: "Vloerverwarming of grote radiatoren.", icoon: "waves" },
  { id: "Convectorputten", naam: "Convectorputten", tekst: "Verwarming in een put in de vloer.", icoon: "grip-horizontal" },
  { id: "Anders", naam: "Anders", tekst: "Vul in hoe het bij jou zit.", icoon: "pencil" },
];

const TAB_INFO: Record<AanwezigTab, { label: string; uitleg: string }> = {
  isolatie: { label: "Isolatie", uitleg: "Welke isolatie heeft je woning al? Kies bij elk onderdeel een antwoord; je ziet het meteen in de woning." },
  installaties: { label: "Installaties", uitleg: "Welke installaties heb je al? Vink alles aan wat er nu al is." },
  afgifte: { label: "Warmteafgifte", uitleg: "Hoe wordt de warmte nu in huis afgegeven? Vink aan wat je hebt." },
};

/** Element-id's waar WoningFlow naartoe springt bij een ontbrekend antwoord of een nieuwe tab. */
export const vraagId = (basis: string, onderdeel: string) => `${basis}-vraag-${onderdeel}`;
export const tabId = (basis: string, tab: AanwezigTab) => `${basis}-tab-${tab}`;

export function AanwezigVerkenner({ basisId, woning, tab, onTab, onVolgende, aanwezig, onStatus, onInstallatie, onAlleInstallaties, gecontroleerd, actief, warmtepompKeuze, afgifte, onToggleAfgifte, afgifteAnders }: {
  basisId: string;
  /** De 3D-woning (HouseViewer met `vol`). */
  woning: ReactNode;
  tab: AanwezigTab;
  onTab: (tab: AanwezigTab) => void;
  /** Hoofdknop onder de vragen: controleert deze tab en opent de volgende. */
  onVolgende: (volgende: AanwezigTab) => void;
  aanwezig: Aanwezigheid;
  onStatus: (id: IsolatieOnderdeel, status: AanwezigStatus) => void;
  onInstallatie: (id: InstallatieOnderdeel) => void;
  onAlleInstallaties: (status: "nee" | "onbekend") => void;
  /** Tabs waarvan ontbrekende antwoorden nu een melding krijgen. */
  gecontroleerd: AanwezigTab[];
  /** Welke rij nu in de woning in beeld is (onderdeel-id of afgifte-optie). */
  actief: string | null;
  /** Keuze hybride/volledig, getoond zodra de warmtepomp is aangevinkt. */
  warmtepompKeuze: ReactNode;
  afgifte: string[];
  onToggleAfgifte: (optie: string) => void;
  /** Tekstveld bij "Anders". */
  afgifteAnders: ReactNode;
}) {
  const volgende = TAB_VOLGORDE[TAB_VOLGORDE.indexOf(tab) + 1];
  const ontbreekt = (t: AanwezigTab) => ontbrekendInTab(t, aanwezig, afgifte);
  const fouten = gecontroleerd.includes(tab) ? ontbreekt(tab) : [];
  const lijstFout = tab !== "isolatie" && fouten.length > 0;
  const foutId = `${basisId}-fout-${tab}`;

  return (
    <div className="rounded-[var(--radius-xl)] bg-[var(--surface-tint)] px-4 py-8 sm:px-5 md:px-10 md:py-10">
      {/* items-start: de woning blijft op zijn plek als de rechterkolom per tab een andere hoogte heeft.
          Onder lg geen vaste hoogte: de woning (HouseViewer .vol) heeft daar zelf een vaste hoogte, en het bijschrift
          eronder moet mee kunnen groeien, anders loopt het over de tabbladen heen. */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-6 lg:gap-10 items-start">
        <div className="flex flex-col lg:h-[580px] min-w-0">{woning}</div>

        <div className="flex min-w-0 flex-col gap-4">
          <div role="tablist" aria-label="Wat is er al aan je woning gedaan?" className="flex w-full sm:inline-flex sm:w-auto self-start rounded-full bg-white p-1 shadow-[var(--shadow-1)]">
            {TAB_VOLGORDE.map(id => {
              const open = ontbreekt(id).length > 0;
              const fout = open && gecontroleerd.includes(id);
              return (
                <button key={id} id={tabId(basisId, id)} type="button" role="tab" aria-selected={tab === id} aria-controls={`${basisId}-paneel`} onClick={() => onTab(id)}
                  className={`flex-1 sm:flex-none inline-flex min-h-11 scroll-mt-32 items-center justify-center whitespace-nowrap rounded-full px-2 sm:px-4 py-2 text-[13px] sm:text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-3 focus-visible:outline-[var(--accent-600)] ${tab === id ? "bg-[var(--gijs-donkergroen)] text-white" : "text-zinc-600 hover:text-[var(--gijs-donkergroen)]"}`}>
                  {TAB_INFO[id].label}
                  {!open && <><Icon name="check" size="sm" className={`ml-1 shrink-0 max-sm:!h-3.5 max-sm:!w-3.5 ${tab === id ? "" : "text-[var(--accent-700)]"}`} /><span className="sr-only"> (ingevuld)</span></>}
                  {fout && <><span aria-hidden="true" className={`ml-1.5 h-2 w-2 shrink-0 rounded-full ${tab === id ? "bg-white" : "bg-[var(--status-error)]"}`} /><span className="sr-only"> (nog niet compleet)</span></>}
                </button>
              );
            })}
          </div>

          <div id={`${basisId}-paneel`} role="tabpanel" aria-labelledby={tabId(basisId, tab)} className="flex flex-col gap-4">
            <p className="text-zinc-600 text-sm">{TAB_INFO[tab].uitleg}</p>

            {tab === "isolatie" && (
              <div className="flex flex-col gap-2">
                {ISOLATIE_IDS.map(id => (
                  <StatusVraag key={id} id={vraagId(basisId, id)} rij={{ id, naam: AANWEZIG_LABEL[id], tekst: UITLEG[id], icoon: PICTOGRAM[id] }}
                    waarde={aanwezig[id]} actief={actief === id} fout={fouten.includes(id)} onChange={status => onStatus(id, status)} />
                ))}
              </div>
            )}

            {tab !== "isolatie" && (
              <div id={vraagId(basisId, tab)} role="group" aria-label={TAB_INFO[tab].uitleg} aria-describedby={lijstFout ? foutId : undefined}
                className={`flex scroll-mt-32 flex-col gap-2 rounded-[var(--radius-card)] ${lijstFout ? "outline outline-2 outline-offset-4 outline-[var(--status-error)]" : ""}`}>
                {lijstFout && (
                  <div className="px-4 pt-2">
                    <Melding id={foutId}>{tab === "installaties"
                      ? "Vink aan wat je hebt, of kies \"Geen van deze\" of \"Ik weet het niet precies\"."
                      : "Vink aan wat je hebt, of kies \"Ik weet het niet precies\"."}</Melding>
                  </div>
                )}
                <ul className="flex flex-col gap-2">
                  {tab === "installaties" ? (
                    <>
                      {INSTALLATIE_IDS.map(id => (
                        <VerkennerRij key={id} rij={{ id, naam: AANWEZIG_LABEL[id], tekst: UITLEG[id], icoon: PICTOGRAM[id] }} aan={aanwezig[id] === "ja"} actief={actief === id} onClick={() => onInstallatie(id)} />
                      ))}
                      <VerkennerRij rij={{ id: "geen", naam: "Geen van deze", tekst: "Ik heb nog geen van deze installaties.", icoon: "x" }}
                        aan={alleInstallaties(aanwezig, "nee")} actief={false} aanLabel="" onClick={() => onAlleInstallaties("nee")} />
                    </>
                  ) : AFGIFTE_RIJEN.map(r => (
                    <VerkennerRij key={r.id} rij={r} aan={afgifte.includes(r.id)} actief={actief === r.id} onClick={() => onToggleAfgifte(r.id)} />
                  ))}
                  <VerkennerRij
                    rij={{ id: "onbekend", naam: "Ik weet het niet precies", tekst: "Gijs controleert het bij de energiescan.", icoon: "circle-help" }}
                    aan={tab === "afgifte" ? afgifte.includes(AFGIFTE_ONBEKEND) : alleInstallaties(aanwezig, "onbekend")} actief={false} aanLabel=""
                    onClick={() => (tab === "afgifte" ? onToggleAfgifte(AFGIFTE_ONBEKEND) : onAlleInstallaties("onbekend"))}
                  />
                </ul>
              </div>
            )}

            {tab === "installaties" && warmtepompKeuze}
            {tab === "afgifte" && afgifte.includes("Anders") && afgifteAnders}
          </div>

          {volgende && (
            <Button variant="primary" size="lg" fullWidth iconRight="arrow-right" onClick={() => onVolgende(volgende)}>
              Volgende: {TAB_INFO[volgende].label.toLowerCase()}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function Melding({ id, children }: { id: string; children: ReactNode }) {
  return <p id={id} className="gijs-error"><Icon name="circle-alert" size="sm" className="shrink-0" /><span>{children}</span></p>;
}

/** Eén isolatieonderdeel met Ja / Deels / Nee / Weet ik niet (echte radioknoppen, dus ook met de pijltjestoetsen). */
function StatusVraag({ id, rij, waarde, actief, fout, onChange }: { id: string; rij: Rij; waarde: AanwezigStatus | null; actief: boolean; fout: boolean; onChange: (status: AanwezigStatus) => void }) {
  const naam = useId();
  const aanwezig = waarde === "ja" || waarde === "deels";
  return (
    <div id={id} role="radiogroup" aria-labelledby={`${id}-naam`} aria-describedby={fout ? `${id}-fout` : undefined} aria-required="true" aria-invalid={fout || undefined}
      className={`scroll-mt-32 rounded-[var(--radius-card)] border bg-white p-3 transition-[border-color,box-shadow] duration-200 ease-out ${
        fout ? "border-[var(--status-error)]" : aanwezig || actief ? "border-[var(--gijs-accentgroen)] shadow-[var(--shadow-1)]" : "border-transparent"
      }`}>
      <div className="flex items-center gap-3">
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors ${aanwezig ? "bg-[var(--gijs-accentgroen)] text-white" : "bg-[var(--surface-tint)] text-[var(--accent-700)]"}`}>
          <Icon name={rij.icoon} size="md" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span id={`${id}-naam`} className="text-[15px] font-semibold text-[var(--gijs-donkergroen)]">{rij.naam}</span>
          <span className="text-[13px] text-zinc-600">{rij.tekst}</span>
        </span>
      </div>
      <div className="mt-2.5 grid grid-cols-[1fr_1fr_1fr_1.35fr] gap-1.5">
        {STATUS_OPTIES.map(optie => (
          <label key={optie.waarde} className="relative flex min-h-12 cursor-pointer items-center justify-center rounded-[10px] border border-[var(--border-default)] bg-white px-1 text-center text-[14px] font-semibold leading-tight text-[var(--gijs-donkergroen)] transition-colors hover:border-[var(--gijs-donkergroen)] has-[:checked]:border-[var(--gijs-donkergroen)] has-[:checked]:bg-[var(--gijs-donkergroen)] has-[:checked]:text-white has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-[var(--accent-600)]">
            <input type="radio" name={naam} value={optie.waarde} className="sr-only" checked={waarde === optie.waarde} onChange={() => onChange(optie.waarde)} />
            {optie.label}
          </label>
        ))}
      </div>
      {fout && <div className="mt-2"><Melding id={`${id}-fout`}>Kies een antwoord. Twijfel je? Kies dan &quot;Weet ik niet&quot;.</Melding></div>}
    </div>
  );
}

function VerkennerRij({ rij, aan, actief, onClick, aanLabel = "Heb ik al" }: { rij: Rij; aan: boolean; actief: boolean; onClick: () => void; /** Tekst naast het vinkje als de rij aan staat; leeg = geen tekst. */ aanLabel?: string }) {
  return (
    <li>
      <button type="button" role="checkbox" aria-checked={aan} onClick={onClick}
        className={`flex h-[68px] w-full items-center gap-4 rounded-[var(--radius-card)] border bg-white px-4 text-left transition-[border-color,box-shadow] duration-200 ease-out ${
          aan || actief ? "border-[var(--gijs-accentgroen)] shadow-[var(--shadow-1)]" : "border-transparent hover:border-[var(--border-default)]"
        }`}>
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors ${aan ? "bg-[var(--gijs-accentgroen)] text-white" : "bg-[var(--surface-tint)] text-[var(--accent-700)]"}`}>
          <Icon name={rij.icoon} size="md" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate text-[15px] font-semibold text-[var(--gijs-donkergroen)]">{rij.naam}</span>
          {rij.tekst && <span className="truncate text-[13px] text-zinc-600">{rij.tekst}</span>}
        </span>
        {aan && aanLabel && <span className="hidden sm:inline shrink-0 text-[12px] font-semibold text-[var(--accent-700)]">{aanLabel}</span>}
        <span aria-hidden="true" className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${aan ? "border-[var(--gijs-accentgroen)] bg-[var(--gijs-accentgroen)] text-white" : "border-[var(--border-default)] bg-white text-transparent"}`}>
          <Icon name="check" size="sm" />
        </span>
      </button>
    </li>
  );
}
