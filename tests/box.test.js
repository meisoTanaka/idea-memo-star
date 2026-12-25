"use strict";
/* The tidy box: the room holds at most the chosen cap
   (20/40/60/all, 40 by default) of small items — the
   cap is strict, dragged items included. Brought-back
   items stay first, then dragged ones, then the oldest
   up to the cap; the rest (and any put away by hand)
   are listed in the box by kind as pictures, names
   only on tap. An item comes back at once while the
   room holds fewer than the cap, and at the cap it
   swaps with a room item tapped after the guide. The
   same word must not pile up the same item. Memos,
   their {date, text, kind} shape and dragged places
   must not change along the way. */
const test = require("node:test");
const assert = require("node:assert/strict");
const { chromium, openApp, stored, KEY } = require("./helpers");

const BOX_KEY = KEY + "-tidy-box-v1";
const POS_KEY = KEY + "-item-pos";
const SECRET = "ないしょの合図";
const KINDS = ["nature", "food", "movement", "feelings", "making", "other"];
const WORDS = [
  ["ラーメンを食べた", "food"],
  ["電車で旅行した", "movement"],
  ["山で花を見た", "nature"],
  ["すごく嬉しい", "feelings"],
  ["絵を描いて作った", "making"],
  ["コーヒーを飲んだ", "food"],
];
/* one item per memo, so the 40 cap is reached at 40 memos */
const perOne = { [KEY + "-settings-v1"]: JSON.stringify({ perItem: 1, theme: "ao" }) };
const makeMemos = n => Array.from({ length: n }, (_, i) => {
  const [text, kind] = WORDS[i % WORDS.length];
  return {
    date: new Date(Date.UTC(2026, 0, 1) + i * 3600e3).toISOString(),
    text: `${text} ${SECRET}${i}`,
    kind,
  };
});

let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(() => browser.close());

async function withApp(storage, body) {
  const { page, errors } = await openApp(browser, { storage });
  try { await body(page); assert.deepEqual(errors, []); }
  finally { await page.close(); }
}
const roomCount = page => page.locator("#objects .drag-item").count();
const boxLabel = page => page.textContent("#tidyBoxCountText");
const openBox = async page => {
  await page.locator("#tidyBox").focus();
  await page.keyboard.press("Enter");
  assert.ok(await page.locator("#tidyBoxPanel").isVisible());
};
const putInBox = async (page, key) => {
  const item = page.locator(`#objects .drag-item[data-key="${key}"]`);
  await item.focus();
  await page.keyboard.press("Enter");
  await page.locator(".why-box-btn").click();
};
const transforms = page => page.evaluate(() => Object.fromEntries(
  [...document.querySelectorAll("#objects .drag-item")]
    .map(el => [el.dataset.key, el.getAttribute("transform")])));

test("items past 40 go to the box, grouped by kind, with no memo text", () => {
  const memos = makeMemos(46);
  return withApp({ ...perOne, [KEY]: JSON.stringify(memos) }, async page => {
    assert.equal(await roomCount(page), 40);
    assert.equal(await boxLabel(page), "6");
    assert.equal(await page.textContent("#totalCount"), "46");
    assert.match(await page.getAttribute("#roomSvg", "aria-label"),
      /部屋の小物は40個まで/);

    await openBox(page);
    const panel = page.locator("#tidyBoxPanel");
    const text = await panel.textContent();
    assert.ok(!text.includes(SECRET), "post text is never shown");
    assert.match(text, /部屋の小物は40個までです/);
    assert.match(text, /設定で20・40・60・全部から選べます/);
    assert.match(text, /いま40個、箱に6個/);
    /* the room is full: the note offers a swap, and the
       return buttons stay usable to start one */
    assert.ok(await page.locator("#tidyBoxFull").isVisible());
    assert.match(await page.textContent("#tidyBoxFull"),
      /上限いっぱいです/);
    assert.match(await page.textContent("#tidyBoxFull"),
      /入れ替えられます/);
    const returns = page.locator(".tidy-return");
    assert.equal(await returns.count(), 6);
    for (let i = 0; i < 6; i++)
      assert.ok(!(await returns.nth(i).isDisabled()));

    /* sections follow the kind order, and every boxed item
       sits under its own kind with its name */
    const catalog = await page.evaluate(() => window.tidyCatalog);
    assert.equal(catalog.length, 46);
    const boxed = catalog.filter(it => it.inBox);
    assert.equal(boxed.length, 6);
    assert.deepEqual(boxed.map(it => it.index), [40, 41, 42, 43, 44, 45]);
    const sections = await page.evaluate(() =>
      [...document.querySelectorAll(".tidy-sec")].map(sec => ({
        kind: sec.dataset.kind,
        names: [...sec.querySelectorAll(".tidy-item-name")]
          .map(el => el.textContent),
      })));
    assert.deepEqual(sections.map(s => s.kind),
      KINDS.filter(k => boxed.some(it => it.kind === k)));
    for (const sec of sections)
      assert.deepEqual(sec.names,
        boxed.filter(it => it.kind === sec.kind).map(it => it.title));

    /* opening the box changed no record */
    assert.deepEqual(await stored(page), memos);
    await page.keyboard.press("Escape");
    assert.ok(!(await panel.isVisible()));
  });
});

test("an item put in the box stays there after reload and can come back", () => {
  const memos = makeMemos(6);
  const places = { meister: { x: 300, y: 500 } };
  return withApp(
    { ...perOne, [KEY]: JSON.stringify(memos), [POS_KEY]: JSON.stringify(places) },
    async page => {
      assert.equal(await roomCount(page), 6);
      assert.equal(await boxLabel(page), "0");
      const before = await transforms(page);

      const item = page.locator("#objects .drag-item").first();
      const key = await item.getAttribute("data-key");
      await item.focus();
      await page.keyboard.press("Enter");
      await page.locator(".why-box-btn").click();

      assert.equal(await roomCount(page), 5);
      assert.equal(await boxLabel(page), "1");
      assert.deepEqual(await stored(page, BOX_KEY),
        { boxed: [key], returned: [] });
      /* the others did not move, and no record changed */
      const after = await transforms(page);
      for (const [k, v] of Object.entries(after))
        assert.equal(v, before[k]);
      assert.deepEqual(await stored(page), memos);
      assert.deepEqual(await stored(page, POS_KEY), places);

      await page.reload();
      assert.equal(await roomCount(page), 5);
      assert.equal(await boxLabel(page), "1");

      await openBox(page);
      await page.locator(".tidy-return").click();
      assert.equal(await roomCount(page), 6);
      assert.equal(await boxLabel(page), "0");
      assert.deepEqual(await transforms(page), before);
      /* brought back by hand, so it is marked returned
         and stays ahead of automatic items */
      assert.deepEqual(await stored(page, BOX_KEY),
        { boxed: [], returned: [key] });
      assert.deepEqual(await stored(page), memos);
      assert.deepEqual(await stored(page, POS_KEY), places);
      assert.match(await page.locator("#tidyBoxPanel").textContent(),
        /箱の中は空です/);
    });
});

test("at the cap, boxing one item lets an overflow item back in", () => {
  const memos = makeMemos(42);
  return withApp({ ...perOne, [KEY]: JSON.stringify(memos) }, async page => {
    assert.equal(await roomCount(page), 40);
    assert.equal(await boxLabel(page), "2");
    const before = await transforms(page);

    const item = page.locator("#objects .drag-item").first();
    const boxedKey = await item.getAttribute("data-key");
    await item.focus();
    await page.keyboard.press("Enter");
    await page.locator(".why-box-btn").click();
    /* no backfill: the room simply has one fewer */
    assert.equal(await roomCount(page), 39);
    assert.equal(await boxLabel(page), "3");

    await openBox(page);
    assert.ok(!(await page.locator("#tidyBoxFull").isVisible()));
    const returnedKey = await page.evaluate(boxed =>
      [...document.querySelectorAll(".tidy-row")]
        .map(el => el.dataset.key).find(k => k !== boxed), boxedKey);
    const row = page.locator(`.tidy-row[data-key="${returnedKey}"]`);
    await row.locator(".tidy-return").click();

    assert.equal(await roomCount(page), 40);
    assert.equal(await boxLabel(page), "2");
    const after = await transforms(page);
    assert.ok(after[returnedKey], "the returned item is in the room");
    assert.ok(!after[boxedKey], "the boxed item is not");
    for (const [k, v] of Object.entries(after))
      if (k !== returnedKey) assert.equal(v, before[k]);
    assert.deepEqual(await stored(page, BOX_KEY),
      { boxed: [boxedKey], returned: [returnedKey] });
    assert.deepEqual(await stored(page), memos);

    await page.reload();
    assert.equal(await roomCount(page), 40);
    assert.equal(await boxLabel(page), "2");
    assert.deepEqual(await transforms(page), after);

    /* the returned item put away by hand can come back
       again once there is room — it does not bounce
       straight back into the box for being past the cap */
    await putInBox(page, returnedKey);
    assert.equal(await roomCount(page), 39);
    assert.equal(await boxLabel(page), "3");
    assert.deepEqual(await stored(page, BOX_KEY),
      { boxed: [boxedKey, returnedKey], returned: [] });
    await openBox(page);
    await page.locator(`.tidy-row[data-key="${returnedKey}"] .tidy-return`)
      .click();
    assert.equal(await roomCount(page), 40);
    assert.equal(await boxLabel(page), "2");
    assert.deepEqual(await transforms(page), after);
    assert.deepEqual(await stored(page, BOX_KEY),
      { boxed: [boxedKey], returned: [returnedKey] });
    assert.deepEqual(await stored(page), memos);
  });
});

test("clearing the room also clears the box state", () => {
  const memos = makeMemos(3);
  return withApp(
    { ...perOne, [KEY]: JSON.stringify(memos),
      [BOX_KEY]: JSON.stringify({ boxed: ["deadbeef"], returned: [] }) },
    async page => {
      const tap = () =>
        page.evaluate(() => document.getElementById("clearBtn").click());
      await tap();
      await tap();
      assert.equal(await page.textContent("#totalCount"), "0");
      assert.equal(await boxLabel(page), "0");
      assert.equal(await stored(page, BOX_KEY), null);
      await page.reload();
      assert.equal(await page.textContent("#totalCount"), "0");
      assert.equal(await boxLabel(page), "0");
    });
});

test("dragged items past 40 stay first, but the room never passes 40", () => {
  const memos = makeMemos(46);
  return withApp({ ...perOne, [KEY]: JSON.stringify(memos) }, async page => {
    assert.equal(await roomCount(page), 40);
    assert.equal(await boxLabel(page), "6");
    const before = await transforms(page);
    const catalog = await page.evaluate(() => window.tidyCatalog);
    const keyAt = i => catalog.find(it => it.index === i).key;
    /* two items past the cap were dragged to a place by
       hand before this load: they stay in the room, and
       the newest automatic items make way for them, so
       the room holds 40, not 42 — nothing is deleted,
       the two that made way are in the box */
    const places = {
      [keyAt(41)]: { x: 210, y: 760 },
      [keyAt(44)]: { x: 640, y: 760 },
    };
    await page.evaluate(([k, v]) => localStorage.setItem(k, v),
      [POS_KEY, JSON.stringify(places)]);
    await page.reload();

    assert.equal(await roomCount(page), 40);
    assert.equal(await boxLabel(page), "6");
    const placed = await transforms(page);
    assert.equal(placed[keyAt(41)], "translate(210 760)");
    assert.equal(placed[keyAt(44)], "translate(640 760)");
    assert.ok(!placed[keyAt(38)], "the newest automatic items made way");
    assert.ok(!placed[keyAt(39)]);
    for (let i = 0; i < 38; i++)
      assert.equal(placed[keyAt(i)], before[keyAt(i)],
        "automatic places did not move");
    const boxed = await page.evaluate(() =>
      window.tidyCatalog.filter(it => it.inBox).map(it => it.index));
    assert.deepEqual(boxed, [38, 39, 40, 42, 43, 45]);
    assert.deepEqual(await stored(page), memos);
    assert.deepEqual(await stored(page, POS_KEY), places);
    /* enforcing the cap wrote no box state of its own */
    assert.equal(await stored(page, BOX_KEY), null);

    /* full at exactly 40: the short note offers a swap */
    await openBox(page);
    const note = await page.textContent("#tidyBoxNote");
    assert.match(note, /部屋の小物は40個までです/);
    assert.match(note, /設定で20・40・60・全部から選べます/);
    assert.match(note, /いま40個、箱に6個/);
    assert.ok(!note.includes(SECRET), "post text is never shown");
    assert.ok(await page.locator("#tidyBoxFull").isVisible());
    assert.match(await page.textContent("#tidyBoxFull"),
      /上限いっぱいです/);
    const returns = page.locator(".tidy-return");
    assert.equal(await returns.count(), 6);
    for (let i = 0; i < 6; i++)
      assert.ok(!(await returns.nth(i).isDisabled()));
    await page.keyboard.press("Escape");

    /* putting a dragged item away by hand still boxes
       it; the oldest item the cap had pushed out comes
       back into the freed place, so the room stays at
       40 (an item past the cap that was never dragged
       or brought back is never pulled in this way) */
    await putInBox(page, keyAt(41));
    assert.equal(await roomCount(page), 40);
    assert.equal(await boxLabel(page), "6");
    const refilled = await transforms(page);
    assert.ok(!refilled[keyAt(41)]);
    assert.equal(refilled[keyAt(38)], before[keyAt(38)],
      "back where it was");
    assert.ok(!refilled[keyAt(39)], "the next one still waits");
    assert.deepEqual(await stored(page, BOX_KEY),
      { boxed: [keyAt(41)], returned: [] });
    assert.deepEqual(await stored(page, POS_KEY), places);

    /* swap it back in: return starts the guide, tapping
       a room item puts that item away and the dragged
       item comes out at its dragged place */
    await openBox(page);
    await page.locator(`.tidy-row[data-key="${keyAt(41)}"] .tidy-return`)
      .click();
    assert.ok(!(await page.locator("#tidyBoxPanel").isVisible()));
    assert.ok(await page.locator("#tidySwapGuide").isVisible());
    assert.equal(await page.textContent("#tidySwapText"),
      "上限を超えるので、部屋の小物を1つしまってください");
    assert.equal(await roomCount(page), 40);
    assert.ok(!(await transforms(page))[keyAt(41)],
      "not out yet — the swap is still being chosen");

    const roomItem = page.locator(
      `#objects .drag-item[data-key="${keyAt(0)}"]`);
    await roomItem.focus();
    await page.keyboard.press("Enter");

    assert.ok(!(await page.locator("#tidySwapGuide").isVisible()));
    assert.equal(await roomCount(page), 40);
    assert.equal(await boxLabel(page), "6");
    const swapped = await transforms(page);
    assert.equal(swapped[keyAt(41)], "translate(210 760)");
    assert.equal(swapped[keyAt(44)], "translate(640 760)");
    assert.ok(!swapped[keyAt(0)], "the tapped item went in the box");
    assert.equal(swapped[keyAt(38)], before[keyAt(38)]);
    assert.deepEqual(await page.evaluate(() =>
      window.tidyCatalog.filter(it => it.inBox).map(it => it.index)),
      [0, 39, 40, 42, 43, 45]);
    assert.deepEqual(await stored(page, BOX_KEY),
      { boxed: [keyAt(0)], returned: [keyAt(41)] });
    assert.deepEqual(await stored(page), memos);
    assert.deepEqual(await stored(page, POS_KEY), places);

    await page.reload();
    assert.equal(await roomCount(page), 40);
    assert.equal(await boxLabel(page), "6");
    assert.deepEqual(await transforms(page), swapped);
  });
});

test("the room cap is a setting: 20/40/60/all, saved and reloaded", () => {
  const memos = makeMemos(46);
  const SETTINGS_KEY = KEY + "-settings-v1";
  return withApp({ ...perOne, [KEY]: JSON.stringify(memos) }, async page => {
    assert.equal(await roomCount(page), 40);
    assert.equal(await boxLabel(page), "6");

    await page.locator("#menuBtn").click();
    assert.equal(await page.textContent("#setRoomLimitLabel"),
      "部屋に出す小物の上限");
    const opt = v => page.locator(`[data-room-limit="${v}"]`);
    assert.equal(await opt("40").getAttribute("aria-pressed"), "true");
    assert.equal((await opt("all").textContent()).trim(), "全部");

    /* 20: saved inside the existing settings entry only */
    await opt("20").click();
    assert.equal(await roomCount(page), 20);
    assert.equal(await boxLabel(page), "26");
    assert.deepEqual(await stored(page, SETTINGS_KEY),
      { perItem: 1, theme: "ao", roomLimit: 20 });
    assert.deepEqual(await stored(page), memos);
    assert.equal(await stored(page, BOX_KEY), null);
    assert.equal(await stored(page, POS_KEY), null);
    assert.match(await page.getAttribute("#roomSvg", "aria-label"),
      /部屋の小物は20個まで/);

    /* the choice survives a reload */
    await page.reload();
    assert.equal(await roomCount(page), 20);
    assert.equal(await boxLabel(page), "26");
    await page.locator("#menuBtn").click();
    assert.equal(await opt("20").getAttribute("aria-pressed"), "true");
    assert.equal(await opt("40").getAttribute("aria-pressed"), "false");

    /* 60 lets every overflow item back into the room */
    await opt("60").click();
    assert.equal(await roomCount(page), 46);
    assert.equal(await boxLabel(page), "0");

    /* all: nothing is boxed on its own, but an item put
       away by hand stays in the box, across a reload */
    await opt("all").click();
    assert.equal(await roomCount(page), 46);
    assert.equal(await boxLabel(page), "0");
    assert.deepEqual(await stored(page, SETTINGS_KEY),
      { perItem: 1, theme: "ao", roomLimit: "all" });
    await page.locator("#menuBtn").click();
    const key = await page.locator("#objects .drag-item").first()
      .getAttribute("data-key");
    await putInBox(page, key);
    assert.equal(await roomCount(page), 45);
    assert.equal(await boxLabel(page), "1");
    await page.reload();
    assert.equal(await roomCount(page), 45);
    assert.equal(await boxLabel(page), "1");

    await openBox(page);
    assert.match(await page.textContent("#tidyBoxNote"), /「全部」/);
    assert.match(await page.textContent("#tidyBoxNote"),
      /設定で20・40・60・全部から選べます/);
    assert.ok(!(await page.locator("#tidyBoxFull").isVisible()));
    assert.ok(!(await page.locator(".tidy-return").isDisabled()));
    assert.ok(!(await page.locator("#tidyBoxPanel").textContent())
      .includes(SECRET));
    await page.keyboard.press("Escape");

    /* the wording follows in English too, and the
       hand-boxed item can still come back */
    await page.locator("#langToggle").click();
    await page.locator("#menuBtn").click();
    assert.equal(await page.textContent("#setRoomLimitLabel"),
      "Items shown in the room");
    assert.equal((await opt("all").textContent()).trim(), "All");
    assert.equal(await opt("all").getAttribute("aria-pressed"), "true");
    await page.locator("#menuBtn").click();
    await openBox(page);
    assert.match(await page.textContent("#tidyBoxNote"),
      /All items are shown in the room/);
    assert.match(await page.textContent("#tidyBoxNote"),
      /choose 20, 40, 60 or all in settings/);
    await page.locator(".tidy-return").click();
    assert.equal(await roomCount(page), 46);
    assert.equal(await boxLabel(page), "0");
    assert.deepEqual(await stored(page), memos);
    assert.deepEqual(await stored(page, SETTINGS_KEY),
      { perItem: 1, theme: "ao", roomLimit: "all" });
  });
});

test("the box shows pictures; a name appears only on tap", () => {
  const memos = makeMemos(46);
  return withApp({ ...perOne, [KEY]: JSON.stringify(memos) }, async page => {
    await openBox(page);
    const panel = page.locator("#tidyBoxPanel");
    assert.ok(!(await panel.textContent()).includes(SECRET),
      "post text is never shown");

    /* every boxed item has its picture, grouped by kind,
       and no name is showing yet */
    const pics = page.locator(".tidy-item-pic");
    const names = page.locator(".tidy-item-name");
    assert.equal(await pics.count(), 6);
    assert.equal(await names.count(), 6);
    for (let i = 0; i < 6; i++) {
      assert.ok(await pics.nth(i).isVisible());
      assert.ok(await pics.nth(i).locator("svg").isVisible());
      assert.ok((await pics.nth(i).locator("svg").innerHTML()).length > 20,
        "the picture is drawn, not empty");
      assert.ok(!(await names.nth(i).isVisible()),
        "names are not shown all the time");
      assert.equal(await pics.nth(i).getAttribute("aria-expanded"), "false");
    }
    const catalog = await page.evaluate(() => window.tidyCatalog);
    const boxed = catalog.filter(it => it.inBox);
    const sections = await page.evaluate(() =>
      [...document.querySelectorAll(".tidy-sec")].map(sec => sec.dataset.kind));
    assert.deepEqual(sections,
      KINDS.filter(k => boxed.some(it => it.kind === k)));

    /* tapping a picture shows that item's name only;
       tapping it again hides it */
    const row = page.locator(".tidy-row").first();
    const key = await row.getAttribute("data-key");
    const title = boxed.find(it => it.key === key).title;
    await row.locator(".tidy-item-pic").click();
    assert.ok(await row.locator(".tidy-item-name").isVisible());
    assert.equal(await row.locator(".tidy-item-name").textContent(), title);
    assert.equal(await row.locator(".tidy-item-pic")
      .getAttribute("aria-expanded"), "true");
    for (let i = 1; i < 6; i++)
      assert.ok(!(await names.nth(i).isVisible()));
    await row.locator(".tidy-item-pic").click();
    assert.ok(!(await row.locator(".tidy-item-name").isVisible()));
    assert.equal(await row.locator(".tidy-item-pic")
      .getAttribute("aria-expanded"), "false");
    assert.deepEqual(await stored(page), memos);
  });
});

test("the same word does not pile up the same item", () => {
  /* every memo's representative word is だるい, which on
     its own always brings the same rest item */
  const make = n => Array.from({ length: n }, (_, i) => ({
    date: new Date(Date.UTC(2026, 0, 1) + i * 3600e3).toISOString(),
    text: `だるい ${i}`,
    kind: "feelings",
  }));
  return withApp({ ...perOne, [KEY]: JSON.stringify(make(6)) }, async page => {
    const catalog = () => page.evaluate(() => window.tidyCatalog
      .map(it => ({ key: it.key, title: it.title, shape: it.shape })));
    const first = await catalog();
    assert.equal(first.length, 6);
    assert.equal(new Set(first.map(it => it.title)).size, 6,
      "no two items are the same thing");
    assert.equal(new Set(first.map(it => it.shape)).size, 6);
    const places = await transforms(page);

    /* deterministic: a reload brings the same items */
    await page.reload();
    assert.deepEqual(await catalog(), first);
    assert.deepEqual(await transforms(page), places);

    /* appending more of the same word changes nothing
       that came earlier — same items, same places — and
       the new ones are still all different things */
    await page.evaluate(([k, v]) => localStorage.setItem(k, v),
      [KEY, JSON.stringify(make(14))]);
    await page.reload();
    const grown = await catalog();
    assert.equal(grown.length, 14);
    assert.deepEqual(grown.slice(0, 6), first);
    assert.equal(new Set(grown.map(it => it.title)).size, 14);
    assert.equal(await roomCount(page), 14);
    const grownPlaces = await transforms(page);
    for (const [k, v] of Object.entries(places))
      assert.equal(grownPlaces[k], v, "earlier items did not move");
  });
});

test("the box sits left of the graph entry and gently moves", () => {
  const memos = makeMemos(6);
  return withApp({ ...perOne, [KEY]: JSON.stringify(memos) }, async page => {
    /* the default place is just left of the graph entry
       pill at the lower right, roughly level with it and
       still inside the room */
    const place = await page.evaluate(() => {
      const box = document.getElementById("tidyBox");
      const vb = document.getElementById("roomSvg")
        .getAttribute("viewBox").split(/\s+/).map(Number);
      const r = box.getBoundingClientRect();
      const pill = document.getElementById("dashBubble")
        .getBoundingClientRect();
      const wrap = document.getElementById("roomWrap")
        .getBoundingClientRect();
      return {
        y: Number(box.dataset.y), bottom: vb[1] + vb[3],
        boxRight: r.right, pillLeft: pill.left,
        boxBottom: r.bottom, pillBottom: pill.bottom,
        boxTop: r.top, pillTop: pill.top,
        wrapBottom: wrap.bottom, wrapTop: wrap.top,
      };
    });
    assert.ok(place.boxRight <= place.pillLeft + 24,
      "left of the graph entry");
    assert.ok(Math.abs(place.boxBottom - place.pillBottom) < 40,
      "roughly level with the graph entry");
    assert.ok(place.y < place.bottom, "inside the visible room");
    assert.ok(place.boxBottom <= place.wrapBottom + 30,
      "inside the room (the tap area reaches a little lower)");
    assert.ok(place.boxTop >= place.wrapTop);

    /* the box rocks slowly and the balls on top bob,
       out of step with each other */
    const motion = await page.evaluate(() => {
      const name = sel => getComputedStyle(document.querySelector(sel))
        .animationName;
      const delays = [...document.querySelectorAll(".tidy-ball")]
        .map(el => getComputedStyle(el).animationDelay);
      return {
        box: name(".tidy-box-bob"),
        balls: document.querySelectorAll(".tidy-ball").length,
        ball: name(".tidy-ball"),
        delays: new Set(delays).size,
      };
    });
    assert.equal(motion.box, "tidyBoxBob");
    assert.equal(motion.balls, 3);
    assert.equal(motion.ball, "tidyBallBob");
    assert.equal(motion.delays, 3);

    /* it is drawn as a toy box, not in the floor's own
       pale wood: a coral body, its lid open behind the
       balls, a latch and a hand hole in the side, all
       flat colour with no main outline, and the three
       balls keep their colours */
    const look = await page.evaluate(() => {
      const box = document.getElementById("tidyBox");
      const fill = sel => box.querySelector(sel).getAttribute("fill");
      return {
        lid: fill(".tidy-lid"),
        front: fill(".tidy-body-front"),
        side: fill(".tidy-body-side"),
        latch: !!box.querySelector(".tidy-latch"),
        handHole: !!box.querySelector(".tidy-hand-hole"),
        balls: [...box.querySelectorAll(".tidy-ball")]
          .map(el => el.getAttribute("fill")),
        stroked: [...box.querySelectorAll("*")]
          .filter(el => el.hasAttribute("stroke")).length,
      };
    });
    assert.deepEqual(look, {
      lid: "#bcdff2",
      front: "#e9856f",
      side: "#d46552",
      latch: true,
      handHole: true,
      balls: ["#f2b8c6", "#a8d8c8", "#f6d98a"],
      stroked: 0,
    });

    /* reduced motion stills both */
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    const stilled = await page.evaluate(() => [
      getComputedStyle(document.querySelector(".tidy-box-bob")).animationName,
      getComputedStyle(document.querySelector(".tidy-ball")).animationName,
    ]);
    assert.deepEqual(stilled, ["none", "none"]);
    assert.deepEqual(await stored(page), memos);
  });
});

test("a dragged box place is never moved by the new default", () => {
  const memos = makeMemos(6);
  const places = { "tidy-box": { x: 200, y: 700 } };
  return withApp(
    { ...perOne, [KEY]: JSON.stringify(memos),
      [POS_KEY]: JSON.stringify(places) },
    async page => {
      assert.equal(await page.getAttribute("#tidyBox", "transform"),
        "translate(200 700)");
      await page.reload();
      assert.equal(await page.getAttribute("#tidyBox", "transform"),
        "translate(200 700)");
      assert.deepEqual(await stored(page, POS_KEY), places);
      assert.deepEqual(await stored(page), memos);
    });
});

test("at the cap, tapping a room item swaps it with the chosen item", () => {
  const memos = makeMemos(42);
  return withApp({ ...perOne, [KEY]: JSON.stringify(memos) }, async page => {
    assert.equal(await roomCount(page), 40);
    assert.equal(await boxLabel(page), "2");
    const catalog = await page.evaluate(() => window.tidyCatalog);
    const desired = catalog.find(it => it.index === 40).key;
    const row = page.locator(`.tidy-row[data-key="${desired}"]`);

    /* return at the cap does not bring it straight out:
       the list closes and the guide asks for one room
       item to put away; cancelling reopens the list and
       changes nothing */
    await openBox(page);
    await row.locator(".tidy-return").click();
    assert.ok(!(await page.locator("#tidyBoxPanel").isVisible()));
    assert.ok(await page.locator("#tidySwapGuide").isVisible());
    assert.equal(await page.textContent("#tidySwapText"),
      "上限を超えるので、部屋の小物を1つしまってください");
    assert.equal(await roomCount(page), 40);
    assert.ok(!(await transforms(page))[desired]);
    assert.equal(await stored(page, BOX_KEY), null);

    await page.locator("#tidySwapCancel").click();
    assert.ok(!(await page.locator("#tidySwapGuide").isVisible()));
    assert.ok(await page.locator("#tidyBoxPanel").isVisible());
    assert.equal(await roomCount(page), 40);
    assert.equal(await boxLabel(page), "2");
    assert.equal(await stored(page, BOX_KEY), null);

    /* tapping Meister while choosing waits; tapping
       the box calls the swap off and reopens the list */
    await row.locator(".tidy-return").click();
    assert.ok(await page.locator("#tidySwapGuide").isVisible());
    await page.locator("#meisterPos").focus();
    await page.keyboard.press("Enter");
    assert.ok(await page.locator("#tidySwapGuide").isVisible());
    assert.equal(await roomCount(page), 40);
    await page.locator("#tidyBox").focus();
    await page.keyboard.press("Enter");
    assert.ok(!(await page.locator("#tidySwapGuide").isVisible()));
    assert.ok(await page.locator("#tidyBoxPanel").isVisible());
    assert.equal(await stored(page, BOX_KEY), null);

    /* again, and this time tap a room item for real:
       it goes in the box and the chosen item comes out,
       the room staying at the cap */
    await row.locator(".tidy-return").click();
    assert.ok(await page.locator("#tidySwapGuide").isVisible());
    const target = await page.evaluate(() => {
      for (const el of document.querySelectorAll("#objects .drag-item")) {
        const r = el.getBoundingClientRect();
        const x = r.left + r.width / 2, y = r.top + r.height / 2;
        const hit = document.elementFromPoint(x, y);
        const g = hit && hit.closest ? hit.closest(".drag-item") : null;
        if (g === el) return { key: el.dataset.key, x, y };
      }
      return null;
    });
    assert.ok(target, "a room item can be tapped");
    await page.mouse.click(target.x, target.y);

    assert.ok(!(await page.locator("#tidySwapGuide").isVisible()));
    assert.equal(await roomCount(page), 40);
    assert.equal(await boxLabel(page), "2");
    const after = await transforms(page);
    assert.ok(after[desired], "the chosen item came out");
    assert.ok(!after[target.key], "the tapped item went in the box");
    assert.equal(await page.locator(".toast").last().textContent(),
      "入れ替えました");
    assert.deepEqual(await stored(page, BOX_KEY),
      { boxed: [target.key], returned: [desired] });
    assert.deepEqual(await stored(page), memos);
    assert.ok(!(await page.locator("body").textContent()).includes(SECRET),
      "post text is never shown");

    await page.reload();
    assert.equal(await roomCount(page), 40);
    assert.equal(await boxLabel(page), "2");
    assert.deepEqual(await transforms(page), after);
  });
});

test("more dragged items than the cap: still strict, swap picks the chosen one", () => {
  const memos = makeMemos(46);
  return withApp({ ...perOne, [KEY]: JSON.stringify(memos) }, async page => {
    const catalog = await page.evaluate(() => window.tidyCatalog);
    const keyAt = i => catalog.find(it => it.index === i).key;
    /* 26 items dragged to a place, cap lowered to 20:
       the oldest 20 dragged items fill the room, the
       other dragged items and every automatic item are
       in the box, and no place or record is lost */
    const places = {};
    for (let i = 20; i < 46; i++)
      places[keyAt(i)] = { x: 120 + (i % 8) * 80, y: 700 + (i % 3) * 40 };
    await page.evaluate(([posKey, pos, setKey, settings]) => {
      localStorage.setItem(posKey, pos);
      localStorage.setItem(setKey, settings);
    }, [POS_KEY, JSON.stringify(places),
        KEY + "-settings-v1",
        JSON.stringify({ perItem: 1, theme: "ao", roomLimit: 20 })]);
    await page.reload();

    assert.equal(await roomCount(page), 20);
    assert.equal(await boxLabel(page), "26");
    const placed = await transforms(page);
    for (let i = 20; i < 40; i++)
      assert.equal(placed[keyAt(i)],
        `translate(${places[keyAt(i)].x} ${places[keyAt(i)].y})`);
    for (const i of [0, 19, 40, 45])
      assert.ok(!placed[keyAt(i)], `item ${i} is in the box`);
    assert.deepEqual(await stored(page), memos);
    assert.deepEqual(await stored(page, POS_KEY), places);
    assert.equal(await stored(page, BOX_KEY), null);

    /* swapping a boxed dragged item in brings that one
       out — not the next dragged item in line */
    await openBox(page);
    assert.match(await page.textContent("#tidyBoxNote"),
      /部屋の小物は20個までです/);
    assert.match(await page.textContent("#tidyBoxNote"), /いま20個、箱に26個/);
    await page.locator(`.tidy-row[data-key="${keyAt(45)}"] .tidy-return`)
      .click();
    assert.ok(await page.locator("#tidySwapGuide").isVisible());
    const roomItem = page.locator(
      `#objects .drag-item[data-key="${keyAt(20)}"]`);
    await roomItem.focus();
    await page.keyboard.press("Enter");

    assert.equal(await roomCount(page), 20);
    assert.equal(await boxLabel(page), "26");
    const after = await transforms(page);
    assert.equal(after[keyAt(45)],
      `translate(${places[keyAt(45)].x} ${places[keyAt(45)].y})`);
    assert.ok(!after[keyAt(20)], "the tapped item went in the box");
    assert.ok(!after[keyAt(40)], "no other item slipped in");
    assert.deepEqual(await stored(page, BOX_KEY),
      { boxed: [keyAt(20)], returned: [keyAt(45)] });
    assert.deepEqual(await stored(page), memos);
    assert.deepEqual(await stored(page, POS_KEY), places);

    await page.reload();
    assert.equal(await roomCount(page), 20);
    assert.equal(await boxLabel(page), "26");
    assert.deepEqual(await transforms(page), after);
  });
});

test("the swap guide and short note follow in English", () => {
  const memos = makeMemos(42);
  return withApp(
    { ...perOne, [KEY]: JSON.stringify(memos),
      [KEY + "-lang-v1"]: "en" },
    async page => {
      assert.equal(await roomCount(page), 40);
      assert.equal(await boxLabel(page), "2");
      await openBox(page);
      const note = await page.textContent("#tidyBoxNote");
      assert.match(note, /Up to 40 items in the room/);
      assert.match(note, /choose 20, 40, 60 or all in settings/);
      assert.match(note, /40 now, 2 in the box/);
      assert.ok(!note.includes(SECRET), "post text is never shown");
      assert.ok(await page.locator("#tidyBoxFull").isVisible());
      assert.match(await page.textContent("#tidyBoxFull"),
        /The room is full/);
      assert.match(await page.textContent("#tidyBoxFull"), /swap/);

      await page.locator(".tidy-return").first().click();
      assert.ok(!(await page.locator("#tidyBoxPanel").isVisible()));
      assert.ok(await page.locator("#tidySwapGuide").isVisible());
      assert.match(await page.textContent("#tidySwapText"),
        /pass the limit/);
      assert.match(await page.textContent("#tidySwapText"),
        /tap one item in the room/);
      assert.equal(await page.textContent("#tidySwapCancel"), "Cancel");
      assert.equal(await roomCount(page), 40);

      /* the guide follows a language switch mid-swap */
      await page.locator("#langToggle").click();
      assert.ok(await page.locator("#tidySwapGuide").isVisible());
      assert.equal(await page.textContent("#tidySwapText"),
        "上限を超えるので、部屋の小物を1つしまってください");
      assert.equal(await page.textContent("#tidySwapCancel"), "やめる");
      assert.equal(await roomCount(page), 40);

      /* Escape calls the swap off, back to the list */
      await page.keyboard.press("Escape");
      assert.ok(!(await page.locator("#tidySwapGuide").isVisible()));
      assert.ok(await page.locator("#tidyBoxPanel").isVisible());
      assert.equal(await roomCount(page), 40);
      assert.equal(await boxLabel(page), "2");
      assert.equal(await stored(page, BOX_KEY), null);

      /* raising the cap while a swap is waiting simply
         lets the chosen item out */
      await page.locator(".tidy-return").first().click();
      assert.ok(await page.locator("#tidySwapGuide").isVisible());
      await page.locator("#menuBtn").click();
      await page.locator('[data-room-limit="60"]').click();
      assert.ok(!(await page.locator("#tidySwapGuide").isVisible()));
      assert.equal(await roomCount(page), 42);
      assert.equal(await boxLabel(page), "0");
      assert.deepEqual(await stored(page), memos);
    });
});

test("the box wobbles strongly like the graph entry, balls with it", () => {
  const memos = makeMemos(6);
  return withApp({ ...perOne, [KEY]: JSON.stringify(memos) }, async page => {
    /* sample the running animations at set points of
       their cycle (paused, then stepped), so the strength
       of the squash, stretch and lean is measured, not
       guessed from the stylesheet */
    const sample = await page.evaluate(() => {
      const at = (el, phase) => {
        const anim = el.getAnimations()[0];
        anim.pause();
        const timing = anim.effect.getTiming();
        anim.currentTime = timing.delay + phase * timing.duration;
        const m = getComputedStyle(el).transform
          .match(/matrix\(([^)]+)\)/)[1].split(",").map(Number);
        return {
          duration: timing.duration, delay: timing.delay,
          scaleX: Math.hypot(m[0], m[1]),
          scaleY: Math.hypot(m[2], m[3]),
          rotate: Math.atan2(m[1], m[0]) * 180 / Math.PI,
          x: m[4], y: m[5],
        };
      };
      const box = document.querySelector(".tidy-box-bob");
      const balls = [...document.querySelectorAll(".tidy-ball")];
      return {
        squash: at(box, .22), stretch: at(box, .42),
        squashOther: at(box, .62),
        ballsSquash: balls.map(b => at(b, .22)),
        ballsStretch: balls.map(b => at(b, .42)),
      };
    });

    /* a clear squash-and-stretch, far stronger than the
       old barely-there rock (scaleY .988–1.008, ±1.1°),
       in the spirit of the graph wave beside it, but
       still bounded so it never turns noisy */
    assert.ok(sample.squash.scaleY <= .96,
      `squashed flat: scaleY ${sample.squash.scaleY}`);
    assert.ok(sample.squash.scaleX >= 1.03,
      `squashed wide: scaleX ${sample.squash.scaleX}`);
    assert.ok(sample.stretch.scaleY >= 1.04,
      `stretched tall: scaleY ${sample.stretch.scaleY}`);
    assert.ok(sample.stretch.scaleX <= .99,
      `stretched narrow: scaleX ${sample.stretch.scaleX}`);
    assert.ok(sample.stretch.scaleY - sample.squash.scaleY >= .09,
      "the height visibly breathes");
    assert.ok(sample.squash.rotate <= -2,
      `leans one way: ${sample.squash.rotate}deg`);
    assert.ok(sample.squashOther.rotate >= 2,
      `leans the other way: ${sample.squashOther.rotate}deg`);
    for (const pose of [sample.squash, sample.stretch, sample.squashOther]) {
      assert.ok(pose.scaleY >= .92 && pose.scaleY <= 1.08,
        "not so strong it turns noisy");
      assert.ok(Math.abs(pose.rotate) <= 3.5,
        "not so strong it turns noisy");
    }

    /* the balls ride the same cycle as the box, each
       lagging only a touch behind the last: they pop up
       and stretch as the box squashes, then settle and
       flatten as it stretches */
    assert.deepEqual(
      sample.ballsSquash.map(b => b.duration),
      [sample.squash.duration, sample.squash.duration,
       sample.squash.duration],
      "balls and box share one cycle");
    const delays = sample.ballsSquash.map(b => b.delay);
    assert.equal(new Set(delays).size, 3, "each ball lags a little");
    for (const d of delays)
      assert.ok(Math.abs(d) <= 400, `only a touch behind: ${d}ms`);
    for (const ball of sample.ballsSquash) {
      assert.ok(ball.y <= -4, `popped up as the box squashes: ${ball.y}`);
      assert.ok(ball.scaleY >= 1.04, "stretched as it pops");
    }
    for (const ball of sample.ballsStretch) {
      assert.ok(ball.y >= 0, `settled as the box stretches: ${ball.y}`);
      assert.ok(ball.scaleY <= .97, "flattened as it settles");
    }

    /* held still while the box is being dragged: a real
       press-and-move on the box body pauses the box and
       every ball, and letting go starts them again */
    const body = await page.locator(".tidy-body-front").boundingBox();
    await page.mouse.move(body.x + body.width / 2, body.y + body.height / 2);
    await page.mouse.down();
    await page.mouse.move(body.x + body.width / 2 - 30,
      body.y + body.height / 2 - 20, { steps: 5 });
    const held = await page.evaluate(() => ({
      dragging: document.getElementById("tidyBox")
        .classList.contains("dragging"),
      states: [document.querySelector(".tidy-box-bob"),
        ...document.querySelectorAll(".tidy-ball")]
        .map(el => getComputedStyle(el).animationPlayState),
    }));
    assert.ok(held.dragging, "the drag is under way");
    assert.deepEqual(held.states,
      ["paused", "paused", "paused", "paused"]);
    await page.mouse.up();
    assert.ok(!(await page.locator("#tidyBoxPanel").isVisible()),
      "a drag does not open the list");

    /* the copied picture keeps the still box: like
       roomPngBlob, the serialized room carries no page
       CSS and no inline transform on the wobbling parts */
    const copied = await page.evaluate(() => {
      const clone = document.getElementById("roomSvg").cloneNode(true);
      clone.querySelectorAll(".hit").forEach(el => el.remove());
      const parts = [clone.querySelector(".tidy-box-bob"),
        ...clone.querySelectorAll(".tidy-ball")];
      return {
        /* just the box's own subtree: other room things
           carry inline animation timings that are inert
           without the page CSS, and are not this test's
           business */
        xml: new XMLSerializer().serializeToString(
          clone.querySelector("#tidyBox")),
        inline: parts.map(el => [el.getAttribute("transform"),
          el.getAttribute("style")]),
      };
    });
    assert.ok(!copied.xml.includes("tidyBoxBob") &&
      !copied.xml.includes("tidyBallBob") &&
      !copied.xml.includes("animation"),
      "no animation travels into the copied picture");
    assert.deepEqual(copied.inline,
      [[null, null], [null, null], [null, null], [null, null]]);

    /* reduced motion stills the box and every ball */
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    const stilled = await page.evaluate(() =>
      [document.querySelector(".tidy-box-bob"),
       ...document.querySelectorAll(".tidy-ball")]
        .map(el => getComputedStyle(el).animationName));
    assert.deepEqual(stilled, ["none", "none", "none", "none"]);
    assert.deepEqual(await stored(page), memos);
  });
});

test("the box list's × stays in its corner while the list scrolls", () => {
  const memos = makeMemos(46);
  const settings = { perItem: 1, theme: "ao", roomLimit: 20 };
  return withApp(
    { [KEY + "-settings-v1"]: JSON.stringify(settings),
      [KEY]: JSON.stringify(memos) },
    async page => {
      assert.equal(await roomCount(page), 20);
      assert.equal(await boxLabel(page), "26");
      await openBox(page);
      assert.ok(!(await page.locator("#tidyBoxPanel").textContent())
        .includes(SECRET), "post text is never shown");

      const geometry = () => page.evaluate(() => {
        const card = document.querySelector(".tidy-card");
        const close = document.getElementById("tidyBoxClose");
        const title = document.getElementById("tidyBoxTitle");
        const r = el => {
          const b = el.getBoundingClientRect();
          return { x: b.x, y: b.y, width: b.width, height: b.height,
            right: b.right, bottom: b.bottom };
        };
        const cb = close.getBoundingClientRect();
        const atCentre = document.elementFromPoint(
          cb.x + cb.width / 2, cb.y + cb.height / 2);
        return {
          card: r(card), close: r(close), title: r(title),
          scrollTop: card.scrollTop,
          scrollable: card.scrollHeight - card.clientHeight,
          position: getComputedStyle(close).position,
          centreHitsClose: atCentre === close,
        };
      });

      /* at rest the × sits in the card's top-right corner,
       level with the title, big enough to tap */
      const before = await geometry();
      assert.equal(before.position, "sticky");
      assert.ok(before.scrollable > 400,
        `the list really scrolls: ${before.scrollable}px`);
      assert.ok(before.close.width >= 40 && before.close.height >= 40,
        "a comfortable tap target");
      assert.ok(Math.abs(before.close.y - (before.card.y + 16)) <= 1,
        "in the top corner");
      assert.ok(Math.abs(before.close.right -
        (before.card.right - 18)) <= 1, "in the right corner");
      assert.ok(Math.abs(
        (before.close.y + before.close.height / 2) -
        (before.title.y + before.title.height / 2)) <= 1,
        "level with the title");
      assert.ok(before.centreHitsClose);

      /* scrolled to the very bottom, the title has long
         gone but the × has not moved a pixel, still floats
         over the items underneath, and a tap right on it
         (no scrolling it into view first) closes the list */
      await page.evaluate(() => {
        const card = document.querySelector(".tidy-card");
        card.scrollTop = card.scrollHeight;
      });
      const after = await geometry();
      assert.ok(after.scrollTop > 400,
        `scrolled far: ${after.scrollTop}px`);
      assert.ok(after.title.bottom < after.card.y,
        "the content scrolled away underneath");
      assert.ok(Math.abs(after.close.x - before.close.x) <= 1 &&
        Math.abs(after.close.y - before.close.y) <= 1,
        "the × stayed in its one place");
      assert.ok(after.centreHitsClose,
        "nothing covers the × after scrolling");
      await page.mouse.click(
        after.close.x + after.close.width / 2,
        after.close.y + after.close.height / 2);
      assert.ok(!(await page.locator("#tidyBoxPanel").isVisible()),
        "tapping the floated × closes the list");
      assert.deepEqual(await stored(page), memos);
    });
});
