"use client";

import { useRef, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ds/core/Icon";
import { useConsent } from "@/components/consent/ConsentProvider";
import { FEESTDAGEN_VANAF as VANAF, FEESTDAGEN_TOT_EN_MET as TOT_EN_MET, FEESTDAGEN_SLEUTELS } from "@/lib/feestdagen";

type Wegklikbaar = keyof typeof FEESTDAGEN_SLEUTELS;

// Kerstsluiting 2026 (Max, 18-12-2026). Alles hier verschijnt alleen van VANAF tot en met
// TOT_EN_MET (Nederlandse datum) en verdwijnt daarna vanzelf, ook zonder nieuwe deploy.
// Na 3 januari 2027 mag dit weg: zie lib/feestdagen.ts.

export const FEESTDAGEN_AFBEELDING = "/images/feestdagen/gijs-gesloten-feestdagen-2026.png";
export const FEESTDAGEN_ALT = "Fijne feestdagen! Gijs is gesloten van 24 december tot en met 3 januari.";
export const GESLOTEN_TEKST = "We zijn gesloten van 24 december tot en met 3 januari.";
export const WEER_OPEN_TEKST = "Vanaf maandag 4 januari staan we weer voor je klaar.";
/** Voor plekken waar iemand gegevens achterlaat: klopt zowel vóór als tijdens de sluiting. */
export const AANVRAAG_TEKST =
  "Let op: we zijn gesloten van 24 december tot en met 3 januari. Aanvragen uit die periode pakken we op vanaf maandag 4 januari.";

// Datum in Nederland als "JJJJ-MM-DD", zodat de vergelijking niet van de tijdzone van de bezoeker afhangt.
function inPeriode() {
  const vandaag = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Amsterdam" });
  return vandaag >= VANAF && vandaag <= TOT_EN_MET;
}
function weggeklikt(naam: Wegklikbaar) {
  try { return localStorage.getItem(FEESTDAGEN_SLEUTELS[naam]) === "weg"; } catch { return false; }
}
function klikWeg(naam: Wegklikbaar) {
  try { localStorage.setItem(FEESTDAGEN_SLEUTELS[naam], "weg"); } catch {}
  window.dispatchEvent(new Event(EVENT));
}

const EVENT = "gijs-feestdagen";
function abonneer(melding: () => void) {
  window.addEventListener(EVENT, melding);
  return () => window.removeEventListener(EVENT, melding);
}

/**
 * Toont children alleen in de periode (en voor balk en kaart: zolang die niet zijn weggeklikt).
 * De statische HTML bevat de melding altijd; het script uit lib/feestdagen.ts (in app/layout.tsx)
 * verbergt hem via CSS nog vóór het tekenen als de periode voorbij is of hij is weggeklikt,
 * zodat er niets verspringt. Na het laden neemt React het over.
 */
function AlleenInPeriode({ id, wegklikbaar, children }: { id: string; wegklikbaar?: Wegklikbaar; children: ReactNode }) {
  const zichtbaar = useSyncExternalStore(
    abonneer,
    () => inPeriode() && !(wegklikbaar && weggeklikt(wegklikbaar)),
    () => true,
  );
  if (!zichtbaar) return null;
  return <div id={id} className={"feestdagen-melding" + (wegklikbaar ? " feestdagen-" + wegklikbaar : "")}>{children}</div>;
}

function SluitKnop({ naam, label, className }: { naam: Wegklikbaar; label: string; className: string }) {
  return (
    <button type="button" onClick={() => klikWeg(naam)} aria-label={label} className={"flex h-9 w-9 items-center justify-center rounded-full cursor-pointer " + className}>
      <Icon name="x" size="sm" />
    </button>
  );
}

/** Balk boven de header op elke pagina, met een knop naar het blok op de contactpagina. */
export function FeestdagenBalk() {
  return (
    <AlleenInPeriode id="feestdagen-balk" wegklikbaar="balk">
      <div className="relative bg-[var(--surface-dark)] text-[var(--text-on-dark)]">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-center gap-x-5 gap-y-2.5 px-12 py-3 sm:py-3.5 text-center">
          <p className="flex items-center gap-2.5 text-[15px] sm:text-[16px] leading-snug [text-wrap:balance]">
            <Icon name="tree-pine" size="md" className="hidden sm:inline-flex shrink-0 text-[var(--accent-200)]" />
            <span><span className="font-bold">Fijne feestdagen!</span> {GESLOTEN_TEKST}</span>
          </p>
          <Link
            href="/contact#feestdagen"
            className="inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] bg-white px-4 py-1.5 text-[14px] font-semibold !text-[var(--gijs-donkergroen)] no-underline hover:bg-[var(--accent-100)]"
          >
            Bekijk onze openingstijden <Icon name="arrow-right" size="sm" />
          </Link>
        </div>
        <SluitKnop naam="balk" label="Melding over de feestdagen sluiten" className="absolute right-2 top-1/2 -translate-y-1/2 opacity-80 hover:opacity-100 hover:bg-white/10" />
      </div>
    </AlleenInPeriode>
  );
}

/**
 * Kaartje met de feestdagenafbeelding dat linksonder in beeld schuift (rechtsonder zit de
 * WhatsApp-knop). Alleen op brede schermen: op mobiel en tablet zou het de inhoud of de
 * cookiemelding afdekken; daar doet de balk het werk. Niet op /contact, daar staat het blok al.
 * Pas na de cookiekeuze, zodat het niet achter de cookiemelding valt (die zit ook onderaan).
 */
export function FeestdagenKaart() {
  const pad = usePathname();
  const { gereed, hasDecided } = useConsent();
  if (pad === "/contact" || !gereed || !hasDecided) return null;
  return (
    <AlleenInPeriode id="feestdagen-kaart" wegklikbaar="kaart">
      <aside
        aria-label="Openingstijden rond de feestdagen"
        className="feestdagen-kaart-inschuiven fixed bottom-6 left-6 z-40 hidden xl:flex w-[360px] items-center gap-4 rounded-[var(--radius-xl)] bg-white p-3 pr-10 shadow-[var(--shadow-3)] border border-[var(--border-default)]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={FEESTDAGEN_AFBEELDING} alt={FEESTDAGEN_ALT} width={1200} height={1200} className="w-[112px] h-[112px] shrink-0 rounded-[var(--radius-lg)]" />
        <div className="flex flex-col gap-1.5">
          <p className="text-[15px] font-bold leading-snug text-[var(--gijs-donkergroen)]">Fijne feestdagen!</p>
          <p className="text-[14px] leading-snug text-zinc-700">We zijn gesloten van 24 december tot en met 3 januari.</p>
          <Link href="/contact#feestdagen" className="inline-flex items-center gap-1 text-[14px] font-semibold text-[var(--accent-700)] no-underline hover:text-[var(--gijs-donkergroen)]">
            Openingstijden <Icon name="arrow-right" size="sm" />
          </Link>
        </div>
        <SluitKnop naam="kaart" label="Kaartje over de feestdagen sluiten" className="absolute right-1.5 top-1.5 text-zinc-500 hover:bg-[var(--surface-muted)] hover:text-[var(--gijs-donkergroen)]" />
      </aside>
    </AlleenInPeriode>
  );
}

/** Blok met de feestdagenafbeelding bovenaan "Zo kom je in contact met Gijs" op /contact. */
export function FeestdagenContactBlok() {
  // Klik op de afbeelding: groot bekijken in een venster (native <dialog>, sluit met Esc,
  // de sluitknop of een klik naast de afbeelding).
  const venster = useRef<HTMLDialogElement>(null);
  return (
    <AlleenInPeriode id="feestdagen-blok">
      <div id="feestdagen" className="scroll-mt-52 mb-10 lg:mb-12 grid grid-cols-1 sm:grid-cols-[minmax(0,240px)_minmax(0,1fr)] gap-6 sm:gap-10 items-center rounded-[var(--radius-xl)] bg-[var(--surface-tint)] p-5 sm:p-8">
        <button
          type="button"
          onClick={() => venster.current?.showModal()}
          aria-label="Afbeelding over de feestdagen vergroten"
          className="group relative block w-full max-w-[240px] cursor-zoom-in rounded-[var(--radius-lg)] overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-700)]"
        >
          {/* Gewone img: de afbeelding staat alleen een paar weken online, optimalisatie is niet nodig. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={FEESTDAGEN_AFBEELDING}
            alt={FEESTDAGEN_ALT}
            width={1200}
            height={1200}
            loading="lazy"
            className="w-full h-auto transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
          <span className="absolute bottom-2 right-2 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[var(--gijs-donkergroen)] shadow-[var(--shadow-1)]">
            <Icon name="maximize-2" size="sm" />
          </span>
        </button>
        <div className="flex flex-col gap-3">
          <p className="text-[15px] font-semibold text-[var(--accent-700)]">Feestdagen</p>
          <h3 className="text-[clamp(20px,1.1rem+0.6vw,26px)] font-semibold leading-tight text-[var(--gijs-donkergroen)] [text-wrap:balance]">
            {GESLOTEN_TEKST}
          </h3>
          <p className="text-[clamp(16px,0.95rem+0.2vw,18px)] leading-[1.6] text-zinc-700 [text-wrap:pretty]">
            {WEER_OPEN_TEKST} Je kunt ons in de tussentijd gewoon een bericht sturen of het formulier invullen. We
            reageren dan vanaf 4 januari.
          </p>
        </div>
      </div>
      <dialog
        ref={venster}
        aria-label="Fijne feestdagen"
        onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
        className="m-auto w-[min(92vw,640px)] max-h-[92vh] overflow-visible bg-transparent p-0 backdrop:bg-black/70"
      >
        <div className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={FEESTDAGEN_AFBEELDING} alt={FEESTDAGEN_ALT} width={1200} height={1200} className="w-full h-auto max-h-[92vh] object-contain rounded-[var(--radius-lg)]" />
          <button
            type="button"
            onClick={() => venster.current?.close()}
            aria-label="Sluiten"
            className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[var(--gijs-donkergroen)] shadow-[var(--shadow-2)] cursor-pointer"
          >
            <Icon name="x" size="md" />
          </button>
        </div>
      </dialog>
    </AlleenInPeriode>
  );
}

/** Korte regel bij formulieren en de woningscan, waar iemand gegevens achterlaat. */
export function FeestdagenAanvraagRegel({ id, className = "" }: { id: string; className?: string }) {
  return (
    <AlleenInPeriode id={id}>
      <p className={"flex items-start gap-2 text-[15px] leading-relaxed text-[var(--gijs-donkergroen)] " + className}>
        <Icon name="calendar" size="sm" className="mt-1 shrink-0 text-[var(--accent-700)]" />
        <span>{AANVRAAG_TEKST}</span>
      </p>
    </AlleenInPeriode>
  );
}
