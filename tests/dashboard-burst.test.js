"use strict";
/* Under the star field in the star tab: burst and gap
   bands, and under them, as its own graph, a bar chart
   of each day's total burst time. One row per day, the
   time of day
   across: blue bands for bursts (a run of three or
   more posts each within thirty minutes of the one
   before, darker the more posts it holds), green
   bands for gaps of three hours or more between
   neighbouring posts inside the window, and the
   small hours 0–6 washed purple. The numbers are
   the longest burst and the longest gap — for the
   window, and for the day whose row is tapped — and,
   for the bars, one orange bar per day with a burst
   counted whole on the day it started, a blue weekly
   average line with its number (weeks counted back
   in sevens from the latest day), the period total
   and daily average, a grey dot on a day with posts
   but no burst, and a tapped bar's day total, burst
   count and post count. */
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
  await page.locator('.dash-tab[data-view="star"]').click();
  await page.waitForSelector(".dash-panel-burst");
  await page.waitForTimeout(450);
}
const statsLines = page => page.evaluate(() =>
  [...document.querySelectorAll(
    ".dash-burst-stats:not(.dash-bar-stats) .dash-stat-line")]
    .map(el => el.textContent.trim()));
const segCount = (page, cls) => page.evaluate(c =>
  [...document.querySelectorAll(c)]
    .filter(el => el.getAttribute("opacity") === null ||
      Number(el.getAttribute("opacity")) > 0).length, cls);
async function tapDay(page, index) {
  await page.evaluate(i => {
    document.querySelectorAll(".dash-panel-burst")[0]
      .querySelectorAll(".dash-tap")[i]
      .dispatchEvent(new MouseEvent("click", { bubbles: true }));
  }, index);
  return page.locator("#dashBurstReadout").textContent();
}
async function tapBar(page, index) {
  await page.evaluate(i => {
    document.querySelectorAll(".dash-burst-bar-svg .dash-tap")[i]
      .dispatchEvent(new MouseEvent("click", { bubbles: true }));
  }, index);
  return page.locator("#dashBurstBarReadout").textContent();
}
const barStats = page => page.evaluate(() =>
  document.querySelector(".dash-bar-stats .dash-stat-line")
    .textContent.trim());
const weekLabels = page => page.evaluate(() =>
  [...document.querySelectorAll(".dash-bar-week-label")]
    .filter(el => Number(el.getAttribute("opacity")) > 0)
    .map(el => el.textContent));
const visibleBars = page => page.evaluate(() =>
  [...document.querySelectorAll(".dash-bar")]
    .filter(el => Number(el.getAttribute("opacity")) > 0 &&
      Number(el.getAttribute("height")) > 0).length);
const visibleZeroDots = page => page.evaluate(() =>
  [...document.querySelectorAll(".dash-bar-zero")]
    .filter(el => Number(el.getAttribute("opacity")) > 0).length);

test("burst bands and daily-total bars: rows, colours, numbers", async () => {
  const { page, errors } = await openApp(browser,
    { storage: { [KEY]: JSON.stringify(MEMOS) } });
  try {
    await page.locator("#dashBubble").click();
    const labels = await page.evaluate(() =>
      [...document.querySelectorAll(".dash-tab-label")]
        .map(el => el.textContent));
    assert.deepEqual(labels, ["波", "星空", "流れ"]);

    await page.locator('.dash-tab[data-view="star"]').click();
    await page.waitForSelector(".dash-panel-burst");
    await page.waitForTimeout(450);
    /* the star tab holds three graphs, each with its
       own heading and copy icon */
    assert.deepEqual(await page.evaluate(() =>
      [...document.querySelectorAll(".dash-sec h3")]
        .map(el => el.textContent)),
      ["投稿の星空（時間帯）", "連投と空白の時間帯",
       "1日の連投合計時間"]);
    assert.deepEqual(await page.evaluate(() =>
      [...document.querySelectorAll(".dash-copy-btn")]
        .map(el => el.getAttribute("data-dash-copy"))),
      ["star", "burst", "burst-bar"]);
    assert.equal(await page.evaluate(() =>
      document.querySelector('.dash-tab[data-view="star"]')
        .getAttribute("aria-selected")), "true");

    /* the only numbers: the week's longest burst and
       longest gap, with when they ran */
    assert.deepEqual(await statsLines(page), [
      "一番長い連投 1時間（6/7 8:00–9:00）",
      "一番長い空白 1日9時間59分（6/8 11:01–6/9 21:00）",
    ]);
    const panelText = await page.locator(".dash-panel-burst")
      .first().textContent();
    assert.doesNotMatch(panelText, /%/);

    /* one row per day, the hour axis across the top,
       the small hours washed purple */
    assert.equal(await segCount(page, ".dash-band-row"), 7);
    assert.equal(await segCount(page, ".dash-band-night"), 1);
    const axis = await page.evaluate(() =>
      [...document.querySelectorAll(
        ".dash-panel-burst svg text")].slice(0, 5)
        .map(el => el.textContent));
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

    /* the legends name the bands' three colours and
       the bars' three marks */
    const legend = await page.evaluate(() =>
      [...document.querySelectorAll(
        ".dash-panel-burst .dash-legend-item")]
        .map(el => el.textContent.trim()));
    assert.deepEqual(legend, [
      "連投（濃いほど件数が多い）", "空白3時間以上", "0–6時",
      "1日の連投合計", "週平均（1日あたり）",
      "投稿あり・連投なし（0分）"]);

    /* each of the tab's three graphs carries its own
       source line, and all three are the memo times */
    const credits = await page.evaluate(() =>
      [...document.querySelectorAll(".dash-credit")]
        .map(el => el.textContent));
    assert.equal(credits.length, 3);
    for (const credit of credits) {
      assert.match(credit, /メモの時刻/);
      assert.doesNotMatch(credit, /東北大学|分類語彙表|Wikidata/);
    }

    /* the i note explains the definitions in plain
       words, the period ends included */
    await page.locator(
      '[aria-controls="dashInfo-burst"]').click();
    const info = await page.locator("#dashInfo-burst").textContent();
    assert.match(info, /1行が1日/);
    assert.match(info, /30分以内/);
    assert.match(info, /3件以上/);
    assert.match(info, /3時間以上/);
    assert.match(info, /最初より前と最後よりあとは数えません/);
    assert.match(info, /0時から6時/);
    assert.doesNotMatch(info, /棒グラフは、1日の連投合計時間/);
    /* the bars carry their own i note */
    await page.locator(
      '[aria-controls="dashInfo-burstBar"]').click();
    const barInfo = await page.locator("#dashInfo-burstBar")
      .textContent();
    assert.match(barInfo, /1日の連投合計時間|その日の連投合計時間/);
    assert.match(barInfo, /始まった日に全部計上/);
    assert.match(barInfo, /最新日から7日ごと/);
    assert.match(barInfo, /灰色の点/);
    assert.match(barInfo, /期間合計と1日平均/);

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

    /* the bars under the bands: the week's bursts are
       30 (starting 6/5, past midnight), 60 and 40
       minutes, so three orange bars, a period total
       of 2h10m and a daily average of 19m, which is
       also the one week's average on the blue line.
       6/6, 6/8 and 6/10 had posts but no burst, so
       three grey dots; 6/4 had no posts at all */
    assert.equal(await page.evaluate(() =>
      [...document.querySelectorAll(".dash-sec h3")]
        .map(el => el.textContent)[2]), "1日の連投合計時間");
    assert.equal(await visibleBars(page), 3);
    assert.equal(await visibleZeroDots(page), 3);
    assert.deepEqual(await weekLabels(page), ["19分"]);
    assert.equal(await page.evaluate(() =>
      [...document.querySelectorAll(".dash-bar-week")]
        .filter(el => Number(el.getAttribute("opacity")) > 0)
        .length), 1);
    assert.equal(await barStats(page),
      "期間合計 2時間10分 ・ 1日平均 19分");
    assert.equal(
      await page.locator("#dashBurstBarReadout").textContent(),
      "2026/6/10 ・ 連投合計 0分 ・ 連投0回 ・ 投稿2件");
    /* tapping a bar: that day's total, burst count
       and post count — 6/5 carries the whole burst
       past midnight, on the day it started */
    assert.equal(await tapBar(page, 5),
      "2026/6/9 ・ 連投合計 40分 ・ 連投1回 ・ 投稿4件");
    assert.equal(await tapBar(page, 1),
      "2026/6/5 ・ 連投合計 30分 ・ 連投1回 ・ 投稿1件");
    assert.equal(await tapBar(page, 4),
      "2026/6/8 ・ 連投合計 0分 ・ 連投0回 ・ 投稿3件");
    assert.equal(await tapBar(page, 0),
      "2026/6/4 ・ 連投合計 0分 ・ 連投0回 ・ 投稿0件");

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
      document.querySelectorAll(".dash-panel-burst svg")[0]
        .getAttribute("viewBox")), "0 0 480 360");
    /* 5/20 is the ninth day of the month window */
    assert.equal(await tapDay(page, 8),
      "2026/5/20 ・ 一番長い連投 1時間30分 ・ " +
      "一番長い空白 16日2時間20分");
    /* the month's bars add the 90 minutes on 5/20:
       total 3h40m, daily average 7m, and the weeks
       counted back from 6/10 average 0, 13m (the
       week holding 5/20), 0, 0 and 19m a day */
    assert.equal(await barStats(page),
      "期間合計 3時間40分 ・ 1日平均 7分");
    assert.deepEqual(await weekLabels(page),
      ["0分", "13分", "0分", "0分", "19分"]);
    assert.equal(await visibleBars(page), 4);
    assert.equal(await visibleZeroDots(page), 3);
    assert.equal(await tapBar(page, 8),
      "2026/5/20 ・ 連投合計 1時間30分 ・ 連投1回 ・ 投稿5件");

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
      document.querySelectorAll(".dash-panel-burst svg")[0]
        .getAttribute("viewBox")), "0 0 480 480");
    /* three months: the same total over 90 days, and
       thirteen weekly average lines */
    assert.equal(await barStats(page),
      "期間合計 3時間40分 ・ 1日平均 2分");
    assert.equal((await weekLabels(page)).length, 13);
    assert.equal(await visibleBars(page), 4);

    await page.locator('#dashPeriodOpts [data-days="7"]').click();
    await page.waitForTimeout(1100);
    assert.deepEqual(await statsLines(page), [
      "一番長い連投 1時間（6/7 8:00–9:00）",
      "一番長い空白 1日9時間59分（6/8 11:01–6/9 21:00）",
    ]);
    assert.equal(await segCount(page, ".dash-band-row"), 7);
    assert.equal(await segCount(page, ".dash-band-burst"), 4);
    assert.equal(await segCount(page, ".dash-band-gap"), 8);
    assert.equal(await barStats(page),
      "期間合計 2時間10分 ・ 1日平均 19分");
    assert.deepEqual(await weekLabels(page), ["19分"]);
    assert.equal(await visibleBars(page), 3);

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
    /* both bursts fall on 6/10, so one bar of 65
       minutes, a daily average of 9m, and the lone
       post on 6/9 keeps its grey dot */
    assert.equal(await barStats(page),
      "期間合計 1時間5分 ・ 1日平均 9分");
    assert.deepEqual(await weekLabels(page), ["9分"]);
    assert.equal(await visibleBars(page), 1);
    assert.equal(await visibleZeroDots(page), 1);
    assert.equal(await tapBar(page, 6),
      "2026/6/10 ・ 連投合計 1時間5分 ・ 連投2回 ・ 投稿7件");
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});

test("star tab: each graph copies alone, with its numbers", async () => {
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
      window.__copied = null;
      Object.defineProperty(navigator, "clipboard", {
        value: { write: async items => {
          const blob = await items[0].getType("image/png");
          window.__copiedBlob = blob;
          window.__copied = { size: blob.size, type: blob.type };
        } },
      });
    });
    const copyPixels = async view => {
      await page.evaluate(() => { window.__copied = null; });
      await page.locator(
        `[data-dash-copy="${view}"]`).click();
      await page.waitForFunction(() => window.__copied);
      const copied = await page.evaluate(() => window.__copied);
      assert.equal(copied.type, "image/png");
      assert.ok(copied.size > 10000,
        view + ": the PNG carries the picture and numbers");
      /* success turns that graph's icon into a check */
      assert.equal(await page.evaluate(v =>
        document.querySelector(`[data-dash-copy="${v}"]`)
          .classList.contains("copied"), view), true);
      return page.evaluate(async () => {
        const url = URL.createObjectURL(window.__copiedBlob);
        const img = new Image();
        await new Promise((resolve, reject) => {
          img.onload = resolve; img.onerror = reject;
          img.src = url;
        });
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);
        URL.revokeObjectURL(url);
        const data = ctx.getImageData(
          0, 0, canvas.width, canvas.height).data;
        let orange = 0, green = 0, blue = 0, navy = 0;
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i], g = data[i + 1], b = data[i + 2];
          if (r > 200 && g > 100 && g < 175 && b < 100) orange++;
          if (g > 130 && g > r + 25 && g > b + 10) green++;
          if (b > 130 && b > r + 40 && b > g + 15) blue++;
          if (r < 60 && g > 45 && g < 70 && b > 70 && b < 95) navy++;
        }
        return { w: canvas.width, h: canvas.height,
                 orange, green, blue, navy };
      });
    };
    /* the star field alone: its navy panel, no bands,
       no orange bars */
    const star = await copyPixels("star");
    assert.ok(star.navy > 5000, "the star panel is in it");
    assert.ok(star.orange < 50, "no bars in the star copy");
    /* the bands alone: green gaps and blue bursts, no
       orange bars under them */
    const bands = await copyPixels("burst");
    assert.ok(bands.green > 500, "the gap bands are in it");
    assert.ok(bands.blue > 200, "the burst bands are in it");
    assert.ok(bands.orange < 50, "no bars in the bands copy");
    assert.ok(bands.navy < 50, "no star panel in the bands copy");
    /* the bars alone: orange bars, no green gap bands,
       no star panel */
    const bars = await copyPixels("burst-bar");
    assert.ok(bars.orange > 500, "the orange bars are in it");
    assert.ok(bars.green < 50, "no gap bands in the bars copy");
    assert.ok(bars.navy < 50, "no star panel in the bars copy");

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
    await page.locator('[data-dash-copy="burst-bar"]').click();
    await page.waitForFunction(() =>
      !document.getElementById("pngOverlay").hidden);
    assert.match(await page.locator("#pngNote").textContent(),
      /長押し/);
    assert.match(await page.evaluate(() =>
      document.querySelector(".toast").textContent),
      /コピーできませんでした/);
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
    assert.deepEqual(await page.evaluate(() =>
      [...document.querySelectorAll(".dash-tab-label")]
        .map(el => el.textContent)), ["Wave", "Stars", "Flow"]);
    assert.deepEqual(await page.evaluate(() =>
      [...document.querySelectorAll(".dash-sec h3")]
        .map(el => el.textContent)),
      ["Star field of posting times",
       "Bursts and gaps by time of day",
       "Total burst time per day"]);
    assert.deepEqual(await statsLines(page), [
      "Longest burst 1h (6/7 8:00–9:00)",
      "Longest gap 1d 9h 59m (6/8 11:01–6/9 21:00)",
    ]);
    await page.locator('[aria-controls="dashInfo-burst"]').click();
    const info = await page.locator("#dashInfo-burst").textContent();
    assert.match(info, /One row is one day/);
    assert.match(info, /within 30 minutes/);
    assert.match(info, /3 or more posts/);
    assert.match(info, /gap of 3 hours or more/);
    assert.match(info, /before the period/);
    await page.locator(
      '[aria-controls="dashInfo-burstBar"]').click();
    const barInfo = await page.locator("#dashInfo-burstBar")
      .textContent();
    assert.match(barInfo, /total burst time/);
    assert.match(barInfo, /counted on the day it started/);
    assert.match(barInfo, /counted back in sevens/);
    assert.match(barInfo, /grey dot/);
    assert.equal(await tapDay(page, 5),
      "2026/6/9 · longest burst 40m · longest gap 1d 9h 59m");
    assert.equal(await page.evaluate(() =>
      [...document.querySelectorAll(".dash-sec h3")]
        .map(el => el.textContent)[2]),
      "Total burst time per day");
    assert.equal(await barStats(page),
      "Period total 2h 10m · daily average 19m");
    assert.deepEqual(await weekLabels(page), ["19m"]);
    assert.equal(await tapBar(page, 5),
      "2026/6/9 · burst total 40m · 1 burst · 4 posts");
    assert.equal(await tapBar(page, 6),
      "2026/6/10 · burst total 0m · 0 bursts · 2 posts");
    assert.deepEqual(errors, []);
  } finally { await page.close(); }

  const empty = await openApp(browser);
  try {
    await empty.page.locator("#dashBubble").click();
    await empty.page.locator('.dash-tab[data-view="star"]').click();
    await empty.page.waitForTimeout(450);
    assert.deepEqual(await empty.page.evaluate(() =>
      [...document.querySelectorAll(".dash-sec h3")]
        .map(el => el.textContent)),
      ["投稿の星空（時間帯）", "連投と空白の時間帯",
       "1日の連投合計時間"]);
    assert.match(await empty.page.locator(".dash-empty")
      .first().textContent(), /メモがまだありません/);
    assert.equal(await empty.page.evaluate(() =>
      document.querySelector(".dash-copy-btn")), null);
    assert.deepEqual(empty.errors, []);
  } finally { await empty.page.close(); }
});
