"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { chromium, openApp } = require("./helpers");

let browser, page;
test.before(async () => {
  browser = await chromium.launch();
  ({ page } = await openApp(browser));
});
test.after(() => browser.close());

const call = (name, ...args) =>
  page.evaluate(([n, a]) => window[n](...a), [name, args]);
const words = async text => (await call("memoMatchedWords", text)).map(h => h.w);

test("the split-out guide image loads", async () => {
  assert.ok(await page.evaluate(async () => {
    const img = new Image();
    img.src = document.getElementById("snsGuideLink").getAttribute("href");
    await img.decode();
    return img.naturalWidth > 0;
  }));
});

test("parseHandle accepts handles and profile URLs, rejects the rest", async () => {
  const expected = { user: "alice", instance: "example.social", handle: "@alice@example.social" };
  for (const raw of ["@alice@example.social", " alice@Example.Social. ", "https://example.social/@alice/"])
    assert.deepEqual(await call("parseHandle", raw), expected, raw);
  for (const raw of ["", "alice", "a@b@c.d", "alice@localhost", "al ice@example.social"])
    assert.equal(await call("parseHandle", raw), null, raw);
});

test("htmlToText keeps breaks and drops scripts", async () => {
  assert.equal(await call("htmlToText", "<p>a<br>b</p><p>c&nbsp;d</p><script>x()</script>"), "a\nb\n\nc d");
});

test("post ids compare by value beyond the safe integer range", async () => {
  assert.equal(await call("compareIds", "9", "10"), -1);
  assert.equal(await call("compareIds", "114000000000000002", "114000000000000001"), 1);
  assert.equal(await call("maxStatusId", [{ id: "9" }, { id: "10" }, null]), "10");
});

test("passphrase has the documented shape and survives reformatting", async () => {
  const code = await call("makePassphrase");
  assert.match(code, /^innerroom(-[a-hj-km-np-z2-9]{4}){3}$/);
  assert.equal(await call("passNorm", code.toUpperCase().replace(/-/g, "\n ")), await call("passNorm", code));
});

test("short kana words only count at a boundary", async () => {
  assert.ok(!(await words("かもしれない")).includes("かも"));
  assert.ok((await words("かも。")).includes("かも"));
  assert.ok(!(await words("バランス")).includes("バラ"));
  assert.ok((await words("バラ")).includes("バラ"));
});

test("kind shares split by distinct words and add up to 1", async () => {
  const shares = await call("kindSharesFromHits",
    [{ w: "a", kind: "food" }, { w: "a", kind: "food" }, { w: "b", kind: "nature" }], "other");
  assert.equal(shares.food, .5);
  assert.equal(shares.nature, .5);
  assert.equal(Object.values(shares).reduce((s, v) => s + v, 0), 1);
  assert.equal((await call("kindSharesFromHits", [], "making")).making, 1);
});

test("detectKind reads obvious memos", async () => {
  assert.equal(await call("detectKind", "ラーメンを食べた"), "food");
  assert.equal(await call("detectKind", "電車で旅行"), "movement");
  assert.equal(await call("detectKind", "qqqq"), "other");
});

test("valence has the sign of the feeling", async () => {
  assert.ok(await call("memoValence", "すごく嬉しい") > 0);
  assert.ok(await call("memoValence", "とても悲しい") < 0);
  assert.equal(await call("memoValence", "qqqq"), 0);
});

test("memos with the same instant and text are one memo", async () => {
  const list = [
    { date: "2026-01-01T00:00:00Z", text: "x" },
    { date: "2026-01-01T09:00:00+09:00", text: " x " },
    { date: "2026-01-01T00:00:00Z", text: "y" },
  ];
  assert.equal((await call("dedupeMemos", list)).length, 2);
});

/* the first wording is applied from main.js, after every file has loaded */
test("a saved English setting is in place right after load", async () => {
  const app = await openApp(browser, { storage: { "hakoniwa-memo-v1-lang-v1": "en" } });
  assert.equal(await app.page.evaluate(() => document.documentElement.lang), "en");
  assert.equal(await app.page.textContent("#dashBubbleLabel"), "Graphs");
  assert.deepEqual(app.errors, []);
  await app.page.close();
});
