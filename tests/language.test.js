"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { chromium, openApp, KEY } = require("./helpers");

const LANG_KEY = KEY + "-lang-v1";

let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(() => browser.close());

test("the language icon sits beside the copy icon, switches to English, and is remembered", async () => {
  const { page, errors } = await openApp(browser);
  try {
    const toggle = page.locator("#langToggle");
    const copy = page.locator("#pngCopyBtn");

    /* shown outside the hamburger menu, just left of the
       copy icon on the same row */
    assert.ok(await toggle.isVisible());
    assert.equal(
      await toggle.evaluate(el => el.closest("#menuPanel") !== null), false);
    const toggleBox = await toggle.boundingBox();
    const copyBox = await copy.boundingBox();
    assert.ok(toggleBox.x + toggleBox.width <= copyBox.x);
    assert.ok(copyBox.x - (toggleBox.x + toggleBox.width) <= 12);
    assert.ok(Math.abs((toggleBox.y + toggleBox.height / 2) - (copyBox.y + copyBox.height / 2)) <= 1);

    /* Japanese by default, offering English */
    assert.equal(await page.evaluate(() => document.documentElement.lang), "ja");
    assert.equal((await toggle.textContent()).trim(), "EN");
    assert.equal(await toggle.getAttribute("aria-label"), "Switch to English");
    assert.equal(await page.locator("#headDesc").textContent(),
      "マストドンの投稿が部屋に反映されます。");

    /* one tap switches the interface and saves the choice */
    await toggle.click();
    assert.equal(await page.evaluate(() => document.documentElement.lang), "en");
    assert.equal((await toggle.textContent()).trim(), "日本語");
    assert.equal(await toggle.getAttribute("aria-label"), "日本語に切り替え");
    assert.equal(await page.locator("#headDesc").textContent(),
      "Your Mastodon posts become a room.");
    assert.equal(
      await page.evaluate(k => localStorage.getItem(k), LANG_KEY), "en");

    /* the choice survives a reload */
    await page.reload();
    assert.ok(await toggle.isVisible());
    assert.equal(await page.evaluate(() => document.documentElement.lang), "en");
    assert.equal((await toggle.textContent()).trim(), "日本語");
    assert.equal(await page.locator("#headDesc").textContent(),
      "Your Mastodon posts become a room.");

    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});
