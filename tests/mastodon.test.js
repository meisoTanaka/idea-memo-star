"use strict";
/* Mastodon linking against a fake instance; nothing leaves the machine. */
const test = require("node:test");
const assert = require("node:assert/strict");
const { chromium, openApp, stored, KEY } = require("./helpers");

const SNS_KEY = KEY + "-mastodon-v1";
const HANDLE = "@alice@example.social";

let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(() => browser.close());

const status = (id, extra = {}) => ({
  id: String(id), visibility: "public", content: `<p>投稿${id}</p>`,
  created_at: new Date(Date.UTC(2026, 0, 1) + id * 1000).toISOString(), ...extra,
});

/* `server.note` is the profile bio; `server.statuses(url)` answers each timeline request. */
async function withInstance(options, body) {
  const server = { note: "", statuses: () => [], requests: [], fail: false, ...options.server };
  const { page, errors } = await openApp(browser, {
    storage: options.storage,
    before: p => p.route("https://example.social/**", route => {
      const url = new URL(route.request().url());
      server.requests.push(url);
      const headers = { "access-control-allow-origin": "*" };
      if (server.fail) return route.fulfill({ status: 500, headers, body: "{}" });
      const json = url.pathname.endsWith("/lookup")
        ? { id: "1", acct: "alice", display_name: "Alice", note: server.note, fields: [] }
        : server.statuses(url);
      return route.fulfill({ headers, contentType: "application/json", body: JSON.stringify(json) });
    }),
  });
  try { await body(page, server); assert.deepEqual(errors, []); }
  finally { await page.close(); }
}

const click = (page, id) => page.evaluate(i => document.getElementById(i).click(), id);
const enterHandle = async page => {
  await page.evaluate(h => { document.getElementById("snsAccount").value = h; }, HANDLE);
  await click(page, "snsSyncBtn");
};
const passphrase = page => page.inputValue("#snsPass");
const linked = handle => ({ [SNS_KEY]: JSON.stringify({ handle, lastId: "10", unlisted: true }) });
const idle = page => page.waitForFunction(() => !window.snsBusy && !window.snsVerifying);

test("typing a handle only shows a passphrase and contacts nobody", () =>
  withInstance({}, async (page, server) => {
    await enterHandle(page);
    assert.match(await passphrase(page), /^innerroom-/);
    assert.equal(server.requests.length, 0);
  }));

test("without the passphrase on the profile nothing is linked or imported", () =>
  withInstance({ server: { statuses: () => [status(1)] } }, async (page, server) => {
    await enterHandle(page);
    await click(page, "snsVerifyBtn");
    await idle(page);
    assert.equal(server.requests.length, 1);
    assert.equal(await stored(page, SNS_KEY), null);
    assert.equal(await page.textContent("#totalCount"), "0");
  }));

test("a verified account imports only its own public and unlisted posts", () =>
  withInstance({ server: { statuses: () => [
    status(1), status(2, { visibility: "unlisted" }), status(3, { visibility: "private" }),
    status(4, { visibility: "direct" }), status(5, { reblog: {} }), status(6, { in_reply_to_id: "9" }),
    status(7, { spoiler_text: "注意" }),
  ] } }, async (page, server) => {
    await enterHandle(page);
    const code = await passphrase(page);
    server.note = `<p>${code}</p>`;
    await click(page, "snsVerifyBtn");
    await page.waitForFunction(() => document.getElementById("totalCount").textContent === "3");
    assert.deepEqual((await stored(page)).map(m => m.text), ["投稿1", "投稿2", "注意\n投稿7"]);
    assert.deepEqual(await stored(page, SNS_KEY), { handle: HANDLE, lastId: "7", unlisted: true });
    assert.ok(!JSON.stringify(await page.evaluate(() => ({ ...localStorage }))).includes(code));
  }));

test("a linked account catches up on open, past one page, with no new check", () => {
  const all = Array.from({ length: 50 }, (_, i) => status(11 + i));
  return withInstance({ storage: linked(HANDLE), server: { statuses: url =>
    all.filter(s => Number(s.id) > Number(url.searchParams.get("min_id"))).slice(0, 40).reverse(),
  } }, async (page, server) => {
    await page.waitForFunction(() => document.getElementById("totalCount").textContent === "50");
    await idle(page);
    assert.deepEqual(server.requests.slice(1).map(u => u.searchParams.get("min_id")), ["10", "50"]);
    assert.equal((await stored(page, SNS_KEY)).lastId, "60");
  });
});

test("a failed sync keeps the memos and the cursor", () =>
  withInstance({ storage: linked(HANDLE), server: { fail: true } }, async (page, server) => {
    await page.waitForFunction(() => document.getElementById("snsStatus").textContent !== "");
    await idle(page);
    assert.equal(server.requests.length, 1);
    assert.equal((await stored(page, SNS_KEY)).lastId, "10");
  }));

test("unlinking forgets the account", () =>
  withInstance({ storage: linked(HANDLE) }, async page => {
    await idle(page);
    await click(page, "snsUnlinkBtn");
    assert.equal(await stored(page, SNS_KEY), null);
  }));
