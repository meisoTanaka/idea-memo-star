"use strict";
/* Copying a picture, with no share buttons anywhere:
   the room, each graph and the diary's compare card
   keep only their copy icon, and the PNG overlay
   keeps only download and close. Every copied
   picture — room, graph, compare card — carries the
   InnerRoom name and the app's URL, small, and never
   any post text. Where the clipboard refuses, the
   picture is shown in the overlay to be long-pressed
   or downloaded. Storage is never touched. */
const test = require("node:test");
const assert = require("node:assert/strict");
const { chromium, openApp, KEY } = require("./helpers");

let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(() => browser.close());

const CREDIT_URL =
  "https://meisotanaka.github.io/idea-memo-star/";
const SECRET = "ひみつの投稿本文";
const MEMOS = [
  "2026-06-08T09:00", "2026-06-09T21:00",
  "2026-06-09T21:10", "2026-06-10T09:00",
].map(t => ({
  date: t + ":00+09:00", text: SECRET + " 嬉しい", kind: "feelings",
}));

/* record what the copy canvas is told to draw and
   what lands on the clipboard, and make sure the
   Web Share API is never called */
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
  window.__shareCalls = 0;
  Object.defineProperty(navigator, "share", {
    value: async () => { window.__shareCalls++; },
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
const copiedTexts = async page => {
  await page.waitForFunction(() => window.__copied);
  const copied = await page.evaluate(() => window.__copied);
  assert.equal(copied.type, "image/png");
  assert.ok(copied.size > 1000, copied.size);
  return page.evaluate(() => window.__texts);
};
const assertCredit = texts => {
  assert.ok(texts.some(t => t.includes("InnerRoom")),
    texts.join(" / "));
  assert.ok(texts.includes(CREDIT_URL), texts.join(" / "));
  assert.ok(!texts.join("").includes(SECRET));
};
const storageSnapshot = page => page.evaluate(() =>
  Object.fromEntries(Object.keys(localStorage).sort()
    .map(k => [k, localStorage.getItem(k)])));
const noShareButtons = page => page.evaluate(() => ({
  room: !!document.getElementById("roomShareBtn"),
  overlay: !!document.getElementById("pngShare"),
  dash: document.querySelectorAll(".dash-share-btn").length,
}));

test("room copy: no share button, name and URL in the picture, storage untouched", async () => {
  const { page, errors } = await openApp(browser,
    { storage: { [KEY]: JSON.stringify(MEMOS) } });
  try {
    const before = await storageSnapshot(page);
    assert.deepEqual(await noShareButtons(page),
      { room: false, overlay: false, dash: 0 });
    /* the copy icon keeps its place beside the hamburger */
    assert.equal(await page.evaluate(() => {
      const copy = document.getElementById("pngCopyBtn")
        .getBoundingClientRect();
      const menu = document.getElementById("menuBtn")
        .getBoundingClientRect();
      return copy.right <= menu.left &&
        document.getElementById("pngCopyBtn")
          .getAttribute("aria-label") === "画像をコピー";
    }), true);
    await captureCopy(page);
    await page.locator("#pngCopyBtn").click();
    assertCredit(await copiedTexts(page));
    await page.waitForFunction(() =>
      [...document.querySelectorAll(".toast")]
        .some(el => el.textContent === "コピーしました"));
    assert.equal(await page.evaluate(() =>
      document.getElementById("pngOverlay").hidden), true);
    assert.equal(await page.evaluate(() =>
      window.__shareCalls), 0);
    assert.deepEqual(await storageSnapshot(page), before);
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});

test("graph and compare copies: copy icon only, name and URL in each picture", async () => {
  const { page, errors } = await openApp(browser,
    { storage: { [KEY]: JSON.stringify(MEMOS) } });
  try {
    await page.locator("#dashBubble").click();
    await page.waitForSelector(".dash-panel-wave");
    const views = () => page.evaluate(() => ({
      share: [...document.querySelectorAll(".dash-share-btn")]
        .map(el => el.getAttribute("data-dash-share")),
      copy: [...document.querySelectorAll(".dash-copy-btn")]
        .map(el => el.getAttribute("data-dash-copy")),
    }));
    assert.deepEqual(await views(),
      { share: [], copy: ["wave"] });
    /* the copy icon at the heading's right end */
    assert.equal(await page.evaluate(() => {
      const head = document.querySelector(".dash-sec-head");
      const copy = head.querySelector(".dash-copy-btn")
        .getBoundingClientRect();
      return head.getBoundingClientRect().right - copy.right < 2;
    }), true);
    await captureCopy(page);
    await page.locator('[data-dash-copy="wave"]').click();
    assertCredit(await copiedTexts(page));

    await page.locator('.dash-tab[data-view="star"]').click();
    await page.waitForSelector(".dash-panel-burst");
    assert.deepEqual(await views(), {
      share: [],
      copy: ["star", "burst", "burst-bar"],
    });
    await page.locator('.dash-tab[data-view="stream"]').click();
    await page.waitForSelector(".dash-panel-stream");
    assert.deepEqual(await views(),
      { share: [], copy: ["stream"] });

    await page.locator("#dashClose").click();
    await page.waitForFunction(() =>
      document.getElementById("dashOverlay").hidden);
    await page.locator("#lifelogBubble").click();
    await page.waitForSelector(".dash-panel-today");
    assert.deepEqual(await page.evaluate(() => ({
      share: [...document.querySelectorAll(
        "#lifelogBody .dash-share-btn")]
        .map(el => el.getAttribute("data-dash-share")),
      copy: [...document.querySelectorAll(
        "#lifelogBody .dash-copy-btn")]
        .map(el => el.getAttribute("data-dash-copy")),
    })), { share: [], copy: ["compare-24h"] });
    await captureCopy(page);
    await page.locator('[data-dash-copy="compare-24h"]').click();
    assertCredit(await copiedTexts(page));
    assert.equal(await page.evaluate(() =>
      window.__shareCalls), 0);
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});

test("clipboard refused: overlay shows the picture with download and close only", async () => {
  const { page, errors } = await openApp(browser,
    { storage: { [KEY]: JSON.stringify(MEMOS) } });
  try {
    await captureCopy(page);
    await page.evaluate(() => {
      window.ClipboardItem = undefined;
      Object.defineProperty(navigator, "clipboard",
        { value: undefined, configurable: true });
    });
    await page.locator("#pngCopyBtn").click();
    await page.waitForFunction(() =>
      !document.getElementById("pngOverlay").hidden);
    const overlay = await page.evaluate(() => ({
      note: document.getElementById("pngNote").textContent,
      share: !!document.getElementById("pngShare"),
      download: document.getElementById("pngDownload").download,
      close: document.getElementById("pngClose").textContent,
      texts: window.__texts,
    }));
    assert.ok(overlay.note.includes("長押しして保存"), overlay.note);
    assert.equal(overlay.share, false);
    assert.equal(overlay.download, "inner-room.png");
    assert.equal(overlay.close, "閉じる");
    assertCredit(overlay.texts);
    assert.equal(await page.evaluate(() =>
      window.__shareCalls), 0);
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});
