import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import fixtures from "../transformer_tensors.json" with { type: "json" };
import { probabilitiesFromLogits } from "../transformer";
import { moduleOf, parse } from "../lessons";

test("all probability mass is preserved when a visible logit changes", () => {
  for (const { distribution } of fixtures.cases) {
    const id = distribution.top[0].id;
    const original = probabilitiesFromLogits(distribution, id, 0);
    original.visible.forEach((value, i) =>
      expect(value).toBeCloseTo(distribution.top[i].probability, 10),
    );
    expect(original.other).toBeCloseTo(distribution.otherProbability, 10);
    const raised = probabilitiesFromLogits(distribution, id, 2);
    expect(raised.visible[0]).toBeGreaterThan(original.visible[0]);
    expect(raised.other).toBeLessThan(original.other);
    expect(raised.total).toBeCloseTo(1, 12);
  }
  expect(
    moduleOf(parse('{"version":1,"lesson":60,"events":[]}').lesson).start,
  ).toBe(54);
});

test("recorded tokenizer offsets and attention dimensions agree with the input", () => {
  for (const entry of fixtures.cases) {
    const source = Array.from(entry.text);
    for (const token of entry.tokens) {
      if (token.span && token.piece !== "[UNK]") {
        expect(
          source.slice(token.span[0], token.span[1]).join("").toLowerCase(),
        ).toBe(token.piece.replace(/^##/, "").toLowerCase());
      }
    }
    expect(entry.attention.length).toBe(2);
    for (const layer of entry.attention) {
      expect(layer.length).toBe(2);
      for (const head of layer) {
        expect(head.length).toBe(entry.tokens.length);
        for (const row of head) {
          expect(row.length).toBe(entry.tokens.length);
          expect(row.reduce((sum, value) => sum + value, 0)).toBeCloseTo(1, 5);
        }
      }
    }
  }
  expect(
    fixtures.cases[5].tokens.find((token) => token.piece === "[UNK]")?.span,
  ).toEqual([0, 1]);
});

test("inspect subwords, context, attention and softmax with offline resume", async ({
  page,
  browserName,
}) => {
  await page.goto("/");
  await page.getByText("Open Word Laboratory").tap();
  await page.getByText("10 · Transformer Explorer").tap();
  const lab = page.locator(".transformer-lab");
  const stage = (position: number) =>
    page.locator(".track button").nth(position).tap();
  await lab.getByRole("button", { name: /##od/ }).tap();
  await expect(lab.locator("mark")).toHaveText("od");
  await stage(1);
  await expect(lab.getByRole("button", { name: /MASK.*103/ })).toBeVisible();
  await stage(2);
  await lab.getByRole("button", { name: "Input representation" }).tap();
  await expect(lab.locator(".entity-readout")).toContainText("0 of 128");
  await lab.getByRole("button", { name: "After layer 2" }).tap();
  await expect(lab.locator(".entity-readout")).toContainText("128 of 128");
  await stage(3);
  const head = lab.getByLabel("Head", { exact: true });
  await head.selectOption({ value: "1" });
  await expect(head).toHaveValue("1");
  await lab.getByLabel("Key token").selectOption("5");
  await expect(lab.locator(".selected-cell")).toBeVisible();
  await expect(lab.locator(".entity-readout")).toContainText(
    "Query row total · 100.00%",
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
        path: "docs/m10-" + width + ".png",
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
  await stage(5);
  const first = lab.locator(".transformer-results li").first();
  const before = await first.locator("strong").innerText();
  await lab.getByLabel(/Add to the chosen logit/).focus();
  await lab.getByLabel(/Add to the chosen logit/).press("ArrowRight");
  await expect(first.locator("strong")).not.toHaveText(before);
  await expect(lab.locator(".entity-readout")).toContainText("100.00%");
  await stage(6);
  await expect(lab.locator(".entity-readout")).toContainText("september");
  await lab
    .getByRole("button", { name: "Show run with layer 1 head 1 removed" })
    .tap();
  await expect(lab.locator(".entity-readout")).toContainText("december");
  await page.getByText("Implement", { exact: true }).tap();
  await page.getByLabel("Your answer").fill("result = before != after");
  await page.getByText("Check answer").tap();
  await expect(page.locator(".practice [role=status]")).toContainText(
    "Correct",
  );
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.context().setOffline(true);
  await page.reload();
  await expect(lab.getByText(/Recorded pretrained BERT/)).toBeVisible();
});

test("the separate tensor chunk is available offline before its first open", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByText("Open Word Laboratory").tap();
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.context().setOffline(true);
  await page.getByText("10 · Transformer Explorer").tap();
  await expect(page.locator(".transformer-lab")).toContainText("robodog");
});
