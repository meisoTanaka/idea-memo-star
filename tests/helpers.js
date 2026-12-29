"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

const ROOT = path.join(__dirname, "..");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".jpg": "image/jpeg", ".gz": "application/gzip", ".md": "text/markdown; charset=utf-8", ".txt": "text/plain; charset=utf-8" };
const URL_UNDER_TEST = "http://app.local/";
const KEY = "hakoniwa-memo-v1";
/* storage seeds localStorage before the first load only; all network is cut
   except what `before` routes itself. */
async function openApp(browser, { storage = {}, now = "2026-06-10T12:00:00+09:00", width = 390, before } = {}) {
  const page = await browser.newPage({ viewport: { width, height: 844 }, timezoneId: "Asia/Tokyo" });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.route("**/*", route => {
    const url = route.request().url();
    if (url === URL_UNDER_TEST)
      return route.fulfill({ contentType: TYPES[".html"], path: path.join(ROOT, "index.html") });
    if (url.startsWith(URL_UNDER_TEST)) {
      const file = path.join(ROOT, new URL(url).pathname);
      const contentType = TYPES[path.extname(file)];
      if (contentType && fs.existsSync(file)) return route.fulfill({ contentType, path: file });
    }
    return route.abort();
  });
  await page.clock.setFixedTime(new Date(now));
  await page.addInitScript(entries => {
    if (sessionStorage.getItem("seeded")) return;
    sessionStorage.setItem("seeded", "1");
    for (const [k, v] of Object.entries(entries)) localStorage.setItem(k, v);
  }, storage);
  if (before) await before(page);
  await page.goto(URL_UNDER_TEST);
  return { page, errors };
}

const stored = (page, key = KEY) =>
  page.evaluate(k => JSON.parse(localStorage.getItem(k)), key);

module.exports = { chromium, openApp, stored, KEY };
