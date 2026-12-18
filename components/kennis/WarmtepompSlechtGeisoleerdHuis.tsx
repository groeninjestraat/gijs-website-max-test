import Link from "next/link";
import { TEKSTLINK } from "@/components/regio/regio-template-styles";
import { ArtikelCta, ArtikelCtaTussen } from "@/components/kennis/ArtikelCta";
import { ApaBron, ArtikelH2, Bron, BronnenLijst, ExterneLink, Tabel } from "@/components/kennis/ArtikelOpmaak";
import { FAQAccordion, type FAQItem } from "@/components/measures/FAQAccordion";
import { WaterTemperatuur, WoningVoorbeelden, type WoningVoorbeeld } from "@/components/kennis/WarmtepompIsolatieVisuals";

// Tekst van Max ("Heeft een warmtepomp zin in een slecht geïsoleerd huis?", aangeleverd 18 december 2026). Zijn
// formulering is aangehouden. Aangepast na controle van de bronnen op 18 december 2026:
// - Milieu Centraal (Verwarmingstest, laatst gewijzigd 8 december 2026) kent twee uitkomsten, niet drie. De tabel volgt
//   Milieu Centraal; "sommige kamers blijven koud" staat eronder als uitleg van Gijs. Toegevoegd uit dezelfde bron:
//   alle radiatoren helemaal open, bijverwarming uit en het seintje van Milieu Centraal.
// - RVO (Warmtepomp, gecontroleerd op 22 juli 2025): "minstens 8 tot 12 centimeter dak- en vloerisolatie (RC-waarde 2,5
//   of meer), een geïsoleerde spouwmuur en HR++-glas"; cv-ketel 60 tot 80 graden, warmtepomp maximaal 45 tot 55 graden.
// - Een groter vermogen bij slechte isolatie staat alleen bij E.ON Next (Engelstalig, 30 januari 2026); Milieu Centraal
//   zegt dat een hybride met betere isolatie "minder hard" hoeft te werken. Daarom "mogelijk" en E.ON als bron.
// - De Vlaamse overheid ("Stap 1 - Isoleer uw woning") noemt isoleren de eerste stap.
// - "Sterk afraden" positief geformuleerd als "eerst isoleren", omdat een hybride volgens Milieu Centraal ook zonder goede
//   isolatie werkt. Huisstijl: "van isolatie tot en met subsidie", geen woningfoto's van advertenties.
const RVO = "https://www.rvo.nl/onderwerpen/warmtepomp";
const MC_WARMTEPOMP = "https://www.milieucentraal.nl/energie-besparen/duurzaam-verwarmen-en-koelen/warmtepomp-duurzaam-elektrisch-verwarmen/";
const MC_HYBRIDE = "https://www.milieucentraal.nl/energie-besparen/duurzaam-verwarmen-en-koelen/hybride-warmtepomp/";
const MC_TEST = "https://www.milieucentraal.nl/energie-besparen/duurzaam-verwarmen-en-koelen/hoe-werkt-de-verwarmingstest/";
const VLAANDEREN = "https://www.vlaanderen.be/bouwen-wonen-en-energie/verwarming-koeling-en-ventilatie/nieuwe-verwarmingsinstallatie-kiezen/verwarming-met-warmtepomp-of-warmtenet/stap-1-isoleer-uw-woning";
const EON = "https://www.eonnext.com/blog/my-home-is-not-insulated-can-i-get-a-heat-pump";

const HYBRIDE_ARTIKEL = "/kennis/hybride-of-volledig-elektrische-warmtepomp";

const VOORBEELDEN: WoningVoorbeeld[] = [
  {
    titel: "Een nauwelijks geïsoleerde vrijstaande woning uit 1960",
    foto: { src: "/images/regio/sfeer/sfeer-04.jpg", alt: "Vrijstaande bakstenen woning met een houten hek in een landelijke omgeving" },
    tekst: "Je hebt ongeïsoleerde buitenmuren, een nauwelijks geïsoleerd dak en gedeeltelijk enkel glas. Je cv-ketel werkt voorlopig nog prima. In deze situatie raden we eerst isoleren aan en bekijken we welke isolatiemaatregelen je het meeste opleveren. Zodra je woning voldoende geïsoleerd is, stemmen we de keuze voor je warmtepomp af op de verbeterde woning.",
    keuze: "Eerst isoleren",
  },
  {
    titel: "Een gedeeltelijk geïsoleerde tussenwoning uit 1985",
    foto: { src: "/images/regio/woningsituaties/rijtjes-15524090.jpg", alt: "Rij bakstenen tussenwoningen in een woonstraat" },
    tekst: <>Je hebt inmiddels HR++ glas laten plaatsen en je vloer is geïsoleerd. Aan het dak en de buitenmuren is sinds de bouw weinig veranderd en ondertussen is je <Link href="/kennis/cv-ketel-vervangen-2029-gas-of-warmtepomp" className={TEKSTLINK}>cv-ketel aan vervanging toe</Link>. Een <Link href={HYBRIDE_ARTIKEL} className={TEKSTLINK}>hybride warmtepomp</Link> kan interessant zijn. We bekijken welke aanvullende isolatiemaatregelen nodig zijn en houden rekening met je toekomstige verduurzamingsplannen.</>,
    keuze: "Hybride overwegen",
  },
  {
    titel: "Een inmiddels goed geïsoleerde twee-onder-een-kapwoning uit 1970",
    foto: { src: "/images/regio/sfeer/sfeer-06.jpg", alt: "Bakstenen twee-onder-een-kapwoningen in een Nederlandse woonwijk" },
    tekst: <>De afgelopen jaren heb je jouw dak, vloer en spouwmuur laten isoleren. Ook heb je het oude glas vervangen en tijdens een verbouwing <Link href="/maatregelen/vloerverwarming" className={TEKSTLINK}>vloerverwarming</Link> laten aanleggen. Misschien heb je de belangrijkste voorbereidingen om volledig elektrisch te verwarmen al getroffen. We bekijken of je direct volledig van het gas af kunt, zodat je mogelijk geen nieuwe cv-ketel meer hoeft aan te schaffen.</>,
    keuze: "Volledig elektrisch overwegen",
  },
];

const FAQ_1 = "Technisch is dit mogelijk, afhankelijk van je woning en verwarmingsinstallatie. Bij Gijs raden we je aan om eerst je woning te isoleren. Zo haal je straks meer uit je warmtepomp.";
const FAQ_3 = "Nee, ook bestaande radiatoren kunnen geschikt zijn, mits ze bij een lagere watertemperatuur voldoende warmte afgeven.";

const FAQ: FAQItem[] = [
  { question: "Kan een warmtepomp in een oud huis zonder isolatie?", answer: FAQ_1 },
  {
    question: "Moet je eerst je hele woning isoleren voordat je een warmtepomp koopt?",
    answer: "Nee, in een gedeeltelijk geïsoleerde woning kan een hybride warmtepomp al interessant zijn. We bekijken tijdens een energiescan welke isolatiemaatregelen nog nodig zijn.",
    antwoord: <p>Nee, in een gedeeltelijk geïsoleerde woning kan een <Link href={HYBRIDE_ARTIKEL} className={TEKSTLINK}>hybride warmtepomp</Link> al interessant zijn. We bekijken tijdens een energiescan welke isolatiemaatregelen nog nodig zijn.</p>,
  },
  {
    question: "Moet je vloerverwarming hebben voor een warmtepomp?",
    answer: FAQ_3,
    antwoord: <><p>{FAQ_3}</p><Bron>Bron: <ExterneLink href={MC_WARMTEPOMP}>Milieu Centraal</ExterneLink>.</Bron></>,
  },
];

export function WarmtepompSlechtGeisoleerdHuisInleiding({ className }: { className?: string }) {
  return (
    <p className={className}>
      Je wilt graag minder gas verbruiken en overweegt daarom een warmtepomp aan te schaffen, maar je woning is nog lang
      niet overal goed geïsoleerd. Misschien heb je inmiddels HR++ glas laten plaatsen, terwijl je dak, vloer en
      buitenmuren nog nauwelijks geïsoleerd zijn. Heeft het dan wel zin om nu al een warmtepomp aan te schaffen of kun je
      dat geld beter eerst investeren in het isoleren van je woning?
    </p>
  );
}

export function WarmtepompSlechtGeisoleerdHuis({ slug }: { slug: string }) {
  return <>
    <p>Technisch is het mogelijk om een warmtepomp in een slecht geïsoleerde woning te plaatsen. Bij Gijs raden we je aan om eerst te isoleren. Zo kun je besparen op je huidige gasverbruik, comfortabeler wonen en tegelijkertijd je woning voorbereiden op een warmtepomp. Bovendien heb je na het isoleren mogelijk voldoende aan een kleinere warmtepomp, waardoor je ook op de aanschafkosten kunt besparen.</p>

    <ArtikelH2 id="waarom-beter-geisoleerd">Waarom werkt een warmtepomp beter in een geïsoleerd huis?</ArtikelH2>
    <p>Je hebt de hele avond de verwarming aanstaan en zodra je naar bed gaat, zet je de thermostaat een paar graden lager. Wanneer je de volgende ochtend beneden komt, is het alweer behoorlijk koud in huis. Een deel van de warmte waarvoor je de avond ervoor hebt betaald, is via je dak, buitenmuren, vloer en ramen verdwenen. Om het vervolgens weer aangenaam warm te krijgen, moet je opnieuw energie gebruiken. Ook met een warmtepomp blijft je woning die warmte verliezen.</p>
    <p>Een cv-ketel kan het water dat door je radiatoren stroomt snel op een hoge temperatuur brengen. Een warmtepomp werkt het zuinigst wanneer die watertemperatuur lager is. De Rijksdienst voor Ondernemend Nederland (RVO) noemt hierbij de volgende temperaturen als uitgangspunt.</p>
    <WaterTemperatuur />
    <Bron>De werkelijke watertemperatuur hangt af van de installatie en de woning. Er bestaan ook warmtepompen die hogere temperaturen kunnen leveren. Bron temperaturen: <ExterneLink href={RVO}>RVO</ExterneLink>.</Bron>
    <p>Verliest je woning voortdurend veel warmte, dan moet je verwarmingsinstallatie meer warmte leveren om het binnen comfortabel te houden. Door je woning beter te isoleren, heb je minder warmte nodig en kun je vaak ook met een lagere watertemperatuur verwarmen. Daarmee leg je de basis om straks meer uit je warmtepomp te halen.</p>
    <p>Lees ook: <Link href="/kennis/waarom-blijft-mijn-huis-koud" className={TEKSTLINK}>Waarom blijft je huis koud en wat kun je eraan doen?</Link></p>

    <ArtikelCtaTussen
      slug={slug}
      titel="Wil jij weten of jouw huis klaar is voor een warmtepomp?"
      regel="Tijdens een gratis en vrijblijvende energiescan kijken we samen of je eerst isoleert of meteen voor een warmtepomp kiest."
      knopTekst="Ik wil mijn woning verduurzamen"
    />

    <ArtikelH2 id="eerst-isoleren">Waarom raden we eerst isoleren aan?</ArtikelH2>
    <p>Wanneer je woning slecht geïsoleerd is, heb je op koude dagen veel warmte nodig. Om die warmte te kunnen leveren, heb je mogelijk een warmtepomp met een groter vermogen nodig. Zo’n warmtepomp kan duurder zijn in aanschaf, terwijl je woning ondertussen nog steeds veel energie nodig heeft om comfortabel warm te blijven.</p>
    <Bron>Bron: <ExterneLink href={EON}>E.ON Next</ExterneLink> (Engelstalig).</Bron>
    <p>Stel dat je vandaag een warmtepomp laat plaatsen en volgend jaar besluit om je dak, vloer en buitenmuren te isoleren. Na het isoleren heeft je woning minder warmte nodig. Misschien had je dan ook voldoende gehad aan een kleinere en goedkopere warmtepomp. Door de volgorde van je investeringen goed te bepalen, kun je dus mogelijk zowel op de aanschaf als op het energieverbruik van je toekomstige warmtepomp besparen. Ook de Vlaamse overheid noemt isoleren de eerste stap voordat je voor een warmtepomp kiest.</p>
    <Bron>Bron: <ExterneLink href={VLAANDEREN}>Vlaamse overheid</ExterneLink>.</Bron>
    <Tabel
      bijschrift="Eerst een warmtepomp plaatsen of eerst isoleren"
      kop={["", "Eerst een warmtepomp plaatsen", "Eerst isoleren"]}
      breedtes={["28%", "36%", "36%"]}
      minBreedte={520}
      rijen={[
        ["Warmteverlies", "Blijft voorlopig hoog", "Neemt af"],
        ["Benodigd vermogen", "Mogelijk een grotere warmtepomp", "Mogelijk een kleinere warmtepomp"],
        ["Aanschafkosten warmtepomp", "Mogelijk hoger", "Mogelijk lager"],
        ["Wooncomfort", "Koude plekken kunnen blijven bestaan", "Verbetert door het beperken van warmteverlies"],
        ["Energieverbruik", "Blijft relatief hoog door warmteverlies", "Neemt af door een lagere warmtevraag"],
      ]}
    />

    <ArtikelH2 id="hoe-goed-geisoleerd">Hoe goed moet je woning geïsoleerd zijn voor een warmtepomp?</ArtikelH2>
    <p>Het bouwjaar van je woning geeft vaak al een eerste indicatie. Een woning uit 1960 is oorspronkelijk anders geïsoleerd dan een woning uit 2005, maar misschien hebben de vorige bewoners de spouwmuur al laten isoleren, heb je zelf tijdens een verbouwing het dak geïsoleerd en is het oude glas inmiddels vervangen door HR++ glas. Je woning uit 1960 is dan misschien al beter voorbereid op een warmtepomp dan je in eerste instantie zou verwachten.</p>
    <p>RVO geeft voor volledig elektrisch verwarmen in bestaande woningen de volgende richtlijnen.</p>
    <Tabel
      bijschrift="Richtlijnen van RVO voor volledig elektrisch verwarmen in bestaande woningen"
      kop={["Onderdeel", "Richtlijn"]}
      breedtes={["36%", "64%"]}
      minBreedte={320}
      rijen={[
        [<Link key="dak" href="/maatregelen/dakisolatie" className={TEKSTLINK}>Dakisolatie</Link>, "Rc-waarde van 2,5 of meer (8 tot 12 centimeter isolatie)"],
        [<Link key="vloer" href="/maatregelen/vloerisolatie" className={TEKSTLINK}>Vloerisolatie</Link>, "Rc-waarde van 2,5 of meer (8 tot 12 centimeter isolatie)"],
        [<Link key="spouw" href="/maatregelen/spouwmuurisolatie" className={TEKSTLINK}>Buitenmuren</Link>, "Geïsoleerde spouwmuur"],
        [<Link key="glas" href="/maatregelen/isolatieglas" className={TEKSTLINK}>Beglazing</Link>, "HR++ glas"],
      ]}
    />
    <Bron>De Rc-waarde geeft aan hoe goed een constructie warmte tegenhoudt. Hoe hoger deze waarde, hoe beter de constructie isoleert. Bron: <ExterneLink href={RVO}>RVO</ExterneLink>, gecontroleerd op 22 juli 2025.</Bron>
    <p>Je hoeft zelf niet te weten welke isolatiewaarden jouw woning heeft. Tijdens een energiescan bekijken we bij Gijs wat er al aanwezig is, hoeveel warmte je woning nodig heeft en of je huidige radiatoren of <Link href="/maatregelen/vloerverwarming" className={TEKSTLINK}>vloerverwarming</Link> geschikt zijn. De combinatie van deze factoren bepaalt welke aanpassingen er eventueel nodig zijn.</p>
    <p>Lees ook: <Link href="/kennis/energielabel-verbeteren" className={TEKSTLINK}>Hoe verbeter je het energielabel van je woning?</Link></p>

    <ArtikelH2 id="hybride-bij-matige-isolatie">Is een hybride warmtepomp wel interessant bij matige isolatie?</ArtikelH2>
    <p>Is je woning inmiddels gedeeltelijk geïsoleerd, dan kan een <Link href={HYBRIDE_ARTIKEL} className={TEKSTLINK}>hybride warmtepomp</Link> interessant zijn. Een hybride warmtepomp werkt samen met je cv-ketel, die bijspringt wanneer de warmtepomp onvoldoende warmte kan leveren. Hierdoor kun je alvast besparen op je gasverbruik en ondertussen je woning verder isoleren. Volgens Milieu Centraal is voor een hybride warmtepomp geen goede isolatie nodig, maar haal je er wel meer uit als je ook beter isoleert.</p>
    <p>Wil je op termijn helemaal van het gas af, dan kan een <Link href={HYBRIDE_ARTIKEL + "#all-electric-ready"} className={TEKSTLINK}>all-electric-ready warmtepomp</Link> een passende tussenstap zijn. Deze werkt in eerste instantie samen met je cv-ketel en kan onder de juiste voorwaarden later zelfstandig je woning verwarmen. Bij de keuze voor je warmtepomp houden we daarom ook rekening met wat je de komende jaren nog aan je woning wilt veranderen.</p>
    <Bron>Bronnen: <ExterneLink href={MC_WARMTEPOMP}>Milieu Centraal over de warmtepomp</ExterneLink> en <ExterneLink href={MC_HYBRIDE}>over de hybride warmtepomp</ExterneLink>.</Bron>

    <ArtikelH2 id="zelf-testen">Kun je zelf testen of je woning klaar is voor een warmtepomp?</ArtikelH2>
    <p>Juist in de winter kun je daar al een eerste indruk van krijgen. Met je huidige cv-ketel kun je testen of je woning ook comfortabel warm blijft wanneer je met een lagere watertemperatuur verwarmt. Hiervoor verlaag je tijdens een koude winterperiode de temperatuur van het water dat vanuit je cv-ketel naar je radiatoren stroomt naar 50 graden. De temperatuur van je warme douche- en kraanwater laat je ongemoeid.</p>
    <p>Milieu Centraal adviseert deze test drie tot vijf dagen uit te voeren wanneer het ’s nachts ongeveer 5 graden vriest en het overdag rond het vriespunt is. Je kunt je bij Milieu Centraal aanmelden voor een seintje zodra het koud genoeg is. Zet in de kamers die je normaal verwarmt alle radiatoren helemaal open en laat bijverwarming uit. Houd de temperatuur op je thermostaat zoveel mogelijk gelijk, ook gedurende de nacht. Wordt het tijdens de test onaangenaam koud in huis? Dan kun je de test eerder stoppen. Zet na afloop je cv-ketel en thermostaat weer terug op de oorspronkelijke instellingen.</p>
    <Tabel
      bijschrift="Uitkomst van de verwarmingstest volgens Milieu Centraal"
      kop={["Uitkomst", "Wat betekent dit voor jouw woning?"]}
      breedtes={["38%", "62%"]}
      minBreedte={320}
      rijen={[
        ["Je huis blijft comfortabel warm", "Je woning is waarschijnlijk klaar voor een warmtepomp."],
        ["Je huis wordt niet comfortabel warm", "Je woning is waarschijnlijk nog niet klaar voor een volledig elektrische warmtepomp. Een hybride warmtepomp kan dan wel een goede tussenstap zijn."],
      ]}
    />
    <Bron>Bron: <ExterneLink href={MC_TEST}>Milieu Centraal over de verwarmingstest</ExterneLink>.</Bron>
    <p>Blijven alleen sommige kamers koud? Dan kan het aan de radiatoren in die kamers liggen of aan de isolatie rond die ruimtes. Bij Gijs helpen we je om te achterhalen waarom je woning onvoldoende warm wordt en welke maatregelen nodig zijn om jouw woning geschikt te maken voor een warmtepomp.</p>

    <ArtikelH2 id="drie-woningen">Wat zouden we bij deze drie woningen adviseren?</ArtikelH2>
    <WoningVoorbeelden items={VOORBEELDEN} />
    <p className="text-[15px] italic text-zinc-600">Dit zijn fictieve woningvoorbeelden en de foto’s zijn ter illustratie. Het uiteindelijke advies verschilt per woning.</p>

    <ArtikelH2 id="waar-geld-besteden">Waar kun je jouw geld het beste aan besteden?</ArtikelH2>
    <p>Misschien heb je interesse in een warmtepomp omdat je gasrekening ieder jaar tegenvalt. Maar wat als je met hetzelfde budget meer kunt besparen door eerst je dak, vloer of buitenmuren te isoleren? Of als je woning inmiddels al geschikt is voor een volledig elektrische warmtepomp, terwijl je zelf nog aan een hybride variant denkt?</p>
    <p>Bij Gijs helpen we je om die keuze te maken. Tijdens een gratis energiescan bekijken we je volledige woning, van de isolatie van je dak tot de radiatoren in je woonkamer. We kijken waar je warmte verliest, hoeveel energie je verbruikt en welke maatregelen jou het meeste opleveren. Daarbij houden we ook rekening met de beschikbare <Link href="/subsidiecheck" className={TEKSTLINK}>subsidies</Link> en je toekomstige verduurzamingsplannen.</p>
    <p>Of je nu eerst gaat isoleren, een <Link href="/maatregelen/warmtepomp" className={TEKSTLINK}>warmtepomp</Link> laat plaatsen of beide maatregelen combineert, Gijs helpt je van isolatie tot en met subsidie. Zo heb je één aanspreekpunt voor het verduurzamen van je woning en hoef je zelf geen technische expert te zijn.</p>

    <ArtikelCta
      slug={slug}
      titel="Vraag een gratis energiescan aan"
      regel="Wil je weten waar je met jouw woning het meeste kunt besparen? Thom of Naud kijkt graag met je mee welke maatregelen bij jouw woning passen. Samen maken we je huis fijner."
      knopTekst="Plan je energiescan via WhatsApp"
    />

    <ArtikelH2 id="veelgestelde-vragen">Veelgestelde vragen</ArtikelH2>
    <FAQAccordion items={FAQ} className="mt-5" />

    <BronnenLijst>
      <ApaBron auteur="E.ON Next" datum="2026, 30 januari" titel="My home isn’t insulated: can I still get a heat pump?" href={EON} />
      <ApaBron auteur="Milieu Centraal" datum="2026a, 14 oktober" titel="Warmtepomp: duurzaam elektrisch verwarmen" href={MC_WARMTEPOMP} />
      <ApaBron auteur="Milieu Centraal" datum="2026b, 12 november" titel="Hybride warmtepomp: minder aardgasverbruik" href={MC_HYBRIDE} />
      <ApaBron auteur="Milieu Centraal" datum="2026c, 8 december" titel="Verwarmingstest: is jouw huis klaar voor een warmtepomp?" href={MC_TEST} />
      <ApaBron auteur="Rijksdienst voor Ondernemend Nederland" datum="2025, 22 juli" titel="Warmtepomp" href={RVO} />
      <ApaBron auteur="Vlaamse overheid" datum="z.d." titel="Stap 1 - Isoleer uw woning" geraadpleegd="18 december 2026" href={VLAANDEREN} />
    </BronnenLijst>
  </>;
}
