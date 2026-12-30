"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { chromium, openApp, KEY } = require("./helpers");

const LANG_KEY = KEY + "-lang-v1";

let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(() => browser.close());

test("Japanese only: a saved English setting is ignored, no switch", async () => {
  const memos = [{ date: "2026-06-10T09:00:00+09:00",
                   text: "作った", kind: "making" }];
  const { page, errors } = await openApp(browser, {
    storage: { [KEY]: JSON.stringify(memos), [LANG_KEY]: "en" },
  });
  try {
    /* the saved "en" does not break anything and does
       not switch the wording: Japanese, as always */
    assert.equal(await page.evaluate(() =>
      document.documentElement.lang), "ja");
    assert.equal(await page.locator("#headDesc").textContent(),
      "マストドンの投稿が部屋に反映されます。");
    assert.equal(await page.textContent("#dashBubbleLabel"), "グラフ");
    /* no language switch anywhere, menu included */
    assert.equal(await page.locator("#langToggle").count(), 0);
    await page.locator("#menuBtn").click();
    const menu = await page.locator("#menuPanel").textContent();
    assert.ok(!menu.includes("English"), menu);
    assert.ok(!menu.includes("Language"), menu);
    /* the records and the saved key itself are left as
       they were on load; delete-all still wipes the key
       (covered in privacy.test.js) */
    assert.deepEqual(JSON.parse(await page.evaluate(
      k => localStorage.getItem(k), KEY)), memos);
    assert.equal(await page.evaluate(
      k => localStorage.getItem(k), LANG_KEY), "en");
    await page.reload();
    assert.equal(await page.evaluate(() =>
      document.documentElement.lang), "ja");
    assert.equal(await page.locator("#headDesc").textContent(),
      "マストドンの投稿が部屋に反映されます。");
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});
