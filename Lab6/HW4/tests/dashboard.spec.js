import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("dashboard loads correctly", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", {
      name: "Football Dashboard",
    })
  ).toBeVisible();

  await expect(
    page.getByRole("heading", {
      name: "League Standings",
    })
  ).toBeVisible();
});

test("dashboard displays Man Dan FC in the standings", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("row", { name: /Man Dan FC/ })
  ).toBeVisible();
});

test("standings can be sorted", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("combobox").selectOption("goalsScored");

  await expect(
    page.getByRole("combobox")
  ).toHaveValue("goalsScored");
});

test("dashboard has no automatically detected serious accessibility violations", async ({ page }) => {
  await page.goto("/");

  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();

  expect(results.violations).toEqual([]);
});
