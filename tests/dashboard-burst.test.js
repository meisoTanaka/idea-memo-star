"use strict";
/* The fourth dashboard picture: burst time per day.
   One bar per day, its height that day's total burst
   time. A burst is a run of three or more posts each
   within thirty minutes of the one before, lasting
   from its first post to its last; a lone post or a
   pair counts as zero. Weeks of seven days counted
   back from the newest day carry a line at their
   daily average, so weeks can be compared. */
const test = require("node:test");
const assert = require("node:assert/strict");
const { chromium, openApp, KEY } = require("./helpers");

let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(() => browser.close());

/* newest post 2026-06-10, so the week window is
   6/4–6/10 and the month window reaches back to 5/12:
   - 5/20: a 90-minute, 5-post burst (month view only)
   - 6/5 23:50–6/6 0:20: a 30-minute burst past
     midnight, counted under 6/5, the day it started
   - 6/7: gaps of exactly 30 minutes — still a burst,
     60 minutes in all
   - 6/8: 30 minutes then 31 — the run breaks, so the
     day has posts but no burst: 0 minutes
   - 6/9: a 40-minute, 4-post burst
   - 6/10: two posts only — never a burst, 0 minutes
   Week totals: 30 + 60 + 40 = 130 minutes, a daily
   average of 19 minutes (130 / 7, rounded). */
const TIMES = [
  "2026-05-20T20:00", "2026-05-20T20:20", "2026-05-20T20:40",
  "2026-05-20T21:00", "2026-05-20T21:30",
  "2026-06-05T23:50", "2026-06-06T00:05", "2026-06-06T00:20",
  "2026-06-07T08:00", "2026-06-07T08:30", "2026-06-07T09:00",
  "2026-06-08T10:00", "2026-06-08T10:30", "2026-06-08T11:01",
  "2026-06-09T21:00", "2026-06-09T21:10", "2026-06-09T21:25",
  "2026-06-09T21:40",
  "2026-06-10T09:00", "2026-06-10T09:20",
];
const MEMOS = TIMES.map(t => ({
  date: t + ":00+09:00", text: "メモ", kind: "other",
}));

async function openBurst(page) {
  await page.locator("#dashBubble").click();
  await page.locator('.dash-tab[data-view="burst"]').click();
  await page.waitForSelector(".dash-panel-burst");
  await page.waitForTimeout(450);
}
const statsText = page =>
  page.locator(".dash-burst-stats").textContent();
/* bars with some height, tallest last in document
   order (the days run left to right) */
const barHeights = page => page.evaluate(() =>
  [...document.querySelectorAll(".dash-burst-bar")]
    .filter(el => Number(el.getAttribute("opacity")) > 0)
    .map(el => Number(el.getAttribute("height"))));
const visibleZeroDots = page => page.evaluate(() =>
  [...document.querySelectorAll(".dash-burst-zero")]
    .filter(el => Number(el.getAttribute("opacity")) > 0).length);
const avgLabels = page => page.evaluate(() =>
  [...document.querySelectorAll(".dash-burst-avg-label")]
    .filter(el => Number(el.getAttribute("opacity")) > 0)
    .map(el => el.textContent));
async function tapDay(page, index) {
  await page.evaluate(i => {
    document.querySelectorAll(".dash-tap")[i]
      .dispatchEvent(new MouseEvent("click", { bubbles: true }));
  }, index);
  return page.locator("#dashBurstReadout").textContent();
}

test("burst time: daily bars, weekly average, boundary rules", async () => {
  const { page, errors } = await openApp(browser,
    { storage: { [KEY]: JSON.stringify(MEMOS) } });
  try {
    await page.locator("#dashBubble").click();
    const labels = await page.evaluate(() =>
      [...document.querySelectorAll(".dash-tab-label")]
        .map(el => el.textContent));
    assert.deepEqual(labels, ["波", "星空", "流れ", "連投"]);

    await page.locator('.dash-tab[data-view="burst"]').click();
    await page.waitForSelector(".dash-panel-burst");
    await page.waitForTimeout(450);
    assert.equal(await page.locator(".dash-sec h3").textContent(),
      "1日の連投合計時間");
    assert.equal(await page.evaluate(() =>
      document.querySelector('.dash-tab[data-view="burst"]')
        .getAttribute("aria-selected")), "true");

    /* the week: 130 minutes in all, 19 a day on average */
    assert.equal(await statsText(page),
      "この期間の合計 2時間10分 ・ 1日平均 19分");

    /* one bar per day; heights in proportion to
       0, 30, 0, 60, 0, 40, 0 minutes on a 60-minute
       scale (154 units tall) */
    const heights = await barHeights(page);
    assert.equal(heights.length, 7);
    assert.deepEqual(heights.map(h => Math.round(h)),
      [0, 77, 0, 154, 0, 103, 0]);

    /* 6/6, 6/8 and 6/10 have posts but no burst, so
       they keep a baseline dot; 6/4 has no posts and
       shows nothing */
    assert.equal(await visibleZeroDots(page), 3);

    /* one week, one average line, labelled 19分 */
    assert.deepEqual(await avgLabels(page), ["19分"]);
    assert.equal(await page.evaluate(() =>
      document.querySelectorAll(".dash-burst-avg").length), 1);

    /* the only source line is the memo times */
    const credits = await page.evaluate(() =>
      [...document.querySelectorAll(".dash-credit")]
        .map(el => el.textContent));
    assert.equal(credits.length, 1);
    assert.match(credits[0], /メモの時刻/);
    assert.doesNotMatch(credits[0], /東北大学|分類語彙表|Wikidata/);

    /* the i note explains the definitions in plain
       words, lone posts and pairs included */
    await page.locator(".dash-sec .dash-info-btn").click();
    const info = await page.locator("#dashInfo-burst").textContent();
    assert.match(info, /30分以内/);
    assert.match(info, /3件以上/);
    assert.match(info, /1件だけの投稿と、2件だけの投稿は連投ではないので、0分/);
    assert.match(info, /日付をまたぐ連投は、始まった日の分/);
    assert.match(info, /7日ごとの週/);

    /* tapping a day puts that day's total, burst count
       and post count under the picture: 6/9 first,
       then 6/10 (two posts, no burst) and 6/5 (the
       burst past midnight, counted where it started) */
    assert.equal(await tapDay(page, 5),
      "2026/6/9 ・ 連投合計 40分（連投1回） ・ 投稿4件");
    assert.equal(await tapDay(page, 6),
      "2026/6/10 ・ 連投合計 0分（連投0回） ・ 投稿2件");
    assert.equal(await tapDay(page, 1),
      "2026/6/5 ・ 連投合計 30分（連投1回） ・ 投稿1件");

    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});

test("burst time: switching the period regroups the weeks", async () => {
  const { page, errors } = await openApp(browser,
    { storage: { [KEY]: JSON.stringify(MEMOS) } });
  try {
    await openBurst(page);
    assert.match(await statsText(page), /合計 2時間10分/);

    /* the month adds the 90-minute day on 5/20:
       220 minutes in all, 7 a day on average, and
       five week groups counted back from 6/10 —
       5/12–13 (the leftover two days), then four
       whole weeks — each with its own average */
    await page.locator('#dashPeriodOpts [data-days="30"]').click();
    await page.waitForTimeout(1100);
    assert.equal(await statsText(page),
      "この期間の合計 3時間40分 ・ 1日平均 7分");
    /* weeks averaging zero carry no label */
    assert.deepEqual(await avgLabels(page), ["13分", "19分"]);
    assert.equal((await barHeights(page)).length, 30);
    assert.equal(await page.evaluate(() =>
      document.querySelectorAll(".dash-burst-divider").length), 4);
    /* alternate weeks shaded: the 2nd and 4th groups */
    assert.equal(await page.evaluate(() =>
      [...document.querySelectorAll(".dash-burst-week")]
        .filter(el => Number(el.getAttribute("opacity")) > 0)
        .length), 2);
    /* 5/20 is the ninth day of the month window */
    assert.equal(await tapDay(page, 8),
      "2026/5/20 ・ 連投合計 1時間30分（連投1回） ・ 投稿5件");

    /* three months: the same total spread thinner,
       thirteen week groups, still one bar per day */
    await page.locator('#dashPeriodOpts [data-days="90"]').click();
    await page.waitForTimeout(1100);
    assert.equal(await statsText(page),
      "この期間の合計 3時間40分 ・ 1日平均 2分");
    assert.deepEqual(await avgLabels(page), ["13分", "19分"]);
    assert.equal((await barHeights(page)).length, 90);
    const vb = await page.evaluate(() =>
      document.querySelector(".dash-panel-burst svg")
        .getAttribute("viewBox"));
    assert.equal(vb, "0 0 480 202");

    await page.locator('#dashPeriodOpts [data-days="7"]').click();
    await page.waitForTimeout(1100);
    assert.match(await statsText(page), /合計 2時間10分/);
    assert.deepEqual(await avgLabels(page), ["19分"]);
    assert.deepEqual((await barHeights(page))
      .map(h => Math.round(h)), [0, 77, 0, 154, 0, 103, 0]);

    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});

test("burst time: several bursts in a day add up", async () => {
  /* two bursts on 6/10 (20 and 45 minutes) and a lone
     post the day before */
  const memos = [
    "2026-06-09T12:00",
    "2026-06-10T09:00", "2026-06-10T09:10", "2026-06-10T09:20",
    "2026-06-10T20:00", "2026-06-10T20:15", "2026-06-10T20:45",
  ].map(t => ({ date: t + ":00+09:00", text: "メモ", kind: "other" }));
  const { page, errors } = await openApp(browser,
    { storage: { [KEY]: JSON.stringify(memos) } });
  try {
    await openBurst(page);
    assert.equal(await page.locator("#dashBurstReadout").textContent(),
      "2026/6/10 ・ 連投合計 1時間5分（連投2回） ・ 投稿6件");
    assert.equal(await tapDay(page, 5),
      "2026/6/9 ・ 連投合計 0分（連投0回） ・ 投稿1件");
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});

test("burst time: the copy icon copies one picture with its numbers", async () => {
  const { page, errors } = await openApp(browser,
    { storage: { [KEY]: JSON.stringify(MEMOS) } });
  try {
    await openBurst(page);
    /* app.local is not a secure context, so the test
       supplies ClipboardItem as a browser on https would */
    await page.evaluate(() => {
      window.ClipboardItem = class {
        constructor(data) {
          this.data = data;
          this.types = Object.keys(data);
        }
        async getType(type) { return await this.data[type]; }
      };
    });
    await page.evaluate(() => {
      window.__copied = null;
      Object.defineProperty(navigator, "clipboard", {
        value: { write: async items => {
          const blob = await items[0].getType("image/png");
          window.__copied = { size: blob.size, type: blob.type };
        } },
      });
    });
    await page.locator(".dash-copy-btn").click();
    await page.waitForFunction(() => window.__copied);
    const copied = await page.evaluate(() => window.__copied);
    assert.equal(copied.type, "image/png");
    assert.ok(copied.size > 10000,
      "the copied PNG carries the picture, numbers and legend");
    /* success turns the icon into a check */
    assert.equal(await page.evaluate(() =>
      document.querySelector(".dash-copy-btn")
        .classList.contains("copied")), true);

    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});

test("burst time: a refused copy still shows the picture to long-press", async () => {
  const { page, errors } = await openApp(browser,
    { storage: { [KEY]: JSON.stringify(MEMOS) } });
  try {
    await openBurst(page);
    /* app.local is not a secure context, so the test
       supplies ClipboardItem as a browser on https would */
    await page.evaluate(() => {
      window.ClipboardItem = class {
        constructor(data) {
          this.data = data;
          this.types = Object.keys(data);
        }
        async getType(type) { return await this.data[type]; }
      };
    });
    await page.evaluate(() => {
      Object.defineProperty(navigator, "clipboard", {
        value: { write: () => Promise.reject(new Error("denied")) },
      });
    });
    await page.locator(".dash-copy-btn").click();
    await page.waitForFunction(() =>
      !document.getElementById("pngOverlay").hidden);
    assert.match(await page.locator("#pngNote").textContent(),
      /長押し/);
    assert.match(await page.evaluate(() =>
      document.getElementById("pngImg").src), /^blob:/);

    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});

test("burst time: English labels and the empty state", async () => {
  const { page, errors } = await openApp(browser, {
    storage: {
      [KEY]: JSON.stringify(MEMOS),
      [KEY + "-lang-v1"]: "en",
    },
  });
  try {
    await openBurst(page);
    assert.equal(await page.evaluate(() =>
      document.querySelector('.dash-tab[data-view="burst"] .dash-tab-label')
        .textContent), "Bursts");
    assert.equal(await page.locator(".dash-sec h3").textContent(),
      "Burst time per day");
    assert.equal(await statsText(page),
      "total 2h 10m · 19m a day on average");
    assert.deepEqual(await avgLabels(page), ["19m"]);
    await page.locator(".dash-sec .dash-info-btn").click();
    const info = await page.locator("#dashInfo-burst").textContent();
    assert.match(info, /within 30 minutes/);
    assert.match(info, /3 or more posts/);
    assert.match(info, /lone post, or just two posts, is not a burst/);
    assert.equal(await tapDay(page, 5),
      "2026/6/9 · burst time 40m (1 burst) · 4 posts");
    assert.deepEqual(errors, []);
  } finally { await page.close(); }

  const empty = await openApp(browser);
  try {
    await empty.page.locator("#dashBubble").click();
    await empty.page.locator('.dash-tab[data-view="burst"]').click();
    await empty.page.waitForTimeout(450);
    assert.equal(await empty.page.locator(".dash-sec h3").textContent(),
      "1日の連投合計時間");
    assert.match(await empty.page.locator(".dash-empty").textContent(),
      /メモがまだありません/);
    assert.equal(await empty.page.evaluate(() =>
      document.querySelector(".dash-copy-btn")), null);
    assert.deepEqual(empty.errors, []);
  } finally { await empty.page.close(); }
});
