"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const read = rel => fs.readFileSync(path.join(ROOT, rel), "utf8");

test("fonts come from the device only, with no Google Fonts loading", () => {
  const html = read("index.html");
  const css = read("css/style.css");
  const shareImage = read("js/share-image.js");

  for (const source of [html, css, shareImage]) {
    assert.ok(!source.includes("fonts.googleapis.com"));
    assert.ok(!source.includes("fonts.gstatic.com"));
    assert.ok(!source.includes("Noto Sans JP"));
  }

  /* the page and the copied image use the same device font stack */
  assert.ok(css.includes(
    '--sans:system-ui,-apple-system,"Segoe UI","Hiragino Sans","Yu Gothic UI",sans-serif;'));
  assert.ok(shareImage.includes(
    "\"system-ui,-apple-system,'Segoe UI','Hiragino Sans','Yu Gothic UI',sans-serif\""));
});
