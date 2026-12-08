import { test, expect, type Locator, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { initialState, stateSchema, type State } from "../../src/features/prototype/model";
import {
  composeApplicationText,
  type ProjectDescription,
} from "../../src/features/prototype/project-description";
import { STORAGE_KEY } from "../../src/features/prototype/storage";
import { readFile } from "node:fs/promises";
async function choose(page: Page, name: string) {
  await page.goto("/#/auth/sign-in");
  await page.getByRole("button", { name: `Wejdź jako ${name}`, exact: true }).click();
}
const project: ProjectDescription = {
  context: "Sklep internetowy z częściami rowerowymi, klienci nie znajdowali produktów",
  companySize: "21_200",
  duration: "3_6m",
  teamSize: "2_5",
  ownWork: "Napisanie kodu indeksowania i zestawu testów",
  role: "member",
  ownership: "Sposób indeksowania był moją decyzją, zakres ustalał lider",
  effectTypes: ["quality"],
  effect: "18% wyszukiwań bez wyniku → 7%",
};
const projectText = composeApplicationText(project);
function approval(scope: Page | Locator) {
  return scope.getByRole("checkbox", { name: "Zatwierdzam treść i przesłanie aplikacji" });
}
async function fillProject(scope: Page | Locator) {
  await scope
    .getByRole("textbox", { name: "Czego dotyczył projekt lub inicjatywa?", exact: true })
    .fill(project.context);
  await scope.getByRole("radio", { name: "21–200", exact: true }).check();
  await scope.getByRole("radio", { name: "3–6 mies.", exact: true }).check();
  await scope.getByRole("radio", { name: "2–5", exact: true }).check();
  await scope
    .getByRole("textbox", { name: "Co było Twoją własną pracą?", exact: true })
    .fill(project.ownWork);
  await scope.getByRole("radio", { name: "Jedna z kilku osób w zespole", exact: true }).check();
  await scope.getByLabel("Co było Twoją decyzją, a co decyzją innych?").fill(project.ownership);
  await scope.getByRole("checkbox", { name: "jakość", exact: true }).check();
  await scope.getByLabel("Opisz, co się zmieniło").fill(project.effect!);
}
async function application(page: Page) {
  await choose(page, "Anna Kowalska");
  await page.goto("/#/aplikuj/ai-product-manager");
  await fillProject(page);
  await approval(page).check();
  await page.getByRole("button", { name: "Wyślij aplikację", exact: true }).click();
}

for (const [name, filename] of [
  ["Anna Kowalska", "anna-kowalska-cv-v1.pdf"],
  ["Marek Nowak", "marek-nowak-cv-v1.pdf"],
]) {
  test(`${name} has the same local PDF in profile, application and employer detail`, async ({
    page,
  }) => {
    const external: string[] = [];
    page.on("request", (request) => {
      if (!request.url().startsWith("http://127.0.0.1:3106")) external.push(request.url());
    });
    await choose(page, name);
    await page.goto("/#/app/profil");
    const downloadLink = page.getByRole("link", { name: "Pobierz CV (PDF)", exact: true });
    const href = await downloadLink.getAttribute("href");
    const response = await page.request.get(href!);
    expect(response.ok()).toBe(true);
    expect(response.headers()["content-type"]).toContain("application/pdf");
    const bytes = await response.body();
    expect(bytes.subarray(0, 5).toString()).toBe("%PDF-");
    const downloaded = page.waitForEvent("download");
    await downloadLink.focus();
    await page.keyboard.press("Enter");
    const download = await downloaded;
    expect(download.suggestedFilename()).toBe(filename);
    expect(await readFile((await download.path())!)).toEqual(bytes);
    await page.getByLabel("Imię i nazwisko").fill(`Zmieniony profil ${name}`);
    await page.getByRole("button", { name: "Zapisz profil", exact: true }).click();
    await page.reload();
    await expect(downloadLink).toHaveAttribute("href", href!);
    await page.setViewportSize({ width: 375, height: 812 });
    await expect(downloadLink).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page.screenshot({ path: `artifacts/${filename}-mobile.png`, fullPage: true });
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto("/#/aplikuj/ai-operations-specialist");
    await expect(downloadLink).toHaveAttribute("href", href!);
    await expect(page.getByRole("link", { name: "Otwórz CV (PDF)", exact: false })).toHaveAttribute(
      "target",
      "_blank",
    );
    await fillProject(page);
    await approval(page).check();
    await page.getByRole("button", { name: "Wyślij aplikację", exact: true }).click();
    await page.getByRole("link", { name: "AI Operations Specialist", exact: true }).click();
    await page.getByRole("tab", { name: "CV", exact: true }).click();
    await expect(downloadLink).toHaveAttribute("href", href!);
    const id = page.url().split("/").pop();
    await choose(page, "Karolina Wiśniewska");
    await page.goto(`/#/app/kandydaci/${id}`);
    await page.reload();
    await expect(downloadLink).toHaveCount(0);
    await page.getByRole("tab", { name: "CV", exact: true }).click();
    await expect(downloadLink).toHaveAttribute("href", href!);
    await page.screenshot({ path: `artifacts/${filename}-employer-desktop.png`, fullPage: true });
    expect(external).toEqual([]);
  });
}

test("published job → saved offer/draft → submitted application → employer decision survives reload", async ({
  page,
}) => {
  const external: string[] = [];
  const errors: string[] = [];
  page.on("request", (r) => {
    if (
      !r.url().startsWith("http://127.0.0.1:3106") &&
      !r.url().startsWith("data:") &&
      !r.url().startsWith("blob:")
    )
      external.push(r.url());
  });
  page.on("pageerror", (e) => errors.push(e.message));
  await choose(page, "Karolina Wiśniewska");
  await page.getByRole("link", { name: "Dodaj ofertę", exact: true }).click();
  await page.getByLabel("Nazwa stanowiska").fill("Product Designer do automatyzacji");
  await page
    .getByLabel("Brief — kogo szukasz i do jakiego zadania?")
    .fill("Szukamy osoby do badań z klientami, prototypowania i wdrażania automatyzacji obsługi.");
  await page.getByRole("button", { name: "Przygotuj opis z AI" }).click();
  await page.getByRole("button", { name: "Użyj propozycji" }).click();
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Opublikuj ofertę" }).click();
  await expect(
    page.getByRole("link", { name: "Product Designer do automatyzacji", exact: true }),
  ).toBeVisible();
  await choose(page, "Anna Kowalska");
  await page.goto("/#/oferty");
  await page.getByLabel("Szukaj ofert", { exact: true }).fill("Product Designer do automatyzacji");
  await page.getByRole("button", { name: "Szukaj", exact: true }).click();
  await page.reload();
  await page.getByRole("link", { name: "Product Designer do automatyzacji", exact: true }).click();
  await page.getByRole("button", { name: "Zapisz ofertę", exact: true }).click();
  await page.getByRole("link", { name: "Aplikuj", exact: true }).click();
  const context = page.getByRole("textbox", {
    name: "Czego dotyczył projekt lub inicjatywa?",
    exact: true,
  });
  await expect(page.getByLabel("Twoje notatki do aplikacji (opcjonalnie)")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Przygotuj propozycję z AI" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Użyj propozycji" })).toHaveCount(0);
  await fillProject(page);
  const preview = page.getByRole("region", { name: "Tak zobaczy to rekruter", exact: true });
  await expect(preview).toContainText(project.ownWork);
  await expect(preview).toContainText("18% wyszukiwań bez wyniku → 7%.");
  await expect(page.getByRole("textbox", { name: "Tekst aplikacji" })).toHaveCount(0);
  await page.getByRole("button", { name: "Zapisz szkic" }).click();
  await expect(page.getByRole("status")).toHaveText("Szkic został zapisany.");
  expect(
    await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).drafts.at(-1), STORAGE_KEY),
  ).toMatchObject({ notes: "", generated: "", answer: projectText, projectDescription: project });
  await page.reload();
  await expect(context).toHaveValue(project.context);
  await expect(page.getByRole("checkbox", { name: "jakość", exact: true })).toBeChecked();
  await approval(page).check();
  await page.getByRole("button", { name: "Wyślij aplikację", exact: true }).click();
  await expect(page.getByText("Aplikacja została wysłana.", { exact: false })).toBeVisible();
  await page.reload();
  await page.getByRole("link", { name: "Product Designer do automatyzacji", exact: true }).click();
  const candidateUrl = page.url();
  await expect(page.getByText("Match Score: 84%", { exact: true })).toBeVisible();
  await choose(page, "Karolina Wiśniewska");
  await page.getByRole("link", { name: "Kandydaci", exact: true }).click();
  await page.getByRole("link", { name: "Anna Kowalska", exact: true }).click();
  const projectPanel = page.getByRole("tabpanel", { name: "Projekt", exact: true });
  await expect(projectPanel).toContainText(project.ownWork);
  await expect(projectPanel).toContainText("firma 21–200 osób · 3–6 mies. · zespół: 2–5");
  await expect(projectPanel).toContainText("Jedna z kilku osób w zespole");
  await expect(projectPanel).toContainText("18% wyszukiwań bez wyniku → 7%.");
  await expect(projectPanel).not.toContainText("Tekst aplikacji");
  await expect(
    page.locator(".record-meta").getByText("Match Score: 84%", { exact: true }),
  ).toBeVisible();
  await page
    .getByLabel("Notatka rekrutacyjna (widoczna pracodawcy)")
    .fill("Notatka pracodawcy — tylko panel firmy.");
  await page.getByRole("button", { name: "W przeglądzie", exact: true }).click();
  for (const label of ["Zaproszenie na rozmowę", "Pierwsza rozmowa odbyta", "Kolejny etap"])
    await page.getByRole("button", { name: label, exact: true }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Zatrudnienie", exact: true })).toBeVisible();
  await choose(page, "Anna Kowalska");
  await page.goto(candidateUrl);
  await expect(page.locator(".record-stage")).toHaveText("Kolejny etap");
  await expect(
    page.getByText("Notatka pracodawcy — tylko panel firmy.", { exact: true }),
  ).toHaveCount(0);
  await page.screenshot({ path: "artifacts/candidate-desktop.png", fullPage: true });
  expect(external).toEqual([]);
  expect(errors).toEqual([]);
});

test("another company cannot see or change a candidate application", async ({ page }) => {
  await choose(page, "Tomasz Zieliński");
  await page.goto("/#/app/kandydaci");
  await expect(page.getByRole("link", { name: "Marek Nowak", exact: true })).toHaveCount(0);
  await page.goto("/#/app/kandydaci/application-example");
  await expect(page.getByRole("heading", { name: "Nie znaleziono strony" })).toBeVisible();
});
test("candidate withdrawal is confirmed and terminal", async ({ page }) => {
  await application(page);
  await page.getByRole("link", { name: "AI Product Manager", exact: true }).click();
  await page.getByRole("button", { name: "Wycofaj aplikację", exact: true }).click();
  await page.getByRole("button", { name: "Anuluj", exact: true }).click();
  await expect(page.getByRole("button", { name: "Wycofaj aplikację", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Wycofaj aplikację", exact: true }).click();
  await page.getByRole("button", { name: "Potwierdź wycofanie", exact: true }).click();
  await page.reload();
  await expect(page.locator(".record-stage")).toHaveText("Wycofana");
});
test("profile changes do not rewrite a submitted application snapshot", async ({ page }) => {
  await application(page);
  await page.goto("/#/app/profil");
  await page.getByLabel("Imię i nazwisko").fill("Nowa Anna");
  await page.getByRole("button", { name: "Zapisz profil", exact: true }).click();
  await page.goto("/#/app/aplikacje");
  await page.getByRole("link", { name: "AI Product Manager", exact: true }).click();
  await expect(page.locator("main")).toContainText("Anna Kowalska");
});
test("invalid import preserves state, valid import replaces state, reset asks for confirmation", async ({
  page,
}) => {
  await choose(page, "Anna Kowalska");
  await page.goto("/#/app/settings");
  const before = await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY);
  await page.getByLabel("Importuj plik scenariusza").setInputFiles({
    name: "invalid.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"version":99}'),
  });
  await page.getByRole("button", { name: "Importuj", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("Nieprawidłowy plik");
  expect(await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY)).toBe(before);
  const imported = initialState();
  imported.activePersonId = "candidate-anna";
  imported.people[0].name = "Zaimportowana Anna";
  await page.getByLabel("Importuj plik scenariusza").setInputFiles({
    name: "scenario.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(imported)),
  });
  await page.getByRole("button", { name: "Importuj", exact: true }).click();
  await expect(page.getByText("Zaimportowana Anna", { exact: true }).first()).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Eksportuj dane" }).click();
  expect((await download).suggestedFilename()).toBe("doroboty-scenariusz.json");
  await page.getByRole("button", { name: "Resetuj scenariusz", exact: true }).click();
  await page.getByRole("button", { name: "Anuluj", exact: true }).click();
  await expect(page.getByText("Zaimportowana Anna", { exact: true }).first()).toBeVisible();
  await page.getByRole("button", { name: "Resetuj scenariusz", exact: true }).click();
  await page.getByRole("button", { name: "Resetuj", exact: true }).click();
  expect(
    await page.evaluate(
      (key) => JSON.parse(localStorage.getItem(key)!).activePersonId,
      STORAGE_KEY,
    ),
  ).toBe(null);
});
test("unreadable save stays untouched while the user works in memory", async ({ page }) => {
  await page.goto("/");
  await page.evaluate((key) => localStorage.setItem(key, '{"version":999}'), STORAGE_KEY);
  await page.reload();
  await expect(page.getByRole("status")).toContainText("nie zostaną nadpisane");
  await choose(page, "Anna Kowalska");
  expect(await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY)).toBe(
    '{"version":999}',
  );
  await page.goto("/#/app/settings");
  await expect(page.getByRole("button", { name: "Pobierz poprzedni zapis" })).toBeVisible();
});
test("storage denial keeps the app usable and offers export", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(Storage.prototype, "setItem", {
      value() {
        throw new Error("Storage denied");
      },
    });
  });
  await choose(page, "Anna Kowalska");
  await expect(page.getByRole("status")).toContainText("Wyeksportuj");
  await page.goto("/#/app/profil");
  await expect(page.getByLabel("Imię i nazwisko")).toHaveValue("Anna Kowalska");
});
test("map, hash deep links and unknown records work without external requests", async ({
  page,
}) => {
  const external: string[] = [];
  page.on("request", (r) => {
    if (r.url().startsWith("https://")) external.push(r.url());
  });
  await page.goto("/#/oferty?view=map");
  await page
    .getByRole("region", { name: "Mapa ofert w Polsce" })
    .getByRole("button")
    .first()
    .click();
  await page.getByRole("link", { name: "Zobacz rolę", exact: true }).click();
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.screenshot({ path: "artifacts/job-desktop.png", fullPage: true });
  expect(external).toEqual([]);
  await page.goto("/#/oferty/missing");
  await expect(page.getByRole("heading", { name: "Nie znaleziono strony" })).toBeVisible();
});
test("mobile navigation, light-only appearance and keyboard person selection", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/#/auth/sign-in");
  const anna = page.getByRole("button", { name: "Wejdź jako Anna Kowalska", exact: true });
  await anna.focus();
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "Otwórz menu" }).click();
  await page.getByRole("link", { name: "Profil", exact: true }).click();
  await expect(page.getByLabel("Imię i nazwisko")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: "artifacts/profile-mobile.png", fullPage: true });
  await page.getByRole("button", { name: "Otwórz menu" }).click();
  await page.getByRole("link", { name: "Ustawienia", exact: true }).click();
  await page.emulateMedia({ colorScheme: "dark" });
  await page.reload();
  await expect(page.getByRole("combobox", { name: "Motyw" })).toHaveCount(0);
  await expect(page.locator("html")).not.toHaveClass(/dark/);
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(222, 210, 186)");
  await page.screenshot({ path: "artifacts/settings-mobile-light.png", fullPage: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
test("core screens have no serious accessibility violations", async ({ page }) => {
  await page.goto("/#/oferty");
  let results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  expect(results.violations).toEqual([]);
  await choose(page, "Anna Kowalska");
  await page.goto("/#/app/profil");
  results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  expect(results.violations).toEqual([]);
});

test("public home and filters reflow at 320px with no external requests", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Praca dla ludzi");
  await page.screenshot({ path: "artifacts/home-desktop.png", fullPage: true });
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/#/oferty");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: "artifacts/jobs-mobile.png", fullPage: true });
});

test("incomplete answers are confirmed before sending and can be skipped entirely", async ({
  page,
}) => {
  await choose(page, "Anna Kowalska");
  await page.goto("/#/aplikuj/ai-product-manager");
  const send = page.getByRole("button", { name: "Wyślij aplikację", exact: true });
  await send.click();
  await expect(approval(page)).toBeFocused();
  await expect(page.getByRole("alert")).toHaveText(
    "Zatwierdź treść aplikacji i jej przesłanie pracodawcy.",
  );
  await approval(page).check();
  await send.click();
  const dialog = page.getByRole("alertdialog", { name: "Brak odpowiedzi na pytania" });
  await expect(dialog).toContainText("Czy na pewno chcesz kontynuować?");
  await dialog.getByRole("button", { name: "Anuluj", exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page).toHaveURL(/#\/aplikuj\/ai-product-manager$/);
  await send.click();
  await dialog.getByRole("button", { name: "Wyślij mimo to", exact: true }).click();
  await expect(page).toHaveURL(/#\/app\/aplikacje\?wyslano=1$/);
  await page.getByRole("link", { name: "AI Product Manager", exact: true }).click();
  await expect(
    page.getByText("Aplikacja wysłana bez odpowiedzi na pytania o projekt.", { exact: true }),
  ).toBeVisible();
});

test("effect choices and approval keep the rest of the input", async ({ page }) => {
  await choose(page, "Anna Kowalska");
  await page.goto("/#/aplikuj/ai-product-manager");
  const send = page.getByRole("button", { name: "Wyślij aplikację", exact: true });
  const context = page.getByRole("textbox", {
    name: "Czego dotyczył projekt lub inicjatywa?",
    exact: true,
  });
  await fillProject(page);
  // Several effect types at once; the description stays required for measured effects.
  const quality = page.getByRole("checkbox", { name: "jakość", exact: true });
  const time = page.getByRole("checkbox", { name: "oszczędność czasu", exact: true });
  await time.check();
  await expect(quality).toBeChecked();
  await expect(time).toBeChecked();
  const effect = page.getByLabel("Opisz, co się zmieniło");
  await effect.fill("ab");
  await approval(page).check();
  await send.click();
  const dialog = page.getByRole("alertdialog", { name: "Nie wszystkie pytania mają odpowiedź" });
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(effect).toHaveValue("ab");
  // "nie mierzyliśmy" excludes the other types and removes the description.
  await page.getByRole("checkbox", { name: "nie mierzyliśmy", exact: true }).check();
  await expect(quality).not.toBeChecked();
  await expect(time).not.toBeChecked();
  await expect(effect).toHaveCount(0);
  await expect(
    page.getByText("Efekt nie był mierzony, więc nie musisz go opisywać.", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Tak zobaczy to rekruter", exact: true }),
  ).toContainText("nie mierzyliśmy");
  await expect(approval(page)).not.toBeChecked();
  await send.click();
  await expect(page.getByRole("alert")).toHaveText(
    "Zatwierdź treść aplikacji i jej przesłanie pracodawcy.",
  );
  await expect(approval(page)).toBeFocused();
  await approval(page).check();
  await page
    .getByRole("textbox", { name: "Co było Twoją własną pracą?", exact: true })
    .fill(project.ownWork + " i dokumentacji");
  await expect(approval(page)).not.toBeChecked();
  await expect(context).toHaveValue(project.context);
  await approval(page).check();
  await send.click();
  await expect(page.getByText("Aplikacja została wysłana.", { exact: false })).toBeVisible();
});

test("a complete Opis projektu is saved to the account as new, replaced and limited to 10", async ({
  page,
}) => {
  await choose(page, "Anna Kowalska");
  await page.goto("/#/aplikuj/ai-product-manager");
  const saveButton = page.getByRole("button", { name: "Zapisz opis na koncie", exact: true });
  const saved = () =>
    page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).savedDescriptions, STORAGE_KEY);
  await saveButton.click();
  await expect(
    page.getByRole("textbox", { name: "Czego dotyczył projekt lub inicjatywa?", exact: true }),
  ).toBeFocused();
  await expect(page.locator("#project-context-error")).toBeVisible();
  await expect(page.locator("#application-consent-error")).toHaveCount(0);
  expect(await saved()).toEqual([]);
  await fillProject(page);
  await saveButton.click();
  await expect(page.getByText("Zapisano opis projektu na koncie.", { exact: true })).toBeVisible();
  expect(await saved()).toMatchObject([{ candidateId: "candidate-anna", description: project }]);
  await saveButton.click();
  const dialog = page.getByRole("dialog", { name: "Zapisz opis na koncie" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("radio", { name: "Zapisz jako nowy", exact: true })).toBeChecked();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(saveButton).toBeFocused();
  await saveButton.click();
  await dialog.getByRole("button", { name: "Zapisz opis", exact: true }).click();
  expect(await saved()).toHaveLength(2);
  await page
    .getByRole("textbox", { name: "Co było Twoją własną pracą?", exact: true })
    .fill("Zbudowanie indeksu i testów regresji");
  await saveButton.click();
  await dialog
    .getByRole("radio", { name: /^Zastąp: Sklep internetowy/ })
    .first()
    .check();
  await dialog.getByRole("button", { name: "Zastąp opis", exact: true }).click();
  await expect(page.getByText("Zastąpiono zapisany opis projektu.", { exact: true })).toBeVisible();
  const afterReplace = await saved();
  expect(afterReplace).toHaveLength(2);
  expect(
    afterReplace.filter(
      (item: { description: { ownWork: string } }) =>
        item.description.ownWork === "Zbudowanie indeksu i testów regresji",
    ),
  ).toHaveLength(1);
  const state = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), STORAGE_KEY);
  expect(state.drafts).toEqual([]);
  expect(state.applications).toHaveLength(1);
  state.savedDescriptions = Array.from({ length: 10 }, (_, index) => ({
    id: `saved-${index}`,
    candidateId: "candidate-anna",
    savedAt: `2026-11-${String(10 + index).padStart(2, "0")}T10:00:00.000Z`,
    description: { ...project, context: `Projekt numer ${index + 1}: ${project.context}` },
  }));
  await page.evaluate(({ key, raw }) => localStorage.setItem(key, raw), {
    key: STORAGE_KEY,
    raw: JSON.stringify(state),
  });
  await page.reload();
  await fillProject(page);
  await saveButton.click();
  await expect(dialog.getByRole("radio", { name: "Zapisz jako nowy", exact: true })).toBeDisabled();
  await expect(dialog).toContainText(
    "Masz już 10 zapisanych opisów. Zastąp jeden albo usuń go na profilu.",
  );
  await expect(dialog.getByRole("radio", { name: /^Zastąp: Projekt numer 10/ })).toBeChecked();
  await dialog.getByRole("button", { name: "Zastąp opis", exact: true }).click();
  expect(await saved()).toHaveLength(10);
  await page.goto("/#/app/profil");
  const section = page.getByRole("region", { name: "Zapisane opisy projektów", exact: true });
  await expect(section.getByRole("listitem")).toHaveCount(10);
  await expect(section.getByRole("listitem").first()).toContainText(project.context.slice(0, 40));
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("a Zapisany opis projektu is copied into another application without changing it", async ({
  page,
}) => {
  await choose(page, "Anna Kowalska");
  await page.goto("/#/aplikuj/ai-product-manager");
  await expect(page.getByRole("button", { name: "Użyj zapisanego opisu" })).toHaveCount(0);
  await fillProject(page);
  await page.getByRole("button", { name: "Zapisz opis na koncie", exact: true }).click();
  await approval(page).check();
  await page.getByRole("button", { name: "Wyślij aplikację", exact: true }).click();
  await expect(page.getByText("Aplikacja została wysłana.", { exact: false })).toBeVisible();
  const before = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!).savedDescriptions,
    STORAGE_KEY,
  );
  await page.goto("/#/aplikuj/ai-operations-specialist");
  const context = page.getByRole("textbox", {
    name: "Czego dotyczył projekt lub inicjatywa?",
    exact: true,
  });
  await context.fill("Inny początek odpowiedzi kandydatki");
  await page.getByRole("button", { name: "Użyj zapisanego opisu", exact: true }).click();
  const picker = page.getByRole("dialog", { name: "Użyj zapisanego opisu" });
  await expect(picker.getByRole("listitem")).toHaveCount(1);
  await picker.getByRole("button", { name: /^Użyj: Sklep internetowy/ }).click();
  const confirm = page.getByRole("alertdialog", { name: "Zastąpić obecne odpowiedzi?" });
  await confirm.getByRole("button", { name: "Anuluj", exact: true }).click();
  await expect(context).toHaveValue("Inny początek odpowiedzi kandydatki");
  await page.getByRole("button", { name: "Użyj zapisanego opisu", exact: true }).click();
  await picker.getByRole("button", { name: /^Użyj: Sklep internetowy/ }).click();
  await confirm.getByRole("button", { name: "Zastąp odpowiedzi", exact: true }).click();
  await expect(context).toHaveValue(project.context);
  await expect(context).toBeFocused();
  await expect(page.getByText("Wczytano zapisany opis projektu.", { exact: true })).toBeVisible();
  await expect(page.getByRole("checkbox", { name: "jakość", exact: true })).toBeChecked();
  await expect(page.getByLabel("Opisz, co się zmieniło")).toHaveValue(project.effect!);
  await expect(approval(page)).not.toBeChecked();
  await page.getByLabel("Opisz, co się zmieniło").fill("Spadek do 5% wyszukiwań bez wyniku");
  await page.getByRole("button", { name: "Zapisz opis na koncie", exact: true }).click();
  const saveDialog = page.getByRole("dialog", { name: "Zapisz opis na koncie" });
  await expect(saveDialog.getByRole("radio", { name: /^Zastąp: Sklep internetowy/ })).toBeChecked();
  await saveDialog.getByRole("button", { name: "Anuluj", exact: true }).click();
  expect(
    await page.evaluate(
      (key) => JSON.parse(localStorage.getItem(key)!).savedDescriptions,
      STORAGE_KEY,
    ),
  ).toEqual(before);
  await approval(page).check();
  await page.getByRole("button", { name: "Wyślij aplikację", exact: true }).click();
  await expect(page.getByText("Aplikacja została wysłana.", { exact: false })).toBeVisible();
  const sent = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!).applications.at(-1),
    STORAGE_KEY,
  );
  expect(sent.projectDescription.effect).toBe("Spadek do 5% wyszukiwań bez wyniku");
  expect(JSON.stringify(sent)).not.toContain(before[0].id);
  await page.goto("/#/app/profil");
  await expect(
    page
      .getByRole("region", { name: "Zapisane opisy projektów", exact: true })
      .getByRole("listitem"),
  ).toHaveCount(1);
});

test("profile previews and deletes Zapisane opisy projektów with focus and an empty state", async ({
  page,
}) => {
  const state = initialState();
  state.activePersonId = "candidate-anna";
  state.savedDescriptions = ["Pierwszy", "Drugi", "Trzeci"].map((name, index) => ({
    id: `saved-${index}`,
    candidateId: "candidate-anna",
    savedAt: `2026-11-1${index}T10:00:00.000Z`,
    description: { ...project, context: `${name} projekt: ${project.context}` },
  }));
  state.applications[0] = {
    ...state.applications[0],
    projectDescription: { ...project, context: `Pierwszy projekt: ${project.context}` },
  };
  await page.goto("/");
  await page.evaluate(({ key, raw }) => localStorage.setItem(key, raw), {
    key: STORAGE_KEY,
    raw: JSON.stringify(state),
  });
  await page.goto("/#/app/profil");
  await page.reload();
  const section = page.getByRole("region", { name: "Zapisane opisy projektów", exact: true });
  const items = section.getByRole("listitem");
  await expect(items).toHaveCount(3);
  await expect(items.first()).toContainText("Trzeci projekt");
  const firstPreview = items.first().locator("summary");
  await firstPreview.focus();
  await page.keyboard.press("Enter");
  await expect(items.first().locator(".project-view")).toContainText(project.ownWork);
  await expect(items.first().locator(".project-view")).toContainText(
    "Jedna z kilku osób w zespole",
  );
  const deleteButton = (name: string) =>
    section.getByRole("button", { name: new RegExp(`^Usuń: ${name} projekt`) });
  const confirm = page.getByRole("alertdialog", { name: "Usunąć zapisany opis?" });
  await deleteButton("Drugi").click();
  await expect(confirm).toContainText("Wysłane aplikacje się nie zmienią.");
  await confirm.getByRole("button", { name: "Anuluj", exact: true }).click();
  await expect(items).toHaveCount(3);
  await deleteButton("Drugi").click();
  await confirm.getByRole("button", { name: "Usuń opis", exact: true }).click();
  await expect(items).toHaveCount(2);
  await expect(items.nth(1).locator("summary")).toBeFocused();
  await expect(section.getByRole("status")).toHaveText(
    "Usunięto zapisany opis projektu. Wysłane aplikacje się nie zmieniły.",
  );
  await deleteButton("Pierwszy").click();
  await confirm.getByRole("button", { name: "Usuń opis", exact: true }).click();
  await expect(items).toHaveCount(1);
  await expect(items.first().locator("summary")).toBeFocused();
  await deleteButton("Trzeci").click();
  await confirm.getByRole("button", { name: "Usuń opis", exact: true }).click();
  await expect(items).toHaveCount(0);
  await expect(section.getByRole("heading", { name: "Zapisane opisy projektów" })).toBeFocused();
  await expect(section).toContainText(
    "Nie masz zapisanych opisów. Możesz zapisać opis podczas aplikowania na ofertę.",
  );
  await page.reload();
  await expect(section).toContainText("Nie masz zapisanych opisów.");
  const stored = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), STORAGE_KEY);
  expect(stored.savedDescriptions).toEqual([]);
  expect(stored.applications).toEqual(state.applications);
  await page.setViewportSize({ width: 390, height: 900 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("review fixes: legacy notice, confirmation over answers and per-offer state", async ({
  page,
}) => {
  const legacy = initialState();
  legacy.activePersonId = "candidate-anna";
  legacy.savedDescriptions = [
    {
      id: "saved-a",
      candidateId: "candidate-anna",
      savedAt: "2026-11-10T10:00:00.000Z",
      description: project,
    },
  ];
  legacy.drafts.push({
    candidateId: "candidate-anna",
    jobId: legacy.jobs[0].id,
    notes: "",
    generated: "",
    answer: "Odpowiedź zapisana przed czterema pytaniami.",
  });
  await page.goto("/");
  await page.evaluate(({ key, raw }) => localStorage.setItem(key, raw), {
    key: STORAGE_KEY,
    raw: JSON.stringify(legacy),
  });
  await page.reload();
  await page.goto(`/#/aplikuj/${legacy.jobs[0].slug}`);
  const notice = page.getByText("Ten szkic powstał przed wprowadzeniem 4 pytań.", {
    exact: false,
  });
  await expect(notice).toBeVisible();
  await page.getByRole("button", { name: "Zapisz szkic", exact: true }).click();
  await page.reload();
  await expect(notice).toBeVisible();
  await expect(page.locator("main form")).toContainText(
    "Odpowiedź zapisana przed czterema pytaniami.",
  );
  const context = page.getByRole("textbox", {
    name: "Czego dotyczył projekt lub inicjatywa?",
    exact: true,
  });
  await context.fill("Mój własny początek odpowiedzi");
  await page.getByRole("button", { name: "Użyj zapisanego opisu", exact: true }).click();
  await page
    .getByRole("dialog", { name: "Użyj zapisanego opisu" })
    .getByRole("button", { name: /^Użyj: Sklep internetowy/ })
    .click();
  const confirm = page.getByRole("alertdialog", { name: "Zastąpić obecne odpowiedzi?" });
  await expect(confirm).toContainText("Odpowiedzi w formularzu zostaną zastąpione");
  await confirm.getByRole("button", { name: "Anuluj", exact: true }).click();
  await expect(context).toHaveValue("Mój własny początek odpowiedzi");
  await context.fill("Odpowiedź tylko dla pierwszej oferty");
  await page.evaluate((slug) => {
    location.hash = `#/aplikuj/${slug}`;
  }, legacy.jobs[1].slug);
  await expect(page.getByRole("complementary", { name: legacy.jobs[1].title })).toBeVisible();
  await expect(context).toHaveValue("");
  await expect(notice).toHaveCount(0);
});

test("vague own-work answers get a polite hint that never blocks sending", async ({ page }) => {
  await choose(page, "Anna Kowalska");
  await page.goto("/#/aplikuj/ai-product-manager");
  await fillProject(page);
  const ownWork = page.getByRole("textbox", { name: "Co było Twoją własną pracą?", exact: true });
  const nudge = page.locator("#project-own-work-nudge");
  await expect(nudge).toHaveCount(0);
  await ownWork.fill("Uczestniczyłam w przygotowaniu wyszukiwarki");
  await expect(nudge).toHaveText(
    "To brzmi ogólnie („uczestniczyłam”). Co konkretnie było Twoją pracą? Rekruter zobaczy dokładnie te słowa.",
  );
  await expect(ownWork).toBeFocused();
  await expect(ownWork).toHaveAttribute("aria-describedby", /project-own-work-nudge/);
  await expect(nudge.locator("..")).toHaveAttribute("aria-live", "polite");
  await ownWork.fill("Zbudowanie indeksu i napisanie testów wyszukiwarki");
  await expect(nudge).toHaveCount(0);
  await ownWork.fill("Pomagałam przy testach wyszukiwarki");
  await expect(nudge).toContainText("pomagałam");
  await approval(page).check();
  await page.getByRole("button", { name: "Wyślij aplikację", exact: true }).click();
  await expect(page.getByText("Aplikacja została wysłana.", { exact: false })).toBeVisible();
});

test("Szkic aplikacji resumes partial answers and choices after reload", async ({ page }) => {
  await choose(page, "Anna Kowalska");
  await page.goto("/#/aplikuj/ai-product-manager");
  const context = page.getByRole("textbox", {
    name: "Czego dotyczył projekt lub inicjatywa?",
    exact: true,
  });
  const preview = page.getByRole("region", { name: "Tak zobaczy to rekruter", exact: true });
  await context.fill(project.context);
  await page.getByRole("radio", { name: "nie dotyczy", exact: true }).check();
  await page.getByRole("radio", { name: "Samodzielnie", exact: true }).check();
  await expect(preview).toContainText(project.context);
  await expect(preview.getByText("Jeszcze bez odpowiedzi")).toHaveCount(3);
  await approval(page).check();
  await page.getByRole("button", { name: "Zapisz szkic", exact: true }).click();
  await expect(page.getByText("Szkic został zapisany.", { exact: true })).toBeVisible();
  expect(
    await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).drafts.at(-1), STORAGE_KEY),
  ).toMatchObject({
    projectDescription: { context: project.context, companySize: "not_applicable", role: "solo" },
  });
  await page.reload();
  await expect(context).toHaveValue(project.context);
  await expect(page.getByRole("radio", { name: "nie dotyczy", exact: true })).toBeChecked();
  await expect(page.getByRole("radio", { name: "Samodzielnie", exact: true })).toBeChecked();
  await expect(page.getByRole("radio", { name: "3–6 mies.", exact: true })).not.toBeChecked();
  await expect(approval(page)).not.toBeChecked();
  await page.getByRole("radio", { name: "3–6 mies.", exact: true }).check();
  await page.getByRole("radio", { name: "tylko ja", exact: true }).check();
  await page
    .getByRole("textbox", { name: "Co było Twoją własną pracą?", exact: true })
    .fill(project.ownWork);
  await page.getByLabel("Co było Twoją decyzją, a co decyzją innych?").fill(project.ownership);
  await page.getByRole("checkbox", { name: "nie mierzyliśmy", exact: true }).check();
  await expect(page.getByLabel("Opisz, co się zmieniło")).toHaveCount(0);
  await expect(preview.getByText("Jeszcze bez odpowiedzi")).toHaveCount(0);
  await approval(page).check();
  await page.getByRole("button", { name: "Wyślij aplikację", exact: true }).click();
  await expect(page.getByText("Aplikacja została wysłana.", { exact: false })).toBeVisible();
  const stored = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), STORAGE_KEY);
  expect(stored.drafts).toEqual([]);
  expect(stored.applications.at(-1)).toMatchObject({
    projectDescription: { companySize: "not_applicable", effectTypes: ["not_measured"] },
  });
  expect(stored.applications.at(-1).textEditedAt).toBeUndefined();
  await page.getByRole("link", { name: "AI Product Manager", exact: true }).click();
  const panel = page.getByRole("tabpanel", { name: "Projekt", exact: true });
  await expect(panel).toContainText("3–6 mies. · zespół: tylko ja");
  await expect(panel).not.toContainText("nie dotyczy");
  await expect(panel).toContainText("nie mierzyliśmy");
  expect(stored.applications.at(-1).projectDescription.effect).toBeUndefined();
  await expect(panel).not.toContainText("Tekst aplikacji");
});

for (const width of [1440, 375]) {
  test(`legacy application draft stays compatible without notes or AI controls at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    const legacy = initialState();
    legacy.activePersonId = "candidate-anna";
    const job = legacy.jobs.find((job) => job.slug === "ai-product-manager")!;
    const draft = {
      candidateId: "candidate-anna",
      jobId: job.id,
      notes: "Dawne notatki źródłowe kandydata",
      generated: "Dawna propozycja AI, która nie jest zatwierdzoną odpowiedzią",
      answer: "Zapisana wcześniej odpowiedź kandydata do dalszej edycji.",
    };
    legacy.drafts.push(draft);
    await choose(page, "Anna Kowalska");
    await page.goto("/#/app/settings");
    await page.getByLabel("Importuj plik scenariusza").setInputFiles({
      name: "legacy-draft.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(legacy)),
    });
    await page.getByRole("button", { name: "Importuj", exact: true }).click();
    await page.goto(`/#/aplikuj/${job.slug}`);
    await page.reload();
    const form = page.locator("main form");
    await expect(form.getByRole("status").first()).toContainText(draft.answer);
    await expect(form).toContainText("Ten szkic powstał przed wprowadzeniem 4 pytań.");
    await expect(page.getByLabel("Dlaczego pasujesz do tej roli?")).toHaveCount(0);
    await expect(page.getByLabel("Twoje notatki do aplikacji (opcjonalnie)")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Przygotuj propozycję z AI" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Użyj propozycji" })).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "Propozycja odpowiedzi" })).toHaveCount(0);
    await expect(page.locator("main")).not.toContainText(draft.notes);
    await expect(page.locator("main")).not.toContainText(draft.generated);
    const cvSection = form.getByRole("region", { name: "Twoje CV", exact: true });
    await expect(cvSection).toBeVisible();
    expect(
      await cvSection.evaluate((element) =>
        Boolean(
          element.compareDocumentPosition(document.querySelector("#project-context")!) &
          Node.DOCUMENT_POSITION_FOLLOWING,
        ),
      ),
    ).toBe(true);
    await fillProject(form);
    const after = page.getByLabel("Opisz, co się zmieniło");
    await after.focus();
    await page.keyboard.press("Tab");
    await expect(
      page.getByRole("button", { name: "Zapisz opis na koncie", exact: true }),
    ).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(approval(page)).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Wyślij aplikację", exact: true })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Zapisz szkic", exact: true })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(form.getByRole("status").last()).toHaveText("Szkic został zapisany.");
    expect(
      await page.evaluate(
        (key) => JSON.parse(localStorage.getItem(key)!).drafts.at(-1),
        STORAGE_KEY,
      ),
    ).toEqual({ ...draft, answer: projectText, projectDescription: project });
    await page.reload();
    await expect(
      page.getByRole("textbox", { name: "Czego dotyczył projekt lub inicjatywa?", exact: true }),
    ).toHaveValue(project.context);
    await expect(form).not.toContainText("Ten szkic powstał przed wprowadzeniem 4 pytań.");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page.screenshot({
      path: `artifacts/application-four-questions-${width}.png`,
      fullPage: true,
    });
    await page.getByRole("button", { name: "Zapisz opis na koncie", exact: true }).focus();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Space");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await expect(page.getByText("Aplikacja została wysłana.", { exact: false })).toBeVisible();
    expect(
      await page.evaluate(
        (key) => JSON.parse(localStorage.getItem(key)!).applications.at(-1),
        STORAGE_KEY,
      ),
    ).toMatchObject({
      sourceNotes: draft.notes,
      generatedAnswer: draft.generated,
      answer: projectText,
      projectDescription: project,
    });
    await page.reload();
    await page.getByRole("link", { name: job.title, exact: true }).click();
    await expect(page.locator("main")).toContainText(project.ownWork);
    await expect(page.locator("main")).not.toContainText(draft.notes);
    await expect(page.locator("main")).not.toContainText(draft.generated);
  });
}

test("legacy dark preference keeps scenario data and renders the light interface", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  const legacy = { ...initialState(), activePersonId: "candidate-anna", theme: "dark" };
  legacy.people[0].bio = "Zachowaj mój profil";
  await page.goto("/");
  await page.evaluate(({ key, raw }) => localStorage.setItem(key, raw), {
    key: STORAGE_KEY,
    raw: JSON.stringify(legacy),
  });
  await page.reload();
  await page.goto("/#/app/profil");
  await expect(page.getByRole("textbox", { name: "O mnie", exact: true })).toHaveValue(
    "Zachowaj mój profil",
  );
  await expect(page.locator("html")).not.toHaveClass(/dark/);
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(222, 210, 186)");
  await page.getByRole("button", { name: "Zapisz profil", exact: true }).click();
  expect(
    await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).theme, STORAGE_KEY),
  ).toBeUndefined();
});

test("offer keeps desktop conditions/actions and places them before mobile reading", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await choose(page, "Anna Kowalska");
  await page.goto("/#/oferty/ai-product-manager");
  const article = page.locator(".pp-offer-page");
  const hero = article.locator("header");
  await expect(hero).toContainText(
    "Poprowadź produkt od problemu operacyjnego do mierzalnego wdrożenia AI.",
  );
  await expect(hero.getByText("Senior", { exact: true })).toBeVisible();
  const facts = article.getByRole("complementary");
  await expect(facts.getByRole("heading", { name: "Konkrety", exact: true })).toHaveCount(1);
  await expect(facts).toContainText("Wynagrodzenie");
  const description = article.locator("[data-job-description]");
  const heroBox = await hero.boundingBox();
  const descriptionBox = await description.boundingBox();
  const factsBox = await facts.boundingBox();
  expect(heroBox!.width).toBeLessThanOrEqual(1024);
  expect(factsBox!.x).toBeGreaterThan(descriptionBox!.x + descriptionBox!.width);
  const apply = article.getByRole("link", { name: "Aplikuj", exact: true });
  const applyBox = await apply.boundingBox();
  expect(applyBox!.x).toBeGreaterThan(descriptionBox!.x + descriptionBox!.width);
  await page.screenshot({ path: "artifacts/original-job-layout-desktop.png", fullPage: true });
  const nav = page.getByRole("navigation", { name: "Główna nawigacja" });
  await expect(nav.getByRole("link", { name: "Aplikacje", exact: true })).toBeVisible();
  await expect(nav.getByRole("link", { name: "Profil", exact: true })).toBeVisible();
  await page.setViewportSize({ width: 375, height: 812 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect((await facts.boundingBox())!.y).toBeLessThan((await description.boundingBox())!.y);
  await page.screenshot({ path: "artifacts/original-job-layout-mobile.png", fullPage: true });
  await page.setViewportSize({ width: 1440, height: 1000 });
  // Secondary destinations live in the person menu (▾) next to the menubar keys.
  await nav.getByRole("button", { name: "Anna Kowalska, otwórz menu", exact: true }).click();
  await nav.getByRole("link", { name: "Dla firm", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Karolina Wiśniewska", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "Anna Kowalska", exact: true })).toHaveCount(0);
});

test("restored company and public navigation keep their structure across screen sizes", async ({
  page,
}) => {
  await choose(page, "Anna Kowalska");
  await page.goto("/#/firmy/brightlabs");
  await expect(page.getByRole("heading", { name: "BrightLabs", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Otwarte role", exact: true })).toBeVisible();
  await expect(page.locator("main")).toContainText("51–200 osób");
  await expect(page.getByRole("link", { name: "Strona firmy", exact: false })).toHaveAttribute(
    "href",
    "https://example.com/brightlabs",
  );
  await page.screenshot({ path: "artifacts/original-company-layout-desktop.png", fullPage: true });
  for (const width of [320, 640, 768, 1024]) {
    await page.setViewportSize({ width, height: 900 });
    const nav = await page.getByRole("navigation", { name: "Główna nawigacja" }).boundingBox();
    expect(nav!.x + nav!.width).toBeLessThanOrEqual(width);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
  await page.goto("/#/oferty");
  await page.setViewportSize({ width: 1440, height: 1000 });
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Dobra robota.");
  await expect(page.getByRole("textbox", { name: "Szukaj ofert", exact: true })).toBeVisible();
  await expect(page.locator("[data-job-page-summary]")).toHaveText("Oferty 1–6 z 6");
  await page.screenshot({ path: "artifacts/original-list-layout-desktop.png", fullPage: true });
});

test("mobile search stays visible and filter dialog restores focus", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#/oferty");
  const input = page.getByRole("textbox", { name: "Szukaj ofert", exact: true });
  await expect(input).toBeVisible();
  await input.fill("Product");
  await page.getByRole("button", { name: "Szukaj", exact: true }).click();
  await expect(page).toHaveURL(/query=Product/);
  const trigger = page.getByRole("button", { name: "Filtry", exact: true });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Filtry", exact: true });
  await dialog.getByRole("checkbox", { name: "Zdalnie", exact: true }).click();
  await expect(dialog.getByRole("checkbox", { name: "Zdalnie", exact: true })).toBeChecked();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(page).toHaveURL(/remote=remote/);
  await trigger.click();
  await dialog.getByRole("button", { name: /Pokaż \d+ ofert/ }).click();
  await expect(trigger).toBeFocused();
  await page.getByRole("button", { name: "Wyczyść", exact: true }).click();
  await expect(input).toHaveValue("");
  await expect(page).toHaveURL(/#\/oferty$/);
  await page.goBack();
  await expect(input).toHaveValue("Product");
});

test("desktop reset synchronizes search, category and facets with the URL", async ({ page }) => {
  await page.goto("/#/oferty");
  const input = page.getByRole("textbox", { name: "Szukaj ofert", exact: true });
  await input.fill("Product");
  await page.getByRole("button", { name: "Szukaj", exact: true }).click();
  await page.getByRole("checkbox", { name: "Zdalnie", exact: true }).click();
  await expect(page.getByRole("checkbox", { name: "Zdalnie", exact: true })).toBeChecked();
  await page.getByRole("button", { name: "Wyczyść", exact: true }).first().click();
  await expect(input).toHaveValue("");
  await expect(page.getByRole("checkbox", { name: "Zdalnie", exact: true })).not.toBeChecked();
  await expect(page.getByRole("button", { name: /Wszystkie oferty/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("marketplace typography keeps fixed K1 roles and the search form fills its window", async ({
  page,
}) => {
  // K1 never shrinks type to fit: long Polish titles wrap at every width.
  for (const width of [1280, 1100, 850, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/#/oferty");
    await expect(page.locator(".pp-intro-copy h1")).toHaveCSS("font-size", "28px");
    await expect(page.locator(".pp-job-title").first()).toHaveCSS("font-size", "17px");
    await expect(page.getByRole("textbox", { name: "Szukaj ofert", exact: true })).toBeVisible();
    await expect(page.locator(".pp-salary-tag").first()).toHaveCSS("font-size", "14px");
    expect((await page.locator(".pp-search-form").boundingBox())!.width).toBe(width - 30);
    await page.goto("/#/oferty/ai-product-manager");
    await expect(page.locator(".pp-offer-hero h1")).toHaveCSS("font-size", "28px");
    await expect(page.locator(".pp-offer-pay .pp-salary-tag")).toHaveCSS("font-size", "20px");
  }
});

test("offer section links survive copied URLs and restore section focus through history", async ({
  page,
  context,
}) => {
  await page.goto("/#/oferty/ai-product-manager");
  const employer = page.getByRole("link", { name: "O firmie", exact: true });
  const destination = await employer.evaluate((link) => (link as HTMLAnchorElement).href);
  expect(destination).toContain("#/oferty/ai-product-manager#employer");
  await employer.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#employer")).toBeFocused();
  await expect(page).toHaveURL(/#\/oferty\/ai-product-manager#employer$/);
  const copied = await context.newPage();
  await copied.goto(destination);
  await expect(copied.locator(".pp-offer-hero h1")).toHaveText("AI Product Manager");
  await expect(copied.locator("#employer")).toBeFocused();
  // The K1 menubar stays sticky, so the section lands just below it instead of at y = 0.
  const menubar = (await copied.locator(".k1-menubar").boundingBox())!;
  const section = (await copied.locator("#employer").boundingBox())!.y;
  expect(section).toBeGreaterThanOrEqual(menubar.y + menubar.height - 1);
  expect(section).toBeLessThan(menubar.y + menubar.height + 30);
  await copied.close();
  await page.getByRole("link", { name: "O roli", exact: true }).click();
  await expect(page.locator("#role")).toBeFocused();
  await page.goBack();
  await expect(page.locator("#employer")).toBeFocused();
  await page.goForward();
  await expect(page.locator("#role")).toBeFocused();
});

for (const width of [1280, 390])
  test(`keyboard chip removal keeps a logical focus successor at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/#/oferty?query=Product&remote=remote");
    const remote = page.getByRole("button", { name: "Usuń filtr: remote", exact: true });
    await remote.focus();
    await page.keyboard.press("Enter");
    const query = page.getByRole("button", { name: "Usuń filtr: Product", exact: true });
    await expect(query).toBeFocused();
    await expect(page).not.toHaveURL(/remote=/);
    await page.keyboard.press("Enter");
    await expect(page.getByRole("heading", { name: "Oferty pracy", exact: true })).toBeFocused();
    await expect(page.getByRole("textbox", { name: "Szukaj ofert", exact: true })).toHaveValue("");
  });

test("homepage panels and marketplace keys use the K1 surface and key roles", async ({ page }) => {
  await page.goto("/#/");
  const cards = page.locator("main article.prototype-panel");
  await expect(cards).toHaveCount(3);
  for (const card of await cards.all()) {
    await expect(card).toHaveCSS("border-radius", "4px");
    await expect(card).toHaveCSS("border-top-color", "rgb(0, 0, 0)");
    await expect(card).toHaveCSS("background-color", "rgb(255, 253, 248)");
  }
  for (const width of [1280, 850, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/#/oferty");
    // Keys: mono uppercase label, 1 px contour with a thicker 4 px bottom edge, no drop shadow.
    const search = page.getByRole("button", { name: "Szukaj", exact: true });
    await expect(search).toHaveCSS("font-size", "13px");
    await expect(search).toHaveCSS("font-weight", "700");
    await expect(search).toHaveCSS("text-transform", "uppercase");
    await expect(search).toHaveCSS("line-height", "20px");
    await expect(search).toHaveCSS("border-top-width", "1px");
    await expect(search).toHaveCSS("border-bottom-width", "4px");
    await expect(search).toHaveCSS("box-shadow", "none");
    await page.goto("/#/oferty/ai-product-manager");
    const action = page.locator(".pp-offer-actions a").first();
    await expect(action).toHaveCSS("font-size", "13px");
    await expect(action).toHaveCSS("font-weight", "700");
    await expect(action).toHaveCSS("line-height", "20px");
    await expect(page.locator(".pp-offer-pay .pp-salary-tag")).toHaveCSS("line-height", "27px");
  }
});

test("process sheet keeps notes across keyboard tabs and saves stage history with focus", async ({
  page,
}) => {
  await choose(page, "Karolina Wiśniewska");
  await page.goto("/#/app/kandydaci/application-example");
  const note = page.getByLabel("Notatka rekrutacyjna (widoczna pracodawcy)");
  await expect(
    page.locator(".record-meta").getByText("Match Score: 72%", { exact: true }),
  ).toBeVisible();
  await expect(page.getByText("Wynik przykładowy", { exact: true })).toHaveCount(0);
  await expect(page.locator("iframe[title='Podgląd CV (PDF)']")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Pobierz CV (PDF)", exact: true })).toHaveCount(0);
  const text = "Dopytać o decyzje dotyczące automatyzacji obsługi.";
  await note.fill(text);
  const answer = page.getByRole("tab", { name: "Projekt", exact: true });
  const cv = page.getByRole("tab", { name: "CV", exact: true });
  await answer.focus();
  await page.keyboard.press("ArrowRight");
  await expect(cv).toBeFocused();
  await expect(cv).toHaveAttribute("aria-selected", "true");
  const preview = page.locator("iframe[title='Podgląd CV (PDF)']");
  await expect(preview).toBeVisible();
  await expect(preview).toHaveAttribute("src", /^\.?\/cv\/marek-nowak-cv-v1\.pdf#view=FitH$/);
  await page.setViewportSize({ width: 390, height: 900 });
  expect(
    await preview.evaluate((element) => element.getBoundingClientRect().right <= innerWidth),
  ).toBe(true);
  await page.setViewportSize({ width: 1280, height: 1000 });
  await expect(note).toHaveValue(text);
  await expect(page.getByRole("link", { name: "Pobierz CV (PDF)", exact: true })).toHaveAttribute(
    "href",
    /^\.?\/cv\/marek-nowak-cv-v1\.pdf$/,
  );
  await page.keyboard.press("Home");
  await expect(answer).toBeFocused();
  await expect(page.getByRole("tabpanel", { name: "Projekt", exact: true })).toContainText(
    "Aplikacja wysłana przed wprowadzeniem 4 pytań.",
  );
  await expect(note).toHaveValue(text);
  await expect(preview).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Pobierz CV (PDF)", exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "W przeglądzie", exact: true }).click();
  await expect(page.locator(".record-stage")).toBeFocused();
  await expect(note).toHaveValue("");
  await expect(page.locator(".process-timeline")).toContainText(text);
  await page.reload();
  await expect(page.locator(".process-timeline")).toContainText(text);
  await note.fill("Zakończenie przykładowego procesu.");
  await page.getByRole("button", { name: "Proces zakończony", exact: true }).click();
  await expect(page.locator(".record-stage")).toBeFocused();
  await expect(note).toHaveCount(0);
  await expect(page.locator(".record-actions")).toHaveCount(0);
  await expect(page.locator(".process-timeline li")).toHaveCount(3);
  const accessibility = await new AxeBuilder({ page }).include(".recruiting-record").analyze();
  expect(accessibility.violations).toEqual([]);
  await choose(page, "Marek Nowak");
  await page.goto("/#/app/aplikacje/application-example");
  await expect(page.getByText(text, { exact: true })).toHaveCount(0);
});

test("process sheet renders custom snapshots and long content on narrow screens", async ({
  page,
}) => {
  const state = initialState();
  state.activePersonId = "employer-brightlabs";
  const record = state.applications[0];
  record.candidateName = "Marek Nowak z bardzo długim przykładowym nazwiskiem";
  record.jobTitle =
    "Lider rozwoju produktów i automatyzacji procesów z wykorzystaniem sztucznej inteligencji";
  record.cv = "Zapisane niestandardowe CV z importu.\n" + "DoświadczenieBezSpacji".repeat(50);
  record.answer =
    "Długa polska odpowiedź z wieloma przykładami. ".repeat(60) + "DługiWyraz".repeat(60);
  await page.goto("/");
  await page.evaluate(({ key, raw }) => localStorage.setItem(key, raw), {
    key: STORAGE_KEY,
    raw: JSON.stringify(state),
  });
  await page.reload();
  await choose(page, "Karolina Wiśniewska");
  await page.goto("/#/app/kandydaci/application-example");
  await expect(page.getByText("Zapisana treść CV", { exact: true })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Pobierz CV (PDF)", exact: true })).toHaveCount(0);
  await page.getByRole("tab", { name: "CV", exact: true }).click();
  await expect(page.getByText("Zapisana treść CV", { exact: true })).toBeVisible();
  await expect(page.locator("iframe[title='Podgląd CV (PDF)']")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Pobierz CV (PDF)", exact: true })).toHaveCount(0);
  await expect(page.getByRole("tabpanel", { name: "CV", exact: true })).toContainText(record.cv);
  for (const width of [1280, 951, 950, 768, 767, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(() => {
        const elements = [...document.querySelectorAll(".recruiting-record, .recruiting-record *")];
        return (
          document.documentElement.scrollWidth <= innerWidth &&
          elements.every((element) => {
            const rect = element.getBoundingClientRect();
            return !rect.width || (rect.left >= -1 && rect.right <= innerWidth + 1);
          })
        );
      }),
    ).toBe(true);
  }
  await page.getByRole("tab", { name: "Projekt", exact: true }).click();
  await expect(page.getByRole("tabpanel", { name: "Projekt", exact: true })).toContainText(
    record.answer,
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

for (const width of [1280, 390]) {
  test(`application keeps editable draft while reading offer context at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    await choose(page, "Anna Kowalska");
    await page.goto("/#/oferty/ai-product-manager");
    const gap = await page.locator(".pp-offer-actions").evaluate((element) => {
      const [apply, save] = element.querySelectorAll("a, button");
      return save.getBoundingClientRect().top - apply.getBoundingClientRect().bottom;
    });
    expect(gap).toBeGreaterThanOrEqual(10);
    await page.getByRole("link", { name: "Aplikuj", exact: true }).click();
    const offer = page.getByRole("complementary", { name: "AI Product Manager", exact: true });
    await expect(offer).toContainText("BrightLabs");
    await expect(offer).toContainText("Hybrydowo");
    const form = page.getByRole("form", { name: "Twoja aplikacja", exact: true });
    const answer = form.getByRole("textbox", {
      name: "Czego dotyczył projekt lub inicjatywa?",
      exact: true,
    });
    const text = project.context;
    await fillProject(form);
    await approval(form).check();
    const description = offer.locator("summary");
    await description.focus();
    await page.keyboard.press("Enter");
    await expect(offer.locator("[data-job-description]")).toBeVisible();
    await expect(answer).toHaveValue(text);
    await expect(approval(form)).toBeChecked();
    await page.keyboard.press("Enter");
    await expect(offer.locator("[data-job-description]")).toBeHidden();
    await expect(form.getByRole("region", { name: "Twoje CV", exact: true })).toContainText(
      "CV z Twojego profilu",
    );
    await expect(form.getByRole("link", { name: "Pobierz CV (PDF)", exact: true })).toHaveAttribute(
      "href",
      /^\.?\/cv\/anna-kowalska-cv-v1\.pdf$/,
    );
    await form.getByRole("button", { name: "Zapisz szkic", exact: true }).click();
    await page.reload();
    await expect(answer).toHaveValue(text);
    await expect(form.getByRole("radio", { name: "2–5", exact: true })).toBeChecked();
    await expect(approval(form)).not.toBeChecked();
    const accessibility = await new AxeBuilder({ page }).include(".application-page").analyze();
    expect(accessibility.violations).toEqual([]);
  });
}

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test(`submission celebrates only once after success with motion ${reducedMotion}`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion });
    await choose(page, "Anna Kowalska");
    await page.goto("/#/aplikuj/ai-product-manager");
    const answer = page.getByRole("textbox", {
      name: "Czego dotyczył projekt lub inicjatywa?",
      exact: true,
    });
    await answer.fill("krótko");
    await page.getByRole("button", { name: "Wyślij aplikację", exact: true }).click();
    await expect(page.locator("#application-consent-error")).toBeVisible();
    await expect(page.locator(".confetti-burst")).toHaveCount(0);
    await fillProject(page);
    await page.getByRole("button", { name: "Zapisz szkic", exact: true }).click();
    await expect(page.locator(".confetti-burst")).toHaveCount(0);
    await approval(page).check();
    await page.clock.install({ time: new Date("2026-11-03T10:00:00Z") });
    await page.clock.pauseAt(new Date("2026-11-03T10:00:01Z"));
    await page.getByRole("button", { name: "Wyślij aplikację", exact: true }).click();
    await expect(page.getByRole("button", { name: "Wysłano!", exact: true })).toBeDisabled();
    await expect(answer).toBeDisabled();
    if (reducedMotion === "no-preference") {
      await expect(page.locator(".confetti-burst")).toHaveAttribute("aria-hidden", "true");
      expect(
        await page
          .locator(".confetti-burst")
          .evaluate((element) => getComputedStyle(element).pointerEvents),
      ).toBe("none");
      await expect(page.locator(".confetti-burst span")).toHaveCount(30);
    } else {
      await expect(page.locator(".confetti-burst")).toHaveCount(0);
    }
    await page.locator("form").dispatchEvent("submit");
    expect(
      await page.evaluate(
        (key) =>
          JSON.parse(localStorage.getItem(key)!).applications.filter(
            (item: { candidateId: string }) => item.candidateId === "candidate-anna",
          ).length,
        STORAGE_KEY,
      ),
    ).toBe(1);
    await page.clock.fastForward(reducedMotion === "reduce" ? 1 : 1000);
    await expect(page).toHaveURL(/#\/app\/aplikacje\?wyslano=1$/);
    await expect(page.locator(".confetti-burst")).toHaveCount(0);
    await page.reload();
    await expect(page.locator(".confetti-burst")).toHaveCount(0);
    await page.goto("/#/aplikuj/ai-product-manager");
    await expect(
      page.getByText("Aplikacja na tę ofertę została już wysłana.", { exact: true }),
    ).toBeVisible();
    await expect(page.locator(".confetti-burst")).toHaveCount(0);
  });
}

test("candidate record shares snapshot tabs while excluding employer notes and managing withdrawal focus", async ({
  page,
}) => {
  const state = initialState();
  state.activePersonId = "candidate-marek";
  const record = state.applications[0];
  record.stage = "reviewed";
  record.events.push({
    stage: "reviewed",
    at: "2026-11-02T10:00:00.000Z",
    note: "Notatka wyłącznie dla pracodawcy.",
  });
  record.sourceNotes = "Dawna prywatna notatka źródłowa.";
  record.generatedAnswer = "Dawna propozycja, która nie jest zatwierdzoną odpowiedzią.";
  await page.goto("/");
  await page.evaluate(({ key, raw }) => localStorage.setItem(key, raw), {
    key: STORAGE_KEY,
    raw: JSON.stringify(state),
  });
  await page.goto("/#/app/aplikacje/application-example");
  await page.reload();
  await expect(
    page.getByRole("heading", { level: 1, name: record.jobTitle, exact: true }),
  ).toBeVisible();
  await expect(page.locator(".record-meta")).toContainText("Match Score: 72%");
  await expect(page.locator("main")).not.toContainText(record.events[1].note);
  await expect(page.locator("main")).not.toContainText(record.sourceNotes);
  await expect(page.locator("main")).not.toContainText(record.generatedAnswer);
  await expect(page.getByRole("textbox")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Pobierz CV (PDF)", exact: true })).toHaveCount(0);
  await page.getByRole("tab", { name: "Projekt", exact: true }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "CV", exact: true })).toBeFocused();
  await expect(page.locator("iframe[title='Podgląd CV (PDF)']")).toHaveAttribute(
    "src",
    /^\.?\/cv\/marek-nowak-cv-v1\.pdf#view=FitH$/,
  );
  await expect(page.locator("main")).not.toContainText(record.events[1].note);
  await page.keyboard.press("Home");
  await expect(page.getByRole("tabpanel", { name: "Projekt", exact: true })).toContainText(
    record.answer,
  );
  const trigger = page.getByRole("button", { name: "Wycofaj aplikację", exact: true });
  const confirm = page.getByRole("button", { name: "Potwierdź wycofanie", exact: true });
  await trigger.click();
  await expect(confirm).toBeFocused();
  await page.getByRole("button", { name: "Anuluj", exact: true }).click();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await confirm.click();
  await expect(page.locator(".record-stage")).toHaveText("Wycofana");
  await expect(page.locator(".record-stage")).toBeFocused();
  await expect(trigger).toHaveCount(0);
  await expect(page.getByRole("status")).toHaveText("Aplikacja została wycofana.");
  const accessibility = await new AxeBuilder({ page }).include(".recruiting-record").analyze();
  expect(accessibility.violations).toEqual([]);
  await page.reload();
  await expect(page.locator(".record-stage")).toHaveText("Wycofana");
  await expect(trigger).toHaveCount(0);
  await choose(page, "Anna Kowalska");
  await page.goto("/#/app/aplikacje/application-example");
  await expect(
    page.getByRole("heading", { name: "Nie znaleziono strony", exact: true }),
  ).toBeVisible();
});

test("candidate snapshot supports custom CV and long content at desktop and mobile widths", async ({
  page,
}) => {
  const state = initialState();
  state.activePersonId = "candidate-marek";
  const record = state.applications[0];
  record.jobTitle =
    "Starszy lider rozwoju produktów i automatyzacji z wykorzystaniem sztucznej inteligencji";
  record.cv = "Niestandardowa zapisana treść CV.\n" + "DoświadczenieBezSpacji".repeat(70);
  record.answer = "Opis realizowanych projektów i podejmowanych decyzji. ".repeat(40);
  await page.goto("/");
  await page.evaluate(({ key, raw }) => localStorage.setItem(key, raw), {
    key: STORAGE_KEY,
    raw: JSON.stringify(state),
  });
  await page.goto("/#/app/aplikacje/application-example");
  await page.reload();
  await page.getByRole("tab", { name: "CV", exact: true }).click();
  await expect(page.getByRole("tabpanel", { name: "CV", exact: true })).toContainText(record.cv);
  await expect(page.locator("iframe[title='Podgląd CV (PDF)']")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Pobierz CV (PDF)", exact: true })).toHaveCount(0);
  for (const width of [1280, 1100, 951, 950, 600, 390, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
  await page.getByRole("tab", { name: "Projekt", exact: true }).click();
  await expect(page.getByRole("tabpanel", { name: "Projekt", exact: true })).toContainText(
    record.answer,
  );
});

function p13Scenario(long = false): State {
  const state = initialState();
  state.activePersonId = "candidate-anna";
  const job = state.jobs[1];
  const word = long ? "Automatyzacjaprocesówobsługiklientów".repeat(4) + " " : "";
  const description = {
    ...project,
    context: word + project.context + (long ? " w wielu oddziałach ".repeat(20) : ""),
    ownWork: word + project.ownWork,
    ownership: word + project.ownership,
    effect: word + project.effect,
  };
  const composed = composeApplicationText(description);
  state.applications.push({
    ...state.applications[0],
    id: "anna-p13",
    candidateId: "candidate-anna",
    candidateName: "Anna Kowalska",
    jobId: job.id,
    companyId: job.companyId,
    jobTitle: job.title,
    cv: state.people.find((person) => person.id === "candidate-anna")!.cv,
    score: state.people.find((person) => person.id === "candidate-anna")!.exampleScore,
    summary: state.people.find((person) => person.id === "candidate-anna")!.exampleSummary,
    answer: composed,
    projectDescription: description,
    events: [{ stage: "submitted", at: "2026-11-20T10:00:00.000Z", note: "" }],
  });
  state.savedDescriptions = Array.from({ length: long ? 10 : 2 }, (_, index) => ({
    id: `saved-${index}`,
    candidateId: "candidate-anna",
    savedAt: `2026-11-${String(10 + index).padStart(2, "0")}T10:00:00.000Z`,
    description: { ...description, context: `Projekt ${index + 1}: ${description.context}` },
  }));
  state.drafts.push({
    candidateId: "candidate-anna",
    jobId: state.jobs[0].id,
    notes: "",
    generated: "",
    answer: composed,
    projectDescription: description,
  });
  return stateSchema.parse(state);
}

test("P13 scenario data round-trips through export, import and reset", async ({ page }) => {
  await choose(page, "Anna Kowalska");
  await page.goto("/#/app/settings");
  const importFile = async (name: string, data: unknown) => {
    await page.getByLabel("Importuj plik scenariusza").setInputFiles({
      name,
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(data)),
    });
    await page.getByRole("button", { name: "Importuj", exact: true }).click();
    await expect(page.getByText("Dane zostały zaimportowane.", { exact: true })).toBeVisible();
  };
  const stored = () => page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), STORAGE_KEY);
  const before = JSON.parse(JSON.stringify(initialState()));
  delete before.savedDescriptions;
  before.activePersonId = "candidate-anna";
  await importFile("przed-p13.json", before);
  expect((await stored()).savedDescriptions).toEqual([]);
  const scenario = JSON.parse(JSON.stringify(p13Scenario()));
  await importFile("p13.json", scenario);
  expect(await stored()).toEqual(scenario);
  const downloaded = page.waitForEvent("download");
  await page.getByRole("button", { name: "Eksportuj dane", exact: true }).click();
  const exported = JSON.parse(await readFile((await (await downloaded).path())!, "utf8"));
  expect(exported).toEqual(scenario);
  await importFile("eksport-p13.json", exported);
  expect(await stored()).toEqual(scenario);
  await page.goto("/#/app/aplikacje/anna-p13");
  await expect(page.getByRole("tabpanel", { name: "Projekt", exact: true })).toContainText(
    project.ownWork,
  );
  await page.goto("/#/app/settings");
  await page.getByRole("button", { name: "Resetuj scenariusz", exact: true }).click();
  await page.getByRole("button", { name: "Resetuj", exact: true }).click();
  const reset = await stored();
  expect(reset.savedDescriptions).toEqual([]);
  expect(reset.drafts).toEqual([]);
  expect(reset.applications.map((item: { id: string }) => item.id)).toEqual([
    "application-example",
  ]);
  expect(reset.applications[0].projectDescription).toBeUndefined();
});

test("P13 screens reflow at 1280/850/390/320 with long Polish content and pass axe", async ({
  page,
}) => {
  test.setTimeout(90_000);
  const scenario = p13Scenario(true);
  await page.goto("/");
  await page.evaluate(({ key, raw }) => localStorage.setItem(key, raw), {
    key: STORAGE_KEY,
    raw: JSON.stringify(scenario),
  });
  await page.reload();
  const longWord = "Automatyzacjaprocesówobsługiklientów";
  const projectPanel = () => page.getByRole("tabpanel", { name: "Projekt", exact: true });
  const fits = () =>
    page.evaluate(() => {
      const elements = [...document.querySelectorAll("main, main *")];
      return (
        document.documentElement.scrollWidth <= innerWidth &&
        elements.every((element) => {
          const rect = element.getBoundingClientRect();
          return !rect.width || (rect.left >= -1 && rect.right <= innerWidth + 1);
        })
      );
    });
  const routes: [string, string, () => Promise<void>][] = [
    [
      "Anna Kowalska",
      `/#/aplikuj/${scenario.jobs[0].slug}`,
      async () => {
        await expect(
          page.getByRole("textbox", {
            name: "Czego dotyczył projekt lub inicjatywa?",
            exact: true,
          }),
        ).toHaveValue(new RegExp(longWord));
        await expect(
          page.getByRole("region", { name: "Tak zobaczy to rekruter", exact: true }),
        ).toContainText(longWord);
        await page.getByRole("button", { name: "Wyślij aplikację", exact: true }).click();
        await expect(page.locator("#application-consent-error")).toBeVisible();
      },
    ],
    [
      "Anna Kowalska",
      "/#/app/aplikacje/anna-p13",
      async () => {
        await expect(projectPanel()).toContainText(longWord);
      },
    ],
    [
      "Anna Kowalska",
      "/#/app/profil",
      async () => {
        await expect(page.locator(".saved-description-item")).toHaveCount(10);
        for (const summary of await page.locator(".saved-description-preview summary").all())
          await summary.click();
        await expect(page.locator(".saved-description-preview[open]")).toHaveCount(10);
      },
    ],
    [
      scenario.people.find(
        (person) => person.role === "employer" && person.companyId === scenario.jobs[1].companyId,
      )!.name,
      "/#/app/kandydaci/anna-p13",
      async () => {
        await expect(projectPanel()).toContainText(longWord);
        await expect(page.locator(".record-meta")).toContainText("Match Score: 84%");
      },
    ],
  ];
  for (const [person, route, prepare] of routes) {
    await choose(page, person);
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(route);
    await page.reload();
    await prepare();
    const accessibility = await new AxeBuilder({ page }).include("main").analyze();
    expect(accessibility.violations, route).toEqual([]);
    for (const width of [1280, 851, 850, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
      );
      const offenders = await page.evaluate(() =>
        [...document.querySelectorAll("main, main *")]
          .filter((element) => {
            const rect = element.getBoundingClientRect();
            return rect.width && (rect.left < -1 || rect.right > innerWidth + 1);
          })
          .slice(0, 6)
          .map(
            (element) =>
              `${element.tagName}.${element.className}#${element.id}:${Math.round(element.getBoundingClientRect().right)}`,
          ),
      );
      expect(offenders, `${route} at ${width}px`).toEqual([]);
      expect(await fits(), `${route} at ${width}px`).toBe(true);
    }
  }
  await choose(page, "Anna Kowalska");
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto(`/#/aplikuj/${scenario.jobs[0].slug}`);
  await page.getByRole("button", { name: "Użyj zapisanego opisu", exact: true }).click();
  const picker = page.getByRole("dialog", { name: "Użyj zapisanego opisu" });
  await expect(picker.getByRole("listitem")).toHaveCount(10);
  const settled = () =>
    page.waitForFunction(() =>
      [...document.querySelectorAll("[role=dialog]")].every(
        (element) => getComputedStyle(element).opacity === "1",
      ),
    );
  await settled();
  const pickerAxe = await new AxeBuilder({ page }).include("[role=dialog]").analyze();
  expect(pickerAxe.violations).toEqual([]);
  expect(
    await picker.evaluate((element) => {
      const rect = element.getBoundingClientRect();
      return (
        rect.left >= 0 && rect.right <= innerWidth && element.scrollWidth <= element.clientWidth
      );
    }),
  ).toBe(true);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Zapisz opis na koncie", exact: true }).click();
  const saveDialog = page.getByRole("dialog", { name: "Zapisz opis na koncie" });
  await expect(
    saveDialog.getByRole("radio", { name: "Zapisz jako nowy", exact: true }),
  ).toBeDisabled();
  await settled();
  const saveAxe = await new AxeBuilder({ page }).include("[role=dialog]").analyze();
  expect(saveAxe.violations).toEqual([]);
});

test("every route tells visitors it is a prototype with fictional data", async ({ page }) => {
  const strip = page.locator(".k1-proto-strip");
  for (const width of [1280, 390, 320]) {
    await page.setViewportSize({ width, height: 800 });
    for (const path of ["/#/", "/#/oferty", "/#/oferty/ai-product-manager"]) {
      await page.goto(path);
      await expect(strip).toContainText("Prototyp do ćwiczeń");
      await expect(strip).toContainText("nie wpisuj prawdziwych danych");
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
    }
  }
  await choose(page, "Karolina Wiśniewska");
  await expect(strip).toBeVisible();
  await strip.getByRole("link", { name: "jak działa prototyp" }).click();
  await expect(page.getByRole("heading", { name: "Prywatność prototypu" })).toBeVisible();
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  expect(results.violations).toEqual([]);
});

test("two tabs keep each other's changes and their own person", async ({ context }) => {
  const candidate = await context.newPage();
  await choose(candidate, "Anna Kowalska");
  const employer = await context.newPage();
  await choose(employer, "Karolina Wiśniewska");

  await candidate.goto("/#/oferty");
  await expect(candidate.locator(".k1-person")).toContainText("Anna Kowalska");
  await candidate
    .getByRole("button", { name: /^Zapisz ofertę:/ })
    .nth(0)
    .click();

  await employer.goto("/#/app/organizacja");
  await employer.getByLabel("Opis firmy").fill("Opis zapisany w drugiej karcie.");
  await employer.getByRole("button", { name: "Zapisz dane firmy" }).click();
  await expect(employer.getByRole("status")).toContainText("zostały zapisane");

  await candidate
    .getByRole("button", { name: /^Zapisz ofertę:/ })
    .nth(1)
    .click();
  await expect(candidate.locator(".k1-person")).toContainText("Anna Kowalska");

  const stored = stateSchema.parse(
    JSON.parse(
      (await candidate.evaluate((key) => localStorage.getItem(key), STORAGE_KEY)) ?? "null",
    ),
  );
  expect(stored.saved.filter((x) => x.candidateId === "candidate-anna")).toHaveLength(2);
  expect(stored.companies.map((x) => x.description)).toContain("Opis zapisany w drugiej karcie.");
  await employer.goto("/#/app/kandydaci");
  await expect(employer.locator(".k1-person")).toContainText("Karolina Wiśniewska");
});

test("unexpected render error shows a recovery screen with the saved data", async ({ page }) => {
  await choose(page, "Anna Kowalska");
  const saved = await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY);
  await page.addInitScript(() => {
    if (sessionStorage.getItem("break-render") !== "off")
      String.prototype.localeCompare = () => {
        throw new Error("Forced test failure");
      };
  });
  await page.goto("/#/oferty");
  await page.reload();
  await expect(page.getByRole("heading", { name: "Coś poszło nie tak" })).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Pobierz zapisane dane" }).click();
  const file = await (await download).path();
  expect(await readFile(file, "utf8")).toBe(saved);
  await page.evaluate(() => sessionStorage.setItem("break-render", "off"));
  await page.getByRole("button", { name: "Odśwież stronę" }).click();
  await expect(page.getByRole("heading", { name: "Coś poszło nie tak" })).toHaveCount(0);
  await expect(page.locator(".k1-person")).toContainText("Anna Kowalska");
});

test("a tab with unsaved in-memory changes is not overwritten by another tab", async ({
  context,
}) => {
  const failing = await context.newPage();
  await failing.addInitScript(() => {
    Object.defineProperty(Storage.prototype, "setItem", {
      value() {
        throw new Error("Storage denied");
      },
    });
  });
  await choose(failing, "Anna Kowalska");
  await failing.goto("/#/oferty");
  await failing
    .getByRole("button", { name: /^Zapisz ofertę:/ })
    .nth(0)
    .click();
  const other = await context.newPage();
  await choose(other, "Karolina Wiśniewska");
  await expect(failing.getByRole("status").first()).toContainText(
    "Inna karta zapisała nowsze dane",
  );
  await expect(failing.locator(".k1-person")).toContainText("Anna Kowalska");
  await expect(failing.getByRole("button", { name: /^Zapisz ofertę:/ }).nth(0)).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});
