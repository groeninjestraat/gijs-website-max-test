// Visuals voor het kennisartikel "Heeft een warmtepomp zin in een slecht geïsoleerd huis?", in dezelfde stijl als de
// energielabelgrafieken: grijs vlak, label links en waarde rechts, één groene conclusie onderaan.
// Cijfers gecontroleerd op 18 december 2026:
// - RVO (Warmtepomp, gecontroleerd op 22 juli 2025): "een cv-ketel water levert van 60 tot 80 graden, terwijl
//   warmtepompen met een verwarmingstemperatuur werken van maximaal 45 tot 55 graden."
// Woningfoto's: bestaande Pexels-beelden van de regiopagina's, alleen ter illustratie bij fictieve voorbeelden.

import type { ReactNode } from "react";
import Image from "next/image";
import { FIGUUR, TITEL } from "@/components/kennis/ZonnepanelenOpbrengstVisuals";

const SALIE = "#9cb5a8";
const GROEN = "var(--accent-700)";
const ONDERTITEL = "!mt-0 !mb-5 text-[14px] text-zinc-500";
const VOETNOOT = "!m-0 mt-6 border-t border-black/10 pt-4 text-[16px] font-semibold text-[var(--accent-700)]";

const SCHAAL = [0, 20, 40, 60, 80, 100];

const TEMPERATUREN = [
  { label: "Cv-ketel", van: 60, tot: 80, tekst: "60–80°", kleur: SALIE },
  { label: "Warmtepomp", van: 45, tot: 55, tekst: "maximaal 45–55°", kleur: GROEN },
];

/** Aanvoertemperatuur van het verwarmingswater: cv-ketel tegenover warmtepomp, op één schaal van 0 tot 100 graden. */
export function WaterTemperatuur() {
  return (
    <figure className={FIGUUR}>
      <figcaption className={TITEL + " !mb-1"}>Temperatuur van het verwarmingswater</figcaption>
      <p className={ONDERTITEL}>Gebruikelijke temperaturen volgens RVO</p>
      <dl className="m-0 space-y-5">
        {TEMPERATUREN.map(t => (
          <div key={t.label}>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-[15px] font-semibold text-zinc-800">{t.label}</dt>
              <dd className="m-0 text-[17px] font-bold tabular-nums text-[var(--gijs-donkergroen)]">{t.tekst}</dd>
            </div>
            <div className="relative mt-2 h-6" aria-hidden>
              {SCHAAL.map(s => <div key={s} className="absolute inset-y-0 w-px bg-black/10" style={{ left: `${s}%` }} />)}
              <div className="absolute inset-y-0 rounded-[5px]" style={{ left: `${t.van}%`, width: `${t.tot - t.van}%`, background: t.kleur }} />
            </div>
          </div>
        ))}
      </dl>
      <div className="relative mt-2 h-5 text-[13px] tabular-nums text-zinc-500" aria-hidden>
        {SCHAAL.map((s, i) => (
          <span key={s} className={"absolute top-0 " + (i === 0 ? "" : i === SCHAAL.length - 1 ? "-translate-x-full" : "-translate-x-1/2")} style={{ left: `${s}%` }}>
            {s}°
          </span>
        ))}
      </div>
      <p className={VOETNOOT}>Een warmtepomp werkt met lager verwarmingswater dan een cv-ketel</p>
    </figure>
  );
}

export type WoningVoorbeeld = { titel: string; foto: { src: string; alt: string }; tekst: ReactNode; keuze: string };

/** Drie fictieve woningen met foto, situatie en de richting die Gijs zou kiezen. Op de telefoon staat de foto boven de tekst. */
export function WoningVoorbeelden({ items }: { items: WoningVoorbeeld[] }) {
  return (
    <ul className="m-0 my-7 list-none divide-y divide-black/[0.08] p-0">
      {items.map(v => (
        <li key={v.titel} className="grid gap-4 py-6 first:pt-0 last:pb-0 sm:grid-cols-[176px_1fr] sm:gap-6">
          <div className="relative aspect-[3/2] overflow-hidden rounded-[var(--radius-lg)] bg-[var(--grey-050)] sm:aspect-[4/3]">
            <Image src={v.foto.src} alt={v.foto.alt} fill sizes="(max-width: 640px) 100vw, 176px" className="object-cover" />
          </div>
          <div className="text-[16px] leading-[1.65]">
            <h3 className="m-0 text-[17px] font-bold leading-snug tracking-[-0.01em] text-[var(--gijs-donkergroen)]">{v.titel}</h3>
            <p className="!mt-1.5 !mb-0">{v.tekst}</p>
            <p className="!mt-3 !mb-0">
              <span className="inline-flex rounded-full bg-[var(--accent-050)] px-3 py-1 text-[14px] font-semibold text-[var(--accent-700)]">{v.keuze}</span>
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
