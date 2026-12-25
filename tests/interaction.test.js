"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { chromium, openApp, stored, KEY } = require("./helpers");

const SECRET = "ないしょの合図";
const POS_KEY = KEY + "-item-pos";
const memos = Array.from({ length: 5 }, (_, i) =>
  ({ date: `2026-01-01T00:00:0${i}.000Z`, text: `ラーメンを食べた ${SECRET}${i}`, kind: "food" }));

let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(() => browser.close());

async function withRoom(body) {
  const { page, errors } = await openApp(browser, { storage: { [KEY]: JSON.stringify(memos) } });
  try { await body(page, page.locator("#objects .drag-item[data-key]:not(#meisterPos)").first()); assert.deepEqual(errors, []); }
  finally { await page.close(); }
}

test("tapping an item explains the choice without showing memo text", () =>
  withRoom(async (page, item) => {
    await item.focus();
    await page.keyboard.press("Enter");
    const card = page.locator(".item-why");
    assert.ok(await card.isVisible());
    const text = await card.textContent();
    assert.match(text, /ラーメン/);
    assert.ok(!text.includes(SECRET));
    await page.keyboard.press("Escape");
    assert.ok(!(await card.isVisible()));
  }));

test("a dragged item stays where it was put after reload", () =>
  withRoom(async (page, item) => {
    const box = await item.boundingBox();
    const x = box.x + box.width / 2, y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 40, y + 30, { steps: 5 });
    await page.mouse.up();
    const positions = await stored(page, POS_KEY);
    assert.equal(Object.keys(positions || {}).length, 1);
    const moved = await item.getAttribute("transform");
    await page.reload();
    assert.equal(await item.getAttribute("transform"), moved);
  }));

test("the exported JSON holds exactly the memos", () =>
  withRoom(async page => {
    const download = page.waitForEvent("download");
    await page.evaluate(() => document.getElementById("exportBtn").click());
    const exported = JSON.parse(fs.readFileSync(await (await download).path(), "utf8"));
    assert.equal(exported.app, "InnerRoom");
    assert.deepEqual(exported.memos, memos);
  }));
