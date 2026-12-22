// De aanvraag van begin tot eind op de server, met Supabase, Resend en de Make-webhook nagebootst: er gaat niets echt weg.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { leegAanwezig } from "@/lib/aanwezigheid";
import { werkScanBij } from "@/lib/scan-kansen";
import { freshScan, type ScanSession } from "@/lib/scan-session";

const { rijen, mails, webhook } = vi.hoisted(() => {
  Object.assign(process.env, {
    NEXT_PUBLIC_SUPABASE_URL: "https://supabase.test", SUPABASE_SECRET_KEY: "nep", RESEND_API_KEY: "nep",
    ENERGIESCAN_EMAIL_TO: "intern@example.com", ENERGIESCAN_EMAIL_FROM: "site@example.com",
    LEAD_WEBHOOK_URL: "https://make.test/hook", LEAD_WEBHOOK_TOKEN: "nep",
  });
  return { rijen: [] as { tabel: string; rij: unknown }[], mails: [] as { html: string; text: string }[], webhook: vi.fn() };
});
vi.mock("next/headers", () => ({ headers: async () => new Headers({ host: "www.example.com" }) }));
vi.mock("@/lib/rate-limit", () => ({ magDoorgaan: async () => true }));
vi.mock("resend", () => ({ Resend: class { emails = { send: async (m: { html: string; text: string }) => { mails.push(m); return { error: null }; } }; } }));
vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    from: (tabel: string) => {
      const schrijf = async (rij: unknown) => { rijen.push({ tabel, rij }); return { error: null }; };
      return {
        insert: schrijf, upsert: schrijf,
        delete: () => ({ eq: async () => ({ error: null }) }),
        select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { postcode: "1234 AB", huisnummer: "1", bestaande_maatregelen: "dakisolatie" }, error: null }) }) }),
      };
    },
  }),
}));

const { verstuurEnergiescanAanvraag } = await import("@/lib/energiescan-opslag");

const scan = (p: Partial<ScanSession> = {}) => werkScanBij({
  ...freshScan("1234 AB", "1", "tussenwoning"), woningBevestigd: true, bouwjaar: "1965", step: 2, reached: 2,
  dossierId: "00000000-0000-4000-8000-000000000000", name: "Test", achternaam: "Persoon", email: "test@example.com", telefoon: "0612345678",
  aanwezig: { ...leegAanwezig(), dakisolatie: "ja", gevelisolatie: "deels", "glas-kozijnen": "nee", vloerisolatie: "onbekend", zonnepanelen: "nee", warmtepomp: "nee", thuisbatterij: "nee", vloerverwarming: "nee" },
  warmteafgifte: ["Normale radiatoren (hoge temperatuur)"], kansKeuzes: { thuisbatterij: false }, scanAfgerond: true, ...p,
});
const waarden = (tabel: string) => rijen.filter(r => r.tabel === tabel).flatMap(r => r.rij as { maatregel_id: string }[]).map(r => r.maatregel_id).toSorted();

beforeEach(() => {
  rijen.length = 0; mails.length = 0;
  webhook.mockReset().mockResolvedValue(new Response("ok"));
  vi.stubGlobal("fetch", webhook);
});

describe("aanvraag versturen", () => {
  it("bewaart de status per onderdeel en laat bestaande velden hun betekenis houden", async () => {
    expect(await verstuurEnergiescanAanvraag(JSON.stringify(scan()))).toEqual({ verstuurd: true });
    const dossier = rijen.find(r => r.tabel === "woningdossier")!.rij as { bestaande_maatregelen: string; woningkenmerken: { aanwezig: unknown } };
    expect(dossier.bestaande_maatregelen).toBe("dakisolatie");
    expect(dossier.woningkenmerken.aanwezig).toMatchObject({ dakisolatie: "ja", gevelisolatie: "deels", "glas-kozijnen": "nee", vloerisolatie: "onbekend" });
    expect(waarden("bestaande_maatregelen")).toEqual(["dakisolatie"]);
    expect(waarden("gekozen_maatregelen")).toEqual(["gevelisolatie", "glas-kozijnen", "vloerverwarming", "warmtepomp", "zonnepanelen"]);
  });

  it("stuurt Make precies dezelfde velden, met de status in de bestaande notitie", async () => {
    await verstuurEnergiescanAanvraag(JSON.stringify(scan()));
    expect(webhook).toHaveBeenCalledTimes(1);
    const payload = JSON.parse(webhook.mock.calls[0][1].body);
    expect(Object.keys(payload).toSorted()).toEqual(["contactNieuwJson", "contactZoekJson", "dealNotitieJson", "dealTitelJson", "onderdeel", "token", "whatsappToestemming"]);
    const notitie = JSON.parse(payload.dealNotitieJson);
    expect(notitie).toContain("- Spouwmuurisolatie: Deels");
    expect(notitie).toContain("Controleren bij de scan (klant weet het niet): Vloer- of bodemisolatie");
  });

  it("zet de status ook in de interne mail", async () => {
    await verstuurEnergiescanAanvraag(JSON.stringify(scan()));
    expect(mails).toHaveLength(1);
    for (const inhoud of [mails[0].html, mails[0].text]) {
      expect(inhoud).toContain("Status per onderdeel");
      expect(inhoud).toContain("Isolatieglas en kozijnen: Nee");
      expect(inhoud).toContain("Controleren bij de scan");
    }
  });

  it("weigert een aanvraag in het oude formaat niet (pagina stond nog open bij een nieuwe versie)", async () => {
    const oud: Record<string, unknown> = { ...scan() };
    delete oud.aanwezig; delete oud.kansKeuzes;
    expect((await verstuurEnergiescanAanvraag(JSON.stringify(oud))).verstuurd).toBe(true);
    const notitie = JSON.parse(JSON.parse(webhook.mock.calls[0][1].body).dealNotitieJson);
    expect(notitie).toContain("- Dakisolatie: Ja");
    expect(notitie).toContain("- Spouwmuurisolatie: Weet ik niet"); // oude vlag "ik weet het niet precies" stond aan
  });
});
