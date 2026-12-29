import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const desktop = { width: 1440, height: 900 };
const mobile = { width: 390, height: 844 };

async function expectNoOverflow(page: Page) {
  expect(
    await page.evaluate(() => {
      const root = document.documentElement;
      return root.scrollWidth - root.clientWidth;
    }),
  ).toBe(0);
}

async function expectAccessible(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(
    violations.map(({ id, nodes }) => ({
      id,
      targets: nodes.map((node) => ({
        element: node.target,
        details: node.failureSummary,
      })),
    })),
  ).toEqual([]);
}

test("desktop runway follows native scroll and supports keyboard chapter navigation", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.setViewportSize(desktop);
  await page.emulateMedia({
    colorScheme: "light",
    reducedMotion: "no-preference",
  });
  await page.goto("/");
  const story = page.getByRole("region", { name: "Portfolio story" });
  const intro = story.getByRole("button", { name: "Introduction" });
  await expect(story).toHaveAttribute("data-mode", "scroll");
  await expect(intro).toHaveAttribute("aria-current", "step");
  await expectAccessible(page);
  await expectNoOverflow(page);

  await page.evaluate(() =>
    window.scrollTo({ top: window.innerHeight * 0.72, behavior: "instant" }),
  );
  await expect(
    story.getByRole("heading", { name: "Built for precision." }),
  ).toBeVisible();
  await expect(story.locator("article").first()).toHaveAttribute("inert", "");
  await expect
    .poll(() =>
      story
        .locator("article")
        .nth(1)
        .evaluate((el) => Number(getComputedStyle(el).opacity)),
    )
    .toBeGreaterThan(0.9);
  await expect(story.getByRole("heading", { level: 1 })).toHaveCount(0);

  const next = story.getByRole("button", { name: "Next chapter" });
  await next.focus();
  await next.press("Enter");
  await expect(
    story.getByRole("heading", { name: "Evidence into practice." }),
  ).toBeVisible();
  await expect(next).toBeFocused();
  await next.press("Enter");
  await expect(
    story.getByRole("button", { name: "Explore a discipline" }),
  ).toHaveAttribute("aria-current", "step");
  await story
    .getByRole("button", { name: "Binary Builds", exact: true })
    .click();
  await expect(
    story.getByRole("link", { name: "Explore Binary Builds" }),
  ).toHaveAttribute("href", "/ventures");
  await expect(
    story.getByRole("button", { name: "Binary Builds", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expectAccessible(page);
  await story.getByRole("button", { name: "Previous chapter" }).click();
  await expect(
    story.getByRole("heading", { name: "Evidence into practice." }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});

test("mobile supports native scroll, navigation, and persisted dark mode", async ({
  page,
}) => {
  await page.setViewportSize(mobile);
  await page.emulateMedia({
    colorScheme: "light",
    reducedMotion: "no-preference",
  });
  await page.goto("/");
  const story = page.getByRole("region", { name: "Portfolio story" });
  await expect(story).toHaveAttribute("data-mode", "scroll");
  await expectNoOverflow(page);
  await story.getByRole("button", { name: "Explore a discipline" }).click();
  await expect(
    story.getByRole("heading", { name: "Explore a discipline." }),
  ).toBeInViewport();
  const software = story.getByRole("button", {
    name: "Binary Builds",
    exact: true,
  });
  await software.click();
  await expect(
    story.getByRole("link", { name: "Explore Binary Builds" }),
  ).toBeInViewport();
  await expectNoOverflow(page);
  await page.getByRole("button", { name: /Theme: System/ }).click();
  await page.getByRole("button", { name: /Theme: Light/ }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await story.getByRole("button", { name: "Introduction" }).click();
  await expect(
    story.getByRole("button", { name: "Introduction" }),
  ).toHaveAttribute("aria-current", "step");
  await page.getByRole("button", { name: "Open menu" }).click();
  await page
    .getByRole("navigation", { name: "Primary navigation" })
    .getByRole("link", { name: "Publications" })
    .focus();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Open menu" })).toBeFocused();
  await expectAccessible(page);
  for (const route of ["/contact", "/resume"]) {
    await page.goto(route);
    await expectNoOverflow(page);
    await expectAccessible(page);
  }
});

test("reduced motion uses discrete steps and keeps WebGL off", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/");
  const story = page.getByRole("region", { name: "Portfolio story" });
  await expect(story).toHaveAttribute("data-mode", "steps");
  await expect(
    story.getByRole("img", { name: /abstract blue crystal/ }),
  ).toBeVisible();
  await expect(story.locator("canvas")).toHaveCount(0);
  await story.getByRole("button", { name: "Next chapter" }).click();
  await expect(
    story.getByRole("heading", { name: "Built for precision." }),
  ).toBeVisible();
  await expect(
    story.getByRole("button", { name: "Clinical practice" }),
  ).toHaveAttribute("aria-current", "step");
  await expect(story.locator("canvas")).toHaveCount(0);
  await expectNoOverflow(page);
  await expectAccessible(page);
});

test("the publication archive can be searched and filtered", async ({
  page,
}) => {
  await page.goto("/publications");
  const search = page.getByRole("searchbox", { name: "Search publications" });
  const records = page.getByRole("article");
  await expect(records).not.toHaveCount(0);
  await search.fill("zzzz-no-such-record");
  await expect(records).toHaveCount(0);
  await expect(page.getByRole("status")).toHaveText(
    "No matching publications.",
  );
  await search.clear();
  await page.getByRole("button", { name: /Patent Pub/ }).click();
  await expect(records).toHaveCount(1);
  await expect(records.first()).toContainText("Patent");
  await page.getByText("Citation details").click();
  await expect(records.first().locator("details")).toHaveAttribute("open", "");
  await expectAccessible(page);
});

test("poster and security headers are available without JavaScript", async ({
  browser,
  request,
}) => {
  const response = await request.get("/assets/orbit-poster-v1.svg");
  expect(response.ok()).toBeTruthy();
  expect(response.headers()["cache-control"]).toContain("immutable");
  expect(response.headers()["x-content-type-options"]).toBe("nosniff");
  expect(response.headers()["referrer-policy"]).toBe(
    "strict-origin-when-cross-origin",
  );
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("/");
    await expect(
      page.getByRole("img", { name: /abstract blue crystal/ }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Built for precision." }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "View & Download Résumé" }),
    ).toBeVisible();
  } finally {
    await context.close();
  }
});
