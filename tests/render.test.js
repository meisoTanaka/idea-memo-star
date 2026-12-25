"use strict";
/* Guards refactoring: the DOM the app builds from fixed memos at a fixed
   time must not change. After an intended visual change, run
   `npm run test:update-snapshots` and commit the new snapshots.json. */
const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { chromium, openApp, KEY } = require("./helpers");

const FILE = path.join(__dirname, "snapshots.json");
const UPDATE = !!process.env.UPDATE_SNAPSHOTS;
const saved = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, "utf8")) : {};
const WORDS = ["ラーメンを食べて嬉しい", "電車で旅行", "山で花を見た", "悲しい雨の夜", "絵を描いて作った",
  "猫と本を読む", "仕事の会議", "新幹線で富士山", "コーヒーとカフェ", "アニメを見た"];
const CASES = [
  { name: "christmas-noon-ja", now: "2026-12-25T12:00:00+09:00", memos: 600, width: 390, lang: "ja" },
  { name: "june-night-en", now: "2026-06-10T22:00:00+09:00", memos: 900, width: 1280, lang: "en" },
  { name: "newyear-dawn-ja", now: "2026-01-03T06:00:00+09:00", memos: 40, width: 820, lang: "ja" },
];

let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(async () => {
  await browser.close();
  if (UPDATE) fs.writeFileSync(FILE, JSON.stringify(saved, null, 2) + "\n");
});

for (const c of CASES) {
  test("room and dashboard: " + c.name, async () => {
    const base = Date.parse(c.now);
    const memos = Array.from({ length: c.memos }, (_, i) => ({
      date: new Date(base - i * 3 * 3600e3).toISOString(),
      text: WORDS[(i * 7 + (i >> 3)) % WORDS.length] + " " + WORDS[i % 3],
      kind: "other",
    }));
    const { page, errors } = await openApp(browser,
      { now: c.now, width: c.width, storage: { [KEY]: JSON.stringify(memos) } });
    if (c.lang === "en") await page.evaluate(() => document.getElementById("langToggle").click());
    await page.evaluate(() => document.getElementById("dashBubble").click());
    await page.waitForTimeout(1500);
    const hashes = await page.evaluate(() => ["roomSvg", "dashBody"]
      .map(id => [id, document.getElementById(id).innerHTML]));
    await page.close();
    assert.deepEqual(errors, []);
    const actual = Object.fromEntries(hashes.map(([id, html]) =>
      [id, crypto.createHash("sha1").update(html).digest("hex")]));
    if (UPDATE) saved[c.name] = actual;
    else assert.deepEqual(actual, saved[c.name]);
  });
}
