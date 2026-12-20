"use client";

import { useEffect } from "react";
import { useConsent } from "./ConsentProvider";
import { useMeetomgeving } from "@/lib/consent/meetomgeving";

// Rampify (SEO- en zichtbaarheidsmeting). Het script is zelf cookieloos, maar de site hangt
// ook cookieloze meettools (Vercel Analytics) bewust achter de toestemming voor "Statistieken";
// Rampify volgt dezelfde, voorzichtigste lijn: pas laden na toestemming en alleen op het echte
// domein (niet lokaal, niet op previews, niet in interne browsers, zie lib/consent/meetomgeving.ts).
// Gevolg: bezoekers die geen statistiekentoestemming geven worden door Rampify niet geteld.
// Wil je dat het script altijd laadt (het is cookieloos), haal dan hier de toestemmingscheck weg.
// De site-id is publiek (staat in elke pagina-broncode) en dus geen geheim.
const RAMPIFY_SITE_ID = "dc847568-cd60-4183-98da-053c9986ba15";
const RAMPIFY_SRC = "https://www.rampify.dev/tracker.js";

export function RampifyTrackerLoader() {
  const { statistics } = useConsent();
  const { meten } = useMeetomgeving();

  useEffect(() => {
    if (!meten || !statistics || typeof document === "undefined") return;
    if (document.querySelector(`script[src="${RAMPIFY_SRC}"]`)) return;
    const script = document.createElement("script");
    script.defer = true;
    script.src = RAMPIFY_SRC;
    script.setAttribute("data-site-id", RAMPIFY_SITE_ID);
    document.head.appendChild(script);
  }, [statistics, meten]);

  return null;
}
