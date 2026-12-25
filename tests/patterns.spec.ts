import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import examples from "../patterns.json" with { type: "json" };
import { scan, review, MAX_PATTERN, MAX_SOURCE } from "../matcher";
import { parse, moduleOf } from "../lessons";

test("fixed examples match CPython values and code point offsets", () => {
  for (const row of examples) {
    for (const [key, rule] of Object.entries(row.fields)) {
      const matches = scan(row.sample, rule!).hits;
      expect(matches.map((h) => [h.text, h.start, h.end])).toEqual(
        Reflect.get(row.matches, key),
      );
    }
  }
  expect(scan("🚀 SQL SQL", "SQL").hits).toEqual([
    { text: "SQL", start: 2, end: 5 },
    { text: "SQL", start: 6, end: 9 },
  ]);
  expect(
    scan("NoSQL SQL SQL2 éSQL SQL_ SQL!", "\\bSQL\\b").hits.map((x) => x.start),
  ).toEqual([6, 25]);
  expect(scan("C++ C#", "C\\+\\+").hits[0].text).toBe("C++");
  expect(scan("12345", "[0-9]{2}").hits.map((h) => h.text)).toEqual([
    "12",
    "34",
  ]);
  expect(scan("aaaa", "aa|a").hits.length).toBe(2);
  expect(
    moduleOf(parse('{"version":1,"lesson":25,"events":[]}').lesson).start,
  ).toBe(19);
});
test("limits, absent evidence and false positives", () => {
  for (const invalid of [
    "",
    "(a+)+",
    "a*",
    "[0-9]{7}",
    ".+",
    "a|",
    "a|b|c|d|e",
    "\\b",
    "a".repeat(MAX_PATTERN + 1),
  ])
    expect(() => scan("a".repeat(MAX_SOURCE), invalid)).toThrow();
  expect(() => scan("a".repeat(MAX_SOURCE + 1), "a")).toThrow();
  expect(
    scan("a".repeat(MAX_SOURCE), "a".repeat(MAX_PATTERN - 1) + "b").hits,
  ).toEqual([]);
  expect(scan("", "a").hits).toEqual([]);
  const check = (s: string, pattern = examples[3].fields.dates!) =>
    review(s, scan(s, pattern).hits[0]);
  expect(check("04/05/2027")).toContain("Ambiguous");
  expect(check("29/02/1900")).toContain("Invalid");
  expect(check("29/02/2000")).toContain("day-first");
  expect(check("12/31/2025")).toContain("month-first");
  expect(check("31/04/2025")).toContain("Invalid");
  expect(check("£40,000.20", examples[2].fields.amounts!)).toContain("partial");
  expect(check("Budget £12,000", examples[2].fields.amounts!)).toContain(
    "budget",
  );
});
test("detective walkthrough and evidence on touch devices", async ({
  page,
  browserName,
}) => {
  await page.goto("/");
  await page.getByText("Open Word Laboratory").tap();
  await page.getByText("05 · Pattern Detective").tap();
  const source = page.locator("#source"),
    pattern = page.locator("#pattern");
  const stage = (n: number) => page.locator(".track button").nth(n).tap();
  await expect(page.locator(".evidence mark")).toHaveCount(2);
  await page.getByText("Whole word", { exact: true }).tap();
  await expect(page.locator(".evidence mark")).toHaveCount(1);
  await source.fill("a".repeat(1200));
  await pattern.fill("a");
  await expect(page.locator(".matches button")).toHaveCount(10);
  await page.getByText("Next 10", { exact: true }).tap();
  await expect(
    page.locator(".fine").filter({ hasText: "Match 11 starts" }),
  ).toBeVisible();
  await page.getByText("Reset", { exact: true }).tap();
  await stage(2);
  await page.locator(".matches button").last().tap();
  await expect(page.locator("mark.chosen")).toHaveText("£12,000");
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
        path: "docs/m5-" + width + ".png",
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
  await source.fill("Pay £50k");
  await page.getByText("Include £50k", { exact: true }).tap();
  await page.getByText("Use this rule in Records").tap();
  await expect(page.locator(".fields")).toContainText("£50k");
  await page.getByText("Reset", { exact: true }).tap();
  await stage(3);
  await expect(page.locator(".advice")).toContainText("Ambiguous");
  await page.locator(".matches button").last().tap();
  await expect(page.locator(".advice")).toContainText("Invalid");
  await pattern.fill("(a+)+");
  await expect(page.getByRole("alert")).toBeVisible();
  await page.getByText("Sample rule", { exact: true }).tap();
  await page.getByText("Read and edit the pattern").tap();
  await page.locator(".detective details button").nth(1).tap();
  await expect(page.locator(".detective details")).toContainText(
    "exactly 2 digits",
  );
  await stage(6);
  await source.fill("🚀 SQL £50,000");
  const fields = page.locator(".fields");
  expect(JSON.parse(await fields.innerText())).toEqual({
    amounts: ["£50,000"],
    dates: [],
    tools: ["SQL"],
  });
  await page.getByText("tools · 1", { exact: true }).tap();
  await expect(page.locator("mark.chosen")).toHaveText("SQL");
  await expect(page.locator(".evidence")).toHaveText("🚀 SQL £50,000");
  await page.getByText("Implement", { exact: true }).tap();
  await page
    .getByLabel("Your answer")
    .fill('result["tools"] = findall(rule, text)');
  await page.getByText("Check answer").tap();
  await expect(page.locator(".practice [role=status]")).toContainText(
    "Correct",
  );
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.context().setOffline(true);
  await page.reload();
  await expect(page.getByText("Build a record with evidence")).toBeVisible();
  await expect(source).toHaveValue(examples[6].sample);
});
