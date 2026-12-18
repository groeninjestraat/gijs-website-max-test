// Kennisartikelen onder /kennis/[slug]. Eén plek voor de gegevens die overzicht, metadata,
// sitemap en structured data delen; de artikeltekst zelf staat per artikel in components/kennis/.
//
// Datums: uitsluitend echte datums (JJJJ-MM-DD). `gepubliceerd` = de dag dat het artikel live
// gaat; `gewijzigd` alleen invullen bij een inhoudelijke wijziging ná publicatie, nooit
// automatisch of "voor de zekerheid".
/** Onderwerp waaronder het artikel op /kennis gegroepeerd wordt (volgorde en labels: KENNIS_ONDERWERPEN). */
export type KennisOnderwerp = "zonnepanelen" | "energie" | "verwarming" | "isolatie" | "subsidie";

// /kennis toont per onderwerp maximaal 8 artikelen; meer staat achter de knop "Meer artikelen" (ArtikelZoeker).
// Groeit een onderwerp duidelijk boven 8, overweeg dan ook een nieuwe indeling (Max, december 2026).
export const KENNIS_ONDERWERPEN: { id: KennisOnderwerp; label: string }[] = [
  { id: "zonnepanelen", label: "Zonnepanelen" },
  { id: "energie", label: "Thuisbatterij en slim energiegebruik" },
  { id: "verwarming", label: "Warmtepomp en verwarming" },
  { id: "isolatie", label: "Isolatie en comfort" },
  { id: "subsidie", label: "Subsidies en nieuwe regels" },
];

export type KennisArtikel = {
  slug: string;
  /** Verplicht voor artikelen op /kennis; lokale artikelen (alleenRegio) staan daar niet. */
  onderwerp?: KennisOnderwerp;
  titel: string;          // H1, letterlijk zoals de auteur hem schreef
  seoTitel: string;
  beschrijving: string;   // metabeschrijving
  intro: string;          // korte tekst voor de kaart op /kennis
  gepubliceerd: string;
  gewijzigd?: string;
  /** Lokaal artikel: alleen als kaart op de eigen regiopagina, niet op /kennis. */
  alleenRegio?: boolean;
  /** Optioneel: zonder foto toont het artikel geen hero en de kaart geen fotovlak. */
  /** `formaat` alleen bij een beeld dat niet bijgesneden mag worden (infographic): artikel toont het volledig. */
  afbeelding?: { path: string; alt: string; onderschrift?: string; formaat?: { breedte: number; hoogte: number } };
};

export const KENNIS_ARTIKELEN: KennisArtikel[] = [
  {
    slug: "stroom-terugleveren-zonnepanelen",
    onderwerp: "zonnepanelen",
    titel: "Wat gebeurt er met stroom die je zonnepanelen terugleveren?",
    seoTitel: "Stroom terugleveren in 2027: wat houd je over? | Gijs",
    beschrijving: "Waar blijft je teruggeleverde zonnestroom? Ontdek hoeveel je vanaf 2027 overhoudt aan teruglevering en bereken wat dit voor jou betekent.",
    intro: "Waar blijft de zonnestroom die je niet zelf gebruikt en wat houd je daar vanaf 2027 aan over? Reken het uit met de teruglevercalculator.",
    gepubliceerd: "2026-12-18",
    // Foto: bestaande foto van de maatregelpagina zonnepanelen (geen nieuwe download).
    afbeelding: { path: "/images/maatregelen/zonnepanelen/zonnepanelen-schuin-dak.jpg", alt: "Zonnepanelen op een schuin pannendak van een woning" },
  },
  {
    slug: "warmtepomp-slecht-geisoleerd-huis",
    onderwerp: "verwarming",
    titel: "Heeft een warmtepomp zin in een slecht geïsoleerd huis?",
    seoTitel: "Heeft een warmtepomp zin in een slecht geïsoleerd huis? | Gijs",
    beschrijving: "Warmtepomp in een slecht geïsoleerd huis? Lees waarom eerst isoleren meer oplevert, welke isolatie RVO noemt en hoe je zelf test of je huis klaar is.",
    intro: "Technisch kan het, maar eerst isoleren levert vaak meer op. Zo test je zelf of je huis klaar is voor een warmtepomp.",
    gepubliceerd: "2026-12-18",
    // Foto: Pexels 3100371 (wanderbug), Pexels-licentie. Eerder gedownload voor het rijtjeshuis-artikel, daar niet gebruikt.
    afbeelding: { path: "/images/kennis/warmtepomp-isolatie/oudere-woningen-herfst.jpg", alt: "Oudere bakstenen woningen met een herfstboom in een woonstraat" },
  },
  {
    slug: "dubbele-energiebelasting-thuisbatterij-2027",
    onderwerp: "energie",
    titel: "Betaal je vanaf 2027 dubbele energiebelasting met een thuisbatterij?",
    seoTitel: "Dubbele energiebelasting met thuisbatterij in 2027? | Gijs",
    beschrijving: "Betaal je vanaf 2027 dubbele energiebelasting met een thuisbatterij? Lees wanneer het speelt, wat je leverancier moet aantonen en waar je op let bij de aankoop.",
    intro: "Met je eigen zonnestroom speelt het niet. Sla je stroom van het net op en lever je die terug, dan hangt het af van je leverancier.",
    gepubliceerd: "2026-12-08",
    // Foto: Pixabay 7565024 (jhenning), Pixabay-licentie. Bovenrand met merknaam weggesneden.
    afbeelding: { path: "/images/kennis/energiebelasting/kwh-teller-stroommeter.jpg", alt: "Close-up van het telwerk van een stroommeter met de eenheid kWh", formaat: { breedte: 1280, hoogte: 724 } },
  },
  {
    slug: "energielabel-verbeteren",
    onderwerp: "isolatie",
    titel: "Hoe verbeter je het energielabel van je woning?",
    seoTitel: "Hoe verbeter je het energielabel van je woning? | Gijs",
    beschrijving: "Van energielabel D naar A? Lees wat er op je huidige label staat, welke verbetering je eerst aanpakt, wat isoleren oplevert en hoe je een nieuw label krijgt.",
    intro: "Kijk eerst wat er op je huidige label staat, wat er sinds die opname is verbeterd en waar je woning nog warmte verliest.",
    gepubliceerd: "2026-12-04",
    afbeelding: { path: "/images/kennis/energielabel/energielabel-d-naar-a.png", alt: "Twee getekende huizen met een pijl ertussen: links energielabel D, rechts energielabel A" },
  },
  {
    slug: "warmtenet-duurder-2027",
    onderwerp: "verwarming",
    titel: "Warmtenet wordt duurder in 2027: wat kun je doen tegen de hoge kosten?",
    seoTitel: "Stadsverwarming duurder in 2027: wat kun je doen? | Gijs",
    beschrijving: "Stadsverwarming wordt in 2027 honderden euro's duurder. Lees wat minder warmteverbruik oplevert, welke isolatie past en wanneer een warmtepomp interessant is.",
    intro: "Je betaalt in 2027 mogelijk honderden euro's meer voor stadsverwarming. Lees hoe je met isolatie of een warmtepomp bespaart op je warmtekosten.",
    gepubliceerd: "2026-12-04",
    afbeelding: { path: "/images/kennis/warmtenet/radiator-portemonnee.webp", alt: "Iemand stopt eurobiljetten in een portemonnee naast een radiator" },
  },
  {
    slug: "zonnepanelen-bij-bewolkt-weer",
    onderwerp: "zonnepanelen",
    titel: "Wat leveren zonnepanelen op bij bewolkt weer?",
    seoTitel: "Wat leveren zonnepanelen op bij bewolkt weer? | Gijs",
    beschrijving: "Werken zonnepanelen ook bij bewolkt weer? Ontdek wat bewolking en de seizoenen betekenen voor de opbrengst van jouw zonnepanelen.",
    intro: "Heeft zonnepanelen zin als de zon vaak achter de wolken zit? Lees hoe panelen daglicht omzetten en wat ze in de zomer en winter opleveren.",
    gepubliceerd: "2026-12-03",
    afbeelding: { path: "/images/kennis/zonnepanelen/panelen-bewolkte-lucht.jpg", alt: "Rijen zonnepanelen op een dak onder een bewolkte lucht" },
  },
  {
    slug: "verschil-omvormer-en-micro-omvormers",
    onderwerp: "zonnepanelen",
    titel: "Wat is het verschil tussen een omvormer en micro-omvormers?",
    seoTitel: "Wat is het verschil tussen een omvormer en micro-omvormers? | Gijs",
    beschrijving: "Wat is het verschil tussen een centrale omvormer en micro-omvormers? Ontdek de voordelen van beide systemen en welke bij jouw woning past.",
    intro: "Centrale omvormer, micro-omvormers of optimizers? Lees hoe ze werken, wanneer schaduw op je dak het verschil maakt en welke bij jouw woning past.",
    gepubliceerd: "2026-12-03",
    afbeelding: { path: "/images/kennis/zonnepanelen/panelen-pannendak-dakramen.jpg", alt: "Zonnepanelen tussen dakramen op een rood pannendak onder een blauwe lucht" },
  },
  {
    slug: "warmtepomp-op-zonnepanelen",
    onderwerp: "verwarming",
    titel: "Kun je met zonnepanelen je warmtepomp laten draaien?",
    seoTitel: "Kun je met zonnepanelen je warmtepomp laten draaien? | Gijs",
    beschrijving: "Kun je met zonnepanelen je warmtepomp laten draaien? Ontdek hoe beide installaties samenwerken, hoeveel panelen je nodig hebt en wat je kunt besparen.",
    intro: "Je wekt zelf stroom op, dus waarom niet je woning ermee verwarmen? Lees hoe zonnepanelen en een warmtepomp samenwerken en hoeveel panelen je nodig hebt.",
    gepubliceerd: "2026-12-03",
    afbeelding: { path: "/images/kennis/zonnepanelen/panelen-vooraanzicht.jpg", alt: "Vooraanzicht van zonnepanelen in drie rijen" },
  },
  {
    slug: "hoeveel-stroom-leveren-zonnepanelen-op",
    onderwerp: "zonnepanelen",
    titel: "Hoeveel stroom leveren zonnepanelen per jaar op?",
    seoTitel: "Hoeveel stroom leveren zonnepanelen per jaar op? | Gijs",
    beschrijving: "Hoeveel kWh levert een zonnepaneel op en hoeveel panelen heb je nodig? Bekijk de invloed van vermogen, dakrichting, schaduw en weer en reken het zelf uit.",
    intro: "Hoeveel kWh levert een zonnepaneel op en hoeveel heb je er nodig? Vergelijk vermogen, dakrichting en schaduw en reken je eigen situatie door.",
    gepubliceerd: "2026-12-02",
    afbeelding: { path: "/images/kennis/zonnepanelen/panelen-blauwe-lucht.jpg", alt: "Close-up van blauwe zonnepanelen met wolken die weerspiegelen in het glas" },
  },
  {
    slug: "zonnepanelen-vallen-uit-als-de-zon-schijnt",
    onderwerp: "zonnepanelen",
    titel: "Waarom vallen zonnepanelen uit als de zon schijnt?",
    seoTitel: "Waarom vallen zonnepanelen uit als de zon schijnt? | Gijs",
    beschrijving: "Valt je omvormer uit op zonnige dagen? Lees waarom de netspanning oploopt, hoeveel opbrengst je misloopt en wat je eraan kunt doen.",
    intro: "Volop zon, maar je zonnepanelen leveren ineens niets? Lees waarom je omvormer uitschakelt, hoeveel je misloopt en wat je eraan kunt doen.",
    gepubliceerd: "2026-12-02",
    afbeelding: { path: "/images/kennis/zonnepanelen/panelen-tegenlicht.jpg", alt: "Zwarte zonnepanelen op een dak met de zon fel in de lucht erachter" },
  },
  {
    slug: "hybride-of-volledig-elektrische-warmtepomp",
    onderwerp: "verwarming",
    titel: "Hybride of volledig elektrische warmtepomp?",
    seoTitel: "Hybride of volledig elektrische warmtepomp: wat past bij jou? | Gijs",
    beschrijving: "Hybride, all-electric-ready of volledig elektrisch? Ontdek de verschillen en wanneer welke warmtepomp het beste bij jouw woning past.",
    intro: "Minder gas gebruiken, maar je goed werkende cv-ketel niet zomaar weggooien? Ontdek wanneer hybride, all-electric-ready of volledig elektrisch het beste past.",
    gepubliceerd: "2026-12-01",
    afbeelding: { path: "/images/kennis/warmtepomp/buitenunits-gevel.jpg", alt: "Buitenunits van warmtepompen op beugels tegen de gevel van een gebouw" },
  },
  {
    slug: "thuisbatterij-of-stekkerbatterij",
    onderwerp: "energie",
    titel: "Thuisbatterij of stekkerbatterij: is het de investering waard?",
    seoTitel: "Thuisbatterij of stekkerbatterij: is het de investering waard?",
    beschrijving: "Vergelijk totaalprijzen, besparing, vermogen en noodstroom en ontdek of een batterij bij jouw woning past.",
    intro: "Stekkerbatterij, vaste thuisbatterij of geen batterij? We vergelijken totaalprijzen, besparing, vermogen en noodstroom.",
    gepubliceerd: "2026-12-01",
    afbeelding: {
      path: "/images/maatregelen/thuisbatterij/thuisbatterij-hero-v2.png",
      alt: "Een monteur van Gijs installeert een thuisbatterij in een garage",
    },
  },
  {
    slug: "energiemanagementsysteem-ems",
    onderwerp: "energie",
    titel: "Wat is een EMS en wanneer heb je het thuis nodig?",
    seoTitel: "Wat is een EMS en wanneer heb je het nodig? | Gijs",
    beschrijving: "Ontdek wat een energiemanagementsysteem (EMS) voor jouw woning kan betekenen, hoe je meer zonnestroom gebruikt en wanneer een EMS het geld waard is.",
    intro: "Een EMS stemt je zonnepanelen, warmtepomp, laadpaal en thuisbatterij op elkaar af. Wanneer heb je het nodig en wanneer is het het geld waard?",
    gepubliceerd: "2026-11-30",
    afbeelding: {
      path: "/images/kennis/ems/zo-werkt-een-ems.webp",
      alt: "Schema: zonnepanelen, slimme meter, energieprijzen en weersverwachting gaan naar het EMS, dat de laadpaal, warmtepomp, thuisbatterij en slimme apparaten aanstuurt",
      formaat: { breedte: 1672, hoogte: 941 },
    },
  },
  {
    slug: "isde-subsidie-2027-wijzigingen",
    onderwerp: "subsidie",
    titel: "Meer of minder subsidie voor jouw woning in 2027?",
    seoTitel: "ISDE-subsidie 2027 | Meer of minder subsidie voor jouw woning?",
    beschrijving: "Ontdek wat er in 2027 verandert aan de ISDE-subsidie voor isolatie, glas en warmtepompen en wat dit betekent voor jouw investering.",
    intro: "In 2027 stijgt de ISDE voor onder meer HR++ glas en spouwmuurisolatie, terwijl andere bedragen dalen. Wat betekent dat voor jouw woning?",
    gepubliceerd: "2026-11-27",
    afbeelding: {
      path: "/images/maatregelen/glas/isolatieglas.png",
      alt: "Een vakman van Gijs plaatst isolatieglas in een woning",
      onderschrift: "De subsidie voor HR++ glas stijgt in 2027, terwijl het bedrag voor triple glas met nieuwe kozijnen daalt.",
    },
  },
  {
    slug: "slimme-apparaten-na-salderen",
    onderwerp: "energie",
    titel: "Wat betekenen slimme apparaten voor jou als het salderen stopt?",
    seoTitel: "Slimme apparaten na salderen: wat bespaar je in 2027? | Gijs",
    beschrijving: "Salderen stopt in 2027. Ontdek hoe slimme apparaten je helpen meer eigen zonnestroom te gebruiken, wat je bespaart en wanneer investeren loont.",
    intro: "Salderen stopt in 2027. Met timers en slimme aansturing kun je meer eigen zonnestroom gebruiken, maar wanneer is extra investeren echt zinvol?",
    gepubliceerd: "2026-11-27",
    afbeelding: {
      path: "/images/kennis/slimme-apparaten/slimme-bediening.png",
      alt: "Een smartphone bedient slimme schakelaars aan de muur",
      onderschrift: "Een apparaat met een app is niet automatisch zuiniger; de manier waarop het reageert op jouw energiesituatie maakt het verschil.",
    },
  },
  {
    slug: "dynamische-nettarieven-2029",
    onderwerp: "subsidie",
    titel: "Wat betekenen dynamische nettarieven vanaf 2029 voor jou?",
    seoTitel: "Wat betekenen dynamische nettarieven vanaf 2029 voor jou?",
    beschrijving: "Wat veranderen dynamische nettarieven vanaf 2029 aan jouw energierekening? Ontdek wat je kunt verwachten en hoe je hierop kunt inspelen.",
    intro: "Vanaf 2029 kan het moment waarop je stroom gebruikt invloed hebben op je energierekening. Wat verandert er en hoe speel je hierop in?",
    gepubliceerd: "2026-11-26",
    afbeelding: {
      path: "/images/kennis/nettarieven/pexels-bryandijkh-20219148.jpg",
      alt: "Bakstenen woning met verlichte ramen in de avondschemering",
      onderschrift: "Juist 's avonds, als veel huishoudens tegelijk stroom gebruiken, is het elektriciteitsnet het drukst.",
    },
  },
  {
    slug: "warmtepomp-rijtjeshuis-weinig-ruimte",
    onderwerp: "verwarming",
    titel: "Warmtepomp in een rijtjeshuis: kan dat als je weinig ruimte hebt?",
    seoTitel: "Warmtepomp rijtjeshuis: mogelijkheden bij weinig ruimte | Gijs",
    beschrijving: "Weinig ruimte voor een warmtepomp in een rijtjeshuis? Ontdek welke plaatsingsmogelijkheden er zijn en hoe je geluidsoverlast voorkomt.",
    intro: "Weinig tuin en buren op korte afstand? Ontdek waar je een warmtepomp kunt plaatsen bij een rijtjeshuis en hoe je geluidsoverlast voorkomt.",
    gepubliceerd: "2026-11-26",
    afbeelding: {
      path: "/images/kennis/warmtepomp-rijtjeshuis/rijtjeswoningen-laan.jpg",
      alt: "Laan met bomen en Nederlandse rijtjeswoningen van baksteen op de achtergrond",
      onderschrift: "Bij een rijtjeshuis zijn de plaatsingsmogelijkheden voor een warmtepomp beperkter, maar er zijn meer opties dan je misschien denkt.",
    },
  },
  {
    slug: "waarom-blijft-mijn-huis-koud",
    onderwerp: "isolatie",
    titel: "Waarom blijft je huis koud en wat kun je eraan doen?",
    seoTitel: "Waarom blijft mijn huis koud? Dit kun je doen | Gijs",
    beschrijving: "Blijft je huis koud ondanks de verwarming? Ontdek hoe je comfortabeler kunt wonen en tegelijkertijd kunt besparen op je energierekening.",
    intro: "Zit je 's avonds met een dekentje op de bank terwijl de verwarming aanstaat? Ontdek waarom je huis koud blijft en wat je eraan kunt doen.",
    gepubliceerd: "2026-11-26",
    afbeelding: {
      path: "/images/kennis/cv-ketel/radiator-bakstenen-muur.jpg",
      alt: "Witte radiator aan een bakstenen muur in een woning",
      onderschrift: "Een goed werkende radiator is niet genoeg als de warmte via slecht geïsoleerde muren, dak of vloer verloren gaat.",
    },
  },
  {
    slug: "vochtige-kruipruimte-isoleren",
    onderwerp: "isolatie",
    titel: "Kun je een vochtige kruipruimte zomaar isoleren?",
    seoTitel: "Vochtige kruipruimte isoleren: waar je op moet letten | Gijs",
    beschrijving: "Een vochtige kruipruimte is vaak geen belemmering voor vloerisolatie. Ontdek aan de hand van 6 stappen waar je op moet letten voordat je begint.",
    intro: "Een vochtige kruipruimte hoeft je vloerisolatie niet in de weg te staan. Lees aan de hand van zes stappen waar je op moet letten voordat je begint.",
    gepubliceerd: "2026-11-26",
    afbeelding: {
      path: "/images/kennis/kruipruimte/kruipruimte-kruipluik-open.webp",
      alt: "Geopend kruipluik in een woonkamer met daarbinnen een kruipruimte met grind en leidingen",
      onderschrift: "Een geopend kruipluik geeft direct zicht op de staat van je kruipruimte.",
    },
  },
  {
    slug: "uf-schuim-spouwmuurisolatie-risicos-alternatieven",
    onderwerp: "isolatie",
    titel: "UF-schuim bij spouwmuurisolatie: wat zijn de risico's en alternatieven?",
    seoTitel: "UF-schuim in de spouwmuur: risico's en alternatieven | Gijs",
    beschrijving: "De GGD raadt UF-schuim af en de subsidie is gestopt. Lees wat de risico's zijn, welke alternatieven er zijn en wat je met bestaande isolatie doet.",
    intro: "De GGD raadt UF-schuim voor spouwmuurisolatie af. Wat zijn de risico's, welke alternatieven zijn er en wat doe je met bestaande isolatie?",
    gepubliceerd: "2026-11-25",
    afbeelding: { path: "/images/kennis/spouwmuur/bakstenen-woningen-straat.jpg", alt: "Bakstenen woningen in een Nederlandse straat met vlaggen aan de gevel", onderschrift: "Veel Nederlandse bakstenen woningen zoals deze hebben een spouwmuur." },
  },
  {
    slug: "zonnepanelen-rendabel-zonder-salderen",
    onderwerp: "zonnepanelen",
    titel: "Is zonnepanelen kopen nog wel rendabel zonder salderingsregeling?",
    seoTitel: "Zonnepanelen zonder salderen: nog rendabel? | Gijs",
    beschrijving: "Salderen stopt op 1 januari 2027. Verdien je zonnepanelen dan nog terug? Lees wat ze kosten, wat ze opleveren en wanneer ze bij je woning passen.",
    intro: "De zonnepaneelmarkt krimpt en salderen stopt op 1 januari 2027. Verdien je zonnepanelen dan nog terug, en wanneer past het bij jouw woning?",
    gepubliceerd: "2026-11-23",
    afbeelding: { path: "/images/kennis/zonnepanelen/zonnepanelen-blauwe-lucht.jpg", alt: "Zonnepanelen op een dak tegen een blauwe lucht met wolken" },
  },
  {
    slug: "cv-ketel-vervangen-2029-gas-of-warmtepomp",
    onderwerp: "verwarming",
    titel: "Cv-ketel vervangen vóór 2029: kies je nog voor gas of een warmtepomp?",
    seoTitel: "Cv-ketel vervangen vóór 2029: gas of warmtepomp? | Gijs",
    beschrijving: "Vanaf 2029 wil het kabinet bij vervanging van de cv-ketel een slimme hybride warmtepomp als standaard. Lees wat er verandert en wat je nu kunt doen.",
    intro: "Het kabinet wil vanaf 2029 bij vervanging van de cv-ketel een slimme hybride warmtepomp als standaard. Wat betekent dat voor jouw woning en wat kun je nu het beste doen?",
    gepubliceerd: "2026-11-20",
    afbeelding: { path: "/images/kennis/cv-ketel/slimme-thermostaat.jpg", alt: "Een hand bedient een slimme thermostaat aan de muur" },
  },
  {
    slug: "warmtenet-kerschoten-verduurzamen-apeldoorn",
    titel: "Warmtenet Kerschoten onzeker: waar begin je met verduurzamen in Apeldoorn?",
    seoTitel: "Warmtenet Kerschoten onzeker: verduurzamen in Apeldoorn | Gijs",
    beschrijving: "Het warmtenet in Kerschoten gaat niet door. Moet je wachten met verduurzamen in Apeldoorn? Lees waar je begint en waar je op let.",
    intro: "Het warmtenet in Kerschoten gaat voorlopig niet door. Moet je daarom wachten met het verduurzamen van je woning in Apeldoorn?",
    gepubliceerd: "2026-11-19",
    alleenRegio: true,
    afbeelding: { path: "/images/maatregelen/dakisolatie/praktijk/tijdens-het-werk.jpg", alt: "Een Gijs-vakspecialist isoleert het dak van een woning" },
  },
  {
    slug: "salderen-stopt-2027-thuisbatterij",
    onderwerp: "energie",
    titel: "Salderen stopt in 2027, dus een thuisbatterij kopen? Of toch niet?",
    seoTitel: "Salderen stopt in 2027: thuisbatterij kopen? | Gijs",
    beschrijving: "Salderen stopt op 1 januari 2027. Is een thuisbatterij dan slim, of bespaar je meer met een andere maatregel? Lees waar je op let.",
    intro: "Salderen stopt op 1 januari 2027 en steeds meer mensen overwegen een thuisbatterij. Maar levert diezelfde investering elders misschien meer op?",
    // LET OP: zet dit op de echte livegangdatum als het artikel later dan vandaag online gaat.
    gepubliceerd: "2026-11-18",
    afbeelding: { path: "/images/maatregelen/thuisbatterij/thuisbatterij-hero-v2.png", alt: "Een Gijs-installateur sluit een thuisbatterij aan" },
  },
  {
    slug: "slimme-warmtepomp-subsidie-2027",
    onderwerp: "subsidie",
    titel: "Slimme warmtepomp subsidie vanaf 2027: wat verandert er?",
    seoTitel: "Slimme warmtepomp subsidie 2027: wat verandert er? | Gijs",
    beschrijving: "Vanaf 2027 mogelijk €200 extra subsidie voor slimme warmtepompen. Ontdek wat er verandert en welke warmtepomp bij jouw woning past.",
    intro: "Vanaf 2027 wil de overheid slimme warmtepompen extra stimuleren met een subsidiebonus van €200. Wat maakt een warmtepomp slim en wat betekent dit voor jouw woning?",
    // LET OP: zet dit op de echte livegangdatum als het artikel later dan vandaag online gaat.
    gepubliceerd: "2026-11-18",
    afbeelding: { path: "/images/maatregelen/warmtepomp/warmtepomp-hero.png", alt: "Een installateur van Gijs plaatst een warmtepomp tegen de gevel van een woning" },
  },
];

export const kennisArtikelPad = (slug: string) => "/kennis/" + slug;
/** Id voor de foto- en titelovergang (lib/overgang.ts) van kaart op /kennis naar artikel. */
export const artikelOvergangId = (slug: string) => "artikel-" + slug;

export function formatteerDatum(iso: string): string {
  return new Date(iso + "T12:00:00").toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" });
}
