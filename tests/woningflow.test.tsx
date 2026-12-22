// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { leegAanwezig } from "@/lib/aanwezigheid";
import { freshScan, SCAN_KEY, STAP, type ScanSession } from "@/lib/scan-session";

const { verstuur, zichtbaar } = vi.hoisted(() => ({ verstuur: vi.fn(), zichtbaar: { ids: [] as string[] } }));
vi.mock("@/components/woning/HouseViewer", async () => ({
  ...(await vi.importActual<object>("@/components/woning/scan-camera")),
  HouseViewer: ({ selectedMeasureIds }: { selectedMeasureIds: string[] }) => { zichtbaar.ids = selectedMeasureIds; return null; },
}));
vi.mock("@/lib/energiescan-opslag", () => ({ verstuurEnergiescanAanvraag: verstuur }));
vi.mock("@/lib/woningdossier-opslag", () => ({ slaWoningdossierOp: async () => ({ opgeslagen: true }), ontgrendelWoningplan: vi.fn() }));
vi.mock("@/app/subsidiecheck/actions", () => ({ zoekSubsidies: async () => ({ status: "geen" }) }));
vi.mock("@/components/subsidie/RegelingenInScan", () => ({ RegelingenInScan: () => null }));
vi.mock("@/components/reviews/GoogleScore", () => ({ GoogleScore: () => null }));
vi.mock("@/components/woning/StapBevestigen", () => ({ StapBevestigen: () => null }));
vi.mock("next/image", () => ({ default: () => null }));

const { WoningFlow } = await import("@/components/woning/WoningFlow");
const { WoningDraftProvider } = await import("@/components/woning/WoningDraftProvider");

const start = (p: Partial<ScanSession> = {}) => {
  sessionStorage.setItem(SCAN_KEY, JSON.stringify({ ...freshScan("1234 AB", "1", "tussenwoning"), woningBevestigd: true, bouwjaar: "1965", step: STAP.gegevens, reached: STAP.gegevens, elektriciteitsverbruik: "2500", gasverbruik: "1200", ...p }));
  render(<WoningDraftProvider><WoningFlow initialPostcode="" initialHuisnummer="" /></WoningDraftProvider>);
};
const vraag = (naam: string) => screen.getByRole("radiogroup", { name: naam });
const kies = (naam: string, antwoord: string) => fireEvent.click(within(vraag(naam)).getByRole("radio", { name: antwoord }));
const klik = (naam: string | RegExp) => fireEvent.click(screen.getByRole("button", { name: naam }));
const vink = (naam: RegExp) => fireEvent.click(within(screen.getByRole("tabpanel")).getByRole("checkbox", { name: naam }));
const tab = () => screen.getByRole("tab", { selected: true }).textContent;
const isolatie = (antwoord: string) => ["Dakisolatie", "Spouwmuurisolatie", "Isolatieglas en kozijnen", "Vloer- of bodemisolatie"].forEach(n => kies(n, antwoord));
// De kansen in deel 4 zijn gewone selectievakjes; de rijen in de tabs zijn knoppen met role=checkbox.
const kans = (naam: string) => [...document.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')].find(i => i.closest("label")?.textContent?.startsWith(naam))!;

beforeEach(() => { sessionStorage.clear(); verstuur.mockReset(); Element.prototype.scrollIntoView = vi.fn(); });
afterEach(cleanup);

describe("stap 2: niets overslaan", () => {
  it("'Volgende' meldt het ontbrekende antwoord bij de vraag en zet daar de focus", async () => {
    start();
    kies("Dakisolatie", "Ja");
    klik(/^Volgende: installaties/);
    expect(tab()).toContain("Isolatie");
    expect(vraag("Dakisolatie").getAttribute("aria-invalid")).toBeNull();
    expect(vraag("Spouwmuurisolatie").getAttribute("aria-invalid")).toBe("true");
    await waitFor(() => expect(vraag("Spouwmuurisolatie").contains(document.activeElement)).toBe(true));
  });

  it("'Bekijk mijn woningrapport' opent de juiste tab en laat pas door als alles beantwoord is", async () => {
    start();
    isolatie("Nee");
    klik(/^Bekijk mijn woningrapport/);
    expect(tab()).toContain("Installaties");
    expect(screen.getByText(/kies "Geen van deze"/)).toBeTruthy();
    await waitFor(() => expect(screen.getByRole("tabpanel").contains(document.activeElement)).toBe(true));
    vink(/^Geen van deze/);
    expect(screen.queryByText(/kies "Geen van deze"/)).toBeNull();
    klik(/^Bekijk mijn woningrapport/);
    expect(tab()).toContain("Warmteafgifte");
    vink(/^Ik weet het niet precies/);
    klik(/^Bekijk mijn woningrapport/);
    expect(screen.getByText("Wat levert verduurzamen jou op?")).toBeTruthy();
  });

  it("de hoofdknop loopt door de tabs en is een echte primaire knop over de volle breedte", async () => {
    start();
    isolatie("Weet ik niet");
    const knop = screen.getByRole("button", { name: /^Volgende: installaties/ });
    expect(knop.className).toContain("gijs-btn--primary");
    expect(knop.className).toContain("gijs-btn--block");
    fireEvent.click(knop);
    expect(tab()).toContain("Installaties");
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("tab", { selected: true })));
    vink(/^Zonnepanelen/);
    klik(/^Volgende: warmteafgifte/);
    expect(tab()).toContain("Warmteafgifte");
  });
});

describe("stap 2: kansen en woning", () => {
  it("vinkt nee en deels vooraf aan, en respecteert een eigen keuze", () => {
    start();
    isolatie("Nee");
    kies("Dakisolatie", "Ja");
    kies("Vloer- of bodemisolatie", "Deels");
    expect(kans("Dakisolatie")).toBeUndefined();
    expect(kans("Spouwmuurisolatie").checked).toBe(true);
    expect(kans("Vloer- of bodemisolatie").checked).toBe(true);
    expect(kans("Zonnepanelen").checked).toBe(false);
    fireEvent.click(kans("Spouwmuurisolatie"));
    kies("Spouwmuurisolatie", "Deels");
    expect(kans("Spouwmuurisolatie").checked).toBe(false);
  });
  it("de woning toont wat er (deels) is, niet wat vooraf is aangevinkt", () => {
    start();
    isolatie("Nee");
    expect(zichtbaar.ids).toEqual([]);
    kies("Dakisolatie", "Deels");
    expect(zichtbaar.ids).toEqual(["dakisolatie"]);
  });
});

describe("stap 3: energiescan plannen", () => {
  it("toont na het versturen WhatsApp als hoofdactie, zonder persoonsgegevens in de link", async () => {
    verstuur.mockResolvedValue({ verstuurd: true });
    const nee = Object.fromEntries(Object.keys(leegAanwezig()).map(id => [id, "nee"])) as ScanSession["aanwezig"];
    start({ step: STAP.plan, reached: STAP.plan, aanwezig: nee, warmteafgifte: ["Anders"], name: "Test", achternaam: "Persoon", email: "test@example.com", telefoon: "0612345678" });
    expect(screen.queryByRole("link", { name: "Plan mijn energiescan via WhatsApp" })).toBeNull();
    expect(document.body.textContent).not.toMatch(/Thom of Naud belt/);
    klik(/^Bekijk wat het kost en oplevert/);
    const link = await screen.findByRole("link", { name: "Plan mijn energiescan via WhatsApp" });
    expect(decodeURIComponent(link.getAttribute("href")!)).toBe("https://wa.me/31742340777?text=Ik wil graag een gratis energiescan plannen via de website van Gijs");
    expect(screen.getByText(/Gijs komt bij je langs om de mogelijkheden en de prijs te bespreken/)).toBeTruthy();
    expect(document.querySelectorAll('a[href^="tel:"]')).toHaveLength(1);
    expect(JSON.parse(verstuur.mock.calls[0][0]).aanwezig.dakisolatie).toBe("nee");
  });
});
