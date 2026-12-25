"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { chromium, openApp, KEY } = require("./helpers");

const LANG_KEY = KEY + "-lang-v1";

let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(() => browser.close());

test("the language switch lives in the hamburger menu, switches to English, and is remembered", async () => {
  const { page, errors } = await openApp(browser);
  try {
    const toggle = page.locator("#langToggle");
    const copy = page.locator("#pngCopyBtn");
    const menuBtn = page.locator("#menuBtn");
    const panel = page.locator("#menuPanel");

    /* inside the hamburger menu, not beside the copy icon:
       hidden while the menu is closed, the copy icon stays out */
    assert.equal(
      await toggle.evaluate(el => el.closest("#menuPanel") !== null), true);
    assert.equal(await toggle.evaluate(el => el.className), "menu-row");
    assert.ok(!(await toggle.isVisible()));
    assert.ok(await copy.isVisible());

    /* Japanese by default, offering English */
    assert.equal(await page.evaluate(() => document.documentElement.lang), "ja");
    assert.equal(await page.locator("#headDesc").textContent(),
      "マストドンの投稿が部屋に反映されます。");

    /* opening the menu shows the language row inside it */
    await menuBtn.click();
    assert.ok(await toggle.isVisible());
    const toggleBox = await toggle.boundingBox();
    const panelBox = await panel.boundingBox();
    assert.ok(toggleBox.x >= panelBox.x);
    assert.ok(toggleBox.x + toggleBox.width <= panelBox.x + panelBox.width);
    assert.equal((await toggle.textContent()).trim(), "言語　English");
    assert.equal(await toggle.getAttribute("aria-label"), "Switch to English");

    /* one tap switches the interface and saves the choice */
    await toggle.click();
    assert.equal(await page.evaluate(() => document.documentElement.lang), "en");
    assert.equal((await toggle.textContent()).trim(), "Language　日本語");
    assert.equal(await toggle.getAttribute("aria-label"), "日本語に切り替え");
    assert.equal(await page.locator("#headDesc").textContent(),
      "Your Mastodon posts become a room.");
    assert.equal(
      await page.evaluate(k => localStorage.getItem(k), LANG_KEY), "en");

    /* the choice survives a reload; the switch is back
       behind the closed menu until it is opened again */
    await page.reload();
    assert.ok(!(await toggle.isVisible()));
    assert.equal(await page.evaluate(() => document.documentElement.lang), "en");
    assert.equal(await page.locator("#headDesc").textContent(),
      "Your Mastodon posts become a room.");
    await menuBtn.click();
    assert.ok(await toggle.isVisible());
    assert.equal((await toggle.textContent()).trim(), "Language　日本語");

    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});
