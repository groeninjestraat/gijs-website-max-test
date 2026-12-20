// Meta description voor de generieke plaatspagina's (app/regio/[provincie]/[gemeente]/[plaats]).
// Doel: 150-160 tekens (Rampify/SEO-scan meldde 816 plaatspagina's met 103-119 tekens).
// De oorspronkelijke zin blijft ongewijzigd; er komt alleen een korte, feitelijke aanvulling achter
// (de gratis energiescan staat zo ook op de homepage). Per pagina wordt de langste variant gekozen
// die nog binnen 160 tekens past, zodat lange plaats- of gemeentenamen niet worden afgekapt.

// Gemeenten met een lopende SEO-meting in het Gijs-dashboard (t/m ~25-12-2026): niet aanraken,
// dus hun beschrijving blijft precies zoals hij was.
const GEMEENTEN_MET_LOPENDE_METING = new Set(["zeewolde", "lelystad"]);

const MAX_LENGTE = 160;

const AANVULLINGEN = [
  " Vraag een gratis energiescan aan.",
  " Vraag nu een gratis energiescan aan.",
  " Vraag een gratis en vrijblijvende energiescan aan.",
  " Vraag vrijblijvend een gratis energiescan aan.",
  " Vraag vrijblijvend een gratis energiescan aan voor advies.",
  " Vraag vrijblijvend een gratis energiescan aan en krijg advies.",
  " Vraag vrijblijvend een gratis energiescan aan en ontvang advies op maat.",
].sort((x, y) => x.length - y.length);

export function plaatsBeschrijving(plaatsNaam: string, gemeenteNaam: string, gemeenteSlug: string): string {
  // Eén vermelding van de gemeentenaam (niet twee): de algemene "isoleren in {gemeente}"-zoekintentie
  // hoort bij de gemeentepagina zelf. Deze pagina draait om {plaatsNaam}, met een verwijzing naar de
  // gemeentepagina voor de bredere informatie (subsidies, overige wijken).
  const basis = `Woning isoleren in ${plaatsNaam}? Bekijk de isolatiemaatregelen en de subsidies die gelden in de gemeente ${gemeenteNaam}.`;
  if (GEMEENTEN_MET_LOPENDE_METING.has(gemeenteSlug)) return basis;
  let gekozen = basis;
  for (const aanvulling of AANVULLINGEN) {
    const kandidaat = basis + aanvulling;
    if (kandidaat.length <= MAX_LENGTE) gekozen = kandidaat;
  }
  return gekozen;
}
