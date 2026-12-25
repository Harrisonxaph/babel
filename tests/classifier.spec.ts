import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { classify, evaluation, fittedModel, summarise } from "../classifier";
import fixtures from "../classifier_models.json" with { type: "json" };
import { moduleOf, parse } from "../lessons";

test("browser scores and probabilities match the fitted scikit-learn pipelines", () => {
  for (const model of fixtures.models) {
    for (const expected of model.expected) {
      const found = classify(expected.text, model);
      expect(found.label).toBe(expected.label);
      found.probabilities.forEach((probability, column) =>
        expect(probability).toBeCloseTo(expected.probabilities[column], 11),
      );
      expect(
        found.baseline +
          found.evidence.reduce((total, term) => total + term.contribution, 0),
      ).toBeCloseTo(found.difference, 11);
    }
    expect(model.terms).not.toContain("spectrometer");
    expect(classify("spectrometer", model).evidence).toEqual([]);
  }
});

test("confusion counts, empty denominators and backup compatibility", () => {
  const model = fittedModel("logistic", "robotics");
  const results = evaluation.map((report) => ({
    report,
    predicted: classify(report.text, model).label,
  }));
  expect(summarise(results, "space")).toEqual({
    counts: { TN: 4, FP: 0, FN: 1, TP: 3 },
    predicted: 3,
    actual: 4,
    precision: 1,
    recall: 0.75,
  });
  expect(
    summarise(
      results.filter((row) => row.report.label === "robotics"),
      "space",
    ),
  ).toMatchObject({ precision: null, recall: null });
  expect(summarise(results, "robotics").counts).toEqual({
    TN: 3,
    FP: 1,
    FN: 0,
    TP: 4,
  });
  expect(
    moduleOf(parse('{"version":1,"lesson":39,"events":[]}').lesson).start,
  ).toBe(33);
});

test("label a report, compare errors, inspect metrics and resume offline", async ({
  page,
  browserName,
}) => {
  await page.goto("/");
  await page.getByText("Open Word Laboratory").tap();
  await page.getByText("07 · Document Classifier").tap();
  const stage = (position: number) =>
    page.locator(".track button").nth(position).tap();
  const classifier = page.locator(".classifier");
  await classifier.getByRole("button", { name: "Space", exact: true }).tap();
  await expect(classifier.getByRole("status")).toContainText(
    "The corpus editor chose Robotics",
  );
  await classifier.getByLabel("Training report").selectOption("T01");
  await classifier.getByRole("button", { name: "Space", exact: true }).tap();
  await expect(
    classifier.getByText(/2 of 11 training reports labelled/),
  ).toBeVisible();
  await stage(1);
  await classifier
    .getByRole("button", { name: "Held out · 8", exact: true })
    .tap();
  await expect(classifier.getByText("Excluded copy of E08")).toBeVisible();
  await stage(2);
  await expect(
    classifier.getByText(/Outside the vocabulary · spectrometer/),
  ).toBeVisible();
  await stage(3);
  await classifier
    .getByRole("button", { name: "Orbital repair", exact: true })
    .tap();
  await classifier.getByRole("button", { name: "Space", exact: true }).tap();
  await expect(classifier.locator(".classifier-result strong")).toHaveText(
    "Space",
  );
  await expect(classifier.locator(".classifier-result")).toContainText(
    "Naive Bayes predicts Robotics",
  );
  await classifier.locator("#source").fill("zephyr spectrometer");
  await expect(classifier.locator(".warning")).toContainText("no known terms");
  await classifier.getByRole("button", { name: "Reset model choices" }).tap();
  await stage(5);
  await expect(classifier.locator(".classifier-evidence")).toContainText(
    "moon rover motor controller",
  );
  await stage(6);
  await expect(classifier.locator(".metrics")).toContainText("Recall · 75.0%");
  await classifier.getByLabel("Reports to count").selectOption("robotics");
  await expect(classifier.locator(".metrics")).toContainText(
    "Recall · Undefined",
  );
  await expect(classifier.locator(".metrics")).toContainText(
    "Precision · Undefined",
  );
  await classifier.getByLabel("Reports to count").selectOption("all");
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
        path: "docs/m7-" + width + ".png",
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
  await page.getByText("Implement", { exact: true }).tap();
  await page
    .getByLabel("Your answer")
    .fill("recall = tp / actual if actual else None");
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
    page.getByText("Ask two different questions about errors"),
  ).toBeVisible();
});
