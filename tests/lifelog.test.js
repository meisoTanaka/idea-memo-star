"use strict";
/* The diary between the tidy box and the graph
   entry, and the diary page it opens: two tabs in
   the graphs' shape, 「くらべる」 first (its own
   tests are in today-usual.test.js) and
   「これまで」 second — each day's post count and
   the one post picked for that day automatically,
   the representative of the day's largest group of
   posts within ten minutes of each other, picked
   inside the group by made-or-finished words, then
   links, then length. There is no choosing UI for
   the timeline. Post text lives on that tab only,
   while the page is open. The internal lifelog
   names and storage key keep their old spelling. */
const test = require("node:test");
const assert = require("node:assert/strict");
const { chromium, openApp, stored, KEY } = require("./helpers");

const LIFELOG_KEY = KEY + "-lifelog-v1";
const POS_KEY = KEY + "-item-pos";
const BOX_KEY = KEY + "-tidy-box-v1";
/* helpers fix the clock at 2026-06-10 12:00 Asia/Tokyo */
const TODAY = "2026-06-10";

let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(() => browser.close());

const memo = (date, text) => ({ date, text, kind: "making" });
const seed = entries => Object.fromEntries(Object.entries(entries)
  .map(([k, v]) => [k, typeof v === "string" ? v : JSON.stringify(v)]));

/* switch to the timeline tab and wait for the
   switch to land: the period row belongs to that
   tab alone, so its appearing marks the redraw */
async function openTimeline(page) {
  await page.locator('[data-lifelog-view="timeline"]').click();
  await page.waitForFunction(() =>
    !document.getElementById("lifelogPeriod").hidden);
}

async function withApp(storage, body) {
  const { page, errors } = await openApp(browser, { storage });
  try { await body(page); assert.deepEqual(errors, []); }
  finally { await page.close(); }
}

test("the diary sits between the box and the graph, flat, and opens the diary", () => {
  const secret = "ひみつの今日の投稿テキスト";
  const memos = [memo(TODAY + "T09:00:00+09:00", secret)];
  return withApp(seed({ [KEY]: memos }), async page => {
    /* post text is nowhere on the room page before opening */
    assert.ok(!(await page.locator("#roomWrap").textContent())
      .includes(secret));
    assert.equal(await page.textContent("#lifelogBubbleLabel"), "日記");
    assert.equal(await page.getAttribute("#lifelogBubble", "aria-label"),
      "日記を開く");

    const geo = await page.evaluate(() => {
      const r = sel => {
        const b = document.querySelector(sel).getBoundingClientRect();
        return { left: b.left, right: b.right, top: b.top,
                 bottom: b.bottom, width: b.width, height: b.height };
      };
      const parts = [...document.querySelectorAll(
        "#lifelogBubble .lifelog-bubble-icon *")];
      return {
        frame: r("#floorEntryFrame"),
        box: r(".tidy-box-picture"),
        boxBody: r(".tidy-body"),
        boxLabel: r("#tidyBoxLabel"),
        notebook: r("#lifelogBubble"),
        notebookIcon: r(".lifelog-bubble-icon"),
        notebookLabel: r("#lifelogBubbleLabel"),
        cover: r(".lifelog-cover"),
        coverFill: document.querySelector(".lifelog-cover")
          .getAttribute("fill"),
        coverPath: document.querySelector(".lifelog-cover")
          .getAttribute("d"),
        pages: !!document.querySelector(".lifelog-pages"),
        flip: !!document.querySelector(".lifelog-page-flip"),
        graph: r("#dashBubble"),
        graphIcon: r(".dash-bubble-icon"),
        graphLabel: r("#dashBubbleLabel"),
        stroked: parts.filter(el => el.hasAttribute("stroke")).length,
        fills: parts.map(el => el.getAttribute("fill")),
        scrollW: document.documentElement.scrollWidth,
      };
    });
    /* box, then notebook, then graph, none overlapping,
       all inside the one shared frame, at 390px */
    assert.ok(geo.box.right <= geo.notebook.left + 1,
      "the diary is right of the box");
    assert.ok(geo.notebook.right <= geo.graph.left + 1,
      "the diary is left of the graph");
    for (const [name, r] of [["box", geo.box],
                             ["notebook", geo.notebook],
                             ["graph", geo.graph]])
      assert.ok(geo.frame.left <= r.left + 1 &&
        geo.frame.right >= r.right - 1 &&
        geo.frame.top <= r.top + 1 &&
        geo.frame.bottom >= r.bottom - 1,
        `the shared frame holds the ${name}`);
    assert.ok(geo.scrollW <= 390, "no sideways overflow at 390px");
    /* pictures level, labels under them and level */
    assert.ok(Math.abs(geo.boxBody.bottom -
      geo.notebookIcon.bottom) < 8, "box and diary feet level");
    assert.ok(Math.abs(geo.notebookIcon.bottom -
      geo.graphIcon.bottom) < 8, "diary and graph feet level");
    assert.ok(geo.notebookLabel.top >= geo.notebookIcon.bottom - 2,
      "the diary label sits under its picture");
    assert.ok(Math.abs(geo.boxLabel.top - geo.notebookLabel.top) < 8 &&
      Math.abs(geo.notebookLabel.top - geo.graphLabel.top) < 8,
      "the three labels line up");
    /* the open book drawn for this app: two flat
       pages in the shared gradient, no page-flip */
    assert.ok(geo.cover.width > 20 && geo.cover.height > 20,
      "the book icon is icon-sized");
    assert.ok(geo.cover.width / geo.cover.height > 1.2 &&
      geo.cover.width / geo.cover.height < 1.55,
      "the open book is not squashed flat");
    assert.equal(geo.coverFill, "url(#lifelogCoverGrad)");
    assert.equal(geo.coverPath, null);
    assert.equal(geo.pages, false);
    assert.equal(geo.flip, false);
    /* flat: no main outline, and no brown anywhere */
    assert.equal(geo.stroked, 0);
    const browns = ["#8b4513", "#a0522d", "#964b00", "#7b4b2a",
      "#6f4e37", "#795548", "#8d6e63", "#a1887f"];
    assert.ok(geo.fills.every(f => !browns.includes((f || "").toLowerCase())),
      `no brown fills: ${geo.fills.join(",")}`);

    /* tapping the diary opens the diary page on its
       first tab: the compare card, no post text
       anywhere on it. The timeline tab is where
       today's count and its automatic one appear */
    await page.locator("#lifelogBubble").click();
    assert.ok(await page.locator("#lifelogOverlay").isVisible());
    assert.equal(await page.getAttribute("#lifelogBubble", "aria-expanded"),
      "true");
    assert.equal(await page.textContent("#lifelogTitle"), "日記");
    assert.ok(await page.locator(".dash-panel-today").isVisible());
    assert.ok(!(await page.locator("#lifelogBody").textContent())
      .includes(secret),
      "no post text on the compare tab");
    await openTimeline(page);
    const todayRow = page.locator(`.lifelog-day[data-day="${TODAY}"]`);
    assert.ok((await todayRow.textContent()).includes("1件"));
    assert.ok((await todayRow.textContent()).includes(secret));
    /* nothing to choose anywhere on the page */
    assert.equal(await page.locator(
      ".lifelog-keep,.lifelog-unkeep,.lifelog-candidate," +
      ".lifelog-day-choose,.lifelog-group-toggle").count(), 0);

    /* the way back closes it, and the post text leaves
       the page with it */
    await page.locator("#lifelogClose").click();
    assert.ok(!(await page.locator("#lifelogOverlay").isVisible()));
    assert.equal(await page.getAttribute("#lifelogBubble", "aria-expanded"),
      "false");
    assert.equal(await page.locator("#lifelogBody").textContent(), "");
    assert.ok(!(await page.locator("#roomWrap").textContent())
      .includes(secret));
    assert.deepEqual(await stored(page), memos);
    assert.equal(await stored(page, LIFELOG_KEY), null);
  });
});

test("the largest group wins, and made words, links and length pick its representative", () => {
  const longPlain = "あ".repeat(120);
  const memos = [
    /* today, group of 2: exactly ten minutes apart
       still joins; the short made post represents it */
    memo(TODAY + "T09:00:00+09:00", longPlain),
    memo(TODAY + "T09:10:00+09:00", "やっと完成した"),
    /* today, group of 3 (10 minutes 1 second after the
       previous post starts a new group): the largest
       group, so its representative is today's one —
       the link beats the long plain post */
    memo(TODAY + "T09:20:01+09:00", "い".repeat(120)),
    memo(TODAY + "T09:30:01+09:00", "置いた https://example.com/x"),
    memo(TODAY + "T09:35:01+09:00", "短い"),
    /* yesterday, two groups of 2 tied for largest: the
       stronger representative (made word) wins */
    memo("2026-06-09T09:00:00+09:00", "きのうの長い投稿" + "う".repeat(80)),
    memo("2026-06-09T09:05:00+09:00", "きのう作った"),
    memo("2026-06-09T12:00:00+09:00", "きのうのリンク https://example.com/y"),
    memo("2026-06-09T12:05:00+09:00", "きのうの短い投稿"),
    /* the day before, plain against plain in one
       group: the longer represents it */
    memo("2026-06-08T10:00:00+09:00", "おととい短い"),
    memo("2026-06-08T10:05:00+09:00", "おとといの代表" + "え".repeat(60)),
  ];
  return withApp(seed({ [KEY]: memos }), async page => {
    const groups = await page.evaluate(day =>
      lifelogGroupsForDay(day).map(g => g.length), TODAY);
    assert.deepEqual(groups, [2, 3],
      "exactly ten minutes joins, ten minutes and a second splits");
    const auto = await page.evaluate(day => {
      const a = lifelogAutoOne(day);
      return [a.count, a.rep.m.text];
    }, TODAY);
    assert.deepEqual(auto, [3, "置いた https://example.com/x"]);

    await page.locator("#lifelogBubble").click();
    await openTimeline(page);
    const note = await page.locator("#lifelogNote").textContent();
    assert.match(note, /自動で決めた1件を「これまで」に残します/);
    assert.ok(!note.includes("年表"));
    assert.doesNotMatch(note, /選ぶ作業はありません|過去の日も同じです|投稿の本文が出るのはこのページの中だけです/);
    const todayRow = page.locator(`.lifelog-day[data-day="${TODAY}"]`);
    assert.ok((await todayRow.textContent()).includes("5件"));
    assert.ok((await todayRow.textContent()).includes("3件のまとまり"));
    assert.ok((await todayRow.textContent()).includes("リンクあり"));
    assert.ok((await todayRow.textContent())
      .includes("https://example.com/x"));
    assert.ok(!(await todayRow.textContent()).includes("やっと完成した"),
      "the smaller group's representative is not shown");
    const yesterday = page.locator('.lifelog-day[data-day="2026-06-09"]');
    assert.ok((await yesterday.textContent()).includes("4件"));
    assert.ok((await yesterday.textContent()).includes("きのう作った"));
    assert.ok((await yesterday.textContent())
      .includes("完成・作った系の言葉"));
    assert.ok(!(await yesterday.textContent())
      .includes("https://example.com/y"));
    const day8 = page.locator('.lifelog-day[data-day="2026-06-08"]');
    assert.ok((await day8.textContent()).includes("おとといの代表"));
    assert.deepEqual(await stored(page), memos);
    assert.equal(await stored(page, LIFELOG_KEY), null,
      "the automatic one is worked out, not stored");
  });
});

test("the timeline counts each day over one week, one month and three months, past days automatic too", () => {
  const memos = [
    memo("2026-01-01T09:00:00+09:00", "期間の外"),
    memo("2026-04-01T09:00:00+09:00", "3か月の中"),
    memo("2026-06-01T09:00:00+09:00", "1か月の中"),
    memo("2026-06-09T09:00:00+09:00", "きのう1"),
    memo("2026-06-09T10:00:00+09:00", "きのう2の長い投稿" + "か".repeat(50)),
    memo(TODAY + "T09:00:00+09:00", "今日の投稿"),
  ];
  /* an entry left by the earlier choose-it-yourself
     version is left untouched and not read: the
     automatic one shows instead */
  const chosen = {
    "2026-06-09": { date: memos[3].date, text: "きのう1" },
  };
  const places = { meister: { x: 452, y: 448 } };
  const boxState = { boxed: [], returned: [] };
  return withApp(seed({
    [KEY]: memos, [LIFELOG_KEY]: chosen,
    [POS_KEY]: places, [BOX_KEY]: boxState,
  }), async page => {
    const rawBefore = await page.evaluate(keys =>
      Object.fromEntries(keys.map(k => [k, localStorage.getItem(k)])),
      [KEY, POS_KEY, BOX_KEY, LIFELOG_KEY]);
    await page.locator("#lifelogBubble").click();
    await openTimeline(page);
    const days = () => page.$$eval(".lifelog-day",
      els => els.map(el => el.getAttribute("data-day")));
    /* one week to start, newest first, counts and the
       automatic one per day */
    assert.deepEqual(await days(), [TODAY, "2026-06-09"]);
    const yesterday = page.locator('.lifelog-day[data-day="2026-06-09"]');
    assert.ok((await yesterday.textContent()).includes("2件"));
    assert.ok((await yesterday.textContent()).includes("きのう2の長い投稿"),
      "the automatic one, not the old chosen one");
    assert.equal(await page.getAttribute(
      '#lifelogPeriodOpts [data-days="7"]', "aria-pressed"), "true");
    /* the JSON written out is the same shape as ever,
       with no lifelog in it */
    const exported = await page.evaluate(() => JSON.parse(memosJson()));
    assert.deepEqual(Object.keys(exported).sort(), ["app", "memos"]);
    assert.deepEqual(exported.memos, memos);
    exported.memos.forEach(m =>
      assert.deepEqual(Object.keys(m).sort(), ["date", "kind", "text"]));

    await page.locator('#lifelogPeriodOpts [data-days="30"]').click();
    assert.deepEqual(await days(), [TODAY, "2026-06-09", "2026-06-01"]);
    assert.equal(await page.getAttribute(
      '#lifelogPeriodOpts [data-days="30"]', "aria-pressed"), "true");

    await page.locator('#lifelogPeriodOpts [data-days="90"]').click();
    assert.deepEqual(await days(),
      [TODAY, "2026-06-09", "2026-06-01", "2026-04-01"]);
    const april = page.locator('.lifelog-day[data-day="2026-04-01"]');
    assert.ok((await april.textContent()).includes("1件"));
    assert.ok((await april.textContent()).includes("3か月の中"));
    /* the post before the window never appears */
    assert.ok(!(await page.locator("#lifelogBody").textContent())
      .includes("期間の外"));
    /* closing takes the post text out of the DOM, and
       every existing key is byte-identical */
    await page.locator("#lifelogClose").click();
    assert.equal(await page.locator("#lifelogBody").textContent(), "");
    const rawAfter = await page.evaluate(keys =>
      Object.fromEntries(keys.map(k => [k, localStorage.getItem(k)])),
      [KEY, POS_KEY, BOX_KEY, LIFELOG_KEY]);
    assert.deepEqual(rawAfter, rawBefore);
  });
});

test("an empty room stays empty", () =>
  withApp({}, async page => {
    await page.locator("#lifelogBubble").click();
    /* the first tab still shows today's card, at zero */
    assert.ok(await page.locator(".dash-panel-today").isVisible());
    await openTimeline(page);
    const body = await page.locator("#lifelogBody").textContent();
    assert.ok(body.includes("この期間の投稿はありません。"));
    assert.equal(await page.locator(".lifelog-day").count(), 0);
    assert.equal(await stored(page, LIFELOG_KEY), null);
  }));

test("clearing the room drops the diary entry with the memos", () => {
  const memos = [memo(TODAY + "T09:00:00+09:00", "今日は作った")];
  const chosen = {
    [TODAY]: { date: memos[0].date, text: "今日は作った" },
  };
  return withApp(seed({ [KEY]: memos, [LIFELOG_KEY]: chosen }),
    async page => {
      const tap = () => page.evaluate(() =>
        document.getElementById("clearBtn").click());
      await tap();
      await tap();
      assert.equal(await page.textContent("#totalCount"), "0");
      assert.equal(await stored(page, LIFELOG_KEY), null);
      await page.reload();
      assert.equal(await page.textContent("#totalCount"), "0");
      assert.equal(await stored(page, LIFELOG_KEY), null);
    });
});
