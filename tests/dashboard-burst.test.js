"use strict";
/* The fourth dashboard picture: burst and gap bands.
   One row per day, the time of day across: blue bands
   for bursts (a run of three or more posts each
   within thirty minutes of the one before, darker
   the more posts it holds), green bands for gaps of
   three hours or more between neighbouring posts
   inside the window, and the small hours 0–6 washed
   purple. The only numbers are the longest burst
   and the longest gap — for the window, and for the
   day whose row is tapped. */
const test = require("node:test");
const assert = require("node:assert/strict");
const { chromium, openApp, KEY } = require("./helpers");

let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(() => browser.close());

/* newest post 2026-06-10, so the week window is
   6/4–6/10 and the month window reaches back to 5/12:
   - 5/20: a 90-minute, 5-post burst (month view only),
     then nothing until 6/5 — a gap of 16d 2h 20m
   - 6/5 23:50–6/6 0:20: a 30-minute burst past
     midnight, split between the two days' rows
   - 6/7: gaps of exactly 30 minutes — still a burst,
     60 minutes in all, the week's longest
   - 6/8: 30 minutes then 31 — the run breaks, so no
     burst that day; the quiet after it, 6/8 11:01 to
     6/9 21:00 (1d 9h 59m), is the week's longest gap
   - 6/9: a 40-minute, 4-post burst (darker blue)
   - 6/10: two posts only — never a burst */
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
const statsLines = page => page.evaluate(() =>
  [...document.querySelectorAll(".dash-burst-stats .dash-stat-line")]
    .map(el => el.textContent.trim()));
const segCount = (page, cls) => page.evaluate(c =>
  [...document.querySelectorAll(c)]
    .filter(el => el.getAttribute("opacity") === null ||
      Number(el.getAttribute("opacity")) > 0).length, cls);
async function tapDay(page, index) {
  await page.evaluate(i => {
    document.querySelectorAll(".dash-tap")[i]
      .dispatchEvent(new MouseEvent("click", { bubbles: true }));
  }, index);
  return page.locator("#dashBurstReadout").textContent();
}

test("burst bands: rows, colours, only the two longest numbers", async () => {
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
      "連投と空白の時間帯");
    assert.equal(await page.evaluate(() =>
      document.querySelector('.dash-tab[data-view="burst"]')
        .getAttribute("aria-selected")), "true");

    /* the only numbers: the week's longest burst and
       longest gap, with when they ran */
    assert.deepEqual(await statsLines(page), [
      "一番長い連投 1時間（6/7 8:00–9:00）",
      "一番長い空白 1日9時間59分（6/8 11:01–6/9 21:00）",
    ]);
    const panelText = await page.locator(".dash-panel-burst")
      .textContent();
    assert.doesNotMatch(panelText, /合計|平均|回|%/);

    /* one row per day, the hour axis across the top,
       the small hours washed purple */
    assert.equal(await segCount(page, ".dash-band-row"), 7);
    assert.equal(await segCount(page, ".dash-band-night"), 1);
    const axis = await page.evaluate(() =>
      [...document.querySelectorAll(".dash-panel-burst svg text")]
        .slice(0, 5).map(el => el.textContent));
    assert.deepEqual(axis, ["0", "6", "12", "18", "24"]);

    /* burst pieces: the one past midnight split in
       two, plus 6/7 and 6/9; the pair on 6/10 and
       the broken run on 6/8 draw nothing. Gap pieces:
       the four gaps of 3h or more, each split at
       midnight into two rows */
    assert.equal(await segCount(page, ".dash-band-burst"), 4);
    assert.equal(await segCount(page, ".dash-band-gap"), 8);

    /* the 4-post burst on 6/9 is a deeper blue than
       the 3-post burst on 6/7 */
    const fills = await page.evaluate(() =>
      [...document.querySelectorAll(".dash-band-burst")]
        .filter(el => Number(el.getAttribute("opacity")) > 0)
        .map(el => el.getAttribute("fill")));
    const lum = hex => [1, 3, 5].reduce((sum, i) =>
      sum + parseInt(hex.substr(i, 2), 16), 0);
    assert.ok(lum(fills[3]) < lum(fills[2]),
      "more posts, deeper blue");

    /* the legend names the three colours */
    const legend = await page.evaluate(() =>
      [...document.querySelectorAll(".dash-legend-item")]
        .map(el => el.textContent.trim()));
    assert.deepEqual(legend, [
      "連投（濃いほど件数が多い）", "空白3時間以上", "0–6時"]);

    /* the only source line is the memo times */
    const credits = await page.evaluate(() =>
      [...document.querySelectorAll(".dash-credit")]
        .map(el => el.textContent));
    assert.equal(credits.length, 1);
    assert.match(credits[0], /メモの時刻/);
    assert.doesNotMatch(credits[0], /東北大学|分類語彙表|Wikidata/);

    /* the i note explains the definitions in plain
       words, the period ends included */
    await page.locator(".dash-sec .dash-info-btn").click();
    const info = await page.locator("#dashInfo-burst").textContent();
    assert.match(info, /1行が1日/);
    assert.match(info, /30分以内/);
    assert.match(info, /3件以上/);
    assert.match(info, /3時間以上/);
    assert.match(info, /最初より前と最後よりあとは数えません/);
    assert.match(info, /0時から6時/);

    /* tapping a row puts that day's longest burst and
       longest gap under the picture, and nothing
       else: 6/9, then 6/10 (a pair, no burst), 6/6
       (the burst past midnight at its whole length),
       and 6/4, before the window's first post, where
       neither number exists */
    assert.equal(await tapDay(page, 5),
      "2026/6/9 ・ 一番長い連投 40分 ・ 一番長い空白 1日9時間59分");
    assert.equal(await tapDay(page, 6),
      "2026/6/10 ・ 一番長い連投 なし ・ 一番長い空白 11時間20分");
    assert.equal(await tapDay(page, 2),
      "2026/6/6 ・ 一番長い連投 30分 ・ 一番長い空白 1日7時間40分");
    assert.equal(await tapDay(page, 0),
      "2026/6/4 ・ 一番長い連投 なし ・ 一番長い空白 なし");

    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});

test("burst bands: switching the period keeps one row per day", async () => {
  const { page, errors } = await openApp(browser,
    { storage: { [KEY]: JSON.stringify(MEMOS) } });
  try {
    await openBurst(page);
    assert.match((await statsLines(page))[0], /一番長い連投 1時間/);

    /* the month adds the 90-minute burst on 5/20 and
       the long quiet after it */
    await page.locator('#dashPeriodOpts [data-days="30"]').click();
    await page.waitForTimeout(1100);
    assert.deepEqual(await statsLines(page), [
      "一番長い連投 1時間30分（5/20 20:00–21:30）",
      "一番長い空白 16日2時間20分（5/20 21:30–6/5 23:50）",
    ]);
    assert.equal(await segCount(page, ".dash-band-row"), 30);
    assert.equal(await segCount(page, ".dash-band-burst"), 5);
    assert.equal(await page.evaluate(() =>
      document.querySelector(".dash-panel-burst svg")
        .getAttribute("viewBox")), "0 0 480 360");
    /* 5/20 is the ninth day of the month window */
    assert.equal(await tapDay(page, 8),
      "2026/5/20 ・ 一番長い連投 1時間30分 ・ " +
      "一番長い空白 16日2時間20分");

    /* three months: still one row per day, the same
       two numbers */
    await page.locator('#dashPeriodOpts [data-days="90"]').click();
    await page.waitForTimeout(1100);
    assert.deepEqual(await statsLines(page), [
      "一番長い連投 1時間30分（5/20 20:00–21:30）",
      "一番長い空白 16日2時間20分（5/20 21:30–6/5 23:50）",
    ]);
    assert.equal(await segCount(page, ".dash-band-row"), 90);
    assert.equal(await page.evaluate(() =>
      document.querySelector(".dash-panel-burst svg")
        .getAttribute("viewBox")), "0 0 480 480");

    await page.locator('#dashPeriodOpts [data-days="7"]').click();
    await page.waitForTimeout(1100);
    assert.deepEqual(await statsLines(page), [
      "一番長い連投 1時間（6/7 8:00–9:00）",
      "一番長い空白 1日9時間59分（6/8 11:01–6/9 21:00）",
    ]);
    assert.equal(await segCount(page, ".dash-band-row"), 7);
    assert.equal(await segCount(page, ".dash-band-burst"), 4);
    assert.equal(await segCount(page, ".dash-band-gap"), 8);

    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});

test("burst bands: the longest of several, and a gap of exactly 3h", async () => {
  /* two bursts on 6/10 (20 and 45 minutes), a lone
     post the day before, and a gap of exactly three
     hours between 9:20 and 12:20, which still counts
     as a green band */
  const memos = [
    "2026-06-09T12:00",
    "2026-06-10T09:00", "2026-06-10T09:10", "2026-06-10T09:20",
    "2026-06-10T12:20",
    "2026-06-10T20:00", "2026-06-10T20:15", "2026-06-10T20:45",
  ].map(t => ({ date: t + ":00+09:00", text: "メモ", kind: "other" }));
  const { page, errors } = await openApp(browser,
    { storage: { [KEY]: JSON.stringify(memos) } });
  try {
    await openBurst(page);
    assert.deepEqual(await statsLines(page), [
      "一番長い連投 45分（6/10 20:00–20:45）",
      "一番長い空白 21時間（6/9 12:00–6/10 9:00）",
    ]);
    assert.equal(await page.locator("#dashBurstReadout").textContent(),
      "2026/6/10 ・ 一番長い連投 45分 ・ 一番長い空白 21時間");
    assert.equal(await tapDay(page, 5),
      "2026/6/9 ・ 一番長い連投 なし ・ 一番長い空白 21時間");
    /* green pieces: the 21h gap over two rows, the
       exact 3h, and 12:20–20:00 */
    assert.equal(await segCount(page, ".dash-band-gap"), 4);
    assert.equal(await segCount(page, ".dash-band-burst"), 2);
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});

test("burst bands: the copy icon copies one picture with its numbers", async () => {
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

test("burst bands: a refused copy still shows the picture to long-press", async () => {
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

test("burst bands: English labels and the empty state", async () => {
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
      "Bursts and gaps by time of day");
    assert.deepEqual(await statsLines(page), [
      "Longest burst 1h (6/7 8:00–9:00)",
      "Longest gap 1d 9h 59m (6/8 11:01–6/9 21:00)",
    ]);
    await page.locator(".dash-sec .dash-info-btn").click();
    const info = await page.locator("#dashInfo-burst").textContent();
    assert.match(info, /One row is one day/);
    assert.match(info, /within 30 minutes/);
    assert.match(info, /3 or more posts/);
    assert.match(info, /gap of 3 hours or more/);
    assert.match(info, /before the period/);
    assert.equal(await tapDay(page, 5),
      "2026/6/9 · longest burst 40m · longest gap 1d 9h 59m");
    assert.deepEqual(errors, []);
  } finally { await page.close(); }

  const empty = await openApp(browser);
  try {
    await empty.page.locator("#dashBubble").click();
    await empty.page.locator('.dash-tab[data-view="burst"]').click();
    await empty.page.waitForTimeout(450);
    assert.equal(await empty.page.locator(".dash-sec h3").textContent(),
      "連投と空白の時間帯");
    assert.match(await empty.page.locator(".dash-empty").textContent(),
      /メモがまだありません/);
    assert.equal(await empty.page.evaluate(() =>
      document.querySelector(".dash-copy-btn")), null);
    assert.deepEqual(empty.errors, []);
  } finally { await empty.page.close(); }
});
