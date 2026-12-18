import type { Metadata } from "next";
import type { ComponentType } from "react";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { JsonLd } from "@/components/SeoSchema";
import { RegioBreadcrumb, RegioMain } from "@/components/regio/RegioBlokken";
import { EYEBROW, HERO_INTRO } from "@/components/regio/regio-template-styles";
import { ARTIKEL_TEKST, ArtikelFoto } from "@/components/kennis/ArtikelOpmaak";
import { SlimmeWarmtepompSubsidie2027, SlimmeWarmtepompInleiding } from "@/components/kennis/SlimmeWarmtepompSubsidie2027";
import { SalderenThuisbatterij2027, SalderenInleiding } from "@/components/kennis/SalderenThuisbatterij2027";
import { WarmtenetKerschotenApeldoorn, WarmtenetKerschotenInleiding } from "@/components/kennis/WarmtenetKerschotenApeldoorn";
import { CvKetelVervangen2029, CvKetelInleiding } from "@/components/kennis/CvKetelVervangen2029";
import { ZonnepanelenZonderSaldering, ZonnepanelenZonderSalderingInleiding } from "@/components/kennis/ZonnepanelenZonderSaldering";
import { UfSchuimSpouwmuur, UfSchuimInleiding } from "@/components/kennis/UfSchuimSpouwmuur";
import { VochtigeKruipruimteIsoleren, VochtigeKruipruimteInleiding } from "@/components/kennis/VochtigeKruipruimteIsoleren";
import { WaaromBlijftJeHuisKoud, WaaromBlijftJeHuisKoudInleiding } from "@/components/kennis/WaaromBlijftJeHuisKoud";
import { WarmtepompRijtjeshuis, WarmtepompRijtjeshuisInleiding } from "@/components/kennis/WarmtepompRijtjeshuis";
import { DynamischeNettarieven2029, DynamischeNettarievenInleiding } from "@/components/kennis/DynamischeNettarieven2029";
import { SlimmeApparatenNaSalderen, SlimmeApparatenInleiding } from "@/components/kennis/SlimmeApparatenNaSalderen";
import { IsdeSubsidie2027, IsdeSubsidie2027Inleiding } from "@/components/kennis/IsdeSubsidie2027";
import { EnergiemanagementsysteemEms, EmsInleiding } from "@/components/kennis/EnergiemanagementsysteemEms";
import { HybrideOfVolledigElektrisch, HybrideOfVolledigElektrischInleiding } from "@/components/kennis/HybrideOfVolledigElektrisch";
import { ZonnepanelenOpbrengstPerJaar, ZonnepanelenOpbrengstInleiding } from "@/components/kennis/ZonnepanelenOpbrengstPerJaar";
import { WarmtepompOpZonnepanelen, WarmtepompZonnepanelenInleiding } from "@/components/kennis/WarmtepompOpZonnepanelen";
import { OmvormerInleiding, OmvormerOfMicroOmvormers } from "@/components/kennis/OmvormerOfMicroOmvormers";
import { BewolktWeerInleiding, ZonnepanelenBewolktWeer } from "@/components/kennis/ZonnepanelenBewolktWeer";
import { WarmtenetDuurder2027, WarmtenetDuurderInleiding } from "@/components/kennis/WarmtenetDuurder2027";
import { ZonnepanelenUitvalBijZon, ZonnepanelenUitvalInleiding } from "@/components/kennis/ZonnepanelenUitvalBijZon";
import { ThuisbatterijOfStekkerbatterij, ThuisbatterijOfStekkerbatterijInleiding } from "@/components/kennis/ThuisbatterijOfStekkerbatterij";
import { EnergielabelVerbeteren, EnergielabelVerbeterenInleiding } from "@/components/kennis/EnergielabelVerbeteren";
import { WarmtepompSlechtGeisoleerdHuis, WarmtepompSlechtGeisoleerdHuisInleiding } from "@/components/kennis/WarmtepompSlechtGeisoleerdHuis";
import { StroomTerugleveren, StroomTerugleverenInleiding } from "@/components/kennis/StroomTerugleveren";
import { DubbeleEnergiebelastingInleiding, DubbeleEnergiebelastingThuisbatterij } from "@/components/kennis/DubbeleEnergiebelastingThuisbatterij";
import { KENNIS_ARTIKELEN, kennisArtikelPad, artikelOvergangId, formatteerDatum } from "@/lib/content/kennis-artikelen";
import { createMetadata, SITE_URL } from "@/lib/seo";
import { titelOvergang } from "@/lib/overgang";

// Artikeltekst per slug. Nieuw artikel: gegevens in lib/content/kennis-artikelen.ts, tekst als
// component in components/kennis/, en hier koppelen.
const INHOUD: Record<string, { inleiding: ComponentType<{ className?: string }>; tekst: ComponentType<{ slug: string }> }> = {
  "energielabel-verbeteren": { inleiding: EnergielabelVerbeterenInleiding, tekst: EnergielabelVerbeteren },
  "warmtepomp-slecht-geisoleerd-huis": { inleiding: WarmtepompSlechtGeisoleerdHuisInleiding, tekst: WarmtepompSlechtGeisoleerdHuis },
  "stroom-terugleveren-zonnepanelen": { inleiding: StroomTerugleverenInleiding, tekst: StroomTerugleveren },
  "dubbele-energiebelasting-thuisbatterij-2027": { inleiding: DubbeleEnergiebelastingInleiding, tekst: DubbeleEnergiebelastingThuisbatterij },
  "warmtenet-duurder-2027": { inleiding: WarmtenetDuurderInleiding, tekst: WarmtenetDuurder2027 },
  "zonnepanelen-bij-bewolkt-weer": { inleiding: BewolktWeerInleiding, tekst: ZonnepanelenBewolktWeer },
  "verschil-omvormer-en-micro-omvormers": { inleiding: OmvormerInleiding, tekst: OmvormerOfMicroOmvormers },
  "warmtepomp-op-zonnepanelen": { inleiding: WarmtepompZonnepanelenInleiding, tekst: WarmtepompOpZonnepanelen },
  "hoeveel-stroom-leveren-zonnepanelen-op": { inleiding: ZonnepanelenOpbrengstInleiding, tekst: ZonnepanelenOpbrengstPerJaar },
  "zonnepanelen-vallen-uit-als-de-zon-schijnt": { inleiding: ZonnepanelenUitvalInleiding, tekst: ZonnepanelenUitvalBijZon },
  "hybride-of-volledig-elektrische-warmtepomp": { inleiding: HybrideOfVolledigElektrischInleiding, tekst: HybrideOfVolledigElektrisch },
  "thuisbatterij-of-stekkerbatterij": { inleiding: ThuisbatterijOfStekkerbatterijInleiding, tekst: ThuisbatterijOfStekkerbatterij },
  "energiemanagementsysteem-ems": { inleiding: EmsInleiding, tekst: EnergiemanagementsysteemEms },
  "isde-subsidie-2027-wijzigingen": { inleiding: IsdeSubsidie2027Inleiding, tekst: IsdeSubsidie2027 },
  "slimme-apparaten-na-salderen": { inleiding: SlimmeApparatenInleiding, tekst: SlimmeApparatenNaSalderen },
  "dynamische-nettarieven-2029": { inleiding: DynamischeNettarievenInleiding, tekst: DynamischeNettarieven2029 },
  "warmtepomp-rijtjeshuis-weinig-ruimte": { inleiding: WarmtepompRijtjeshuisInleiding, tekst: WarmtepompRijtjeshuis },
  "waarom-blijft-mijn-huis-koud": { inleiding: WaaromBlijftJeHuisKoudInleiding, tekst: WaaromBlijftJeHuisKoud },
  "vochtige-kruipruimte-isoleren": { inleiding: VochtigeKruipruimteInleiding, tekst: VochtigeKruipruimteIsoleren },
  "slimme-warmtepomp-subsidie-2027": { inleiding: SlimmeWarmtepompInleiding, tekst: SlimmeWarmtepompSubsidie2027 },
  "uf-schuim-spouwmuurisolatie-risicos-alternatieven": { inleiding: UfSchuimInleiding, tekst: UfSchuimSpouwmuur },
  "zonnepanelen-rendabel-zonder-salderen": { inleiding: ZonnepanelenZonderSalderingInleiding, tekst: ZonnepanelenZonderSaldering },
  "cv-ketel-vervangen-2029-gas-of-warmtepomp": { inleiding: CvKetelInleiding, tekst: CvKetelVervangen2029 },
  "warmtenet-kerschoten-verduurzamen-apeldoorn": { inleiding: WarmtenetKerschotenInleiding, tekst: WarmtenetKerschotenApeldoorn },
  "salderen-stopt-2027-thuisbatterij": { inleiding: SalderenInleiding, tekst: SalderenThuisbatterij2027 },
};

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return KENNIS_ARTIKELEN.map(a => ({ slug: a.slug })); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const a = KENNIS_ARTIKELEN.find(x => x.slug === slug);
  if (!a) return {};
  const basis = createMetadata(kennisArtikelPad(a.slug), a.seoTitel, a.beschrijving, true, a.afbeelding);
  return {
    ...basis,
    openGraph: {
      ...basis.openGraph,
      type: "article",
      publishedTime: a.gepubliceerd,
      ...(a.gewijzigd && { modifiedTime: a.gewijzigd }),
    },
  };
}

export default async function KennisArtikelPagina({ params }: Props) {
  const { slug } = await params;
  const a = KENNIS_ARTIKELEN.find(x => x.slug === slug);
  const inhoud = INHOUD[slug];
  if (!a || !inhoud) notFound();
  const { inleiding: Inleiding, tekst: Tekst } = inhoud;
  const url = SITE_URL + kennisArtikelPad(a.slug);

  return (
    <>
      <Header />
      <RegioMain>
        <RegioBreadcrumb crumbs={[
          { naam: "Home", url: "/" },
          { naam: "Kennis", url: "/kennis" },
          { naam: a.titel, url: kennisArtikelPad(a.slug) },
        ]} />
        <JsonLd data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: a.titel,
          description: a.beschrijving,
          ...(a.afbeelding && { image: [SITE_URL + a.afbeelding.path] }),
          datePublished: a.gepubliceerd,
          dateModified: a.gewijzigd ?? a.gepubliceerd,
          inLanguage: "nl-NL",
          mainEntityOfPage: { "@type": "WebPage", "@id": url },
          url,
          author: { "@id": SITE_URL + "/#organization" },
          publisher: { "@id": SITE_URL + "/#organization" },
        }} />
        <article className="mx-auto max-w-[68ch] pt-2 lg:pt-6">
          {/* Titel en inleiding boven de foto. Bij doorklikken vanaf een kaart op /kennis schuift de
              kaartfoto naar zijn plek hieronder en schuift de rest van de pagina van onderen in beeld
              ("Foto-overgang" in globals.css). */}
          <header>
            <p className={EYEBROW + " mb-4"}>Kennis</p>
            <h1 className="text-[clamp(2rem,1.3rem+2.6vw,3.5rem)] font-bold leading-[1.06] tracking-[-0.04em] text-[var(--gijs-donkergroen)] [text-wrap:balance]" style={titelOvergang(artikelOvergangId(a.slug))}>
              {a.titel}
            </h1>
            <p className={HERO_INTRO + " !text-[15px] mt-5"}>
              Gepubliceerd op <time dateTime={a.gepubliceerd}>{formatteerDatum(a.gepubliceerd)}</time>
              {a.gewijzigd && <> · Bijgewerkt op <time dateTime={a.gewijzigd}>{formatteerDatum(a.gewijzigd)}</time></>}
            </p>
            <Inleiding className={HERO_INTRO + " mt-6"} />
          </header>
          {a.afbeelding ? (
            <ArtikelFoto src={a.afbeelding.path} alt={a.afbeelding.alt} priority overgang={artikelOvergangId(a.slug)} onderschrift={a.afbeelding.onderschrift} formaat={a.afbeelding.formaat} />
          ) : <div className="mt-3" aria-hidden />}
          <div className={ARTIKEL_TEKST}>
            <Tekst slug={a.slug} />
          </div>
        </article>
      </RegioMain>
      <Footer />
    </>
  );
}
