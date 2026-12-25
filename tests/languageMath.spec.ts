import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import {
  buildMatrix,
  compareVectors,
  weightMatrix,
  SAMPLE_DOCUMENTS,
} from "../languageMath";
import reference from "../language_math.json" with { type: "json" };
import { moduleOf, parse } from "../lessons";

test("count matrices and scores match CPython", () => {
  const { terms, rows } = buildMatrix(SAMPLE_DOCUMENTS);
  const calculation = compareVectors(rows[0], rows[1]);
  const weights = weightMatrix(rows, terms.length);
  const result = (i: number) => reference[i].steps.at(-1)!.values.result;
  expect(terms).toEqual(["moon", "rover", "dog"]);
  expect(rows[0][0]).toBe(result(0));
  expect(rows[0]).toEqual(result(1));
  expect(rows).toEqual(result(2));
  expect(calculation.products).toEqual([2, 1, 0]);
  expect(calculation.dot).toBe(result(3));
  expect(calculation.lengths[0]).toBeCloseTo(Number(result(4)), 12);
  expect(calculation.cosine).toBeCloseTo(Number(result(5)), 12);
  expect(weights.weighted[1][2]).toBeCloseTo(Number(result(6)), 12);
  expect(
    moduleOf(parse('{"version":1,"lesson":32,"events":[]}').lesson).start,
  ).toBe(26);
});

test("empty, case-sensitive, proportional and corpus-dependent inputs", () => {
  const { terms, rows } = buildMatrix([
    "moon moon rover",
    "Moon moon rover!",
    "",
  ]);
  expect(terms).toEqual(["moon", "rover", "Moon", "rover!"]);
  expect(rows).toEqual([
    [2, 1, 0, 0],
    [1, 0, 1, 1],
    [0, 0, 0, 0],
  ]);
  expect(compareVectors(rows[0], rows[2]).cosine).toBeNull();
  expect(compareVectors([], []).cosine).toBeNull();
  expect(compareVectors([2, 1], [4, 2]).cosine).toBeCloseTo(1, 12);
  expect(compareVectors([1, 0], [0, 1]).cosine).toBe(0);
  expect(() => compareVectors([1], [])).toThrow();
  expect(weightMatrix([[0], [1]], 1).weighted[1][0]).toBeCloseTo(
    1 + Math.log(3 / 2),
  );
  expect(weightMatrix([[0], [1], [2]], 1).weighted[1][0]).toBeCloseTo(
    1 + Math.log(4 / 3),
  );
  expect(weightMatrix([[], []], 0).weighted).toEqual([[], []]);
});

test("hand count, zero cosine, TF-IDF and offline progress", async ({
  page,
  browserName,
}) => {
  await page.goto("/");
  await page.getByText("Open Word Laboratory").tap();
  await page.getByText("06 · Language Mathematics").tap();
  await expect(page.getByText("Document A · 2 matches")).toBeVisible();
  const stage = (number: number) =>
    page.locator(".track button").nth(number).tap();
  await stage(2);
  await expect(page.getByRole("table")).toContainText("Document-term counts");
  const next = page.getByLabel("Next step", { exact: true });
  await next.tap();
  await next.tap();
  await expect(page.locator(".active")).toContainText("result = []");
  await stage(3);
  await page.getByLabel("Your answer").fill("1");
  await page.getByText("Check answer").tap();
  await expect(page.locator(".practice [role=status]")).toContainText(
    "Correct",
  );
  await stage(5);
  const a = page.getByLabel("Document A", { exact: true });
  await a.fill("");
  await expect(page.locator(".warning")).toContainText("Undefined cosine");
  await page.getByText("Reset", { exact: true }).tap();
  await expect(page.locator(".math-readout")).toContainText("0.775");
  await stage(6);
  await expect(page.locator(".math-readout")).toContainText("1.405");
  await page.getByRole("button", { name: "Add document C", exact: true }).tap();
  await expect(page.locator(".math-readout")).toContainText("1.288");
  await page.evaluate(() => window.scrollTo(0, 0));
  for (const width of [375, 390, 430, 768, 820, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(page.locator(".track [aria-current]")).toBeInViewport({
      ratio: 0.95,
    });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    if (
      process.env.SHOTS &&
      browserName === "chromium" &&
      [375, 820, 1440].includes(width)
    ) {
      await page.screenshot({
        path: "docs/m6-" + width + ".png",
        fullPage: true,
      });
    }
    if ([375, 1440].includes(width)) {
      expect
        .soft(
          (await new AxeBuilder({ page }).analyze()).violations.map((v) => [
            v.id,
            v.nodes.map((node) => node.target),
          ]),
        )
        .toEqual([]);
    }
  }
  await page.setViewportSize({ width: 375, height: 844 });
  await page.getByText("Implement", { exact: true }).tap();
  await page.getByLabel("Your answer").fill("result = tf * idf");
  await page.getByText("Check answer").tap();
  await expect(page.locator(".practice [role=status]")).toContainText(
    "Correct",
  );
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.context().setOffline(true);
  await page.reload();
  await expect(page.getByText("Give rare terms more weight")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Add document C", exact: true }),
  ).toBeVisible();
});
