import Link from "next/link";
import { TEKSTLINK } from "@/components/regio/regio-template-styles";
import { ArtikelCta, ArtikelCtaTussen } from "@/components/kennis/ArtikelCta";
import { ApaBron, ArtikelH2, Bron, BronnenLijst, ExterneLink, Tabel } from "@/components/kennis/ArtikelOpmaak";
import { FAQAccordion, type FAQItem } from "@/components/measures/FAQAccordion";
import { Energiebalans, VerdelingZonnestroom } from "@/components/kennis/TerugleverVisuals";
import { TerugleverCalculator } from "@/components/kennis/TerugleverCalculator";

// Tekst van Max ("Wat gebeurt er met stroom die je zonnepanelen terugleveren?", aangeleverd 18 december 2026).
// Zijn formulering is aangehouden. Aangepast: "mag je gewogen gemiddelde" werd "mag jouw gewogen gemiddelde",
// een komma in de zin over de wasmachine, bedragen als "€ 17,50", en in de CTA's "kijkt bij je thuis" en
// "aan huis" vervangen door "kijkt graag met je mee" (huisregel). Bronnen gecontroleerd op 18 december 2026:
// - Milieu Centraal: zo'n 30 procent eigen verbruik (Verbruik zelf meer zonnestroom), van 30 naar 35 procent met
//   wasmachine, droger en vaatwasser op zonnestroom, netto "rond de 1,25 cent per kWh" bij een vast of variabel
//   contract (Zonnestroom zonder saldering), onbalans- en hogere inkoopkosten (Salderingsregeling).
// - Staatsblad 2025, 17: minimaal 50% "tot 1 januari 2030" bij een leverings- en terugleveringsovereenkomst bij
//   dezelfde partij; vergoeding gewogen over een maand niet negatief bij een kleine aansluiting.
// - Staatscourant 2026, 28208 en Rijksoverheid: terugleverkosten per kWh op de factuur vanaf 2027.
// - ACM ConsuWijzer: kosten over de totale teruglevering, afname en teruglevering rond 1 januari 2027 uitgesplitst,
//   contract kan alsnog recht op salderen geven, vast tarief: vergoeding niet wijzigen.
const MC_ZONDER = "https://www.milieucentraal.nl/energie-besparen/zonnepanelen/zonnestroom-als-de-saldering-stopt-dit-moet-je-weten/";
const MC_ZELF = "https://www.milieucentraal.nl/energie-besparen/zonnepanelen/verbruik-zelf-meer-zonnestroom/";
const MC_SALDEREN = "https://www.milieucentraal.nl/energie-besparen/zonnepanelen/salderingsregeling-voor-zonnepanelen/";
const RIJKSOVERHEID = "https://www.rijksoverheid.nl/themas/klimaat-milieu-en-natuur/energie-thuis/salderingsregeling";
const ACM_SALDEREN = "https://consument.acm.nl/elektriciteit-en-gas/duurzame-energie/wat-is-salderen";
const ACM_TERUGLEVEREN = "https://consument.acm.nl/elektriciteit-en-gas/duurzame-energie/teruglevering-van-elektriciteit";
const ACM_ONDERZOEK = "https://www.acm.nl/system/files/documents/onderzoek-naar-terugleverkosten-voor-zonnestroom.pdf";
const STAATSBLAD = "https://zoek.officielebekendmakingen.nl/stb-2025-17.html";
const STAATSCOURANT = "https://zoek.officielebekendmakingen.nl/stcrt-2026-28208.html";

const THUISBATTERIJ = "/kennis/salderen-stopt-2027-thuisbatterij";

const FAQ_3 = "Nee, ook zonder thuisbatterij kun je meer van je eigen zonnestroom gebruiken. Of het financieel interessant is om elektriciteit op te slaan, lees je in ons artikel Salderen stopt in 2027, dus een thuisbatterij kopen? Of toch niet?";
const FAQ_4 = "De wettelijke salderingsregeling stopt op 1 januari 2027, ook wanneer je energiecontract nog doorloopt. Je energieleverancier moet de afname en teruglevering vóór en vanaf deze datum afzonderlijk verwerken. Wel kunnen er in je contract aanvullende afspraken staan over het verrekenen van zonnestroom.";

const FAQ: FAQItem[] = [
  {
    question: "Kan ik mijn teruggeleverde zonnestroom in de winter gebruiken?",
    answer: "De elektriciteit die je in de zomer teruglevert, wordt niet voor jou bewaard. Vanaf 1 januari 2027 kun je deze elektriciteit ook niet meer via de wettelijke salderingsregeling verrekenen met je stroomverbruik in de winter.",
  },
  {
    question: "Betaal ik ook terugleverkosten als ik meer stroom verbruik dan ik opwek?",
    answer: "Ja, dat kan. Wanneer je energieleverancier terugleverkosten berekent op basis van je teruglevering, telt de totale hoeveelheid teruggeleverde elektriciteit mee. Ook wanneer je op jaarbasis meer elektriciteit afneemt dan teruglevert.",
  },
  {
    question: "Moet ik vanaf 2027 een thuisbatterij aanschaffen?",
    answer: FAQ_3,
    antwoord: <p>Nee, ook zonder thuisbatterij kun je meer van je eigen zonnestroom gebruiken. Of het financieel interessant is om elektriciteit op te slaan, lees je in ons artikel <Link href={THUISBATTERIJ} className={TEKSTLINK}>Salderen stopt in 2027, dus een thuisbatterij kopen? Of toch niet?</Link></p>,
  },
  {
    question: "Kan ik blijven salderen wanneer mijn energiecontract doorloopt tot na 1 januari 2027?",
    answer: FAQ_4,
    antwoord: <><p>{FAQ_4}</p><Bron>Bron: <ExterneLink href={ACM_SALDEREN}>ACM ConsuWijzer</ExterneLink>.</Bron></>,
  },
];

export function StroomTerugleverenInleiding({ className }: { className?: string }) {
  return (
    <p className={className}>
      Je zonnepanelen wekken op een zonnige middag volop elektriciteit op, terwijl je zelf aan het werk bent. Wanneer je
      &apos;s avonds thuiskomt, zet je de televisie aan, kook je op je inductieplaat en draai je nog even een wasje. Hoewel
      je overdag voldoende elektriciteit hebt opgewekt, koop je op dat moment toch weer stroom in bij je energieleverancier.
      Waar is jouw opgewekte stroom gebleven en wat krijg je daar eigenlijk voor terug?
    </p>
  );
}

export function StroomTerugleveren({ slug }: { slug: string }) {
  return <>
    <p>De stroom die je zonnepanelen opwekken en je zelf niet gebruikt of opslaat, lever je terug aan het openbare elektriciteitsnet. Andere huishoudens en bedrijven kunnen deze elektriciteit vervolgens gebruiken. Tot en met 31 december 2026 kun je deze stroom nog verrekenen met de elektriciteit die je op andere momenten afneemt. Vanaf 1 januari 2027 verandert dit en wordt het financieel steeds interessanter om meer van je eigen zonnestroom te gebruiken.</p>

    <ArtikelH2 id="buren">Kunnen je buren de stroom van jouw zonnepanelen gebruiken?</ArtikelH2>
    <p>Ja, wanneer je meer elektriciteit opwekt dan je zelf verbruikt, kunnen je buren gebruikmaken van de stroom die je teruglevert. Misschien staat bij hen op dat moment de wasmachine aan, draait de warmtepomp of wordt verderop in de straat een elektrische auto opgeladen. De elektriciteit die jij op dat moment over hebt, kan dus direct door iemand anders worden gebruikt.</p>
    <p>Ook wanneer je overdag aan het werk bent en er niemand thuis is, gebruik je een deel van je eigen opgewekte elektriciteit. Je koelkast en vriezer staan bijvoorbeeld de hele dag aan en ook je wifirouter verbruikt voortdurend stroom. Volgens Milieu Centraal gebruiken huishoudens gemiddeld ongeveer 30 procent van hun opgewekte zonnestroom direct zelf. De overige 70 procent leveren ze zonder opslag terug aan het elektriciteitsnet.</p>
    <Bron>Bron: <ExterneLink href={MC_ZELF}>Milieu Centraal</ExterneLink>.</Bron>
    <p>Stel dat je zonnepanelen jaarlijks 2.000 kilowattuur (kWh) elektriciteit opwekken. Bij een gemiddeld eigen verbruik van 30 procent ziet de verdeling er als volgt uit.</p>
    <VerdelingZonnestroom />
    <p>Benieuwd hoeveel zonnestroom je zelf gebruikt? Trek bij een woning zonder thuisbatterij de teruglevering op je energierekening af van de opbrengst in je zonnepanelenapp over dezelfde periode.</p>

    <ArtikelH2 id="s-avonds-betalen">Waarom moet je &apos;s avonds opnieuw betalen voor elektriciteit?</ArtikelH2>
    <p>De elektriciteit die je overdag teruglevert, wordt niet voor jou bewaard totdat je deze weer nodig hebt. Wanneer je &apos;s avonds thuiskomt en je zonnepanelen onvoldoende elektriciteit opwekken om te koken, televisie te kijken en een wasje te draaien, koop je het verschil opnieuw in bij je energieleverancier.</p>
    <p>Toch kan het op je energierekening lijken alsof je deze elektriciteit wel terugkrijgt. Dankzij de salderingsregeling mag je tot en met 31 december 2026 de hoeveelheid elektriciteit die je teruglevert wegstrepen tegen de elektriciteit die je op andere momenten afneemt. Hierdoor kun je zelfs de stroom die je tijdens een zonnige zomermaand teruglevert, verrekenen met de elektriciteit die je tijdens de wintermaanden nodig hebt.</p>
    <p>Vanaf 1 januari 2027 stopt de salderingsregeling. Je ontvangt dan een vergoeding voor de elektriciteit die je teruglevert, maar betaalt voor alle elektriciteit die je bij je energieleverancier inkoopt. Doordat je voor teruggeleverde elektriciteit doorgaans minder ontvangt dan je betaalt voor ingekochte elektriciteit, kan je energierekening stijgen zonder dat je ook maar één extra apparaat hebt aangezet.</p>
    <Bron>Bron: <ExterneLink href={RIJKSOVERHEID}>Rijksoverheid</ExterneLink>.</Bron>

    <ArtikelH2 id="vergoeding-2027">Hoeveel geld krijg je vanaf 2027 voor teruggeleverde stroom?</ArtikelH2>
    <p>Vanaf 1 januari 2027 ontvang je voor alle elektriciteit die je teruglevert een terugleververgoeding. Tot en met 31 december 2029 bedraagt deze vergoeding minimaal 50 procent van het kale leveringstarief wanneer je bij dezelfde energieleverancier stroom afneemt en teruglevert. Dit is de prijs die je voor elektriciteit betaalt zonder energiebelasting en btw.</p>
    <Bron>Bronnen: <ExterneLink href={STAATSBLAD}>Staatsblad 2025, 17</ExterneLink> en <ExterneLink href={ACM_TERUGLEVEREN}>ACM ConsuWijzer</ExterneLink>.</Bron>
    <p>Toch betekent dit niet dat je ook daadwerkelijk de helft van je stroomprijs terugkrijgt. Energieleveranciers kunnen namelijk tegelijkertijd kosten in rekening brengen voor het terugleveren van elektriciteit. Hoewel de begrippen terugleververgoeding en terugleverkosten behoorlijk op elkaar lijken, hebben ze een tegenovergesteld effect op je energierekening.</p>
    <Tabel
      bijschrift="Terugleververgoeding en terugleverkosten op je energierekening"
      kop={["Op je energierekening", "Wat betekent dit voor jou?"]}
      breedtes={["36%", "64%"]}
      rijen={[
        ["Terugleververgoeding", "Wat je ontvangt voor de stroom die je teruglevert."],
        ["Terugleverkosten", "Wat je betaalt voor het terugleveren van stroom."],
        ["Netto terugleververgoeding", "Wat je overhoudt nadat de terugleverkosten van de vergoeding zijn afgetrokken."],
      ]}
    />
    <p>Vanaf 1 januari 2027 moeten energieleveranciers op je factuur ook aangeven hoeveel terugleverkosten je per teruggeleverde kWh hebt betaald. Hierdoor kun je makkelijker achterhalen wat je daadwerkelijk aan teruglevering overhoudt.</p>
    <Bron>Bronnen: <ExterneLink href={RIJKSOVERHEID}>Rijksoverheid</ExterneLink> en <ExterneLink href={STAATSCOURANT}>Staatscourant 2026, 28208</ExterneLink>.</Bron>

    <ArtikelH2 id="wat-houd-je-over">Wat houd je daadwerkelijk over aan het terugleveren van stroom?</ArtikelH2>
    <p>Volgens Milieu Centraal houd je bij de meeste energieleveranciers met een vast of variabel energiecontract vanaf 2027 gemiddeld ongeveer 1,25 cent per teruggeleverde kWh over. Hoeveel je daadwerkelijk ontvangt, hangt af van de vergoeding en terugleverkosten die in jouw energiecontract staan. Bij sommige energieleveranciers kunnen de kosten zelfs hoger zijn dan de vergoeding.</p>
    <Bron>Bron: <ExterneLink href={MC_ZONDER}>Milieu Centraal</ExterneLink>, geraadpleegd op 18 december 2026.</Bron>
    <p>We pakken het eerdere voorbeeld er nog eens bij. Je zonnepanelen wekken jaarlijks 2.000 kWh elektriciteit op, waarvan je 600 kWh direct zelf gebruikt. Voor de overige 1.400 kWh ontvang je bij een netto terugleververgoeding van 1,25 cent per kWh jaarlijks € 17,50.</p>
    <TerugleverCalculator artikel={slug} />
    <p>Misschien valt het je tegen hoeveel je uiteindelijk overhoudt aan de elektriciteit die je teruglevert. Gelukkig is dit ook maar een deel van het financiële voordeel van je zonnepanelen. De 600 kWh die je in dit voorbeeld direct zelf gebruikt, hoef je namelijk helemaal niet in te kopen bij je energieleverancier. Juist daar kun je vanaf 2027 veel voordeel uit halen.</p>
    <ArtikelCtaTussen
      slug={slug}
      titel="Haal je al genoeg uit je zonnepanelen?"
      regel="Misschien kun je meer van je eigen zonnestroom gebruiken dan je denkt. Een adviseur van Gijs kijkt graag met je mee welke mogelijkheden je hebt om meer te besparen op je energierekening."
    />

    <ArtikelH2 id="terugleverkosten-meer-verbruik">Waarom betaal je terugleverkosten als je meer stroom verbruikt dan je opwekt?</ArtikelH2>
    <p>Je energieleverancier kan terugleverkosten berekenen over de totale hoeveelheid elektriciteit die je teruglevert, ook wanneer je op jaarbasis meer elektriciteit verbruikt dan je zonnepanelen opwekken.</p>
    <p>Stel dat je jaarlijks 2.500 kWh elektriciteit verbruikt en je zonnepanelen 2.000 kWh opwekken. Dan verwacht je misschien dat je helemaal geen terugleverkosten hoeft te betalen. Je verbruikt immers 500 kWh meer dan je zelf opwekt. Toch lever je in ons eerdere voorbeeld 1.400 kWh terug aan het elektriciteitsnet, omdat je slechts 600 kWh direct zelf gebruikt. Over die 1.400 kWh kan je energieleverancier terugleverkosten berekenen.</p>
    <p>Ook wanneer je minder elektriciteit opwekt dan je jaarlijks verbruikt, kan het dus financieel interessant zijn om meer van je eigen zonnestroom direct te gebruiken.</p>
    <Energiebalans />
    <Bron>Bron: <ExterneLink href={ACM_SALDEREN}>ACM ConsuWijzer</ExterneLink>.</Bron>

    <ArtikelH2 id="betalen-voor-eigen-stroom">Waarom moet je betalen voor stroom die je zelf opwekt?</ArtikelH2>
    <p>Energieleveranciers maken kosten voor het verwerken van de elektriciteit die je teruglevert. Op een zonnige middag wekken veel zonnepanelen tegelijkertijd elektriciteit op, terwijl er op dat moment relatief weinig vraag naar stroom kan zijn. In de avond, wanneer veel mensen thuiskomen, gaan koken en elektrische apparaten gebruiken, neemt de vraag naar elektriciteit juist toe.</p>
    <p>Daarnaast is het voor energieleveranciers lastig om vooraf precies te voorspellen hoeveel zonnestroom er wordt opgewekt. Wanneer er meer of minder elektriciteit beschikbaar is dan verwacht, ontstaan er extra kosten om vraag en aanbod op het elektriciteitsnet in evenwicht te houden. Een deel van deze kosten kunnen energieleveranciers aan je doorberekenen. Over de zonnestroom die je direct zelf gebruikt, betaal je geen terugleverkosten.</p>
    <Bron>Bronnen: <ExterneLink href={MC_SALDEREN}>Milieu Centraal</ExterneLink> en <ExterneLink href={ACM_ONDERZOEK}>ACM</ExterneLink>.</Bron>

    <ArtikelH2 id="negatieve-stroomprijzen">Moet je jouw zonnepanelen uitzetten bij negatieve stroomprijzen?</ArtikelH2>
    <p>Een negatieve stroomprijs betekent niet automatisch dat je geld bespaart door je zonnepanelen uit te schakelen. Dit hangt af van je energiecontract, hoeveel elektriciteit je op dat moment zelf gebruikt en hoeveel je teruglevert.</p>
    <p>Op een zonnige en winderige middag kan er zoveel elektriciteit worden opgewekt dat de prijs op de energiemarkt onder nul zakt. Heb je een dynamisch energiecontract, dan kan het voorkomen dat je op bepaalde momenten moet betalen voor het terugleveren van elektriciteit. Bij een vast of variabel energiecontract heeft een negatieve marktprijs doorgaans geen directe invloed op je afgesproken terugleververgoeding.</p>
    <p>Vanaf 1 januari 2027 mag jouw gewogen gemiddelde terugleververgoeding over een maand bij een kleine aansluiting niet negatief zijn. Eventuele terugleverkosten kunnen er wel voor zorgen dat je uiteindelijk meer betaalt dan je ontvangt.</p>
    <Bron>Bronnen: <ExterneLink href={STAATSBLAD}>Staatsblad 2025, 17</ExterneLink> en <ExterneLink href={ACM_TERUGLEVEREN}>ACM ConsuWijzer</ExterneLink>.</Bron>
    <p>Voordat je overweegt om je zonnepanelen uit te schakelen, is het daarom interessant om te kijken hoeveel elektriciteit je op dat moment zelf kunt gebruiken. Misschien moet je elektrische auto nog worden opgeladen of staat er nog een volle vaatwasser klaar. Wanneer je jouw zonnepanelen uitschakelt, kun je ook geen gebruik meer maken van de elektriciteit die ze op dat moment hadden kunnen opwekken.</p>

    <ArtikelH2 id="minder-terugleveren">Hoe kun je minder stroom terugleveren en meer besparen?</ArtikelH2>
    <p>Door een deel van je elektriciteitsverbruik te verplaatsen naar momenten waarop je zonnepanelen stroom opwekken, hoef je minder elektriciteit in te kopen en lever je tegelijkertijd minder terug. Volgens Milieu Centraal kun je alleen al door je wasmachine, droger en vaatwasser zoveel mogelijk op zonnestroom te laten draaien, het aandeel direct gebruikte zonnestroom verhogen van ongeveer 30 naar 35 procent.</p>
    <Bron>Bron: <ExterneLink href={MC_ZELF}>Milieu Centraal</ExterneLink>.</Bron>
    <p>In ons eerdere voorbeeld betekent dit dat je jaarlijks 100 kWh extra van je eigen zonnestroom gebruikt. Heb je daarnaast een elektrische auto of een <Link href="/kennis/warmtepomp-op-zonnepanelen" className={TEKSTLINK}>warmtepomp</Link>, dan zijn er mogelijk nog meer manieren om je eigen zonnestroom te benutten. Daarvoor hoef je ook niet direct te investeren in een <Link href={THUISBATTERIJ} className={TEKSTLINK}>thuisbatterij</Link> of nieuwe huishoudelijke apparaten.</p>
    <p>Lees ook: <Link href="/kennis/slimme-apparaten-na-salderen" className={TEKSTLINK}>Wat betekenen slimme apparaten voor jou als het salderen stopt?</Link></p>

    <ArtikelH2 id="meeste-uit-zonnepanelen">Hoe haal je het meeste uit jouw zonnepanelen?</ArtikelH2>
    <p>Hoeveel je met zonnepanelen kunt besparen, hangt steeds meer af van hoeveel elektriciteit je zelf gebruikt op het moment dat je deze opwekt. Misschien heb je al zonnepanelen en wil je weten hoe je kunt voorkomen dat je straks veel elektriciteit teruglevert voor een relatief lage vergoeding. Of je overweegt om zonnepanelen aan te schaffen, maar twijfelt vanwege het verdwijnen van de salderingsregeling of je <Link href="/kennis/zonnepanelen-rendabel-zonder-salderen" className={TEKSTLINK}>de investering nog wel terugverdient</Link>.</p>
    <p>Tijdens een gratis energiescan bekijken we bij Gijs hoeveel elektriciteit je momenteel verbruikt, <Link href="/kennis/hoeveel-stroom-leveren-zonnepanelen-op" className={TEKSTLINK}>wat je met zonnepanelen kunt opwekken</Link> en welke mogelijkheden er zijn om meer van je eigen zonnestroom te gebruiken. Daarbij kijken we ook naar je toekomstige verduurzamingsplannen. Ben je bijvoorbeeld van plan om een warmtepomp aan te schaffen of elektrisch te gaan rijden? Dan houden we daar bij ons advies al rekening mee.</p>
    <p>Kies je voor <Link href="/maatregelen/zonnepanelen" className={TEKSTLINK}>zonnepanelen</Link>, dan verzorgen we ook de installatie. Blijkt dat je op dit moment meer kunt besparen door je woning beter te isoleren of een <Link href="/maatregelen/warmtepomp" className={TEKSTLINK}>warmtepomp</Link> te laten plaatsen? Dan helpen we je daar ook bij. Zo weet je vooraf waarin je jouw geld het beste kunt investeren en heb je van advies tot uitvoering één aanspreekpunt.</p>

    <ArtikelCta
      slug={slug}
      titel="Vraag een gratis energiescan aan"
      regel="Wil je weten hoeveel je met zonnepanelen kunt besparen, ook wanneer de salderingsregeling stopt? Een adviseur van Gijs kijkt graag met je mee welke mogelijkheden je hebt. Samen maken we je huis fijner."
    />

    <ArtikelH2 id="veelgestelde-vragen">Veelgestelde vragen</ArtikelH2>
    <FAQAccordion items={FAQ} className="mt-5" />

    <BronnenLijst>
      <ApaBron auteur="ACM ConsuWijzer" datum="z.d.-a" titel="Energie opwekken en terugleveren" geraadpleegd="18 december 2026" href={ACM_TERUGLEVEREN} />
      <ApaBron auteur="ACM ConsuWijzer" datum="z.d.-b" titel="Salderen en terugleveren" geraadpleegd="18 december 2026" href={ACM_SALDEREN} />
      <ApaBron auteur="Autoriteit Consument & Markt" datum="2025" titel="Terugleverkosten onder de loep" toevoeging="[Onderzoeksrapport]" href={ACM_ONDERZOEK} />
      <ApaBron auteur="Milieu Centraal" datum="2026a, 5 november" titel="Salderingsregeling voor zonnepanelen" href={MC_SALDEREN} />
      <ApaBron auteur="Milieu Centraal" datum="2026b, 9 november" titel="Verbruik zelf meer zonnestroom" href={MC_ZELF} />
      <ApaBron auteur="Milieu Centraal" datum="2026c, 23 november" titel="Zonnestroom zonder saldering: dit moet je weten" href={MC_ZONDER} />
      <ApaBron auteur="Ministerie van Klimaat en Groene Groei" datum="2025, 29 januari" titel="Wet van 18 december 2024 tot wijziging van enkele wetten ter uitvoering van de beëindiging van de salderingsregeling voor elektriciteit en enkele technische wijzigingen" toevoeging="(Staatsblad 2025, 17)" href={STAATSBLAD} />
      <ApaBron auteur="Ministerie van Klimaat en Groene Groei" datum="2026, 1 september" titel="Regeling van de Minister van Klimaat en Groene Groei van 9 augustus 2026, nr. WJZ/106158659, tot wijziging van de Energieregeling in verband met presenteren en factureren terugleverkosten en tot wijziging van de Regeling garanties van oorsprong" toevoeging="(Staatscourant 2026, 28208)" href={STAATSCOURANT} />
      <ApaBron auteur="Rijksoverheid" datum="z.d." titel="Salderingsregeling stopt in 2027" geraadpleegd="18 december 2026" href={RIJKSOVERHEID} />
    </BronnenLijst>
  </>;
}
