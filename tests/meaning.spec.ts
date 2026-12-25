import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import data from "../meaning_fixtures.json" with { type: "json" };
import { lexicalScore, rankCandidates } from "../meaning";
import { compareVectors } from "../languageMath";
import { moduleOf, parse } from "../lessons";

test("local calculations agree with the recorded model vectors", () => {
  for (const scenario of data.cases) {
    expect(scenario.vector.length).toBe(data.provenance.dimensions);
    for (const entry of scenario.candidates) {
      const result = compareVectors(scenario.vector, entry.vector);
      expect(result.lengths[0]).toBeCloseTo(1, 6);
      expect(result.lengths[1]).toBeCloseTo(1, 6);
      expect(result.cosine).toBeCloseTo(entry.semantic, 6);
      expect(lexicalScore(scenario.query, entry.text).cosine).toBeCloseTo(
        entry.lexical,
        10,
      );
      expect(compareVectors(entry.vector, scenario.vector).cosine).toBeCloseTo(
        entry.semantic,
        6,
      );
    }
  }
  expect(
    moduleOf(parse('{"version":1,"lesson":53,"events":[]}').lesson).start,
  ).toBe(47);
});

test("ranking exposes both a paraphrase and a model error", () => {
  const [space, dog] = data.cases;
  expect(
    rankCandidates(space.query, space.vector, space.candidates, "semantic")[0]
      .index,
  ).toBe(0);
  expect(
    rankCandidates(space.query, space.vector, space.candidates, "lexical")[0]
      .index,
  ).toBe(1);
  expect(
    rankCandidates(dog.query, dog.vector, dog.candidates, "semantic")[0].index,
  ).toBe(1);
  expect(lexicalScore("... 🌑", "ROVER").cosine).toBeNull();
  expect(lexicalScore("ROVER!", "rover").cosine).toBe(1);
  expect(
    rankCandidates("", space.vector, space.candidates, "lexical").map(
      (row) => row.index,
    ),
  ).toEqual([0, 1, 2]);
});

test("inspect coordinates, switch rankings, diagnose a contradiction and resume offline", async ({
  page,
  browserName,
}) => {
  await page.goto("/");
  await page.getByText("Open Word Laboratory").tap();
  await page.getByText("09 · Meaning Laboratory").tap();
  const lab = page.locator(".meaning-lab");
  const stage = (position: number) =>
    page.locator(".track button").nth(position).tap();
  await expect(lab.getByText("Embedding dimensions · 384")).toBeVisible();
  await stage(1);
  await lab.getByRole("button", { name: "Next six coordinates" }).tap();
  await expect(lab.locator(".meaning-equation")).toContainText("Index 6");
  await lab.getByRole("button", { name: "8", exact: true }).tap();
  await expect(lab.locator(".meaning-equation")).toContainText("Index 8");
  await stage(4);
  await expect(lab.locator(".meaning-ranking > li").first()).toContainText(
    "An observatory records",
  );
  await lab.getByRole("button", { name: "Rank by word counts" }).tap();
  await expect(lab.locator(".meaning-ranking > li").first()).toContainText(
    "Museum visitors",
  );
  await stage(5);
  await expect(lab.locator(".meaning-ranking > li").first()).toContainText(
    "The same words with a denial",
  );
  await expect(lab.locator(".meaning-ranking > li").first()).toContainText(
    "Disagrees",
  );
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
        path: "docs/m9-" + width + ".png",
        fullPage: true,
      });
    }
    if (width === 375 || width === 1440) {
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
  await stage(6);
  await lab.getByLabel("Editable query for word-count comparison").fill("");
  await expect(lab.locator(".meaning-score")).toContainText("Undefined");
  await lab.getByRole("button", { name: "Restore recorded wording" }).tap();
  await expect(lab.locator(".meaning-score")).not.toContainText("Undefined");
  await page.getByText("Implement", { exact: true }).tap();
  await page.getByLabel("Your answer").fill("result = cosine(vector, other)");
  await page.getByText("Check answer").tap();
  await expect(page.locator(".practice [role=status]")).toContainText(
    "Correct",
  );
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.context().setOffline(true);
  await page.reload();
  await expect(
    page.getByText("Check what the score can tell you"),
  ).toBeVisible();
});
