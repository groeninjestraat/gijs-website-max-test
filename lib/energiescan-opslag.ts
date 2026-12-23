"use server";
import "server-only";

import { createClient } from "@supabase/supabase-js";
import { readScan, UUID } from "@/lib/scan-session";
import { slaWoningdossierOp } from "@/lib/woningdossier-opslag";
import { EMAIL, schrijfMetOntbrekendeKolommen } from "@/lib/opslag-hulp";
import { verstuurEnergiescanMail } from "@/lib/energiescan-mail";
import { stuurLeadDoor } from "@/lib/lead-doorsturen";
import { magDoorgaan } from "@/lib/rate-limit";
import { geldigTelefoonnummer } from "./telefoon";
import { isLokaleOmgeving, meldGeblokkeerd } from "@/lib/lokale-omgeving";
const TELEFOON_FOUT = "Vul een geldig telefoonnummer in, bijvoorbeeld 06 12345678.";

// Slaat de aanvraag voor een gratis energiescan op in public.energiescanaanvraag,
// gekoppeld aan het bestaande woningdossier via woningdossier_id (dezelfde
// uuid als scan.dossierId/woningdossier.id).
//
// Vereist SUPABASE_SECRET_KEY: deze tabel weigert, net als de andere
// kindtabellen, elke INSERT van de anon-sleutel (RLS-test bevestigd:
// "new row violates row-level security policy"). Zonder de secret key
// mislukt dit dus altijd stil — zie lib/woningdossier-opslag.ts voor
// dezelfde afweging.
//
// Het afronden van de scan (woningdossier.status = "afgerond") en het
// indienen van deze aanvraag zijn twee aparte gebeurtenissen: iemand kan
// het woningplan afronden zonder een aanvraag te doen. Daarom wordt het
// woningdossier hier altijd eerst bijgewerkt (met scan_afgerond = true),
// en pas daarna de aanvraag zelf weggeschreven.

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SECRET_KEY = process.env.SUPABASE_SECRET_KEY ?? "";
const OPSLAGFOUT = "De aanvraag kon niet worden opgeslagen. Bel of mail Gijs voor een echte afspraak.";

export async function verstuurEnergiescanAanvraag(ruweSessie: string, honeypot?: string): Promise<{ verstuurd: boolean; fout?: string; lokaal?: boolean }> {
  // Honeypot: "honeypot" is een veld dat voor mensen onzichtbaar is (zie WoningFlow.tsx) maar dat
  // formulier-bots vaak automatisch invullen. Gevuld = bot: doe alsof het gelukt is (geen hint
  // voor de bot dat hij geblokkeerd is), maar sla niets op.
  if (typeof honeypot === "string" && honeypot.trim()) return { verstuurd: true };
  if (!(await magDoorgaan("energiescan"))) return { verstuurd: false, fout: OPSLAGFOUT };

  // Nooit de browser vertrouwen: dezelfde validatie als in het formulier, opnieuw server-side.
  const s = readScan(ruweSessie);
  if (!s || !s.woningBevestigd || !UUID.test(s.dossierId)) return { verstuurd: false, fout: OPSLAGFOUT };

  const voornaam = s.name.trim(), achternaam = s.achternaam.trim();
  const naam = `${voornaam} ${achternaam}`.trim();
  const email = s.email.trim();
  const telefoon = s.telefoon.trim();
  // Voornaam, achternaam, e-mailadres en telefoonnummer zijn alle vier verplicht.
  if (!voornaam || !achternaam) return { verstuurd: false, fout: "Vul je voornaam en achternaam in." };
  if (!EMAIL.test(email)) return { verstuurd: false, fout: "Vul een geldig e-mailadres in." };
  if (!geldigTelefoonnummer(telefoon)) return { verstuurd: false, fout: TELEFOON_FOUT };
  // Lokaal: dezelfde validatie als hierboven, maar geen Supabase-rij, geen mail aan Gijs en geen
  // Teamleader-lead. De interface toont dan een lokale succesmelding (lokaal: true).
  if (await isLokaleOmgeving()) { meldGeblokkeerd("Energiescan-aanvraag (Supabase, interne mail, Teamleader)"); return { verstuurd: true, lokaal: true }; }
  if (!URL_ || !SECRET_KEY) { console.warn("[energiescanaanvraag] SUPABASE_SECRET_KEY ontbreekt; niets opgeslagen."); return { verstuurd: false, fout: OPSLAGFOUT }; }

  // Zorg dat het woningdossier (en de gekoppelde wensen/maatregelen) up-to-date en "afgerond" zijn
  // vóór de koppeling; twee losse gebeurtenissen die hier wel na elkaar gebeuren.
  const { opgeslagen } = await slaWoningdossierOp(ruweSessie, true);
  if (!opgeslagen) return { verstuurd: false, fout: OPSLAGFOUT };

  try {
    const db = createClient(URL_, SECRET_KEY, { auth: { persistSession: false } });
    const wijziging = s.advice ? s.wijzigToelichting.trim() : "";
    const error = await schrijfMetOntbrekendeKolommen({
      woningdossier_id: s.dossierId,
      naam,
      voornaam,
      achternaam,
      email: email || null,
      telefoon: telefoon || null,
      voorkeursmoment: s.voorkeursmoment || null,
      // Kolom uit supabase/migrations/20261030_whatsapp_toestemming.sql. Bestaat die nog niet,
      // dan slaat schrijfMetOntbrekendeKolommen de rest gewoon op (en staat het wel in de mail).
      whatsapp_toestemming: s.whatsappToestemming,
      wil_wijzigen: s.advice,
      wijzig_toelichting: wijziging || null,
      opmerking: s.opmerking.trim() || null,
      status: "nieuw",
    }, (r) => db.from("energiescanaanvraag").insert(r));
    if (error) { console.error("[energiescanaanvraag] opslaan mislukt:", error.message); return { verstuurd: false, fout: OPSLAGFOUT }; }

    // De aanvraag staat nu veilig in Supabase; dat is de bron van waarheid en
    // verandert niet meer. De interne mail is een extra stap erna: wachten we
    // hier bewust op (in plaats van "fire and forget"), zodat de server-
    // functie niet eindigt terwijl het versturen nog bezig is. Lukt de mail
    // niet, dan wordt dat alleen gelogd — de aanvraag blijft "verstuurd".
    await verstuurEnergiescanMail(s.dossierId, { whatsappToestemming: s.whatsappToestemming, aanwezig: s.aanwezig, warmteafgifte: s.warmteafgifte }).catch((e) => {
      console.error("[energiescanaanvraag] interne mail kon niet worden verstuurd:", e);
    });
    // Zelfde afweging voor Teamleader: doet alleen iets als LEAD_WEBHOOK_URL/-TOKEN gezet zijn.
    await stuurLeadDoor(s).catch((e) => {
      console.error("[energiescanaanvraag] doorsturen naar Teamleader mislukt:", e);
    });
    return { verstuurd: true };
  } catch (e) {
    console.error("[energiescanaanvraag] onverwachte fout:", e);
    return { verstuurd: false, fout: OPSLAGFOUT };
  }
}
