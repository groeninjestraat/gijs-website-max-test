// Kerstsluiting 2026 (Max, 18-12-2026). Gedeeld door components/Feestdagen.tsx (client) en
// app/layout.tsx (server), die het script vóór het tekenen uitvoert. Na 3 januari 2027 mag dit
// allemaal weg: grep op "feestdagen" (bestanden, CSS in globals.css, afbeelding in public/images/feestdagen).
export const FEESTDAGEN_VANAF = "2026-12-10";
export const FEESTDAGEN_TOT_EN_MET = "2027-01-03";
/** localStorage-sleutels per wegklikbare melding; de waarde "weg" betekent weggeklikt. */
export const FEESTDAGEN_SLEUTELS = { balk: "gijs-feestdagen-2026-balk", kaart: "gijs-feestdagen-2026-kaart" } as const;

/**
 * Draait in <body> vóór de pagina getekend wordt. Zet op <html> data-feestdagen="uit" buiten de
 * periode en data-feestdagen-balk / data-feestdagen-kaart="weg" als die zijn weggeklikt; CSS in globals.css verbergt
 * de meldingen dan meteen, zodat er niets verspringt in de statische HTML.
 */
export const FEESTDAGEN_SCRIPT =
  `(function(){try{var h=document.documentElement;` +
  `var d=new Date().toLocaleDateString("sv-SE",{timeZone:"Europe/Amsterdam"});` +
  `if(d<"${FEESTDAGEN_VANAF}"||d>"${FEESTDAGEN_TOT_EN_MET}")h.setAttribute("data-feestdagen","uit");` +
  Object.entries(FEESTDAGEN_SLEUTELS)
    .map(([naam, sleutel]) => `if(localStorage.getItem("${sleutel}")==="weg")h.setAttribute("data-feestdagen-${naam}","weg");`)
    .join("") +
  `}catch(e){}})()`;
