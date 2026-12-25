"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

const SOURCE = path.join(__dirname, "..", "index.html");
const URL_UNDER_TEST = "http://app.local/";
const KEY = "hakoniwa-memo-v1";
const EXPOSED = ["parseHandle", "htmlToText", "compareIds", "maxStatusId", "passNorm",
  "makePassphrase", "memoMatchedWords", "kindSharesFromHits", "detectKind",
  "memoValence", "memoKey", "dedupeMemos"];

/* The app is one closure, so the served copy (never the file on disk)
   gets a line that hands the pure functions to the tests. */
function instrumentedHtml() {
  const html = fs.readFileSync(SOURCE, "utf8");
  const end = html.lastIndexOf("})();\n</script>");
  if (end < 0) throw new Error("end of the app closure not found");
  return html.slice(0, end) +
    "window.__app = {" + EXPOSED.join(",") + "};\n" + html.slice(end);
}

/* storage seeds localStorage before the first load only; all network is cut. */
async function openApp(browser, { storage = {}, now = "2026-06-10T12:00:00+09:00", width = 390 } = {}) {
  const page = await browser.newPage({ viewport: { width, height: 844 }, timezoneId: "Asia/Tokyo" });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  const body = instrumentedHtml();
  await page.route("**/*", route => route.request().url() === URL_UNDER_TEST
    ? route.fulfill({ contentType: "text/html; charset=utf-8", body })
    : route.abort());
  await page.clock.setFixedTime(new Date(now));
  await page.addInitScript(entries => {
    if (sessionStorage.getItem("seeded")) return;
    sessionStorage.setItem("seeded", "1");
    for (const [k, v] of Object.entries(entries)) localStorage.setItem(k, v);
  }, storage);
  await page.goto(URL_UNDER_TEST);
  return { page, errors };
}

const stored = (page, key = KEY) =>
  page.evaluate(k => JSON.parse(localStorage.getItem(k)), key);

module.exports = { chromium, openApp, stored, KEY };
