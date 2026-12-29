"use strict";
/* Topics top 5 (1 week) under the stream graph in the
   flow tab. The kuromoji dictionary is mocked by serving a fake
   vendor script, except for one test that loads the
   real bundled dictionary files. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { chromium, openApp, stored, KEY } = require("./helpers");

const TOPICS_KEY = KEY + "-topics-v1";
const ROOT = path.join(__dirname, "..");

let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(() => browser.close());

/* a tokenizer that treats each whitespace-separated chunk
   as a general noun, so the aggregation can be checked
   without the 18 MB dictionary. window.__topicMockFail
   makes the dictionary build fail, __topicMockDelay
   slows it down */
const MOCK_KUROMOJI = `
window.kuromoji = { builder: function(){
  return { build: function(cb){
    setTimeout(function(){
      if (window.__topicMockFail) { cb(new Error("mock dict fail")); return; }
      cb(null, { tokenize: function(text){
        return String(text).split(/[\\s、。！？!?・…]+/)
          .filter(Boolean).map(function(w){
            return { surface_form:w, basic_form:w,
                     pos:"名詞", pos_detail_1:"一般" };
          });
      }});
    }, window.__topicMockDelay || 0);
  }};
}};`;

function mockKuromoji(requests) {
  return async page => {
    if (requests)
      page.on("request", req => requests.push(req.url()));
    await page.route("**/vendor/kuromoji/kuromoji.js*",
      route => route.fulfill({
        contentType: "text/javascript; charset=utf-8",
        body: MOCK_KUROMOJI
      }));
  };
}

/* midday JST on the given June/May 2026 day */
const at = (month, day, minute = 0) =>
  `2026-${String(month).padStart(2, "0")}-` +
  `${String(day).padStart(2, "0")}T03:${String(minute).padStart(2, "0")}:00.000Z`;
const memo = (date, text) => ({ date, text, kind: "feelings" });

/* current 6/4-6/10 (10 posts), comparison 5/28-6/3
   (10 posts). サーバー a6 b0 (鯖5+サーバ1 merged),
   魚 a5 b0, 猫 a6 b1, 犬 a5 b5 (same share, excluded),
   鳥 a4 (below the minimum), 散歩 a10 b10 (same share).
   Dummy posts at exactly 00:00:00.000Z would change
   every count and move the anchor if they were counted */
function seedMemos() {
  const memos = [];
  const compDays = [[5,28],[5,29],[5,30],[5,31],[6,1],[6,2],[6,3],[6,3],[6,3],[6,3]];
  compDays.forEach(([m, d], j) => {
    const words = ["散歩"];
    if (j === 0) words.push("猫");
    if (j < 5) words.push("犬");
    memos.push(memo(at(m, d, j), words.join(" ")));
  });
  const curDays = [[6,4],[6,5],[6,6],[6,7],[6,8],[6,9],[6,10],[6,10],[6,10],[6,10]];
  curDays.forEach(([m, d], i) => {
    const words = ["散歩"];
    if (i < 6) words.push("猫");
    if (i < 5) words.push("鯖");
    if (i === 5) words.push("サーバ");
    if (i < 5) words.push("犬");
    if (i < 4) words.push("鳥");
    if (i >= 5) words.push("魚");
    if (i === 0) words.push("ひみつメモ");
    memos.push(memo(at(m, d, i), words.join(" ")));
  });
  memos.push(memo("2026-06-09T00:00:00.000Z", "鳥 鳥 猫"));
  memos.push(memo("2026-06-20T00:00:00.000Z", "猫 鳥"));
  memos.push(memo("2026-06-01T00:00:00.000Z", "魚 魚"));
  return memos;
}

async function openTopics(page) {
  await page.locator("#dashBubble").click();
  await page.locator('.dash-tab[data-view="stream"]').click();
}

test("G2 matches known values, including zero terms", async () => {
  const { page, errors } = await openApp(browser);
  try {
    const g2 = (a, b, c, d) =>
      page.evaluate(([a, b, c, d]) => window.topicG2(a, b, c, d),
        [a, b, c, d]);
    assert.ok(Math.abs(await g2(10, 2, 100, 100) -
      5.822063320647374) < 1e-9);
    assert.ok(Math.abs(await g2(5, 0, 50, 50) -
      6.931471805599453) < 1e-9);
    assert.ok(Math.abs(await g2(6, 1, 10, 10) -
      3.9624320718015067) < 1e-9);
    assert.equal(await g2(5, 5, 10, 10), 0);
    assert.equal(await g2(0, 0, 10, 10), 0);
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});

test("preprocessing, noun filter, alias and stopword rules", async () => {
  const { page, errors } = await openApp(browser);
  try {
    const pre = await page.evaluate(() =>
      window.topicPreprocessText(
        "猫 https://example.com/x #庭 ＃空\n" +
        "引用元：https://example.com/y\n" +
        "@alice@example.social 犬 www.example.com/z"));
    for (const kept of ["猫", "庭", "空", "犬"])
      assert.ok(pre.includes(kept), kept + " kept: " + pre);
    for (const dropped of ["example", "#", "＃", "alice", "引用元"])
      assert.ok(!pre.includes(dropped), dropped + " dropped: " + pre);

    const nouns = await page.evaluate(() =>
      window.topicNounsFromTokens([
        { surface_form: "猫", basic_form: "猫", pos: "名詞", pos_detail_1: "一般" },
        { surface_form: "東京", basic_form: "東京", pos: "名詞", pos_detail_1: "固有名詞" },
        { surface_form: "勉強", basic_form: "勉強", pos: "名詞", pos_detail_1: "サ変接続" },
        { surface_form: "静か", basic_form: "静か", pos: "名詞", pos_detail_1: "形容動詞語幹" },
        { surface_form: "これ", basic_form: "これ", pos: "名詞", pos_detail_1: "代名詞" },
        { surface_form: "三", basic_form: "三", pos: "名詞", pos_detail_1: "数" },
        { surface_form: "たち", basic_form: "たち", pos: "名詞", pos_detail_1: "接尾" },
        { surface_form: "こと", basic_form: "こと", pos: "名詞", pos_detail_1: "非自立" },
        { surface_form: "走っ", basic_form: "走る", pos: "動詞", pos_detail_1: "自立" },
        { surface_form: "未知語", basic_form: "*", pos: "名詞", pos_detail_1: "一般" },
        { surface_form: "猫", basic_form: "猫", pos: "名詞", pos_detail_1: "一般" }
      ]));
    assert.deepEqual(nouns, ["猫", "東京", "勉強", "静か", "未知語"]);

    const applied = await page.evaluate(() =>
      window.topicWordsForPost(["鯖", "サーバ", "魚", "こと"],
        { stopwords: ["魚", "こと"],
          aliases: { "鯖": "サーバ", "サーバ": "サーバー" },
          minCount: 5 }));
    assert.deepEqual(applied, ["サーバー"]);

    const parsed = await page.evaluate(() => ({
      stop: window.topicParseStopwords("魚\nこと、魚, 猫"),
      aliases: window.topicParseAliases(
        "鯖→サーバー\nサーバ=サーバー\n壊れた行\n猫→猫"),
      emptyStopKept: window.topicSanitizeSettings(
        { stopwords: [], aliases: {}, minCount: 3 })
    }));
    assert.deepEqual(parsed.stop, ["魚", "こと", "猫"]);
    assert.deepEqual(parsed.aliases,
      { "鯖": "サーバー", "サーバ": "サーバー" });
    assert.deepEqual(parsed.emptyStopKept,
      { stopwords: [], aliases: {}, minCount: 3 });
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});

test("rank excludes a<5 and a/c<=b/d; periods do not overlap and dummies are dropped", async () => {
  const { page, errors } = await openApp(browser);
  try {
    const ranked = await page.evaluate(() => {
      const cur = [], comp = [];
      for (let i = 0; i < 10; i++) {
        const w = [];
        if (i < 6) w.push("猫");
        if (i < 5) w.push("犬");
        if (i < 4) w.push("鳥");
        cur.push({ words: w, memo: { date: "x", text: "t" + i } });
        const v = [];
        if (i < 1) v.push("猫");
        if (i < 5) v.push("犬");
        if (i < 8) v.push("亀");
        comp.push({ words: v, memo: { date: "y", text: "s" + i } });
      }
      /* 亀: a0; 犬: a/c=b/d; 鳥: a4<5; only 猫 remains */
      return window.topicRank(cur, comp, 5)
        .map(r => [r.word, r.a, r.b, r.c, r.d]);
    });
    assert.deepEqual(ranked, [["猫", 6, 1, 10, 10]]);

    const split = await page.evaluate(() => {
      const m = (date, text) => ({ date, text, kind: "other" });
      const s = window.topicSplitPeriods([
        m("2026-05-28T03:00:00.000Z", "比較の初日"),
        m("2026-06-03T03:00:00.000Z", "比較の末日"),
        m("2026-06-04T03:00:00.000Z", "今の初日"),
        m("2026-06-10T03:00:00.000Z", "今の末日"),
        m("2026-06-20T00:00:00.000Z", "ダミー"),
        m("2026-06-05T00:00:00.000Z", "ダミー2")
      ], 7);
      return {
        current: s.current.map(e => e.memo.text),
        comparison: s.comparison.map(e => e.memo.text),
        pastShort: s.pastShort
      };
    });
    assert.deepEqual(split.current, ["今の初日", "今の末日"]);
    assert.deepEqual(split.comparison, ["比較の初日", "比較の末日"]);
    assert.equal(split.pastShort, false);
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});

test("topics under the stream ranks with the mocked dictionary, lazily loaded, and word tap shows then removes posts", async () => {
  const requests = [];
  const seed = seedMemos();
  const { page, errors } = await openApp(browser, {
    storage: { [KEY]: JSON.stringify(seed) },
    before: mockKuromoji(requests)
  });
  try {
    await page.locator("#dashBubble").click();
    await page.waitForSelector(".dash-panel-wave");
    assert.equal(requests.filter(u => u.includes("vendor/")).length, 0,
      "no dictionary before the flow tab is opened");
    /* the star tab does not load it either */
    await page.locator('.dash-tab[data-view="star"]').click();
    await page.waitForSelector(".dash-panel-star");
    await page.waitForTimeout(450);
    assert.equal(requests.filter(u => u.includes("vendor/")).length, 0,
      "no dictionary on the star tab");

    await page.locator('.dash-tab[data-view="stream"]').click();
    await page.waitForSelector(".dash-panel-stream");
    await page.waitForSelector(".topic-row");
    assert.equal(
      requests.filter(u => u.includes("vendor/kuromoji/kuromoji.js")).length, 1);
    assert.equal(
      requests.filter(u => u.includes("vendor/kuromoji/dict/")).length, 0,
      "the mock needs no dictionary files");

    /* the topics section sits under the stream graph,
       with its own period row apart from the graphs'
       period row at the top: 1w enabled, 3m/1y disabled */
    const layout = await page.evaluate(() => {
      const heads = [...document.querySelectorAll(".dash-sec h3")]
        .map(el => el.textContent);
      const topicSec = document.querySelector(".dash-sec-topics");
      return {
        heads,
        copyBtns: [...document.querySelectorAll(".dash-copy-btn")]
          .map(el => el.getAttribute("data-dash-copy")),
        topicCopy: !!topicSec.querySelector(".dash-copy-btn"),
        graphPeriodLabel:
          document.getElementById("dashPeriodLabel").textContent,
        topicPeriodLabel: topicSec.querySelector(
          ".topic-period-label").textContent,
        graphPeriods:
          [...document.querySelectorAll("#dashPeriodOpts [data-days]")]
            .map(b => [b.dataset.days,
                       b.getAttribute("aria-pressed")]),
      };
    });
    assert.deepEqual(layout.heads, ["ジャンルの流れ", "話題トップ5"]);
    assert.deepEqual(layout.copyBtns, ["stream"],
      "only the stream graph copies; the topics do not");
    assert.equal(layout.topicCopy, false);
    assert.equal(layout.graphPeriodLabel, "表示期間");
    assert.equal(layout.topicPeriodLabel, "話題の表示期間");
    assert.deepEqual(layout.graphPeriods,
      [["7", "true"], ["30", "false"], ["90", "false"]]);
    const periods = await page.evaluate(() =>
      [...document.querySelectorAll("[data-topic-period]")]
        .map(b => [b.dataset.topicPeriod, b.disabled,
                   b.getAttribute("aria-pressed"), b.textContent]));
    assert.deepEqual(periods, [
      ["1w", false, "true", "1週間"],
      ["3m", true, "false", "3か月"],
      ["1y", true, "false", "1年"]
    ]);
    /* moving the graphs' period leaves the topics
       period and ranking as they are */
    await page.locator('#dashPeriodOpts [data-days="30"]').click();
    await page.waitForTimeout(1100);
    await page.waitForSelector(".topic-row");
    assert.deepEqual(await page.evaluate(() => ({
      graph: [...document.querySelectorAll(
        "#dashPeriodOpts [data-days]")]
        .map(b => b.getAttribute("aria-pressed")),
      topic: [...document.querySelectorAll("[data-topic-period]")]
        .map(b => b.getAttribute("aria-pressed")),
    })), { graph: ["false", "true", "false"],
           topic: ["true", "false", "false"] });

    const rows = await page.evaluate(() =>
      [...document.querySelectorAll(".topic-row")].map(r => [
        r.querySelector(".topic-word").textContent,
        r.querySelector(".topic-counts").textContent
      ]));
    assert.deepEqual(rows, [
      ["サーバー", "今 10件中6件 ・ ふだん 10件中0件"],
      ["魚", "今 10件中5件 ・ ふだん 10件中0件"],
      ["猫", "今 10件中6件 ・ ふだん 10件中1件"]
    ]);
    const bodyText = await page.locator("#dashBody").textContent();
    assert.ok(bodyText.includes("話題トップ5"));
    assert.ok(bodyText.includes("kuromoji.js 0.1.2"));
    /* the flow notes are short: source lines only, with
       the licences kept and the long explanations gone */
    assert.ok(bodyText.includes("分類語彙表 新旧コード対応表"));
    assert.ok(bodyText.includes("CC BY 4.0"));
    assert.ok(bodyText.includes("Wikidata（CC0）"));
    for (const gone of ["気持ちだけ半分", "休息系",
        "辞書はこのアプリに同梱され"])
      assert.ok(!bodyText.includes(gone), gone + " is gone");
    assert.ok(!bodyText.includes("ひみつメモ"),
      "post text is not in the DOM before a tap");

    /* three tabs fit the 390px card without overflow */
    const fit = await page.evaluate(() => {
      const card = document.querySelector(".dash-card")
        .getBoundingClientRect();
      const tabs = [...document.querySelectorAll(".dash-tab")]
        .map(t => t.getBoundingClientRect());
      return {
        count: tabs.length,
        inside: tabs.every(r =>
          r.left >= card.left && r.right <= card.right),
        scrollW: document.documentElement.scrollWidth
      };
    });
    assert.equal(fit.count, 3);
    assert.ok(fit.inside);
    assert.ok(fit.scrollW <= 390);

    /* tap a word: its current posts appear; close removes them */
    await page.locator('[data-topic-word="猫"]').first().click();
    await page.waitForSelector(".topic-post");
    assert.equal(await page.locator(".topic-post").count(), 6);
    assert.ok((await page.locator("#dashBody").textContent())
      .includes("ひみつメモ"));
    await page.locator("#topicPostsClose").click();
    assert.equal(await page.locator(".topic-post").count(), 0);
    assert.ok(!(await page.locator("#dashBody").textContent())
      .includes("ひみつメモ"));

    /* switching tabs also removes tapped posts from the DOM */
    await page.locator('[data-topic-word="猫"]').first().click();
    await page.waitForSelector(".topic-post");
    await page.locator('.dash-tab[data-view="wave"]').click();
    await page.waitForSelector(".dash-panel-wave");
    assert.ok(!(await page.locator("#dashBody").textContent())
      .includes("ひみつメモ"));
    /* the graphs' period row is still 1w/1m/3m, and the
       topics period row is gone with its section */
    assert.equal(await page.locator("#dashPeriodOpts [data-days]").count(), 3);
    assert.equal(await page.locator("[data-topic-period]").count(), 0);

    /* back to the flow tab, then close and reopen the
       graphs: the dictionary is not loaded again in
       the same page */
    await page.locator('.dash-tab[data-view="stream"]').click();
    await page.waitForSelector(".topic-row");
    await page.locator("#dashClose").click();
    await page.locator("#dashBubble").click();
    await page.locator('.dash-tab[data-view="stream"]').click();
    await page.waitForSelector(".topic-row");
    assert.equal(
      requests.filter(u => u.includes("vendor/kuromoji/kuromoji.js")).length, 1,
      "dictionary script loaded once per page");
    assert.equal(
      requests.filter(u => u.includes("vendor/kuromoji/dict/")).length, 0);

    /* records untouched */
    assert.deepEqual(await stored(page), seed);
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});

test("editing stopwords, aliases and the minimum saves to its own key and recounts", async () => {
  const seed = seedMemos();
  const { page, errors } = await openApp(browser, {
    storage: { [KEY]: JSON.stringify(seed) },
    before: mockKuromoji()
  });
  try {
    await openTopics(page);
    await page.waitForSelector(".topic-row");
    await page.locator(".topic-edit > summary").click();
    await page.locator("#topicStopwords").fill("魚");
    await page.locator("#topicAliases").fill(
      "鯖→サーバー\nサーバ→サーバー\n猫→ねこ");
    await page.locator("#topicMinCount").fill("6");
    await page.locator("#topicSaveBtn").click();
    await page.waitForFunction(() =>
      [...document.querySelectorAll(".topic-word")]
        .some(w => w.textContent === "ねこ"));
    const words = await page.evaluate(() =>
      [...document.querySelectorAll(".topic-word")]
        .map(w => w.textContent));
    assert.deepEqual(words, ["サーバー", "ねこ"]);
    assert.deepEqual(await stored(page, TOPICS_KEY), {
      stopwords: ["魚"],
      aliases: { "鯖": "サーバー", "サーバ": "サーバー", "猫": "ねこ" },
      minCount: 6
    });
    assert.deepEqual(await stored(page), seed);

    /* the saved settings survive a reload */
    await page.reload();
    await openTopics(page);
    await page.waitForSelector(".topic-row");
    assert.deepEqual(await page.evaluate(() =>
      [...document.querySelectorAll(".topic-word")]
        .map(w => w.textContent)), ["サーバー", "ねこ"]);
    await page.locator(".topic-edit > summary").click();
    assert.equal(await page.locator("#topicStopwords").inputValue(), "魚");
    assert.equal(await page.locator("#topicMinCount").inputValue(), "6");

    /* reset restores the defaults */
    await page.locator("#topicResetBtn").click();
    await page.waitForFunction(() =>
      [...document.querySelectorAll(".topic-word")]
        .some(w => w.textContent === "魚"));
    assert.equal(await page.evaluate(k =>
      JSON.parse(localStorage.getItem(k)).minCount, TOPICS_KEY), 5);
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});

test("not enough past posts shows that, without loading the dictionary", async () => {
  const requests = [];
  const memos = [
    memo(at(6, 2), "猫"), memo(at(6, 3), "猫"),
    memo(at(6, 9), "猫"), memo(at(6, 10), "猫")
  ];
  const { page, errors } = await openApp(browser, {
    storage: { [KEY]: JSON.stringify(memos) },
    before: mockKuromoji(requests)
  });
  try {
    await openTopics(page);
    await page.waitForFunction(() =>
      document.getElementById("dashBody").textContent
        .includes("比べる過去の投稿が足りません"));
    assert.equal(requests.filter(u => u.includes("vendor/")).length, 0);
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});

test("dictionary load failure shows a retry button, and retry recovers", async () => {
  const { page, errors } = await openApp(browser, {
    storage: { [KEY]: JSON.stringify(seedMemos()) },
    before: mockKuromoji()
  });
  try {
    await page.evaluate(() => { window.__topicMockFail = true; });
    await openTopics(page);
    await page.waitForSelector("#topicRetryBtn");
    assert.ok((await page.locator("#dashBody").textContent())
      .includes("辞書を読み込めませんでした"));
    await page.evaluate(() => { window.__topicMockFail = false; });
    await page.locator("#topicRetryBtn").click();
    await page.waitForSelector(".topic-row");
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});

test("loading progress is shown while the dictionary loads", async () => {
  const { page, errors } = await openApp(browser, {
    storage: { [KEY]: JSON.stringify(seedMemos()) },
    before: mockKuromoji()
  });
  try {
    await page.evaluate(() => { window.__topicMockDelay = 900; });
    await openTopics(page);
    await page.waitForSelector("#topicLoadProgress");
    assert.ok((await page.locator("#topicLoadLabel").textContent())
      .includes("辞書を読み込んでいます"));
    await page.waitForSelector(".topic-row");
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});

test("topics under the stream in English", async () => {
  const { page, errors } = await openApp(browser, {
    storage: {
      [KEY]: JSON.stringify(seedMemos()),
      [KEY + "-lang-v1"]: "en"
    },
    before: mockKuromoji()
  });
  try {
    await openTopics(page);
    await page.waitForSelector(".topic-row");
    const text = await page.locator("#dashBody").textContent();
    assert.ok(text.includes("Top 5 topics"));
    assert.ok(text.includes("now 6 of 10 · usually 1 of 10"));
    assert.equal(await page.locator(
      '.dash-tab[data-view="stream"] .dash-tab-label').textContent(),
      "Flow");
    assert.equal(await page.locator(".topic-period-label")
      .textContent(), "Topic period");
    assert.equal(await page.locator(
      '[data-topic-period="3m"]').isDisabled(), true);
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});

test("the real bundled dictionary loads once and ranks Japanese posts", async () => {
  /* the bundled files themselves */
  const dictDir = path.join(ROOT, "vendor/kuromoji/dict");
  const dictFiles = fs.readdirSync(dictDir).sort();
  assert.equal(dictFiles.length, 25);
  assert.ok(dictFiles.every(f =>
    /\.dat\.gz\.b64(\.\d\d)?\.txt$/.test(f)));
  assert.equal(dictFiles.reduce((sum, f) =>
    sum + fs.statSync(path.join(dictDir, f)).size, 0), 24034764);
  /* base64 text decodes back to the original .dat.gz bytes */
  const byDict = {};
  dictFiles.forEach(f => {
    const key = f.replace(/\.b64(\.\d\d)?\.txt$/, "");
    byDict[key] = (byDict[key] || "") +
      fs.readFileSync(path.join(dictDir, f), "utf8");
  });
  assert.equal(Object.keys(byDict).length, 12);
  assert.equal(Object.values(byDict).reduce((sum, text) =>
    sum + Buffer.from(text.replace(/\s+/g, ""),
      "base64").length, 0), 17791956);
  assert.equal(fs.statSync(
    path.join(ROOT, "vendor/kuromoji/kuromoji.js")).size, 307967);
  const notice = fs.readFileSync(path.join(ROOT, "NOTICE.md"), "utf8");
  assert.ok(notice.includes("Apache License, Version 2.0"));
  assert.ok(notice.includes("mecab-ipadic-2.7.0-20070801"));

  const memos = [];
  const compDays = [[5,28],[5,29],[5,30],[5,31],[6,1],[6,2],[6,3],[6,3],[6,3],[6,3]];
  compDays.forEach(([m, d], j) => memos.push(memo(at(m, d, j),
    j === 0 ? "犬が走っている。猫が庭で寝ている。" : "犬が走っている。")));
  const curDays = [[6,4],[6,5],[6,6],[6,7],[6,8],[6,9],[6,10],[6,10],[6,10],[6,10]];
  curDays.forEach(([m, d], i) => memos.push(memo(at(m, d, i),
    i < 5 ? "猫が庭で寝ている。鯖が落ちた。"
      : i === 5 ? "猫が庭で寝ている。"
      : "犬が走っている。")));
  const requests = [];
  const { page, errors } = await openApp(browser, {
    storage: { [KEY]: JSON.stringify(memos) },
    before: async p => {
      p.on("request", req => requests.push(req.url()));
    }
  });
  try {
    await page.locator("#dashBubble").click();
    await page.waitForSelector(".dash-panel-wave");
    assert.equal(requests.filter(u => u.includes("vendor/")).length, 0);
    await page.locator('.dash-tab[data-view="stream"]').click();
    await page.waitForSelector(".topic-row", { timeout: 60000 });
    assert.equal(requests.filter(u =>
      u.includes("vendor/kuromoji/kuromoji.js")).length, 1);
    assert.equal(requests.filter(u =>
      u.includes("vendor/kuromoji/dict/") &&
      /\.dat\.gz\.b64(\.\d\d)?\.txt$/.test(u)).length, 25);
    const rows = await page.evaluate(() =>
      [...document.querySelectorAll(".topic-row")].map(r => [
        r.querySelector(".topic-word").textContent,
        r.querySelector(".topic-counts").textContent
      ]));
    assert.ok(rows.some(([w, c]) =>
      w === "猫" && c === "今 10件中6件 ・ ふだん 10件中1件"),
      JSON.stringify(rows));
    assert.ok(rows.some(([w, c]) =>
      w === "サーバー" && c === "今 10件中5件 ・ ふだん 10件中0件"),
      JSON.stringify(rows));
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});
