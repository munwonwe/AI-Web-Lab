import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { places, programs, cafe, market, library } from "../src/content";
import { dateKey } from "../src/passport";
async function finish(page: Page, answers: string[]) {
  for (const [i, answer] of answers.entries()) {
    await page.getByRole("button", { name: answer, exact: true }).click();
    await page
      .getByRole("button", {
        name: i === answers.length - 1 ? "Finish" : "Next",
        exact: true,
      })
      .click();
  }
}
async function issue(page: Page) {
  await page.goto("#/place/immigration");
  await page.getByLabel("English nickname").fill("Rowan");
  await page.getByRole("button", { name: "Begin interview" }).click();
  await finish(page, ["I’m here to practise my English."]);
  await expect(page.getByText("Rowan")).toBeVisible();
}
test.beforeEach(async ({ page }) => {
  await page.goto("./");
  await page.getByRole("button", { name: "Switch to English" }).click();
});
test("hero asset, navigation, language, mobile layout and keyboard map", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  expect((await page.request.get("./village.webp")).ok()).toBeTruthy();
  await page.getByRole("link", { name: "Enter the Village" }).click();
  for (const [id, title] of places)
    await expect(
      page.locator(".map").getByRole("link", { name: title }),
    ).toHaveAttribute("href", "#/place/" + id);
  const pin = page.locator(".map").getByRole("link", { name: "Maple Café" });
  await pin.focus();
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("heading", { name: "Maple Café", exact: true }),
  ).toBeVisible();
  await page.setViewportSize({ width: 375, height: 812 });
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  for (const [label, heading] of [
    ["Explore Village", "Explore the Village"],
    ["English Programs", "English Programs"],
    ["Special Events", "Special Events"],
    ["Village Gazette", "Evergreen Gazette"],
    ["Gallery", "Village Gallery"],
    ["About Us", "About Evergreen"],
    ["Visit & Experience", "Visit & Experience"],
  ]) {
    await page
      .locator("nav")
      .getByRole("link", { name: label, exact: true })
      .click();
    await expect(
      page.getByRole("heading", { name: heading, exact: true }),
    ).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(375);
    await page.getByRole("button", { name: "Menu", exact: true }).click();
  }
  await page.getByRole("button", { name: "한국어로 전환" }).click();
  await expect(
    page.getByRole("heading", { name: "방문 안내 및 체험 신청" }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});
test("all ten programs, retry feedback, duplicate awards, reload and JSON files", async ({
  page,
}) => {
  await issue(page);
  for (const p of programs) {
    await page.goto("#/program/" + p.id);
    await page
      .getByRole("button", { name: p.questions[0].distractors[0], exact: true })
      .click();
    await expect(page.getByText("Try again.", { exact: true })).toBeVisible();
    await finish(
      page,
      p.questions.map((q) => q.answer),
    );
    await expect(page.getByText("Mission complete")).toBeVisible();
  }
  await page.goto("#/program/missing");
  await finish(
    page,
    programs[0].questions.map((q) => q.answer),
  );
  await page.goto("#/passport");
  await expect(page.getByText(/550 XP/)).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Rowan" })).toBeVisible();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export JSON" }).click();
  const download = await downloadPromise;
  await page
    .getByLabel("Restore passport from JSON")
    .setInputFiles({
      name: "bad.json",
      mimeType: "application/json",
      buffer: Buffer.from("{}"),
    });
  await expect(page.getByText(/Invalid passport file/)).toBeVisible();
  await expect(page.getByText(/550 XP/)).toBeVisible();
  await page
    .getByLabel("Restore passport from JSON")
    .setInputFiles((await download.path())!);
  await expect(page.getByText("Passport restored.")).toBeVisible();
});
test("each location awards its own stamp", async ({ page }) => {
  await issue(page);
  await page.goto("#/place/cafe");
  await page.getByRole("button", { name: /Breakfast tea/ }).click();
  await page.getByRole("button", { name: /Butter scone/ }).click();
  await finish(
    page,
    cafe.map((q) => q.answer),
  );
  await page.goto("#/place/mystery");
  for (const clue of await page.locator(".paper").getByRole("checkbox").all())
    await clue.check();
  await finish(
    page,
    programs[0].questions.map((q) => q.answer),
  );
  await page.goto("#/place/station");
  await page.getByRole("button", { name: "Millbrook" }).click();
  await page.getByRole("button", { name: "Buy ticket" }).click();
  await finish(
    page,
    programs[3].questions.map((q) => q.answer),
  );
  await page.goto("#/place/library");
  await finish(
    page,
    library.map((q) => q.answer),
  );
  await page.goto("#/place/market");
  await page.getByRole("button", { name: /Orchard apples/ }).click();
  await finish(
    page,
    market.map((q) => q.answer),
  );
  for (const [id, i] of [
    ["lab", 8],
    ["theatre", 7],
  ] as const) {
    await page.goto("#/place/" + id);
    await page
      .locator("textarea")
      .fill("I can explain my idea to the village today.");
    await page.getByRole("button", { name: "Save rehearsal draft" }).click();
    await finish(
      page,
      programs[i].questions.map((q) => q.answer),
    );
  }
  await page.goto("#/passport");
  await expect(page.getByText(/400 XP/)).toBeVisible();
  await expect(page.getByText(/Village Explorer/)).toBeVisible();
});

test("daily mission, treasure, season settings and visit itinerary", async ({ page }) => {
  await issue(page);
  await page.goto("#/events");
  await page.getByLabel("Village season").selectOption("3");
  await expect(page.getByRole("heading", { name: "The Lantern Express" })).toBeVisible();
  await page.getByRole("button", { name: "Toggle night mode" }).click();
  await expect(page.locator(".app")).toHaveClass(/night/);
  await page.getByLabel("Reduce animation").check();
  await expect(page.locator(".app")).toHaveClass(/reduced/);
  await page.getByRole("link", { name: "Today’s mission" }).click();
  const dayIndex = Math.floor(Date.parse(dateKey()) / 86400000);
  await finish(page, [programs[dayIndex % programs.length].questions[0].answer]);
  await page.goto("#/village");
  await page.getByRole("link", { name: "Hidden treasure" }).click();
  await finish(page, ["Watch where you put your feet."]);
  await page.goto("#/passport");
  await expect(page.getByText(/150 XP/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Print certificate" })).toBeVisible();
  await page.emulateMedia({ media: "print" });
  await expect(page.getByRole("heading", { name: "Certificate of Participation" })).toBeVisible();
  await page.emulateMedia({ media: "screen" });
  await page.goto("#/visit");
  await page.getByLabel("Preferred date").fill(dateKey());
  await page.getByRole("button", { name: "Create demo itinerary" }).click();
  await expect(page.getByRole("status")).toContainText("Demo itinerary");
});

test("continues learning and offers export when browser storage is blocked", async ({page}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() { throw new DOMException("Storage unavailable", "SecurityError"); },
    });
  });
  await page.goto("./");
  await page.getByRole("button", { name: "Switch to English" }).click();
  await expect(page.getByRole("alert")).toContainText("Export your passport");
  await issue(page);
  await page.goto("#/passport");
  await expect(page.getByText(/50 XP/)).toBeVisible();
});
