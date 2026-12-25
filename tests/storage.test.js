"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { chromium, openApp, stored, KEY } = require("./helpers");

let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(() => browser.close());

const memo = (i, text = "メモ" + i) =>
  ({ date: `2026-01-01T00:00:${String(i).padStart(2, "0")}.000Z`, text, kind: "other" });
const seed = entries => Object.fromEntries(Object.entries(entries)
  .map(([k, v]) => [k, typeof v === "string" ? v : JSON.stringify(v)]));
const count = page => page.textContent("#totalCount");

async function withApp(storage, body) {
  const { page, errors } = await openApp(browser, { storage });
  try { await body(page); assert.deepEqual(errors, []); }
  finally { await page.close(); }
}

test("a broken main key never hides the backup", () =>
  withApp(seed({ [KEY]: "{broken", [KEY + "-backup-v1"]: [memo(1), memo(2)] }), async page => {
    assert.equal(await count(page), "2");
    assert.equal((await stored(page)).length, 2);
  }));

test("memos from the previous app are carried over and kept there", () =>
  withApp(seed({ "idea-memo-star-v1": [memo(1)] }), async page => {
    assert.equal(await count(page), "1");
    assert.equal((await stored(page, "idea-memo-star-v1")).length, 1);
  }));

test("the previous app's memos are not mixed into a room that has its own", () =>
  withApp(seed({ [KEY]: [memo(1)], "idea-memo-star-v1": [memo(2)] }), async page => {
    assert.equal(await count(page), "1");
  }));

test("clearing takes two taps and stays cleared after reload", () =>
  withApp(seed({ [KEY]: [memo(1)], "idea-memo-star-v1": [memo(2)] }), async page => {
    const tap = () => page.evaluate(() => document.getElementById("clearBtn").click());
    await tap();
    assert.equal(await count(page), "1");
    await tap();
    assert.equal(await count(page), "0");
    await page.reload();
    assert.equal(await count(page), "0");
  }));

test("JSON import adds only new memos", () =>
  withApp(seed({ [KEY]: [memo(1)] }), async page => {
    await page.setInputFiles("input[type=file]", {
      name: "m.json", mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify([memo(1), memo(2), { date: "x", text: "  " }])),
    });
    await page.waitForFunction(() => document.getElementById("totalCount").textContent === "2");
    assert.equal((await stored(page)).length, 2);
  }));
