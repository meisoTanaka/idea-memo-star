"use strict";
/* The menstrual-period input and band are gone for now,
   but periods saved earlier are neither shown nor
   silently deleted: they stay in this browser under
   their own key until "delete all saved data", whose
   warning still lists them, removes them. */
const test = require("node:test");
const assert = require("node:assert/strict");
const { chromium, openApp, stored, KEY } = require("./helpers");

const CYCLE_KEY = KEY + "-cycle-v1";
const memo = { date: "2026-06-10T09:00:00+09:00",
               text: "作った", kind: "making" };
const savedPeriods = [{ start: "2026-06-05",
                        end: "2026-06-08" }];

let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(() => browser.close());

test("no period input or band; saved periods are kept", async () => {
  const { page, errors } = await openApp(browser, {
    storage: {
      [KEY]: JSON.stringify([memo]),
      [CYCLE_KEY]: JSON.stringify(savedPeriods),
    },
  });
  try {
    await page.locator("#dashBubble").click();
    await page.waitForSelector(".dash-panel-wave");
    assert.equal(await page.locator("#cycleStart").count(), 0);
    assert.equal(await page.locator("#cycleEnd").count(), 0);
    assert.equal(await page.locator("#cycleAdd").count(), 0);
    assert.equal(await page.locator(".cycle-controls").count(), 0);
    assert.equal(await page.locator(".cycle-band").count(), 0);
    assert.equal(await page.locator(".cycle-list").count(), 0);
    /* opening the graphs does not touch the saved dates,
       and the memos keep their shape */
    assert.deepEqual(await stored(page, CYCLE_KEY), savedPeriods);
    assert.deepEqual(await stored(page), [memo]);
    await page.reload();
    await page.locator("#dashBubble").click();
    await page.waitForSelector(".dash-panel-wave");
    assert.deepEqual(await stored(page, CYCLE_KEY), savedPeriods);
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});

test("delete-all lists and removes the saved period dates", async () => {
  const { page, errors } = await openApp(browser, {
    storage: {
      [KEY]: JSON.stringify([memo]),
      [CYCLE_KEY]: JSON.stringify(savedPeriods),
    },
  });
  try {
    const tap = () => page.evaluate(
      () => document.getElementById("clearBtn").click());
    await tap();
    assert.match(await page.textContent("#status"),
      /生理の期間/);
    await tap();
    const keys = await page.evaluate(
      () => Object.keys(localStorage));
    assert.ok(!keys.includes(CYCLE_KEY), keys.join(","));
    /* and they do not come back on reload */
    await page.reload();
    assert.equal(await page.evaluate(
      k => localStorage.getItem(k), CYCLE_KEY), null);
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});
