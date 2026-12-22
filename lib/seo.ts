import type { Metadata } from "next";
import { MEASURE_PAGES } from "./content/measure-pages";
import { REGIO_INDEXEERBARE_PADEN } from "./content/regio";
import { KENNIS_ARTIKELEN, kennisArtikelPad } from "./content/kennis-artikelen";
// Primaire productie-URL: groeninjestraat.nl stuurt met een 308 door naar www, dus canonicals,
// sitemap en structured data moeten de www-versie gebruiken.
export const SITE_URL = "https://www.groeninjestraat.nl";
export { ENERGIESCAN_HREF } from "./content/contact";
// Enable only in the public production build; previews stay out of search.
export const SEO_INDEXABLE = process.env.SEO_INDEXABLE === "true";
// Google Search Console-verificatiecode (HTML-tagmethode). Haal 'm op in Search Console:
// Instellingen > Eigendom verifiëren > HTML-tag — Google toont dan
// <meta name="google-site-verification" content="..."/>; alleen die content-waarde hier invullen
// als NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION in Vercel (of .env.local), niet de hele tag. Leeg
// (standaard) betekent: geen verificatietag, precies zoals vóór deze wijziging.
export const GOOGLE_SITE_VERIFICATION = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ?? "";
export const PAGE_SEO: Record<string,{title:string;description:string;index?:boolean}> = {
 "/":{title:"Woning verduurzamen | Van isolatie tot subsidie | Gijs",description:"Woning verduurzamen? Gijs helpt je van isolatie tot en met subsidie. Met een gratis energiescan bij je thuis en één vast aanspreekpunt tot de uitvoering."},
 "/maatregelen":{title:"Isolaties en installaties voor je woning | Gijs",description:"Lees over dak-, spouw- en vloerisolatie, glas, zonnepanelen, warmtepompen, vloerverwarming en thuisbatterijen. Ontdek wat Gijs voor jouw huis bekijkt."},
 "/contact":{title:"Contact met Gijs | Vragen over je woning",description:"Vragen over verduurzamen? Neem contact op met Gijs via 074 - 234 0 777 of info@groeninjestraat.nl. Telefonisch bereikbaar van 08:30 tot 17:30."},
 "/zo-werkt-gijs":{title:"Zo werkt Gijs | Van isolatie tot en met subsidie",description:"Van gratis energiescan tot uitvoering en subsidie. Lees hoe Gijs met je meekijkt welke maatregelen bij je woning passen, met één vast aanspreekpunt."},
 "/kennis":{title:"Huis verduurzamen: uitleg en veelgestelde vragen | Gijs",description:"Antwoorden over isolatie, warmtepompen, zonnepanelen en je woningplan. Lees wat je kunt verwachten van de gratis energiescan aan huis."},
 "/over-gijs":{title:"Over Gijs | Iedereen kent wel een Gijs",description:"Iedereen kent wel iemand die luistert, normaal uitlegt en meedenkt. Lees over het idee achter Gijs, over Thom en over de mensen achter Gijs."},
 "/regio":{title:"Isoleren en verduurzamen per regio | Gijs",description:"Kies je provincie en gemeente. Lees over isolatiemaatregelen, landelijke subsidies en hoe Gijs uitzoekt welke gemeentelijke regelingen mogelijk gelden."},
 "/woning":{title:"Ontdek wat er mogelijk is in je woning | Gijs",description:"Bevestig je woning, zie wat er mogelijk is en plan een gratis energiescan aan huis.",index:false},
 "/subsidiecheck":{title:"Subsidiecheck: alle subsidies voor jouw adres | Gijs",description:"Vul je postcode in en zie alle subsidies, leningen en regelingen van je gemeente, provincie en het Rijk voor isolatie, warmtepomp en zonnepanelen. Actueel via Milieu Centraal."},
 "/cookies":{title:"Cookiebeleid | Gijs",description:"Informatie over het cookiebeleid van Gijs.",index:false},
 "/disclaimer":{title:"Disclaimer | Gijs",description:"Informatie over de disclaimer van Gijs.",index:false},
 "/toegankelijkheid":{title:"Toegankelijkheid | Gijs",description:"Informatie over de toegankelijkheid van de website van Gijs.",index:false},
};
export function createMetadata(path:string,title:string,description:string,index=true,ogImage?:{path:string;alt:string}):Metadata {
 const url=SITE_URL+path;
 const image=ogImage?{url:SITE_URL+ogImage.path,alt:ogImage.alt}:{url:SITE_URL+"/images/shared/og/gijs-deelafbeelding.jpg",alt:"Bewoners op de oprit voor hun verduurzaamde woning"};
 return {title,description,alternates:{canonical:url},robots:{index:SEO_INDEXABLE&&index,follow:true},openGraph:{type:"website",locale:"nl_NL",siteName:"Gijs",url,title,description,images:[image]},twitter:{card:"summary_large_image",title,description,images:[image.url]}};
}
export function pageMetadata(path:string):Metadata {const p=PAGE_SEO[path];return createMetadata(path,p.title,p.description,p.index!==false);}
export const PUBLIC_PATHS=[...Object.keys(PAGE_SEO).filter(path=>PAGE_SEO[path].index!==false),...MEASURE_PAGES.map(m=>"/maatregelen/"+m.slug),...KENNIS_ARTIKELEN.map(a=>kennisArtikelPad(a.slug)),...REGIO_INDEXEERBARE_PADEN.filter(path=>path!=="/regio")];
// Echte laatste-wijzigingsdatum per pad, alleen waar die bekend is (kennisartikelen). Andere paden
// krijgen in de sitemap bewust géén lastModified in plaats van een verzonnen datum.
export const LAATST_GEWIJZIGD:Record<string,string>=Object.fromEntries(KENNIS_ARTIKELEN.map(a=>[kennisArtikelPad(a.slug),a.gewijzigd??a.gepubliceerd]));
