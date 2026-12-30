"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { chromium, openApp, KEY } = require("./helpers");

let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(() => browser.close());

const memo = (date, text) => ({ date, text, kind: "making" });
const seed = entries => Object.fromEntries(Object.entries(entries)
  .map(([k, v]) => [k, typeof v === "string" ? v : JSON.stringify(v)]));

async function withApp(storage, body) {
  const { page, errors } = await openApp(browser, { storage });
  try { await body(page); assert.deepEqual(errors, []); }
  finally { await page.close(); }
}

const allKeys = page => page.evaluate(() => {
  const out = [];
  for (let i = 0; i < localStorage.length; i++)
    out.push(localStorage.key(i));
  return out.sort();
});

test("delete all saved data wipes every app key and stays wiped", () => {
  const memos = [memo("2026-06-10T09:00:00+09:00", "今日は作った")];
  return withApp(seed({
    [KEY]: memos,
    [KEY + "-backup-v1"]: memos,
    [KEY + "-backup-v1-raw"]: "{broken",
    [KEY + "-rooms-v1"]: { rooms: [{ memos }] },
    [KEY + "-item-pos"]: { meister: { x: 450, y: 700 } },
    [KEY + "-pos-v2"]: "1",
    [KEY + "-origin-v1"]: { abc: "mastodon" },
    [KEY + "-tidy-box-v1"]: { boxed: ["x"], returned: [] },
    [KEY + "-lifelog-v1"]: { "2026-06-10": { text: "今日は作った" } },
    [KEY + "-settings-v1"]: { perItem: 1, theme: "momo", roomLimit: 20 },
    [KEY + "-lang-v1"]: "en",
    [KEY + "-topics-v1"]: { stopwords: ["猫"], aliases: {}, minCount: 3 },
    [KEY + "-weather-v1"]: { region: "miyazaki", regions: {} },
    [KEY + "-mastodon-v1"]:
      { handle: "@user@instance.example", lastId: "123", unlisted: true },
    "idea-memo-star-v1": memos,
    "some-other-app": "keep me",
  }), async page => {
    /* the privacy wording is on screen, in Japanese even
       though a saved language setting says English */
    assert.equal(await page.textContent("#privacyNote"),
      "投稿はこの端末のブラウザに保存され、アプリの運営者には" +
      "送られません。取得のときだけ、あなたのインスタンスと" +
      "Open-Meteoに接続します。送るのは座標と期間だけです。" +
      "共用の端末では使わないでください。");
    assert.equal(await page.textContent("#clearBtn"),
      "保存データを全部消す");
    const tap = () =>
      page.evaluate(() => document.getElementById("clearBtn").click());
    /* first tap only arms it and lists what will go */
    await tap();
    const warning = await page.textContent("#status");
    for (const word of ["投稿", "バックアップ", "お片付け箱",
                        "日記", "部屋の設定", "言語", "天気",
                        "Mastodon"])
      assert.ok(warning.includes(word), warning);
    assert.equal(await page.textContent("#totalCount"), "1");
    assert.ok((await allKeys(page)).includes(KEY));
    /* second tap wipes everything of this app's, and
       only this app's — the other app's key stays, and
       the cleared marker alone remains so recovery
       cannot resurrect anything */
    await tap();
    assert.equal(await page.textContent("#totalCount"), "0");
    assert.deepEqual(await allKeys(page),
      [KEY + "-cleared-v1", "some-other-app"]);
    assert.equal(await page.evaluate(
      () => localStorage.getItem("some-other-app")), "keep me");
    /* unlinked; the wording is Japanese, as always */
    assert.equal(await page.evaluate(
      () => document.getElementById("snsLinked").hidden), true);
    assert.equal(await page.textContent("#clearBtn"),
      "保存データを全部消す");
    assert.equal(await page.textContent("#privacyNote"),
      "投稿はこの端末のブラウザに保存され、アプリの運営者には" +
      "送られません。取得のときだけ、あなたのインスタンスと" +
      "Open-Meteoに接続します。送るのは座標と期間だけです。" +
      "共用の端末では使わないでください。");
    await page.reload();
    assert.equal(await page.textContent("#totalCount"), "0");
    assert.deepEqual(await allKeys(page),
      [KEY + "-cleared-v1", "some-other-app"]);
  });
});

test("post text with tags is shown as text, never run as HTML", () => {
  const payload =
    '<img src=x onerror="window.__xss=1">作った<script>window.__xss=2</' +
    "script>";
  const memos = [
    memo("2026-06-10T09:00:00+09:00", payload),
    memo("2026-06-10T09:05:00+09:00", "つづき"),
  ];
  return withApp(seed({ [KEY]: memos }), async page => {
    await page.locator("#lifelogBubble").click();
    /* post text shows on the diary's timeline tab */
    await page.locator('[data-lifelog-view="timeline"]').click();
    await page.waitForSelector(".lifelog-day");
    const body = await page.locator("#lifelogBody").textContent();
    assert.ok(body.includes(payload), body);
    assert.equal(await page.evaluate(() => window.__xss), undefined);
    assert.equal(
      await page.locator("#lifelogBody img, #lifelogBody script").count(),
      0);
  });
});
