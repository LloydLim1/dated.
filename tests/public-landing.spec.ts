import { expect, test } from "@playwright/test";

test.use({ launchOptions: { args: ["--enable-unsafe-swiftshader"] } });

test.describe("scroll story", () => {
  test("the WebGL story follows native scrolling in both directions", async ({ page }) => {
    await page.goto("/#how-it-works");
    const story = page.locator(".landing-story");
    await expect(story).toHaveAttribute("data-rendered", "true", { timeout: 20_000 });
    await expect(story.locator("canvas")).toBeVisible();

    for (const name of ["Keep the moment", "Help local places learn", "Find somewhere new"]) {
      const chapter = story.getByRole("article").filter({ has: page.getByRole("heading", { name }) });
      await chapter.evaluate((node) => node.scrollIntoView({ block: "center" }));
      await expect(chapter).toHaveAttribute("data-current", "");
    }

    await story.getByRole("link", { name: "Journal", exact: true }).click();
    await expect(story.getByRole("link", { name: "Journal", exact: true })).toHaveAttribute("aria-current", "step");
    await expect(story.locator("#journal .landing-story-card")).not.toHaveCSS("transform", "none");
    await expect(story.getByRole("link", { name: "Explore the map" })).toHaveAttribute("href", "/explore");

    const stage = story.locator(".landing-story-stage");
    const readProgress = () => stage.evaluate((node) => Number(node.style.getPropertyValue("--story-progress")));
    for (const viewport of [{ width: 1024, height: 768 }, { width: 390, height: 844 }, { width: 667, height: 375 }]) {
      await page.setViewportSize(viewport);
      await story.getByRole("link", { name: "Rewards", exact: true }).click();
      await expect(story.getByRole("link", { name: "Rewards", exact: true })).toHaveAttribute("aria-current", "step");
      const start = await readProgress();
      await page.mouse.wheel(0, 20);
      await expect.poll(readProgress).toBeGreaterThan(start);
      await page.mouse.wheel(0, -20);
      await expect.poll(readProgress).toBeCloseTo(start, 3);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width);
    }
  });

  test("reduced motion shows all chapters and skips the canvas", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/#how-it-works");
    await expect(page.locator(".landing-story-stage")).toHaveCSS("position", "relative");
    await page.getByRole("heading", { name: "Help local places learn" }).scrollIntoViewIfNeeded();
    await expect(page.locator(".landing-story canvas")).toHaveCount(0);
    await expect(page.getByRole("link", { name: "See how it works for businesses" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });
});

test("public landing explains the customer and business journeys", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: /Find your kind of place/ }),
  ).toBeVisible();
  await expect(page.getByText("Free for customers", { exact: true })).toBeVisible();
  await expect(
    page.getByText("Rewards are for eligible participation, never for a positive rating."),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Explore business tools" }),
  ).toHaveAttribute("href", "/business");

  const chapters = page.getByRole("navigation", { name: "Story chapters" });
  await expect(chapters.getByRole("link", { name: "Journal" })).toHaveAttribute("href", "#journal");
  await expect(chapters.getByRole("link", { name: "Rewards" })).toHaveAttribute("href", "#rewards");
  await expect(page.getByRole("heading", { name: /Find your kind of place/ })).toHaveCSS("font-family", /^Tanker/);
  await expect(page.getByText("Free for customers", { exact: true })).toHaveCSS("font-family", /^Satoshi/);

  const menu = page.getByText("Menu", { exact: true });
  await menu.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("navigation", { name: "Main menu" }).getByRole("link", { name: "Sign in" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await expect(page.getByRole("navigation", { name: "Main menu" })).toBeHidden();
});

test("landing calls open the requested customer and business sign-in modes", async ({
  page,
}) => {
  test.setTimeout(70_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  // The dialog opens after the app's bootstrap request, which compiles the API on its first run.
  const [bootstrap] = await Promise.all([
    page.waitForResponse((response) => new URL(response.url()).pathname === "/api/bootstrap", { timeout: 55_000 }),
    page.getByRole("link", { name: "Join Dated" }).click(),
  ]);
  expect(bootstrap.ok()).toBeTruthy();
  await expect(page).toHaveURL(/\/explore(?:\?|$)/);
  const customerDialog = page.getByRole("dialog");
  await expect(customerDialog).toBeVisible();
  await expect(customerDialog.getByLabel("Your name")).toBeVisible();
  await expect(customerDialog.getByLabel("Your name")).toHaveCSS("font-family", /^Satoshi/);
  await page.getByRole("button", { name: "Close dialog" }).click();

  await page.goto("/business?auth=login");
  const businessDialog = page.getByRole("dialog");
  await expect(businessDialog).toBeVisible();
  await expect(
    businessDialog.getByRole("button", { name: "Welcome back" }),
  ).toHaveClass(/selected/);
  await expect(businessDialog.getByLabel("Email address")).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  ).toBeTruthy();
});
