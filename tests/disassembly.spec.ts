import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { disassemble, pieces } from "../pieces";
import traces from "../traces.json" with { type: "json" };
test("Python parity and code point spans", () => {
  for (let i = 7; i < traces.length; i++) {
    const steps = traces[i].steps;
    expect(disassemble(i, steps[0].values.text).result).toEqual(
      steps.at(-1)!.values.result,
    );
  }
  expect(pieces("🚀  x\t🚀")).toEqual([
    { text: "🚀", start: 0, end: 1 },
    { text: "x", start: 3, end: 4 },
    { text: "🚀", start: 5, end: 6 },
  ]);
  expect(disassemble(12, "Hey!!\u001cGo").result).toEqual([
    "Hey",
    "!",
    "!",
    "Go",
  ]);
  expect(disassemble(10, "").result).toEqual([]);
  expect(disassemble(9, " ").result).toBeUndefined();
  expect(disassemble(11, "  A B ", "🚀").result).toBe("A🚀B");
});
test("trace a repeated word across rules", async ({ page, browserName }) => {
  await page.goto("/");
  await page.getByText("Open Word Laboratory").click();
  await page.getByText("02 · Text Disassembly").click();
  for (const width of [375, 390, 430, 768, 820, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    if (
      process.env.SHOTS &&
      browserName === "chromium" &&
      [375, 820, 1440].includes(width)
    )
      await page.screenshot({
        path: "docs/m2-" + width + ".png",
        fullPage: true,
      });
  }
  const stage = (n: number) => page.locator(".track button").nth(n).tap();
  await page.setViewportSize({ width: 375, height: 844 });
  await page.locator("#source").fill("🚀  Go Go!");
  await page.locator(".tiles button").last().tap();
  await stage(1);
  await expect(page.locator(".result")).toHaveText('"🚀"');
  await stage(2);
  await expect(page.locator(".result")).toHaveText('"Go!"');
  await stage(3);
  await expect(page.locator(".result")).toHaveText('["Go","Go!"]');
  await stage(4);
  await page.getByLabel("Separator").fill(" / ");
  await expect(page.locator(".result")).toHaveText('"🚀 / Go / Go!"');
  await stage(5);
  await expect(page.locator("mark")).toHaveText("Go");
  await expect(page.locator(".result")).toHaveText('["🚀","Go","Go","!"]');
  await expect(page.locator("#source")).toHaveValue("🚀  Go Go!");
  expect(
    (await new AxeBuilder({ page }).analyze()).violations.map((x) => x.id),
  ).toEqual([]);
  await stage(1);
  await page.locator("#source").fill("");
  await expect(page.locator(".result")).toContainText("IndexError");
  await page.getByText("Reset", { exact: true }).tap();
  await page.getByText("Implement", { exact: true }).tap();
  await page.getByLabel("Your answer").fill("result = words[0]");
  await page.getByText("Check answer").tap();
  await expect(page.locator(".practice [role=status]")).toContainText(
    "Correct",
  );
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.context().setOffline(true);
  await page.reload();
  await expect(page.getByText("Find the first word")).toBeVisible();
});
