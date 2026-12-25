import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import recordings from "../cleaning.json" with { type: "json" };
import { clean, processText } from "../cleaning";
import { moduleOf, parse } from "../lessons";

test("CPython previews, loss and original preservation", () => {
  recordings.forEach(({ sample, steps }, i) => {
    expect(clean(sample, i)).toBe(steps.at(-1)!.values.result);
    expect(clean("", i)).toBe("");
  });
  const text = "  the robot is not safe!  ";
  const steps = processText(text, [4, 0, 3], false, "_");
  expect(steps[0].before).toBe(text);
  expect(steps.at(-1)?.value).toBe("robot not safe");
  expect(processText(text, [0, 3, 4], true, "_").at(-1)?.value).toBe(
    "robot safe",
  );
  expect(clean("a-b-c", 1, false, "-")).toBe("a b c");
  expect(clean("e\u0301", 2)).toBe("é");
  expect(clean("dogs went running mice foxes", 6)).toBe(
    "dog go run mouse foxes",
  );
  expect(clean("singing", 5)).toBe("sing");
  expect(
    moduleOf(parse('{"version":1,"lesson":18,"events":[]}').lesson).start,
  ).toBe(13);
});
test("function scope, multiline implementation and reversible cleaning", async ({
  page,
  browserName,
}) => {
  await page.goto("/");
  await page.getByText("Open Word Laboratory").click();
  await page.getByText("04 · Cleaning Laboratory").click();
  const next = page.getByLabel("Next step", { exact: true });
  await next.tap();
  await next.tap();
  const state = page
    .getByRole("region", { name: "Python stepper" })
    .locator(".step-state");
  await expect(state).toContainText("local value");
  await next.tap();
  await expect(state).toContainText("returned");
  await next.tap();
  await expect(state).not.toContainText("local value");
  await page.getByText("Implement", { exact: true }).tap();
  const input = page.getByLabel("Your answer");
  await input.fill("def clean(value):");
  await page.getByText("New indented line").tap();
  await expect(input).toHaveValue("def clean(value):\n    ");
  await input.fill("def clean(value):\n    return value.strip()");
  await page.getByText("Check answer").tap();
  await expect(page.locator(".practice [role=status]")).toContainText(
    "Correct",
  );
  const stage = (i: number) => page.locator(".track button").nth(i).tap();
  await stage(4);
  await page.getByText(/Also remove/).tap();
  await expect(page.locator(".warning")).toBeVisible();
  await expect(page.locator(".result")).toHaveText('"robot safe"');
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
    )
      await page.screenshot({
        path: "docs/m4-" + width + ".png",
        fullPage: true,
      });
    if ([375, 1440].includes(width))
      expect
        .soft(
          (await new AxeBuilder({ page }).analyze()).violations.map((v) => [
            v.id,
            v.nodes.map((n) => n.target),
          ]),
        )
        .toEqual([]);
  }
  await page.setViewportSize({ width: 375, height: 844 });
  const original = "  the robot is not safe!  ";
  await page.locator("#source").fill(original);
  await page.getByText(/Combine rules/).tap();
  await page.getByText(/4\. Remove !/).tap();
  await expect(page.locator(".result")).toHaveText('"robot safe"');
  await page.getByText("Restore original").tap();
  expect(await page.locator(".result").textContent()).toBe(
    JSON.stringify(original),
  );
  await stage(6);
  await expect(page.locator("#source")).toHaveValue(original);
  await page.getByText("Reset", { exact: true }).tap();
  await expect(page.locator(".result")).toHaveText('"dog go run home"');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.context().setOffline(true);
  await page.reload();
  await expect(page.getByText("Look up a base form")).toBeVisible();
});
