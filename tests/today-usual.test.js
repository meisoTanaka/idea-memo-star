"use strict";
/* 「くらべる」 in the diary's first tab: three
   sub-tabs — 「24時間」, 「7日」, 「30日」 — each
   one flat card, the most recent stretch of that
   length against 「普段（中央値）」 (直近24時間と
   普段 and its kin), cut by the clock from now
   rather than by the calendar: recent is
   (now-L, now], and 「普段」 is the per-metric
   median over the non-overlapping same-length
   stretches lined up right before it — up to 28
   for 24h, 4 for 7d, 3 for 30d — using only the
   stretches that stand whole behind the records
   (first counted record at or before the
   stretch's start). Four totals each (posts,
   burst time, tone difference, night posts), the
   shortage notes when fewer than the maximum
   stretches stand whole (none at all reads —,
   with no tendency), and one copyable picture
   each. The definition sits in the i note only on
   screen — no definition line under the card, and
   no card under the wave — while the copied
   picture still carries its own card's definition
   and the polarity source. The fixed "now" in
   helpers is 2026-06-10 12:00 JST, so 24h recent
   is 2026-06-09 12:00..2026-06-10 12:00 against
   the median of the 28 days before it, 7d recent
   is 2026-06-03 12:00.. against the median of
   the 4 weeks before it, and 30d recent is
   2026-05-11 12:00.. against the median of the
   stretches before it that stand whole. The
   cards must store nothing of their own. */
const test = require("node:test");
const assert = require("node:assert/strict");
const { chromium, openApp, stored, KEY } = require("./helpers");

let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(() => browser.close());

const memo = (date, text = "メモ") =>
  ({ date, text, kind: "other" });

/* Hand-counted data for the fixed now
   2026-06-10 12:00 JST. 嬉しい is one positive
   word, 悲しい one negative. An anchor on 4/1 is
   the records' start.
   24h recent (6/9 12:00, 6/10 12:00]: a 45-minute
   burst 6/9 23:40–6/10 00:25 (2 at night), a
   20-minute burst 09:05–09:25 （嬉しい嬉しい悲しい),
   and one post exactly at now 12:00 = 8 posts,
   burst 65m, tone +1, night 2. A dummy at exactly
   00:00:00.000Z and posts later than now must not
   count. The 28 past days all stand whole (4/1 is
   before even the oldest one's start, 5/12 12:00):
   the day before holds 3 posts (6/8 13:00 悲しい,
   6/9 01:00 night, 6/9 12:00 exactly on the
   boundary 嬉しい; tone 0, night 1), 6/5's day
   holds a 30-minute burst of 3, 6/3 12:00 exactly
   on its day's boundary is 1 post tone +1, 5/30
   02:00 is 1 night post, 5/20 嬉しい is 1 post
   tone +1, and the other 23 days are empty — so
   every median is 0 (posts sorted 0x23,1,1,1,3,3
   has middle two 0 and 0).
   7d recent adds the 6/5 burst and the day-before
   posts: 14 posts, burst 95m, tone +1, night 3.
   The 4 past weeks all stand whole (oldest start
   5/6 12:00): the week before holds 5/30 02:00
   and 6/3 12:00 on the boundary = 2 posts, tone
   +1, night 1; then an empty week; then 5/20
   嬉しい = 1 post, tone +1; then an empty week.
   Medians: posts (0,0,1,2) 0.5, burst 0, tone
   (0,0,1,1) +0.5, night (0,0,0,1) 0.
   30d recent adds 5/20, 5/30 and 6/3 to the 7d
   recent: 17 posts, burst 95m, tone +3, night 4.
   Of the 3 past stretches only 1 stands whole:
   (4/11 12:00, 5/11 12:00] holds 5/1 悲しい =
   1 post, tone -1; the next stretch back starts
   3/12 12:00, before the records start on 4/1
   (the anchor itself falls inside it), so it and
   the third are not used. The median of the 1 is
   its own values: posts 1, burst 0, tone -1,
   night 0, with the shortage note. */
function fullMemos() {
  return [
    memo("2026-04-01T10:00:00+09:00"),
    memo("2026-05-01T10:00:00+09:00", "悲しい"),
    memo("2026-05-20T10:00:00+09:00", "嬉しい"),
    memo("2026-05-30T02:00:00+09:00"),
    memo("2026-06-03T12:00:00+09:00", "嬉しい"),
    memo("2026-06-05T10:00:00+09:00"),
    memo("2026-06-05T10:10:00+09:00"),
    memo("2026-06-05T10:30:00+09:00"),
    memo("2026-06-08T13:00:00+09:00", "悲しい"),
    memo("2026-06-09T01:00:00+09:00"),
    memo("2026-06-09T12:00:00+09:00", "嬉しい"),
    memo("2026-06-09T23:40:00+09:00"),
    memo("2026-06-09T23:55:00+09:00"),
    memo("2026-06-10T00:10:00+09:00"),
    memo("2026-06-10T00:25:00+09:00"),
    memo("2026-06-10T09:05:00+09:00", "嬉しい"),
    memo("2026-06-10T09:15:00+09:00", "嬉しい"),
    memo("2026-06-10T09:25:00+09:00", "悲しい"),
    memo("2026-06-10T12:00:00+09:00"),
    memo("2026-06-10T00:00:00.000Z", "嬉しい 嬉しい"),
    memo("2026-06-10T20:00:00+09:00", "嬉しい"),
    memo("2026-06-11T09:05:00+09:00", "嬉しい"),
  ];
}

/* the horizontal bars, as the trial draws them:
   one SVG group per metric, blue recent and grey
   usual values as its texts */
const rows = page => page.evaluate(() =>
  [...document.querySelectorAll("[data-compare-row]")]
    .map(row => [
      row.getAttribute("data-compare-row"),
      row.querySelector(".compare-label").textContent
        .replace(/\s+/g, " ").trim(),
      row.querySelector(".compare-recent").textContent.trim(),
      row.querySelector(".compare-usual").textContent.trim(),
    ]));
const headCols = page => page.evaluate(() =>
  [...document.querySelectorAll(".compare-legend-label")]
    .map(el => el.textContent));
const compareTabs = page => page.evaluate(() =>
  [...document.querySelectorAll(".compare-tab")]
    .map(tab => [
      tab.getAttribute("data-compare-view"),
      tab.textContent.trim(),
      tab.getAttribute("aria-selected"),
    ]));
const storageSnapshot = page => page.evaluate(() =>
  Object.fromEntries(Object.keys(localStorage).sort()
    .map(k => [k, localStorage.getItem(k)])));
const openDiary = async page => {
  await page.locator("#lifelogBubble").click();
  await page.waitForSelector(".dash-panel-today");
};
/* record what the copy canvas is told to draw, so
   the definition and source are proved to travel in
   the picture, not just the numbers */
const captureCopy = page => page.evaluate(() => {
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
      window.__copied = { size: blob.size, type: blob.type };
    } },
    configurable: true,
  });
  window.__texts = [];
  if (!window.__fillTextWrapped) {
    window.__fillTextWrapped = true;
    const orig = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText =
      function (text, ...args) {
        window.__texts.push(String(text));
        return orig.call(this, text, ...args);
      };
  }
});
const copyCard = async (page, view) => {
  await captureCopy(page);
  await page.locator(`[data-dash-copy="compare-${view}"]`)
    .click();
  await page.waitForFunction(() => window.__copied);
  const copied = await page.evaluate(() => window.__copied);
  assert.equal(copied.type, "image/png");
  assert.ok(copied.size > 10000, copied.size);
  assert.equal(await page.evaluate(view =>
    document.querySelector(`[data-dash-copy="compare-${view}"]`)
      .classList.contains("copied"), view), true);
  return page.evaluate(() => window.__texts.join(""));
};

test("full records: 24h/7d/30d cards, tabs, i definitions, copy definitions, storage untouched", async () => {
  const memos = fullMemos();
  const { page, errors } = await openApp(browser,
    { storage: { [KEY]: JSON.stringify(memos) } });
  try {
    const before = await storageSnapshot(page);

    /* no compare card under the wave: the wave tab
       is the wave alone, copying alone */
    await page.locator("#dashBubble").click();
    await page.waitForSelector(".dash-panel-wave");
    assert.deepEqual(await page.evaluate(() =>
      [...document.querySelectorAll(".dash-sec h3")]
        .map(el => el.textContent)),
      ["連投の波とネガポジ"]);
    assert.equal(await page.locator(".dash-sec-today").count(), 0);
    assert.deepEqual(await page.evaluate(() =>
      [...document.querySelectorAll(".dash-copy-btn")]
        .map(el => el.getAttribute("data-dash-copy"))),
      ["wave"]);
    await captureCopy(page);
    await page.locator('[data-dash-copy="wave"]').click();
    await page.waitForFunction(() => window.__copied);
    const waveDrawn = await page.evaluate(() =>
      window.__texts.join(""));
    assert.ok(waveDrawn.includes("連投の波とネガポジ"));
    assert.ok(!waveDrawn.includes("直近24時間と普段"));
    await page.locator("#dashClose").click();
    await page.waitForFunction(() =>
      document.getElementById("dashOverlay").hidden);

    /* the diary opens on くらべる, on 24時間, the
       timeline's note and period row put away */
    await openDiary(page);
    assert.equal(await page.textContent("#lifelogTitle"), "日記");
    assert.deepEqual(await page.evaluate(() =>
      [...document.querySelectorAll(
        "#lifelogTabs [data-lifelog-view]")].map(tab => [
          tab.getAttribute("data-lifelog-view"),
          tab.querySelector(".dash-tab-label").textContent,
          tab.getAttribute("aria-selected"),
        ])),
      [["usual", "くらべる", "true"],
       ["timeline", "これまで", "false"]]);
    assert.equal(await page.evaluate(() =>
      document.getElementById("lifelogPeriod").hidden &&
      document.getElementById("lifelogNote").hidden), true);
    assert.deepEqual(await compareTabs(page),
      [["24h", "24時間", "true"],
       ["7d", "7日", "false"],
       ["30d", "30日", "false"]]);
    assert.equal(await page.textContent(".dash-sec-today h3"),
      "直近24時間と普段");
    assert.equal(await page.getAttribute(
      ".dash-sec-today", "data-credit-kind"), "24h");
    /* the copy icon at the right end of the heading,
       as on the graphs */
    assert.deepEqual(await page.evaluate(() =>
      [...document.querySelectorAll(
        "#lifelogBody .dash-copy-btn")]
        .map(el => el.getAttribute("data-dash-copy"))),
      ["compare-24h"]);
    assert.equal(await page.evaluate(() => {
      const head = document.querySelector(
        ".dash-sec-today .dash-sec-head");
      const copy = head.querySelector(".dash-copy-btn")
        .getBoundingClientRect();
      const info = head.querySelector(".dash-info-btn")
        .getBoundingClientRect();
      return copy.left > info.right &&
        head.getBoundingClientRect().right - copy.right < 2;
    }), true);

    /* the recent range and what 普段 rests on; the
       boundary post in the past stretch, the post at
       now in the recent, every median 0 */
    assert.equal(await page.textContent(".today-summary"),
      "直近24時間 2026/6/9 12:00–2026/6/10 12:00 ・ " +
      "普段（中央値） 過去28期間分");
    assert.equal(await page.textContent(".today-headline"),
      "投稿は普段（中央値）より多めに見えます。");
    assert.deepEqual(await headCols(page),
      ["直近24時間", "普段（中央値）"]);
    assert.deepEqual(await rows(page), [
      ["posts", "投稿数", "8件", "0件"],
      ["burst", "連投時間 3件以上の連投", "1時間5分", "0分"],
      ["tone", "ネガポジ差 ポジ−ネガ（語数）", "+1", "0"],
      ["night", "夜中投稿数 0–6時", "2件", "0件"],
    ]);
    /* the trial's horizontal bars, not the old table:
       one SVG, blue recent and grey usual bars on pale
       tracks, scaled to the larger value — posts 8
       against 0 fills the track with no grey bar, and
       the tone bars grow out of the centre. The long
       durations that overlapped in the table now sit
       at fixed SVG positions, recent ending well
       before the usual value at the right edge */
    assert.deepEqual(await page.evaluate(() => {
      const svg = document.querySelector(".compare-svg");
      const row = key => svg.querySelector(
        `[data-compare-row="${key}"]`);
      const bar = (key, cls) => row(key).querySelector(cls);
      const postsRecent = bar("posts", ".compare-bar-recent");
      const burstRecent = row("burst")
        .querySelector(".compare-recent");
      const burstUsual = row("burst")
        .querySelector(".compare-usual");
      return {
        viewBox: svg.getAttribute("viewBox"),
        tracks: svg.querySelectorAll(".compare-track").length,
        postsRecentFill: postsRecent.getAttribute("fill"),
        postsRecentWidth: Number(
          postsRecent.getAttribute("width")),
        postsUsualBar: !!bar("posts", ".compare-bar-usual"),
        burstRecentX: Number(burstRecent.getAttribute("x")),
        burstUsualX: Number(burstUsual.getAttribute("x")),
        table: !!document.querySelector(".today-table"),
      };
    }), {
      viewBox: "0 0 480 292",
      tracks: 8,
      postsRecentFill: "#5b8cc0",
      postsRecentWidth: 464,
      postsUsualBar: false,
      burstRecentX: 368,
      burstUsualX: 472,
      table: false,
    });
    assert.equal(await page.textContent(".today-note"),
      "普段は、直近の直前から重ならない同じ長さの過去" +
      "28期間（最大28期間）の中央値です。");
    /* no definition line under the card: the polarity
       source alone sits there, and the panel itself
       carries no definition either */
    const credits = await page.evaluate(() =>
      [...document.querySelectorAll(
        ".dash-sec-today .dash-credit")]
        .map(el => el.textContent));
    assert.equal(credits.length, 1);
    assert.match(credits[0], /日本語評価極性辞書 ver\.1\.0/);
    assert.match(credits[0], /東北大学/);
    assert.ok(!(await page.textContent(".dash-panel-today"))
      .includes("定義："));
    /* the old calendar cards and the old その前
       comparison are gone */
    const bodyText = await page.textContent("#lifelogBody");
    for (const gone of ["今日と普段", "今週と先週", "今月と先月",
                        "その前"])
      assert.ok(!bodyText.includes(gone), gone);

    /* the i note carries the whole definition */
    assert.equal(await page.evaluate(() =>
      document.getElementById("dashInfo-compare24h").hidden),
      true);
    await page.locator(
      '[aria-controls="dashInfo-compare24h"]').click();
    const info = await page.textContent("#dashInfo-compare24h");
    for (const part of [
      "直近24時間と普段（中央値）を比べます",
      "暦ではなく時刻で区切ります",
      "いまの時刻を右端にして",
      "直近24時間の直前から重ならない同じ長さの過去期間を最大28期間並べ",
      "期間ごとの値の中央値",
      "真ん中2つの平均で、3.5件",
      "記録がその期間の始まり以前からある、完全にそろった期間だけ",
      "そろった期間が最大28期間に満たないときは、使えた期間数分の中央値を出し、記録の始まりと不足を表示します",
      "そろった期間が1つもないとき",
      "普段を「—」にして一言を出しません",
      "境目の時刻ちょうどの投稿は古い側の期間に入り",
      "いまちょうどの投稿は直近24時間に入ります",
      "いまより後の時刻の投稿はまだ数えません",
      "投稿間隔30分以内に3件以上つながった連投",
      "始まった時刻が入る期間に全体を計上し",
      "期間をまたいでも切りません",
      "始まりが使う期間の外のときは、どこにも入れません",
      "0時から6時前までの投稿数",
      "投稿のない期間は0として中央値に入ります",
      "00:00:00.000Z",
      "記録の始まりにもしません",
      "普段の絶対値の2割",
      "同じくらい",
      "一言は投稿数の差が、1件または普段の絶対値の2割のうち",
      "気持ちや体調の判定ではありません",
      "「これまで」の表示期間には連動しません",
      "保存はせず",
    ]) assert.ok(info.includes(part), part);

    /* nothing spills out of the card on a phone */
    assert.equal(await page.evaluate(() => {
      const panel = document.querySelector(".dash-panel-today");
      return panel.scrollWidth <= panel.clientWidth + 1;
    }), true);

    /* the timeline's period buttons move the timeline,
       not the card */
    await page.locator('[data-lifelog-view="timeline"]').click();
    await page.waitForSelector(".lifelog-day");
    await page.locator('#lifelogPeriodOpts [data-days="30"]')
      .click();
    await page.locator('[data-lifelog-view="usual"]').click();
    await page.waitForSelector(".dash-panel-today");
    assert.deepEqual((await rows(page))[0],
      ["posts", "投稿数", "8件", "0件"]);

    /* the 24h picture: this card's definition and the
       polarity source travel, no other card's does */
    let drawn = await copyCard(page, "24h");
    for (const part of [
      "直近24時間と普段",
      "2026/6/9", "12:00–2026/6/10",
      "普段（中央値）", "過去28期間分",
      "投稿は普段（中央値）より多めに見えます",
      "普段は、直近の直前から重ならない同じ長さの過去28期間",
      "定義：直近24時間と普段（中央値）を比べます",
      "暦ではなく時刻で区切ります",
      "最大28期間",
      "期間ごとの値の中央値",
      "完全にそろった期間だけ",
      "境目の時刻ちょうどの投稿は古い側の期間に入り",
      "始まった時刻が入る期間に全体を計上します",
      "00:00:00.000Z",
      "保存はしません",
      "日本語評価極性辞書 ver.1.0", "東北大学",
    ]) assert.ok(drawn.includes(part), part);
    assert.ok(!drawn.includes("直近7日"), "no 7d definition");
    assert.ok(!drawn.includes("直近30日"), "no 30d definition");

    /* arrow keys walk the sub-tabs and keep focus */
    await page.locator('.compare-tab[data-compare-view="24h"]')
      .focus();
    await page.keyboard.press("ArrowRight");
    assert.deepEqual(await compareTabs(page),
      [["24h", "24時間", "false"],
       ["7d", "7日", "true"],
       ["30d", "30日", "false"]]);
    assert.equal(await page.evaluate(() =>
      document.activeElement.getAttribute("data-compare-view")),
      "7d");
    assert.equal(await page.textContent(".dash-sec-today h3"),
      "直近7日と普段");
    assert.equal(await page.getAttribute(
      ".dash-sec-today", "data-credit-kind"), "7d");
    assert.deepEqual(await headCols(page),
      ["直近7日", "普段（中央値）"]);
    assert.equal(await page.textContent(".today-summary"),
      "直近7日 2026/6/3 12:00–2026/6/10 12:00 ・ " +
      "普段（中央値） 過去4期間分");
    assert.equal(await page.textContent(".today-headline"),
      "投稿は普段（中央値）より多めに見えます。");
    assert.deepEqual(await rows(page), [
      ["posts", "投稿数", "14件", "0.5件"],
      ["burst", "連投時間 3件以上の連投", "1時間35分", "0分"],
      ["tone", "ネガポジ差 ポジ−ネガ（語数）", "+1", "+0.5"],
      ["night", "夜中投稿数 0–6時", "3件", "0件"],
    ]);
    assert.equal(await page.textContent(".today-note"),
      "普段は、直近の直前から重ならない同じ長さの過去" +
      "4期間（最大4期間）の中央値です。");
    await page.locator(
      '[aria-controls="dashInfo-compare7d"]').click();
    const info7 = await page.textContent("#dashInfo-compare7d");
    assert.ok(info7.includes("直近7日と普段（中央値）を比べます"));
    assert.ok(info7.includes("最大4期間"));
    assert.ok(info7.includes("保存はせず"));
    drawn = await copyCard(page, "7d");
    for (const part of [
      "直近7日と普段",
      "2026/6/3", "12:00–2026/6/10",
      "過去4期間分",
      "投稿は普段（中央値）より多めに見えます",
      "普段は、直近の直前から重ならない同じ長さの過去4期間",
      "定義：直近7日と普段（中央値）を比べます",
      "最大4期間",
      "日本語評価極性辞書 ver.1.0",
    ]) assert.ok(drawn.includes(part), part);
    assert.ok(!drawn.includes("直近24時間"),
      "no 24h definition");
    assert.ok(!drawn.includes("直近30日"),
      "no 30d definition");

    /* on to 30日 by arrow key: only 1 of the 3 past
       stretches stands whole, so the shortage note
       names the records' start and the 1 used */
    await page.locator('.compare-tab[data-compare-view="7d"]')
      .focus();
    await page.keyboard.press("ArrowRight");
    assert.equal(await page.evaluate(() =>
      document.activeElement.getAttribute("data-compare-view")),
      "30d");
    assert.equal(await page.textContent(".dash-sec-today h3"),
      "直近30日と普段");
    assert.deepEqual(await headCols(page),
      ["直近30日", "普段（中央値）"]);
    assert.equal(await page.textContent(".today-summary"),
      "直近30日 2026/5/11 12:00–2026/6/10 12:00 ・ " +
      "普段（中央値） 過去1期間分");
    assert.equal(await page.textContent(".today-headline"),
      "投稿は普段（中央値）より多めに見えます。");
    assert.deepEqual(await rows(page), [
      ["posts", "投稿数", "17件", "1件"],
      ["burst", "連投時間 3件以上の連投", "1時間35分", "0分"],
      ["tone", "ネガポジ差 ポジ−ネガ（語数）", "+3", "-1"],
      ["night", "夜中投稿数 0–6時", "4件", "0件"],
    ]);
    assert.equal(await page.textContent(".today-note"),
      "記録は2026/4/1 10:00からなので、普段は過去1期間分" +
      "（最大3期間）の中央値です。");
    drawn = await copyCard(page, "30d");
    for (const part of [
      "直近30日と普段",
      "過去1期間分",
      "記録は2026/4/1 10:00からなので、普段は過去1期間分",
      "投稿は普段（中央値）より多めに見えます",
      "定義：直近30日と普段（中央値）を比べます",
      "最大3期間",
      "日本語評価極性辞書 ver.1.0",
    ]) assert.ok(drawn.includes(part), part);
    assert.ok(!drawn.includes("直近24時間"),
      "no 24h definition");

    /* closing and reopening starts on 24時間 again */
    await page.locator("#lifelogClose").click();
    await openDiary(page);
    assert.deepEqual(await compareTabs(page),
      [["24h", "24時間", "true"],
       ["7d", "7日", "false"],
       ["30d", "30日", "false"]]);
    assert.equal(await page.textContent(".dash-sec-today h3"),
      "直近24時間と普段");

    /* every record keeps its date and text and the
       {date, text, kind} shape, and every storage key
       is exactly as it was before: the cards store
       nothing of their own */
    const savedMemos = await stored(page);
    assert.deepEqual(
      savedMemos.map(m => [m.date, m.text]).sort(),
      memos.map(m => [m.date, m.text]).sort());
    for (const m of savedMemos)
      assert.deepEqual(Object.keys(m).sort(),
        ["date", "kind", "text"]);
    assert.deepEqual(await storageSnapshot(page), before);
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});

test("model: medians, whole stretches only, boundaries, burst start counting, trend band", async () => {
  const { page, errors } = await openApp(browser);
  try {
    const model = await page.evaluate(() => {
      const e = (date, pos = 0, neg = 0) => ({ date, pos, neg });
      const now = "2026-06-10T12:00:00+09:00";
      const shape = m => ({
        kind: m.kind,
        first: m.first && m.first.toISOString(),
        short: m.short,
        cur: [m.current.start.toISOString(),
              m.current.end.toISOString(),
              m.current.short, m.current.values],
        usual: [m.usual.start.toISOString(),
                m.usual.end.toISOString(),
                m.usual.count, m.usual.maxCount,
                m.usual.short, m.usual.values],
        trends: m.trends,
      });
      /* exactly on the first past stretch's start
         (in the stretch before that, but the records
         reach it, so that stretch stands whole),
         just after it, exactly on the boundary (the
         past stretch), just after it, exactly at now
         (the recent stretch), and just after now
         (not yet). Only that one past stretch stands
         whole, so the median is its own values.
         Dummies at exactly 00:00:00.000Z never count
         and never start the records */
      const boundary = window.recentCompareModel([
        e("2026-01-01T00:00:00.000Z", 5, 0),
        e("2026-06-08T12:00:00+09:00"),
        e("2026-06-08T12:00:01+09:00"),
        e("2026-06-09T12:00:00+09:00"),
        e("2026-06-09T12:00:01+09:00"),
        e("2026-06-10T12:00:00+09:00"),
        e("2026-06-10T12:00:01+09:00", 5, 0),
        e("2026-06-10T00:00:00.000Z", 5, 0),
      ], now, "24h");
      const week = window.recentCompareModel([], now, "7d");
      const month = window.recentCompareModel([], now, "30d");
      /* bursts: one starting in a stretch that does
         not stand whole (6/8 11:40, whole to neither
         figure, though its last post falls in the
         used stretch), one crossing the boundary
         (6/9 11:40–12:25, whole 45m to the used
         stretch), one ending exactly at now with a
         future post after it (whole 20m to the
         recent stretch) */
      const bursts = window.recentCompareModel([
        e("2026-06-08T11:40:00+09:00"),
        e("2026-06-08T11:55:00+09:00"),
        e("2026-06-08T12:10:00+09:00"),
        e("2026-06-09T11:40:00+09:00"),
        e("2026-06-09T11:55:00+09:00"),
        e("2026-06-09T12:10:00+09:00"),
        e("2026-06-09T12:25:00+09:00"),
        e("2026-06-10T11:40:00+09:00"),
        e("2026-06-10T11:55:00+09:00"),
        e("2026-06-10T12:00:00+09:00"),
        e("2026-06-10T12:10:00+09:00"),
      ], now, "24h");
      /* a burst starting exactly on the boundary
         belongs whole to the past stretch */
      const burstBoundary = window.recentCompareModel([
        e("2026-06-08T12:00:00+09:00"),
        e("2026-06-09T12:00:00+09:00"),
        e("2026-06-09T12:10:00+09:00"),
        e("2026-06-09T12:20:00+09:00"),
      ], now, "24h");
      /* an even count of whole stretches, 7d: the
         anchor sits exactly on the oldest stretch's
         start (5/6 12:00, in the stretch before it)
         so all 4 stand whole. Per week, newest
         first: a 20-minute burst of 3 tone +2; 1 post
         tone -2; a 30-minute night burst of 3 tone
         -1; nothing. Medians: posts (0,1,3,3) 2,
         burst (0,0,20m,30m) 10m, tone (-2,-1,0,2)
         -0.5, night (0,0,0,3) 0 */
      const medianEven = window.recentCompareModel([
        e("2026-05-06T12:00:00+09:00"),
        e("2026-05-14T02:00:00+09:00", 0, 1),
        e("2026-05-14T02:15:00+09:00"),
        e("2026-05-14T02:30:00+09:00"),
        e("2026-05-21T10:00:00+09:00", 0, 2),
        e("2026-05-28T10:00:00+09:00", 2, 0),
        e("2026-05-28T10:10:00+09:00"),
        e("2026-05-28T10:20:00+09:00"),
        e("2026-06-10T10:00:00+09:00"),
      ], now, "7d");
      /* the cap: records from 5/1 stand behind far
         more than 28 past days, but only 28 line up,
         and the 5/1 post itself is in none of them */
      const capped = window.recentCompareModel([
        e("2026-05-01T10:00:00+09:00"),
        e("2026-06-10T10:00:00+09:00"),
      ], now, "24h");
      /* a partial run: records from 6/1 10:00 stand
         behind 8 past days (the 8th starts 6/1
         12:00, the 9th 5/31 12:00); the 6/1 post
         itself falls in the 9th, unused, day */
      const partial = window.recentCompareModel([
        e("2026-06-01T10:00:00+09:00"),
        e("2026-06-10T10:00:00+09:00"),
      ], now, "24h");
      /* the first record exactly at the second past
         stretch's start makes 2 stand whole; one
         second later, only 1 */
      const firstAtStart = window.recentCompareModel([
        e("2026-06-07T12:00:00+09:00"),
        e("2026-06-10T10:00:00+09:00"),
      ], now, "24h");
      const firstJustAfter = window.recentCompareModel([
        e("2026-06-07T12:00:01+09:00"),
        e("2026-06-10T10:00:00+09:00"),
      ], now, "24h");
      /* no whole past stretch: the records start
         inside the first past stretch, inside the
         recent stretch, not at all, behind a dummy,
         and only in the future */
      const firstInPast = window.recentCompareModel([
        e("2026-06-09T10:00:00+09:00"),
        e("2026-06-10T10:00:00+09:00"),
      ], now, "24h");
      const firstInRecent = window.recentCompareModel([
        e("2026-06-10T09:05:00+09:00"),
        e("2026-06-10T09:15:00+09:00"),
      ], now, "24h");
      const empty = window.recentCompareModel([], now, "24h");
      const dummyStart = window.recentCompareModel([
        e("2026-05-01T00:00:00.000Z", 5, 0),
        e("2026-06-10T09:05:00+09:00"),
      ], now, "24h");
      const futureOnly = window.recentCompareModel([
        e("2026-06-11T09:05:00+09:00"),
      ], now, "24h");
      /* whole stretches with nothing in them or the
         recent stretch: medians of zeros */
      const zeroBoth = window.recentCompareModel([
        e("2026-06-01T10:00:00+09:00"),
      ], now, "24h");
      /* night is 0h up to 6h; a local midnight post
         is a night post, not a dummy */
      const night = window.recentCompareModel([
        e("2026-06-01T10:00:00+09:00"),
        e("2026-06-10T00:00:00+09:00", 2, 0),
        e("2026-06-10T05:59:00+09:00", 0, 1),
        e("2026-06-10T06:00:00+09:00", 1, 0),
      ], now, "24h");
      return {
        boundary: shape(boundary),
        week: shape(week), month: shape(month),
        bursts: shape(bursts),
        burstBoundary: shape(burstBoundary),
        medianEven: shape(medianEven),
        capped: shape(capped), partial: shape(partial),
        firstAtStart: shape(firstAtStart),
        firstJustAfter: shape(firstJustAfter),
        firstInPast: shape(firstInPast),
        firstInRecent: shape(firstInRecent),
        empty: shape(empty),
        dummyStart: shape(dummyStart),
        futureOnly: shape(futureOnly),
        zeroBoth: shape(zeroBoth),
        night: shape(night),
        trend: [
          window.compareTrend(12, 10, 1),
          window.compareTrend(13, 10, 1),
          window.compareTrend(7, 10, 1),
          window.compareTrend(8, 10, 1),
          window.compareTrend(105 * 60000, 100 * 60000,
            5 * 60000),
          window.compareTrend(121 * 60000, 100 * 60000,
            5 * 60000),
          window.compareTrend(-7, -10, 1),
          window.compareTrend(0, 0, 1),
          window.compareTrend(1, 0, 1),
          window.compareTrend(2, 0, 1),
          window.compareTrend(5, null, 1),
          /* against a .5 median the band is still the
             larger of the minimum and a fifth of it */
          window.compareTrend(2, 1.5, 1),
          window.compareTrend(3, 1.5, 1),
          window.compareTrend(0, 0.5, 1),
          window.compareTrend(15 * 60000, 10 * 60000,
            5 * 60000),
          window.compareTrend(16 * 60000, 10 * 60000,
            5 * 60000),
        ],
      };
    });

    assert.equal(model.boundary.first,
      "2026-06-08T03:00:00.000Z");
    assert.equal(model.boundary.short, true,
      "1 of 28 past days stands whole");
    assert.deepEqual(model.boundary.cur.slice(0, 3),
      ["2026-06-09T03:00:00.000Z",
       "2026-06-10T03:00:00.000Z", false]);
    assert.deepEqual(model.boundary.usual.slice(0, 5),
      ["2026-06-08T03:00:00.000Z",
       "2026-06-09T03:00:00.000Z", 1, 28, true]);
    assert.equal(model.boundary.cur[3].posts, 2,
      "just after the boundary and exactly at now");
    assert.equal(model.boundary.usual[5].posts, 2,
      "just after the start and exactly on the boundary");
    assert.deepEqual(model.week.cur.slice(0, 2),
      ["2026-06-03T03:00:00.000Z",
       "2026-06-10T03:00:00.000Z"]);
    assert.deepEqual(model.week.usual.slice(2, 6),
      [0, 4, true, null]);
    assert.deepEqual(model.month.cur.slice(0, 2),
      ["2026-05-11T03:00:00.000Z",
       "2026-06-10T03:00:00.000Z"]);
    assert.deepEqual(model.month.usual.slice(2, 6),
      [0, 3, true, null]);

    assert.equal(model.bursts.usual[2], 1);
    assert.equal(model.bursts.usual[5].posts, 3);
    assert.equal(model.bursts.usual[5].burstMs, 45 * 60000,
      "crossing burst whole to its start stretch; " +
      "the one starting in an unused stretch to neither");
    assert.equal(model.bursts.cur[3].posts, 5);
    assert.equal(model.bursts.cur[3].burstMs, 20 * 60000);
    assert.equal(model.burstBoundary.usual[5].posts, 1);
    assert.equal(model.burstBoundary.usual[5].burstMs,
      20 * 60000);
    assert.equal(model.burstBoundary.cur[3].posts, 2);
    assert.equal(model.burstBoundary.cur[3].burstMs, 0);

    /* the even-count medians, .5 and all */
    assert.deepEqual(model.medianEven.usual.slice(2, 5),
      [4, 4, false]);
    assert.deepEqual(model.medianEven.usual[5],
      { posts: 2, burstMs: 10 * 60000,
        toneDiff: -0.5, night: 0 });
    assert.equal(model.medianEven.cur[3].posts, 1);
    assert.equal(model.medianEven.trends.posts, "about",
      "1 against a median of 2 is within the band of 1");

    /* the cap and the partial run */
    assert.deepEqual(model.capped.usual.slice(0, 5),
      ["2026-05-12T03:00:00.000Z",
       "2026-06-09T03:00:00.000Z", 28, 28, false]);
    assert.equal(model.capped.short, false);
    assert.equal(model.capped.usual[5].posts, 0);
    assert.deepEqual(model.partial.usual.slice(2, 5),
      [8, 28, true]);
    assert.equal(model.partial.usual[5].posts, 0,
      "the first post falls in the 9th, unused, day");
    assert.equal(model.partial.cur[3].posts, 1);

    /* exactly at a stretch's start counts as whole */
    assert.equal(model.firstAtStart.usual[2], 2);
    assert.equal(model.firstAtStart.usual[5].posts, 0,
      "the first post itself is in the stretch before");
    assert.equal(model.firstAtStart.trends.posts, "about");
    assert.equal(model.firstJustAfter.usual[2], 1);

    /* no whole past stretch: 普段 is — and no
       tendency is shown, whichever stretch the
       records start in */
    for (const m of [model.firstInPast, model.firstInRecent,
                     model.empty, model.dummyStart,
                     model.futureOnly]) {
      assert.equal(m.short, true);
      assert.equal(m.usual[2], 0);
      assert.equal(m.usual[5], null);
      assert.deepEqual(m.trends,
        { posts: null, burst: null, tone: null, night: null });
    }
    assert.equal(model.firstInPast.cur[2], false,
      "the recent stretch itself stands whole");
    assert.equal(model.firstInPast.cur[3].posts, 1);
    assert.equal(model.firstInRecent.cur[2], true);
    assert.equal(model.firstInRecent.cur[3].posts, 2,
      "the recent stretch shows what records there are");
    assert.equal(model.dummyStart.first,
      "2026-06-10T00:05:00.000Z",
      "the dummy does not start the records");
    assert.equal(model.empty.first, null);
    assert.equal(model.empty.cur[3].posts, 0);
    assert.equal(model.futureOnly.first, null);

    assert.equal(model.zeroBoth.cur[3].posts, 0);
    assert.equal(model.zeroBoth.usual[2], 8);
    assert.equal(model.zeroBoth.usual[5].posts, 0);
    assert.deepEqual(model.zeroBoth.trends,
      { posts: "about", burst: "about",
        tone: "about", night: "about" });

    assert.equal(model.night.cur[3].posts, 3);
    assert.equal(model.night.cur[3].night, 2);
    assert.equal(model.night.cur[3].toneDiff, 2);

    /* the band: one, five minutes, or a fifth of the
       median's absolute value, whichever is larger;
       only past it does it read more/less */
    assert.deepEqual(model.trend, [
      "about", "more", "less", "about",
      "about", "more", "more", "about",
      "about", "more", null,
      "about", "more", "about", "about", "more",
    ]);
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});

test("short records on the card: 普段 —, start and shortage stated, copy carries both", async () => {
  /* the records start inside the recent 24h; an old
     dummy does not start them */
  const { page, errors } = await openApp(browser,
    { storage: { [KEY]: JSON.stringify([
      memo("2026-05-01T00:00:00.000Z", "嬉しい"),
      memo("2026-06-10T09:05:00+09:00"),
      memo("2026-06-10T09:15:00+09:00"),
    ]) } });
  try {
    const before = await storageSnapshot(page);
    await openDiary(page);
    assert.equal(await page.textContent(".today-summary"),
      "直近24時間 2026/6/9 12:00–2026/6/10 12:00 ・ " +
      "普段（中央値） そろった過去期間なし");
    assert.deepEqual((await rows(page)).map(r => r[2]),
      ["2件", "0分", "0", "0件"]);
    assert.deepEqual((await rows(page)).map(r => r[3]),
      ["—", "—", "—", "—"]);
    assert.equal(await page.evaluate(() =>
      document.querySelectorAll(
        ".compare-bar-usual").length), 0);
    assert.equal(await page.textContent(".today-headline"),
      "普段（中央値）と比べる記録がそろっていないので、" +
      "直近24時間の分だけ出しています。");
    assert.equal(await page.textContent(".today-note"),
      "記録は2026/6/10 09:05からなので、普段（中央値）は" +
      "同じ長さにそろった過去期間がなく「—」にしています。" +
      "直近24時間は記録がある分だけ出しています。");
    const drawn = await copyCard(page, "24h");
    for (const part of [
      "直近24時間と普段",
      "そろった過去期間なし",
      "普段（中央値）と比べる記録がそろっていないので",
      "記録は2026/6/10 09:05からなので",
      "定義：直近24時間と普段（中央値）を比べます",
      "最大28期間",
      "そろった期間が1つもないとき",
      "普段を「—」にして一言を出しません",
      "日本語評価極性辞書 ver.1.0",
    ]) assert.ok(drawn.includes(part), part);

    /* 30日 has no whole past stretch either, in its
       own words */
    await page
      .locator('.compare-tab[data-compare-view="30d"]').click();
    assert.deepEqual((await rows(page)).map(r => r[3]),
      ["—", "—", "—", "—"]);
    assert.equal(await page.textContent(".today-note"),
      "記録は2026/6/10 09:05からなので、普段（中央値）は" +
      "同じ長さにそろった過去期間がなく「—」にしています。" +
      "直近30日は記録がある分だけ出しています。");
    assert.deepEqual(await storageSnapshot(page), before);
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});

test("records starting 6/1: 24h 普段 rests on 8 days, 7d and 30d 普段 is —", async () => {
  const { page, errors } = await openApp(browser,
    { storage: { [KEY]: JSON.stringify([
      memo("2026-06-01T10:00:00+09:00"),
      memo("2026-06-10T09:05:00+09:00"),
    ]) } });
  try {
    await openDiary(page);
    /* 8 past days stand whole and empty: median 0,
       and the headline rests on the post count */
    assert.equal(await page.textContent(".today-summary"),
      "直近24時間 2026/6/9 12:00–2026/6/10 12:00 ・ " +
      "普段（中央値） 過去8期間分");
    assert.deepEqual((await rows(page))[0],
      ["posts", "投稿数", "1件", "0件"]);
    assert.equal(await page.textContent(".today-headline"),
      "投稿は普段（中央値）と同じくらいに見えます。");
    assert.equal(await page.textContent(".today-note"),
      "記録は2026/6/1 10:00からなので、普段は過去8期間分" +
      "（最大28期間）の中央値です。");

    /* 6/1 falls inside the first past week but after
       its start, so no past week stands whole even
       though it holds a post; the recent week does */
    await page
      .locator('.compare-tab[data-compare-view="7d"]').click();
    assert.equal(await page.textContent(".today-summary"),
      "直近7日 2026/6/3 12:00–2026/6/10 12:00 ・ " +
      "普段（中央値） そろった過去期間なし");
    assert.deepEqual((await rows(page))[0],
      ["posts", "投稿数", "1件", "—"]);
    assert.equal(await page.textContent(".today-headline"),
      "普段（中央値）と比べる記録がそろっていないので、" +
      "直近7日の分だけ出しています。");
    assert.equal(await page.textContent(".today-note"),
      "記録は2026/6/1 10:00からなので、普段（中央値）は" +
      "同じ長さにそろった過去期間がなく「—」にしています。" +
      "直近7日はそろっています。");

    await page
      .locator('.compare-tab[data-compare-view="30d"]').click();
    assert.deepEqual((await rows(page)).map(r => r[3]),
      ["—", "—", "—", "—"]);
    assert.equal(await page.textContent(".today-note"),
      "記録は2026/6/1 10:00からなので、普段（中央値）は" +
      "同じ長さにそろった過去期間がなく「—」にしています。" +
      "直近30日は記録がある分だけ出しています。");
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});

test("no records at all, and one old record with nothing recent", async () => {
  const empty = await openApp(browser);
  try {
    const before = await storageSnapshot(empty.page);
    await openDiary(empty.page);
    assert.equal(await empty.page.textContent(
      ".dash-sec-today h3"), "直近24時間と普段");
    assert.deepEqual((await rows(empty.page)).map(r => r[2]),
      ["0件", "0分", "0", "0件"]);
    assert.deepEqual((await rows(empty.page)).map(r => r[3]),
      ["—", "—", "—", "—"]);
    assert.equal(await empty.page.evaluate(() =>
      document.querySelectorAll(
        ".compare-bar-usual").length), 0);
    assert.equal(await empty.page.textContent(".today-headline"),
      "普段（中央値）と比べる記録がそろっていないので、" +
      "直近24時間の分だけ出しています。");
    assert.equal(await empty.page.textContent(".today-note"),
      "記録がまだありません。普段（中央値）は同じ長さに" +
      "そろった過去期間がないので「—」にしています。");
    assert.ok(await empty.page.locator(
      '[data-dash-copy="compare-24h"]').count());
    assert.deepEqual(await storageSnapshot(empty.page), before);
    assert.deepEqual(empty.errors, []);
  } finally { await empty.page.close(); }

  /* one record on 4/1: for 30d, only 1 past
     stretch stands whole and it is empty (the
     record falls in the stretch before it, which
     does not stand whole), so 普段 is all zeros and
     the empty recent stretch reads about the same */
  const zero = await openApp(browser,
    { storage: { [KEY]: JSON.stringify([
      memo("2026-04-01T10:00:00+09:00"),
    ]) } });
  try {
    await openDiary(zero.page);
    await zero.page
      .locator('.compare-tab[data-compare-view="30d"]').click();
    assert.equal(await zero.page.textContent(".today-summary"),
      "直近30日 2026/5/11 12:00–2026/6/10 12:00 ・ " +
      "普段（中央値） 過去1期間分");
    assert.deepEqual(await rows(zero.page), [
      ["posts", "投稿数", "0件", "0件"],
      ["burst", "連投時間 3件以上の連投", "0分", "0分"],
      ["tone", "ネガポジ差 ポジ−ネガ（語数）", "0", "0"],
      ["night", "夜中投稿数 0–6時", "0件", "0件"],
    ]);
    assert.equal(await zero.page.textContent(".today-headline"),
      "投稿は普段（中央値）と同じくらいに見えます。");
    assert.equal(await zero.page.textContent(".today-note"),
      "記録は2026/4/1 10:00からなので、普段は過去1期間分" +
      "（最大3期間）の中央値です。");
    assert.deepEqual(zero.errors, []);
  } finally { await zero.page.close(); }
});
