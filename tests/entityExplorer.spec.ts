import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import fixture from "../entity_fixtures.json" with { type: "json" };
import { reviewEntities, sourceParts } from "../entities";
import { moduleOf, parse } from "../lessons";

test("offsets reconstruct each source across Unicode characters", () => {
  for (const lesson of fixture.lessons) {
    for (const example of lesson.examples) {
      for (const key of ["tokens", "entities", "expected"] as const) {
        const { parts, tail } = sourceParts(example.text, example[key]);
        expect(parts.map((part) => part.match)).toEqual(
          example[key].map((span) => span.text),
        );
        expect(
          parts.map((part) => part.before + part.match).join("") + tail,
        ).toBe(example.text);
      }
    }
  }
  expect(fixture.lessons[4].examples[0].entities[0].start).toBe(2);
  expect(
    moduleOf(parse('{"version":1,"lesson":46,"events":[]}').lesson).start,
  ).toBe(40);
});

test("authored review distinguishes boundaries, labels and missing spans", () => {
  const resolution = fixture.lessons[6].examples.map((example) =>
    reviewEntities(example.entities, example.expected).map(
      (finding) => finding.status,
    ),
  );
  expect(resolution).toEqual([
    ["Missing", "Match", "Match"],
    ["Wrong label", "Match"],
    ["Wrong boundaries and label", "Match"],
    ["Unexpected", "Match", "Match"],
  ]);
  const reference = [
    { text: "New York City", label: "GPE", start: 0, end: 13 },
  ];
  const predicted = [{ text: "New York", label: "GPE", start: 0, end: 8 }];
  expect(reviewEntities(predicted, reference)[0].status).toBe(
    "Wrong boundaries",
  );
  expect(reviewEntities([], [])).toEqual([]);
});

test("follow a head, inspect entity errors and resume offline", async ({
  page,
  browserName,
}) => {
  await page.goto("/");
  await page.getByText("Open Word Laboratory").tap();
  await page.getByText("08 · Entity Explorer").tap();
  const stage = (position: number) =>
    page.locator(".track button").nth(position).tap();
  const lab = page.locator(".entity-lab");
  await expect(lab.locator(".entity-source mark")).toHaveText("ca");
  await lab.getByText("Try an editable whitespace split").tap();
  await lab.getByLabel("Your comparison text").fill("Indie   can't");
  await expect(lab.locator(".entity-details pre")).toHaveText(
    `["Indie","can't"]`,
  );
  await stage(1);
  await expect(lab.locator(".entity-readout")).toContainText("Verb");
  await lab.getByLabel("Recorded sentence").selectOption("1");
  await expect(lab.locator(".entity-readout")).toContainText("Noun");
  await expect(page.locator(".code")).toContainText("Read the book.");
  await stage(2);
  await expect(lab.locator(".dependency")).toContainText("saw");
  await lab.locator(".dependency button").tap();
  await expect(lab.locator(".entity-readout")).toContainText("Root");
  await stage(4);
  await expect(lab.locator(".entity-readout pre")).toHaveText(
    'text[2:14] → "Ada Lovelace"',
  );
  await stage(5);
  await expect(lab.locator(".entity-readout")).toContainText("PERSON");
  await lab.getByLabel("Recorded sentence").selectOption("1");
  await expect(lab.locator(".entity-readout")).toContainText("GPE");
  await stage(6);
  await lab
    .getByRole("button", { name: "Compare with reference", exact: true })
    .tap();
  await expect(lab.locator(".entity-findings button").first()).toContainText(
    "Missing",
  );
  await expect(lab.locator("mark.selected")).toHaveText("Neral Voss");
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
        path: "docs/m8-" + width + ".png",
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
  await lab.getByLabel("Recorded sentence").selectOption("2");
  await lab
    .getByRole("button", { name: "Compare with reference", exact: true })
    .tap();
  await expect(lab.locator(".entity-findings")).toContainText(
    "Wrong boundaries and label",
  );
  await page.getByText("Implement", { exact: true }).tap();
  await page.getByLabel("Your answer").fill("result = len(doc.ents)");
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
    page.getByText("Find what the model missed or mislabelled"),
  ).toBeVisible();
  await expect(
    lab.getByText(/Recorded spaCy · en_core_web_sm 3.8.0/),
  ).toBeVisible();
});
