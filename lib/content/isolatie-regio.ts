import type { GemeenteVerhaal } from "./gemeente-verhalen";

// Interne links naar de regio- en plaatspagina's met een geplande isolatiekans (SEO-dashboard, 24-11-2026).
// Getoond op /maatregelen (alle provincies) en op de provinciepagina (alleen `provinciepagina`: links die de
// gemeentekaart daar nog niet geeft). Pagina's met een lopend experiment (Borne, Holten, Apeldoorn, Lelystad,
// Zwolle, Arnhem) staan er bewust niet in, zodat die metingen niet extra worden beïnvloed.
export type IsolatieRegioLink = { tekst: string; href: string; provinciepagina?: boolean };

export const ISOLATIE_REGIO_LINKS: { provincie: string; naam: string; links: IsolatieRegioLink[] }[] = [
  {
    provincie: "overijssel",
    naam: "Overijssel",
    links: [
      { tekst: "Isolatie in Delden", href: "/regio/overijssel/hof-van-twente/delden", provinciepagina: true },
      { tekst: "Je woning isoleren in Goor", href: "/regio/overijssel/hof-van-twente/goor", provinciepagina: true },
      { tekst: "Isolatie in Vroomshoop", href: "/regio/overijssel/twenterand/vroomshoop", provinciepagina: true },
      { tekst: "Isolatieadvies in Hardenberg", href: "/regio/overijssel/hardenberg" },
      { tekst: "Isolatie in Wierden en Enter", href: "/regio/overijssel/wierden" },
      { tekst: "Isolatie in Losser", href: "/regio/overijssel/losser" },
      { tekst: "Woningisolatie in Raalte", href: "/regio/overijssel/raalte" },
      { tekst: "Isolatieadvies in Dinkelland", href: "/regio/overijssel/dinkelland" },
      { tekst: "Je woning isoleren in Olst of Wijhe", href: "/regio/overijssel/olst-wijhe" },
      { tekst: "Isolatie in Tubbergen", href: "/regio/overijssel/tubbergen" },
      { tekst: "Isolatieadvies in Steenwijk", href: "/regio/overijssel/steenwijkerland" },
      { tekst: "Spouwmuurisolatie in Ommen", href: "/regio/overijssel/ommen" },
      { tekst: "Isolatie in Staphorst", href: "/regio/overijssel/staphorst" },
      { tekst: "Dakisolatie in Kampen", href: "/regio/overijssel/kampen" },
      { tekst: "Dakisolatie in Almelo", href: "/regio/overijssel/almelo" },
      { tekst: "Dakisolatie in Enschede", href: "/regio/overijssel/enschede" },
      { tekst: "Isolatie in Oldenzaal", href: "/regio/overijssel/oldenzaal" },
      { tekst: "Isolatie in Hasselt, Genemuiden en Zwartsluis", href: "/regio/overijssel/zwartewaterland" },
    ],
  },
  {
    provincie: "gelderland",
    naam: "Gelderland",
    links: [
      { tekst: "Isolatieadvies in Doetinchem", href: "/regio/gelderland/doetinchem" },
      { tekst: "Isolatie in Zevenaar", href: "/regio/gelderland/zevenaar" },
      { tekst: "Vloerisolatie in Huissen", href: "/regio/gelderland/lingewaard/huissen", provinciepagina: true },
      { tekst: "Isolatie in Ede", href: "/regio/gelderland/ede" },
      { tekst: "Isolatie in Zutphen en Warnsveld", href: "/regio/gelderland/zutphen" },
      { tekst: "Isolatie in Wageningen", href: "/regio/gelderland/wageningen" },
      { tekst: "Isolatie in Twello en Voorst", href: "/regio/gelderland/voorst" },
      { tekst: "Isolatie en kozijnen in Berkelland", href: "/regio/gelderland/berkelland" },
      { tekst: "Isolatie in Scherpenzeel", href: "/regio/gelderland/scherpenzeel" },
    ],
  },
  {
    provincie: "flevoland",
    naam: "Flevoland",
    links: [
      { tekst: "Mogelijkheden voor woningisolatie in Zeewolde", href: "/regio/flevoland/zeewolde" },
      { tekst: "Isolatie in Almere", href: "/regio/flevoland/almere" },
      { tekst: "Isolatie op Urk", href: "/regio/flevoland/urk" },
      { tekst: "Isolatie in Emmeloord", href: "/regio/flevoland/noordoostpolder/emmeloord" },
    ],
  },
  {
    provincie: "utrecht",
    naam: "Utrecht",
    links: [
      { tekst: "Isolatie in de stad Utrecht", href: "/regio/utrecht/utrecht", provinciepagina: true },
      { tekst: "Isolatie in Amersfoort", href: "/regio/utrecht/amersfoort" },
      { tekst: "Isolatie in Hoogland", href: "/regio/utrecht/amersfoort/hoogland" },
      { tekst: "Isolatie in Woerden", href: "/regio/utrecht/woerden" },
      { tekst: "Isolatie in Nieuwegein", href: "/regio/utrecht/nieuwegein" },
      { tekst: "Isolatie in Woudenberg", href: "/regio/utrecht/woudenberg" },
    ],
  },
];

/** Eigen isolatieantwoord voor een plaatspagina zonder eigen verhaal (basispagina), per "gemeente/plaats". */
export const PLAATS_ISOLATIE_ANTWOORD: Record<string, NonNullable<GemeenteVerhaal["isolatieAntwoord"]>> = {
  // Gemeentecijfer uit de Lingewaard-pagina (CBS 2022); vloer/bodem zoals op /maatregelen/vloerisolatie.
  "lingewaard/huissen": {
    eyebrow: "Vloerisolatie in Huissen",
    h2: "Vloerisolatie en bodemisolatie in Huissen",
    alineas: [
      ["Last van een koude vloer in je huis in Huissen? Daar zijn twee aanpakken voor. Bij vloerisolatie komt de isolatie direct tegen de onderkant van de vloer, in de kruipruimte. Bij bodemisolatie ligt het materiaal op de bodem van de kruipruimte. De constructie, de bereikbaarheid en het vocht in de kruipruimte bepalen welke aanpak bij jouw woning mogelijk is."],
      ["In de gemeente Lingewaard is 43% van de woningen gebouwd vóór 1975. Bij huizen uit die tijd is de vloer vaak niet geïsoleerd. Toch is de vloer niet altijd de beste eerste stap: soms levert het dak of de spouwmuur meer op. Gijs kijkt daarom eerst naar de hele woning, tijdens een gratis energiescan aan huis."],
      ["Na het advies regelt Gijs de uitvoering door vakspecialisten. Je hebt één aanspreekpunt, van de eerste beoordeling tot de uitvoering helemaal is afgerond. Lees meer over ", { tekst: "vloerisolatie en het verschil met bodemisolatie", href: "/maatregelen/vloerisolatie" }, "."],
    ],
  },
  // Gemeentecijfer en geschiedenis uit de Amersfoort-pagina (CBS/BAG via AlleCijfers.nl).
  "amersfoort/hoogland": {
    rustig: true,
    feiten: {
      h3: "Hoogland is al goed op weg",
      lijst: [
        { waarde: "50%", label: "van de woningen heeft zonnepanelen", tekst: "De helft wekt dus zelf stroom op. Landelijk is dat 37 procent. Isoleren past daar goed bij." },
        { waarde: "81%", label: "van de adressen met een energielabel heeft label C of hoger", tekst: "Vier op de vijf dus. Vaak zijn er nog maar een paar stappen nodig voor meer comfort." },
        { waarde: "85%", label: "van de woningen is een eengezinswoning", tekst: "Met een eigen huis kies je meestal zelf wat je aanpakt en wanneer." },
      ],
      bronUrl: "https://allecijfers.nl/woonplaats/hoogland/",
    },
    eyebrow: "Isolatie in Hoogland",
    h2: "Dak of vloer laten isoleren in Hoogland",
    alineas: [
      ["Hoogland was tot 1974 een eigen gemeente en is nog altijd een dorp met een eigen karakter. In de hele gemeente Amersfoort is 36 procent van de woningen van vóór 1975. Bij huizen uit die tijd zijn dak en vloer vaak nog niet of nauwelijks geïsoleerd."],
      ["Na een gratis energiescan aan huis weet je welke stap bij jouw woning past. Gijs regelt daarna de uitvoering door vakspecialisten en blijft je aanspreekpunt tot het werk klaar is."],
    ],
    onderdelen: [
      { h3: "Dakisolatie in Hoogland", alineas: [["Is je zolder in de winter koud en in de zomer erg warm? Dan is het dak een logische plek om te beginnen. Isoleren kan van binnenuit of van buitenaf. Wat past, hangt af van je dak en de isolatie die er al zit."]], afbeelding: "/images/regio/woningen/pannendak-33644923.jpg", alt: "Oranje dakpannen tussen bakstenen gevels", link: { tekst: "Lees over dakisolatie", href: "/maatregelen/dakisolatie" } },
      { h3: "Vloerisolatie in Hoogland", alineas: [["Heb je vaak koude voeten? Met een kruipruimte die droog is en minimaal 45 centimeter hoog, kan isolatie tegen de onderkant van de vloer. Past dat niet, dan bekijken we een andere oplossing."]], afbeelding: "https://images.pexels.com/photos/19966784/pexels-photo-19966784.jpeg?auto=compress&cs=tinysrgb&w=1200", alt: "Lichte woonkamer met een houten vloer", link: { tekst: "Lees over vloerisolatie", href: "/maatregelen/vloerisolatie" } },
      { h3: "Spouwmuurisolatie in Hoogland", alineas: [["Een huis van na de oorlog heeft meestal een spouwmuur. Of die al gevuld is, zie je van buiten niet. We kijken met een kleine camera in de muur, zodat je weet of isoleren nog zin heeft."]], afbeelding: "/images/regio/sfeer/sfeer-08.jpg", alt: "Bakstenen gevels tegen een blauwe lucht", link: { tekst: "Lees over spouwmuurisolatie", href: "/maatregelen/spouwmuurisolatie" } },
    ],
    adviseurTekst: "{naam} komt graag naar Hoogland om je dak, muren en vloer te bekijken. Je hoort direct wat er al goed is en waar nog winst zit.",
  },
};

/** Isolatie-uitleg op een provinciepagina. Cijfers: dezelfde CBS-gegevens als in FlevolandDataKaarten. */
export const PROVINCIE_ISOLATIE_ANTWOORD: Record<string, NonNullable<GemeenteVerhaal["isolatieAntwoord"]>> = {
  flevoland: {
    rustig: true,
    feiten: {
      h3: "Flevoland is al goed op weg",
      lijst: [
        { waarde: "95%", label: "van de adressen met een energielabel heeft label C of hoger", tekst: "Landelijk is dat 72 procent. De basis is dus vaak al goed. Met een extra laag dakisolatie kan je zolder nog comfortabeler worden." },
        { waarde: "44%", label: "van de woningen heeft zonnepanelen", tekst: "Landelijk is dat 37 procent. Komen er bij jou nog panelen? Dan kun je het dak meteen laten isoleren." },
        { waarde: "45%", label: "van de woningen heeft stadsverwarming", tekst: "Isoleren werkt hier net zo goed. Je hebt minder warmte nodig en je huis voelt behaaglijker." },
      ],
      bronUrl: "https://allecijfers.nl/provincie/flevoland/",
    },
    eyebrow: "Isolatie in Flevoland",
    h2: "Dakisolatie in Flevoland",
    alineas: [
      ["Is dakisolatie in Flevoland zinvol? Dat hangt vooral af van het bouwjaar van je huis. In de Noordoostpolder is 44 procent van de woningen van vóór 1975 en op Urk 27 procent. Bij die huizen is het dak vaak nog niet of nauwelijks geïsoleerd."],
      ["In Almere en Zeewolde staan vrijwel geen woningen van vóór 1975. Daar zit meestal al isolatie in het dak. Bij huizen uit de jaren zeventig en tachtig is die laag vaak dunner dan nu gebruikelijk is. Gijs kijkt tijdens een gratis energiescan of een extra laag nog loont en regelt daarna de uitvoering."],
    ],
    onderdelen: [
      { h3: "Dak van binnenuit isoleren", alineas: [["Een schuin dak isoleren kan vaak van binnenuit. De dakpannen blijven dan liggen. Het dak moet wel waterdicht zijn en vrij van asbest. Welk materiaal past, hangt af van de ruimte en van wat er al zit."]], afbeelding: "/images/regio/woningen/pannendak-33644923.jpg", alt: "Oranje dakpannen tussen bakstenen gevels", link: { tekst: "Lees over dakisolatie", href: "/maatregelen/dakisolatie" } },
      { h3: "Spouwmuurisolatie in Flevoland", alineas: [["In Emmeloord en andere oudere delen van de polder is de spouw soms nog leeg. In Lelystad en Almere is die vaker al gevuld. Met een kleine camera zien we hoe het bij jouw huis zit."]], afbeelding: "/images/regio/sfeer/sfeer-08.jpg", alt: "Bakstenen gevels tegen een blauwe lucht", link: { tekst: "Lees over spouwmuurisolatie", href: "/maatregelen/spouwmuurisolatie" } },
      { h3: "Zonnepanelen in Flevoland", alineas: [["Is je huis al goed geïsoleerd? Dan kan eigen stroom de volgende stap zijn. Hoeveel panelen passen, hangt af van je dak, de schaduw en wat je zelf verbruikt."]], afbeelding: "/images/kennis/zonnepanelen/panelen-pannendak-dakramen.jpg", alt: "Zonnepanelen op een oranje pannendak onder een blauwe lucht", link: { tekst: "Lees over zonnepanelen", href: "/maatregelen/zonnepanelen" } },
    ],
  },
};

/** Eigen titel en omschrijving voor regiopagina's die verder een algemene tekst krijgen.
 *  Sleutel: provincie, of gemeente/plaats. Gekozen op de zoekwoorden in Search Console (dec 2026). */
export const REGIO_SEO: Record<string, { title: string; description: string }> = {
  flevoland: {
    title: "Isolatie en dakisolatie in Flevoland | Gijs",
    description: "Dak, spouwmuur of vloer laten isoleren in Flevoland? Gijs kijkt wat bij jouw woning past en regelt de uitvoering, van Almere tot Urk. Gratis energiescan.",
  },
  "amersfoort/hoogland": {
    title: "Dakisolatie en vloerisolatie in Hoogland | Gijs",
    description: "Je dak of vloer laten isoleren in Hoogland? Gijs kijkt eerst wat bij jouw woning past en regelt daarna de uitvoering. Vraag een gratis energiescan aan.",
  },
};
