"use strict";
/* Weather behind the wave's correlation note and the
   sky outside the room's windows, against a fake
   Open-Meteo; nothing
   leaves the machine. The fixed "now" in helpers is
   2026-06-10 12:00 JST, so a memo that day makes the
   one-week window 2026-06-04..2026-06-10 and the weather
   fetch starts a day earlier, for the pressure change. */
const test = require("node:test");
const assert = require("node:assert/strict");
const { chromium, openApp, stored, KEY } = require("./helpers");

const WEATHER_KEY = KEY + "-weather-v1";
const TODAY = "2026-06-10";

let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(() => browser.close());

const memo = date => ({ date, text: "作った", kind: "making" });
const addDays = (str, n) => {
  const d = new Date(Date.parse(str + "T00:00:00Z") + n * 86400000);
  return d.toISOString().slice(0, 10);
};
const datesBetween = (start, end) => {
  const out = [];
  for (let d = start; d <= end; d = addDays(d, 1)) out.push(d);
  return out;
};
/* one complete day of hourly values averaging to the
   given daily values (temperature varies by hour), or
   24 nulls for a day the source does not have */
function hourly(dates, valuesFor, omitSky) {
  const out = { time: [], temperature_2m: [],
    relative_humidity_2m: [], surface_pressure: [],
    weather_code: [], precipitation: [], cloud_cover: [] };
  for (const date of dates) {
    const v = valuesFor(date);
    /* today's sky items; clear unless a test says so */
    const sky = v && v.sky ? v.sky
      : { code: 1, precip: 0, cloud: 20 };
    for (let h = 0; h < 24; h++) {
      out.time.push(date + "T" + String(h).padStart(2, "0") + ":00");
      out.temperature_2m.push(v ? v.temp + h - 11.5 : null);
      out.relative_humidity_2m.push(v ? v.humidity : null);
      out.surface_pressure.push(v ? v.pressure : null);
      out.weather_code.push(v ? sky.code : null);
      out.precipitation.push(v ? sky.precip : null);
      out.cloud_cover.push(v ? sky.cloud : null);
    }
  }
  if (omitSky) {
    delete out.weather_code;
    delete out.precipitation;
    delete out.cloud_cover;
  }
  return { hourly: out };
}
const generic = date => ({
  temp: 20, humidity: 50,
  pressure: 1000 + Number(date.slice(8, 10)) % 5,
});

async function withWeather(options, body) {
  const server = { requests: [], failArchive: false,
    failForecast: false, omitSky: false,
    archive: generic, forecast: generic,
    ...options.server };
  const { page, errors } = await openApp(browser, {
    storage: options.storage,
    before: async p => {
      const answer = source => route => {
        const url = new URL(route.request().url());
        server.requests.push({ source, url });
        const headers = { "access-control-allow-origin": "*" };
        const fail = source === "archive"
          ? server.failArchive : server.failForecast;
        if (fail)
          return route.fulfill({ status: 500, headers, body: "{}" });
        /* the real archive refuses an end_date of today
           or later with a 400 (its range ends yesterday);
           reproduce that, or a request for today would
           pass here and fail for real */
        if (source === "archive" &&
            url.searchParams.get("end_date") >= TODAY)
          return route.fulfill({ status: 400, headers,
            contentType: "application/json",
            body: JSON.stringify({ error: true, reason:
              "Parameter 'end_date' is out of allowed range" }) });
        const lat = Number(url.searchParams.get("latitude"));
        const dates = source === "archive"
          ? datesBetween(url.searchParams.get("start_date"),
              url.searchParams.get("end_date"))
          : datesBetween(
              addDays(TODAY, -Number(url.searchParams.get("past_days"))),
              TODAY);
        const values = source === "archive"
          ? server.archive : server.forecast;
        return route.fulfill({ headers,
          contentType: "application/json",
          body: JSON.stringify(hourly(dates,
            date => values(date, lat), server.omitSky)) });
      };
      await p.route("https://archive-api.open-meteo.com/**",
        answer("archive"));
      await p.route("https://api.open-meteo.com/**",
        answer("forecast"));
    },
  });
  try { await body(page, server); assert.deepEqual(errors, []); }
  finally { await page.close(); }
}

const openDash = page => page.locator("#dashBubble").click();
const openMenu = page => page.locator("#menuBtn").click();
const settled = page => page.waitForFunction(() =>
  !document.querySelector(".weather-status"));
const readout = page => page.textContent("#dashWaveReadout");
const tapBucket = (page, i) => page.evaluate(index => {
  document.querySelectorAll(".dash-tap")[index]
    .dispatchEvent(new MouseEvent("click", { bubbles: true }));
}, i);
const seedMemos = dates => ({
  [KEY]: JSON.stringify(dates.map(memo)),
});

test("archive first, forecast fills recent days, sources kept apart", () => {
  const archiveDays = {
    "2026-06-03": { temp: 18, humidity: 50, pressure: 1000 },
    "2026-06-04": { temp: 19, humidity: 55, pressure: 1002 },
    "2026-06-05": { temp: 20, humidity: 60, pressure: 1001 },
    "2026-06-07": { temp: 22, humidity: 58, pressure: 1005 },
  };
  const forecastDays = {
    "2026-06-06": { temp: 21, humidity: 65, pressure: 1004 },
    "2026-06-08": { temp: 23, humidity: 62, pressure: 1003 },
    "2026-06-09": { temp: 24, humidity: 66, pressure: 1006 },
    "2026-06-10": { temp: 25, humidity: 70, pressure: 1004 },
  };
  return withWeather({
    storage: seedMemos(["2026-06-10T09:00:00+09:00"]),
    server: {
      archive: (date, lat) => {
        const v = archiveDays[date];
        return v && lat < 32 ? { ...v, temp: v.temp + 5 } : v || null;
      },
      forecast: (date, lat) => {
        const v = forecastDays[date] || archiveDays[date];
        return v && lat < 32 ? { ...v, temp: v.temp + 5 } : v || null;
      },
    },
  }, async (page, server) => {
    await openDash(page);
    await settled(page);
    /* opening the page fetched today's sky first; then
       one archive request for the whole span and one
       forecast request for the recent missing days;
       only coordinates, period and items are sent */
    assert.equal(server.requests.length, 3);
    const [todaySky, archive, forecast] = server.requests;
    assert.equal(todaySky.source, "forecast");
    assert.deepEqual([...todaySky.url.searchParams.keys()].sort(),
      ["forecast_days", "hourly", "latitude", "longitude",
       "timezone"]);
    assert.equal(todaySky.url.searchParams.get("hourly"),
      "weather_code,precipitation,cloud_cover");
    assert.equal(todaySky.url.searchParams.get("latitude"),
      "35.685");
    assert.equal(archive.source, "archive");
    assert.deepEqual([...archive.url.searchParams.keys()].sort(),
      ["end_date", "hourly", "latitude", "longitude",
       "start_date", "timezone"]);
    assert.equal(archive.url.searchParams.get("latitude"), "35.685");
    assert.equal(archive.url.searchParams.get("longitude"), "139.753");
    assert.equal(archive.url.searchParams.get("start_date"),
      "2026-06-03");
    /* yesterday at the latest: today would be a 400
       from the real archive, so it is the forecast
       fill below that brings today in */
    assert.equal(archive.url.searchParams.get("end_date"),
      "2026-06-09");
    assert.equal(archive.url.searchParams.get("hourly"),
      "temperature_2m,relative_humidity_2m,surface_pressure," +
      "weather_code,precipitation,cloud_cover");
    assert.equal(archive.url.searchParams.get("timezone"),
      "Asia/Tokyo");
    assert.equal(forecast.source, "forecast");
    assert.deepEqual([...forecast.url.searchParams.keys()].sort(),
      ["forecast_days", "hourly", "latitude", "longitude",
       "past_days", "timezone"]);
    assert.equal(forecast.url.searchParams.get("past_days"), "4");
    /* daily averages and the source of each day */
    const saved = await stored(page, WEATHER_KEY);
    assert.equal(saved.region, null);
    const days = saved.regions.default.days;
    assert.deepEqual(days["2026-06-04"],
      { temp: 19, humidity: 55, pressure: 1002, source: "archive" });
    assert.deepEqual(days["2026-06-06"],
      { temp: 21, humidity: 65, pressure: 1004, source: "forecast" });
    assert.deepEqual(days["2026-06-10"],
      { temp: 25, humidity: 70, pressure: 1004, source: "forecast" });
    /* the records and their shape are untouched */
    assert.deepEqual(await stored(page),
      [memo("2026-06-10T09:00:00+09:00")]);
    /* no weather line, legend or controls on the wave,
       and no weather numbers in the readout: the
       credit beside the wave is what stays, with the
       processing note */
    assert.equal(await page.locator(".weather-line").count(), 0);
    assert.equal(await page.locator(".weather-legend").count(), 0);
    assert.equal(await page.locator(
      ".dash-panel-wave .weather-controls").count(), 0);
    assert.equal(await page.locator(
      "#dashOverlay #weatherRegion").count(), 0);
    assert.equal(await page.locator(".weather-today-note").count(), 0);
    const credit = await page.textContent(".weather-credit");
    assert.match(credit, /Weather data by Open-Meteo\.com/);
    assert.match(credit, /CC BY 4\.0/);
    assert.match(credit, /日平均に加工/);
    assert.equal(await page.getAttribute(".weather-credit a", "href"),
      "https://open-meteo.com/");
    assert.doesNotMatch(await readout(page), /天気|気温|湿度|気圧/);
    await tapBucket(page, 0);
    assert.doesNotMatch(await readout(page), /天気|気温|湿度|気圧/);
    /* the i note says the same: no line, four pairings */
    const info = await page.textContent("#dashInfo-wave");
    assert.match(info, /天気との関係が強く出たときだけ/);
    assert.match(info, /28日以上・4組だけ比較・偶然の可能性あり/);
    /* the region choice lives in the hamburger
       settings: 47 capitals plus the unselected
       default */
    await openMenu(page);
    assert.equal(await page.evaluate(() =>
      document.getElementById("weatherRegion")
        .closest("#menuPanel") !== null), true);
    assert.equal(await page.textContent("#setWeatherRegionLabel"),
      "天気の地域");
    assert.equal(await page.textContent("#setWeatherRegionNote"),
      "天気の地域です。" +
      "未選択のときは既定の座標を使います。");
    const options = await page.evaluate(() =>
      [...document.querySelectorAll("#weatherRegion option")]
        .map(o => o.value));
    assert.equal(options.length, 48);
    assert.equal(options[0], "default");
    assert.ok(options.includes("hokkaido"));
    assert.ok(options.includes("okinawa"));
    /* choosing a region fetches and caches separately,
       today's sky included */
    await page.selectOption("#weatherRegion", "miyazaki");
    await settled(page);
    assert.equal(server.requests.length, 6);
    assert.equal(server.requests[3].url.searchParams.get("latitude"),
      "31.9111");
    assert.equal(server.requests[4].url.searchParams.get("latitude"),
      "31.9111");
    assert.equal(server.requests[4].url.searchParams.get("longitude"),
      "131.4202");
    const after = await stored(page, WEATHER_KEY);
    assert.equal(after.region, "miyazaki");
    assert.equal(after.regions.miyazaki.days[TODAY].temp, 30);
    assert.equal(after.regions.default.days[TODAY].temp, 25);
    /* back to unselected: only the latest three days
       are fetched again, the rest comes from cache, and
       today's sky copy is under an hour old, so it is
       not fetched again either */
    await page.selectOption("#weatherRegion", "default");
    await settled(page);
    assert.equal(server.requests.length, 8);
    assert.equal(server.requests[6].url.searchParams.get("start_date"),
      "2026-06-08");
    assert.equal(server.requests[6].url.searchParams.get("end_date"),
      "2026-06-09");
    assert.equal(server.requests[7].url.searchParams.get("past_days"),
      "2");
    await page.locator("#menuBtn").click(); /* close the menu */
    /* after a reload the same: missing and latest
       three days only, never the whole span again */
    await page.reload();
    await openDash(page);
    await settled(page);
    assert.equal(server.requests.length, 10);
    assert.equal(server.requests[8].url.searchParams.get("start_date"),
      "2026-06-08");
  });
});

test("a missing old day stays missing, never zero", () =>
  withWeather({
    storage: seedMemos(["2026-05-20T09:00:00+09:00"]),
    server: {
      archive: date => {
        if (date === "2026-05-15") return null;
        if (date === "2026-05-13")
          return { temp: 17, humidity: 45, pressure: 1000 };
        if (date === "2026-05-14")
          return { temp: 18, humidity: 48, pressure: 1003 };
        return generic(date);
      },
    },
  }, async (page, server) => {
    await openDash(page);
    await settled(page);
    /* today's sky on open, then the archive alone: an
       old missing day is not filled from the forecast
       model */
    assert.equal(server.requests.length, 2);
    assert.equal(server.requests[1].url.searchParams.get("start_date"),
      "2026-05-13");
    assert.equal(server.requests[1].url.searchParams.get("end_date"),
      "2026-05-20");
    const days = (await stored(page, WEATHER_KEY))
      .regions.default.days;
    assert.equal(days["2026-05-15"], undefined);
    assert.equal(days["2026-05-14"].pressure, 1003);
    assert.equal(await page.locator(".weather-line").count(), 0);
    await tapBucket(page, 1);
    assert.doesNotMatch(await readout(page), /天気|気温|気圧/);
    /* closing and reopening fetches only the day
       still missing, not the whole span again */
    await page.locator("#dashClose").click();
    await page.waitForTimeout(700);
    await openDash(page);
    await settled(page);
    assert.equal(server.requests.length, 3);
    assert.equal(server.requests[2].url.searchParams.get("start_date"),
      "2026-05-15");
    assert.equal(server.requests[2].url.searchParams.get("end_date"),
      "2026-05-15");
    /* a longer period fetches only the span that is
       missing, up to the day still missing */
    await page.evaluate(() => document
      .querySelector('#dashPeriodOpts [data-days="30"]').click());
    await settled(page);
    assert.equal(server.requests.length, 4);
    assert.equal(server.requests[3].url.searchParams.get("start_date"),
      "2026-04-20");
    assert.equal(server.requests[3].url.searchParams.get("end_date"),
      "2026-05-15");
  }));

test("a failed fetch keeps the wave and waits for the retry button", () =>
  withWeather({
    storage: seedMemos(["2026-06-10T09:00:00+09:00"]),
    server: {
      failArchive: true,
      archive: date => date >= "2026-06-08" ? null : generic(date),
    },
  }, async (page, server) => {
    await openDash(page);
    await page.waitForSelector("#weatherRetry");
    assert.ok(await page.locator(".dash-panel-wave svg").count());
    assert.doesNotMatch(await readout(page), /天気|気温|気圧/);
    /* the failure and its retry sit beside the credit,
       under the wave, with no line to lean on */
    assert.match(await page.textContent(".weather-status-row"),
      /天気を取得できませんでした/);
    assert.equal(await page.evaluate(() => {
      const credit = document.querySelector(".weather-credit");
      const retry = document.getElementById("weatherRetry");
      return credit.nextElementSibling
        .contains(retry);
    }), true);
    assert.match(await page.textContent(".weather-credit"),
      /Weather data by Open-Meteo\.com/);
    /* today's sky on open, then the failed archive */
    assert.equal(server.requests.length, 2);
    /* no automatic retry on reopening */
    await page.locator("#dashClose").click();
    await page.waitForTimeout(700);
    await openDash(page);
    await page.waitForSelector("#weatherRetry");
    assert.equal(server.requests.length, 2);
    server.failArchive = false;
    await page.locator("#weatherRetry").click();
    await settled(page);
    assert.equal(server.requests.length, 4);
    assert.equal((await stored(page, WEATHER_KEY))
      .regions.default.days[TODAY].temp, 20);
    assert.equal(await page.locator("#weatherRetry").count(), 0);
  }));

test("a failed forecast fill keeps the archive days and can retry", () =>
  withWeather({
    storage: seedMemos(["2026-06-10T09:00:00+09:00"]),
    server: {
      failForecast: true,
      archive: date => date >= "2026-06-08" ? null : generic(date),
    },
  }, async (page, server) => {
    await openDash(page);
    await page.waitForSelector("#weatherRetry");
    assert.equal(await page.locator(".weather-line").count(), 0);
    assert.equal((await stored(page, WEATHER_KEY))
      .regions.default.days["2026-06-07"].source, "archive");
    assert.doesNotMatch(await readout(page), /天気|気温|気圧/);
    /* today's sky failed on open too; the window kept
       its old sky and nothing retried on its own */
    assert.equal(await page.evaluate(() => weatherTodaySky()),
      null);
    assert.equal(await page.evaluate(() => weather().real),
      false);
    assert.equal(server.requests.length, 3);
    server.failForecast = false;
    await page.locator("#weatherRetry").click();
    await settled(page);
    /* the retry needs only the latest three days, and
       its forecast response refreshes today's sky */
    assert.equal(server.requests[3].url.searchParams.get("start_date"),
      "2026-06-08");
    assert.equal(await page.evaluate(() =>
      weatherTodaySky() && weatherTodaySky().kind), "clear");
    assert.equal((await stored(page, WEATHER_KEY))
      .regions.default.days[TODAY].source, "forecast");
  }));

test("delete all takes the weather too, and recovery ignores it", async () => {
  /* a memo-shaped weather entry is never recovered as memos */
  await withWeather({
    storage: { [WEATHER_KEY]: JSON.stringify(
      { memos: [memo("2026-06-10T09:00:00+09:00")] }) },
  }, async page => {
    assert.equal(await page.textContent("#totalCount"), "0");
  });
  await withWeather({
    storage: {
      ...seedMemos(["2026-06-10T09:00:00+09:00"]),
      [WEATHER_KEY]: JSON.stringify({ region: "miyazaki",
        regions: { miyazaki: { days: { [TODAY]:
          { temp: 25, humidity: 70, pressure: 1004,
            source: "forecast" } } } } }),
      "some-other-app": "keep me",
    },
  }, async page => {
    const tap = () => page.evaluate(() =>
      document.getElementById("clearBtn").click());
    await tap();
    assert.match(await page.textContent("#status"), /天気/);
    await tap();
    const keys = await page.evaluate(() => {
      const out = [];
      for (let i = 0; i < localStorage.length; i++)
        out.push(localStorage.key(i));
      return out.sort();
    });
    assert.deepEqual(keys, [KEY + "-cleared-v1", "some-other-app"]);
    /* the settings region choice is back to unselected */
    assert.equal(await page.evaluate(() =>
      document.getElementById("weatherRegion").value),
      "default");
    await page.reload();
    assert.equal(await page.textContent("#totalCount"), "0");
    assert.equal(await page.evaluate(k =>
      localStorage.getItem(k), WEATHER_KEY), null);
  });
});

/* ---- weather-and-posting tendency ----
   Rank correlation is worked out inside the app but
   its numbers are never shown: at most one plain
   line, stated as what happened in the period with
   its day count, and a chance note under it. Only
   four pairings are compared — pressure change x
   posts, pressure change x night posts, temperature
   x posts, humidity x tone balance — and the bar
   depends on the paired day count: under 28 days
   nothing, 28-44 days |rho| >= 0.5, 45-59 >= 0.4,
   60-89 >= 0.35, 90 and over >= 0.3. */
/* from 10:00, not 9:00: 09:00 JST is exactly
   00:00:00.000Z, the display-test dummy instant */
const memosFor = counts => Object.entries(counts)
  .flatMap(([date, n]) => Array.from({ length: n }, (_, i) =>
    date + "T" + String(10 + Math.floor(i / 6)).padStart(2, "0") +
    ":" + String((i % 6) * 10).padStart(2, "0") + ":00+09:00"));
const tendency = page => page.locator(".weather-tendency");
const showDays = async (page, days) => {
  await page.locator(
    '#dashPeriodOpts [data-days="' + days + '"]').click();
  await settled(page);
};
/* 42 finished days, 2026-04-29..06-09, post counts
   rising 1..42 while the temperature rises with
   them; humidity and pressure never vary, so
   temperature against post count is the pairing.
   Today (06-10) is still under way and left out. */
const STRONG_DATES = datesBetween("2026-04-29", "2026-06-09");
const STRONG_COUNTS = Object.fromEntries(
  STRONG_DATES.map((date, i) => [date, i + 1]));
STRONG_COUNTS[TODAY] = 1;
const strongWeather = date => {
  const i = STRONG_DATES.indexOf(date);
  return { temp: i >= 0 ? 10 + i / 2 : 20, humidity: 50,
           pressure: 1000 };
};
const strongServer = { archive: strongWeather,
                       forecast: strongWeather };

test("tendency: the bar depends on the day count", () =>
  withWeather({
    storage: seedMemos(memosFor(STRONG_COUNTS)),
    server: strongServer,
  }, async page => {
    const bars = await page.evaluate(() =>
      [27, 28, 44, 45, 59, 60, 89, 90].map(n =>
        weatherTendencyBar(n)));
    assert.deepEqual(bars,
      [null, 0.5, 0.5, 0.4, 0.4, 0.35, 0.35, 0.3]);
  }));

test("tendency: past-fact line with day count; copy carries it", () =>
  withWeather({
    storage: seedMemos(memosFor(STRONG_COUNTS)),
    server: strongServer,
  }, async page => {
    await openDash(page);
    await settled(page);
    /* one week holds only six finished days: under 28,
       so nothing is shown at all */
    assert.equal(await tendency(page).count(), 0);
    assert.equal(await page.locator(
      ".weather-tendency-note").count(), 0);
    /* one month holds 29 finished days, over the 0.5 bar */
    await showDays(page, 30);
    assert.equal(await tendency(page).count(), 1);
    assert.equal(await tendency(page).textContent(),
      "この期間は、気温が高い日ほど投稿が多めでした（29日）。");
    await showDays(page, 90);
    const line = await tendency(page).textContent();
    assert.equal(line,
      "この期間は、気温が高い日ほど投稿が多めでした（42日）。");
    assert.doesNotMatch(line, /順位相関|あなたは|相関がありそう/);
    /* the chance note sits under the one line */
    assert.equal(await page.locator(
      ".weather-tendency-note").count(), 1);
    assert.equal(await page.textContent(".weather-tendency-note"),
      "偶然の可能性もあります。無関係なデータでも20回に1回ほどは" +
      "表示される基準（5%、推定）です。原因を示すものではありません。");
    const body = await page.textContent(".dash-panel-wave");
    assert.doesNotMatch(body, /順位相関/);
    /* the copied wave picture carries the same line
       and the same note */
    await page.evaluate(() => {
      window.ClipboardItem = class {
        constructor(data) {
          this.data = data;
          this.types = Object.keys(data);
        }
        async getType(type) { return await this.data[type]; }
      };
      window.__copied = null;
      Object.defineProperty(navigator, "clipboard", {
        value: { write: async items => {
          const blob = await items[0].getType("image/png");
          window.__copied = { size: blob.size, type: blob.type };
        } },
      });
      window.__texts = [];
      const orig = CanvasRenderingContext2D.prototype.fillText;
      CanvasRenderingContext2D.prototype.fillText =
        function (text, ...args) {
          window.__texts.push(String(text));
          return orig.call(this, text, ...args);
        };
    });
    await page.locator('[data-dash-copy="wave"]').click();
    await page.waitForFunction(() => window.__copied);
    const drawn = await page.evaluate(() =>
      window.__texts.join(""));
    assert.ok(drawn.includes(
      "この期間は、気温が高い日ほど投稿が多めでした（42日）。"),
      drawn);
    assert.ok(drawn.includes(
      "偶然の可能性もあります。無関係なデータでも20回に1回ほどは" +
      "表示される基準（5%、推定）です。原因を示すものではありません。"),
      drawn);
    assert.ok(drawn.includes("Weather data by Open-Meteo.com"),
      drawn);
  }));

test("tendency: 27 strong days are still too few", () => {
  const dates = datesBetween("2026-05-14", "2026-06-09");
  const counts = Object.fromEntries(
    dates.map((date, i) => [date, i + 1]));
  counts[TODAY] = 1;
  const weather = date => {
    const i = dates.indexOf(date);
    return { temp: i >= 0 ? 10 + i / 2 : 20, humidity: 50,
             pressure: 1000 };
  };
  return withWeather({
    storage: seedMemos(memosFor(counts)),
    server: { archive: weather, forecast: weather },
  }, async page => {
    await openDash(page);
    await settled(page);
    await showDays(page, 90);
    assert.equal(await tendency(page).count(), 0);
    assert.doesNotMatch(
      await page.textContent(".dash-panel-wave"), /この期間は/);
  });
});

test("tendency: missing weather days can leave too few", () =>
  withWeather({
    storage: seedMemos(memosFor(STRONG_COUNTS)),
    server: (() => {
      /* only the first 27 finished days have weather;
         the rest, and today, have none in either source */
      const values = date =>
        STRONG_DATES.indexOf(date) >= 0 &&
        STRONG_DATES.indexOf(date) < 27
          ? strongWeather(date) : null;
      return { archive: values, forecast: values };
    })(),
  }, async page => {
    await openDash(page);
    await settled(page);
    await showDays(page, 90);
    assert.equal(await tendency(page).count(), 0);
  }));

test("tendency: no strong pairing shows nothing", () =>
  withWeather({
    storage: seedMemos(memosFor(Object.fromEntries([
      ...STRONG_DATES.map((date, i) => [date, i % 2 ? 5 : 1]),
      [TODAY, 1],
    ]))),
    server: strongServer,
  }, async page => {
    await openDash(page);
    await settled(page);
    await showDays(page, 90);
    /* counts alternate while the temperature rises: no
       pairing clears the 0.5 bar for 42 days */
    assert.equal(await tendency(page).count(), 0);
  }));

test("tendency: zero-post days after the start count as zero", () => {
  /* 28 finished days; one post on the first day (the
     records start there), thirteen quiet days, then
     counts rising 1..14 as the temperature rises. The line
     needs all 28 days, so it only appears if the
     quiet days are counted as zero. */
  const dates = datesBetween("2026-05-13", "2026-06-09");
  const counts = { [dates[0]]: 1, [TODAY]: 1 };
  dates.slice(14).forEach((date, i) => { counts[date] = i + 1; });
  const weather = date => {
    const i = dates.indexOf(date);
    return { temp: i >= 0 ? 10 + i / 2 : 20, humidity: 50,
             pressure: 1000 };
  };
  return withWeather({
    storage: seedMemos(memosFor(counts)),
    server: { archive: weather, forecast: weather },
  }, async page => {
    await openDash(page);
    await settled(page);
    await showDays(page, 90);
    /* the 28 days include the quiet ones as zero */
    assert.equal(await tendency(page).textContent(),
      "この期間は、気温が高い日ほど投稿が多めでした（28日）。");
  });
});

test("tendency: tone is a balance; wordless days leave it out", () => {
  /* 35 finished days with humidity rising; a memo on
     28 of them (seven quiet days spread through),
     negative words in the first half, positive in the
     second. The tone balance rests on the 28 memo
     days only, and the line says so. */
  const dates = datesBetween("2026-05-06", "2026-06-09");
  const memoDates = dates.filter((_, i) => i % 5 !== 4);
  const memos = memoDates.map((date, i) => ({
    date: date + "T10:00:00+09:00",
    text: i < memoDates.length / 2 ? "悲しい" : "嬉しい",
    kind: "feelings",
  }));
  memos.push({ date: TODAY + "T10:00:00+09:00",
               text: "嬉しい", kind: "feelings" });
  const weather = date => {
    const i = dates.indexOf(date);
    return { temp: 20, humidity: i >= 0 ? 40 + i : 50,
             pressure: 1000 };
  };
  return withWeather({
    storage: { [KEY]: JSON.stringify(memos) },
    server: { archive: weather, forecast: weather },
  }, async page => {
    await openDash(page);
    await settled(page);
    await showDays(page, 90);
    assert.equal(await tendency(page).textContent(),
      "この期間は、湿度が高い日ほど" +
      "ネガポジがポジ寄りでした（28日）。");
  });
});

test("tendency: only the four pairings, dummies out, per-pair days", () =>
  withWeather({
    storage: seedMemos(["2026-06-10T09:00:00+09:00"]),
  }, async page => {
    const out = await page.evaluate(() => {
      const add = (date, n) => weatherAddDays(date, n);
      const run = (dates, weatherFor, entriesFor) => {
        const days = {};
        [add(dates[0], -1), ...dates].forEach((date, i) => {
          const v = weatherFor(date, i - 1);
          if (v) days[date] = { ...v, source: "archive" };
        });
        weatherStore = { region: null,
          regions: { default: { days } } };
        const shown = dates.flatMap((date, i) =>
          entriesFor(date, i));
        const model = {
          spanDays: dates.length + 1,
          windowStart: new Date(dates[0] + "T00:00:00+09:00"),
          firstDay: new Date(dates[0] + "T00:00:00+09:00"),
          shown,
        };
        const win = { start: dates[0],
          today: add(dates[dates.length - 1], 1),
          region: { id: "default" } };
        const best = weatherTendency(model, win, shown);
        return best && { weather: best.weather,
          metric: best.metric, n: best.n,
          rho: Math.round(best.rho * 1000) / 1000 };
      };
      const posts = (date, n, hour = 12, pos = 0, neg = 0) =>
        Array.from({ length: n }, () => ({
          d: new Date(date + "T" + String(hour).padStart(2, "0") +
            ":00:00+09:00"), pos, neg }));
      const dates42 = [];
      for (let i = 0; i < 42; i++)
        dates42.push(add("2026-04-29", i));
      const flat = { temp: 20, humidity: 50, pressure: 1000 };
      return {
        /* humidity x posts is perfect here, but it is
           not one of the four pairings: nothing shows */
        humidityPosts: run(dates42,
          (date, i) => ({ ...flat, humidity: 40 + i }),
          (date, i) => posts(date, i + 1)),
        /* pressure falling faster each day, night posts
           rising, the day's total held flat */
        pressureNight: run(dates42,
          (date, i) => ({ ...flat,
            pressure: 1100 - (i + 1) * (i + 2) / 2 }),
          (date, i) => [...posts(date, i + 1, 2),
                        ...posts(date, 41 - i, 12)]),
        /* ten dummy-only days before the records start,
           then temperature and posts rising together:
           the paired days are the 32 real ones */
        dummyStart: run(dates42,
          (date, i) => ({ ...flat, temp: 10 + i / 2 }),
          (date, i) => i < 10
            ? Array.from({ length: 5 }, () => ({
                d: new Date(date + "T00:00:00.000Z"),
                pos: 10, neg: 0 }))
            : posts(date, i - 9)),
        /* one missing weather day leaves the temperature
           pairing with 29 days: the day after it stays */
        missingDay: run(dates42.slice(0, 30),
          (date, i) => i === 14 ? null
            : { ...flat, temp: 10 + i / 2 },
          (date, i) => posts(date, i + 1)),
        /* rho about 0.501 at 42 days clears the 0.5 bar;
           about 0.483 does not */
        justOver: run(dates42,
          (date, i) => ({ ...flat, temp: 10 + i / 2 }),
          (date, i) => posts(date,
            i < 21 ? 21 - i : 63 - i)),
        justUnder: run(dates42,
          (date, i) => ({ ...flat, temp: 10 + i / 2 }),
          (date, i) => posts(date, ((i + 4) % 42) + 1)),
      };
    });
    assert.equal(out.humidityPosts, null);
    assert.deepEqual(out.pressureNight,
      { weather: "pressureDiff", metric: "night",
        n: 42, rho: -1 });
    assert.deepEqual(out.dummyStart,
      { weather: "temp", metric: "posts", n: 32, rho: 1 });
    assert.deepEqual(out.missingDay,
      { weather: "temp", metric: "posts", n: 29, rho: 1 });
    assert.deepEqual(out.justOver,
      { weather: "temp", metric: "posts", n: 42, rho: 0.501 });
    assert.equal(out.justUnder, null);
  }));

/* ---- today's weather outside the window ----
   The hour nearest to now (helpers fix the clock at
   2026-06-10 12:00 JST) decides rain, snow, cloud or
   clear from the weather code, precipitation and cloud
   cover fetched on open; failure or an older saved
   entry leaves the sky the room has always had. */
const skyServer = sky => ({
  forecast: date => ({ ...generic(date), sky }),
});

test("window sky: rain today falls as flat drops", () =>
  withWeather({
    storage: seedMemos(["2026-06-10T09:00:00+09:00"]),
    server: skyServer({ code: 61, precip: 2.5, cloud: 90 }),
  }, async (page, server) => {
    await page.waitForSelector(".drop");
    assert.ok(await page.locator(".drop").count() > 0);
    assert.equal(await page.locator(".flake").count(), 0);
    /* drops are filled shapes, no outline */
    assert.equal(await page.evaluate(() =>
      document.querySelector(".drop ellipse")
        .getAttribute("stroke")), null);
    const sky = await page.evaluate(() => weatherTodaySky());
    assert.equal(sky.kind, "rain");
    assert.equal(sky.hour, 12);
    assert.equal(await page.evaluate(() => weather().real), true);
    /* kept per region beside the days, records untouched */
    const saved = await stored(page, WEATHER_KEY);
    assert.equal(saved.regions.default.today.date, TODAY);
    assert.deepEqual(saved.regions.default.today.hours[12],
      { code: 61, precip: 2.5, cloud: 90 });
    assert.deepEqual(await stored(page),
      [memo("2026-06-10T09:00:00+09:00")]);
    /* the settings note says what the region is for */
    await openMenu(page);
    assert.equal(await page.textContent("#setWeatherRegionNote"),
      "天気の地域です。" +
      "未選択のときは既定の座標を使います。");
    /* classification: snow and rain codes first, then
       precipitation, fog/overcast, cloud cover */
    const kinds = await page.evaluate(() => [
      weatherSkyKind(71, 0, 10), weatherSkyKind(61, 0, 10),
      weatherSkyKind(0, 1.2, 10), weatherSkyKind(45, 0, 10),
      weatherSkyKind(3, 0, 10), weatherSkyKind(1, 0, 80),
      weatherSkyKind(2, 0, 10), weatherSkyKind(1, 0, 50),
      weatherSkyKind(0, 0, 5), weatherSkyKind(1, 0, 20),
      weatherSkyKind(null, null, null),
      weatherSkyKind(null, 0, null),
    ]);
    assert.deepEqual(kinds,
      ["snow", "rain", "rain", "cloudy", "cloudy", "cloudy",
       "partly", "partly", "clear", "clear", null, null]);
  }));

test("window sky: snow in June, and clear thins the clouds", async () => {
  await withWeather({
    storage: seedMemos(["2026-06-10T09:00:00+09:00"]),
    server: skyServer({ code: 71, precip: 1, cloud: 80 }),
  }, async page => {
    await page.waitForSelector(".flake");
    assert.ok(await page.locator(".flake").count() > 0);
    assert.equal(await page.locator(".drop").count(), 0);
    assert.equal(await page.evaluate(() =>
      weatherTodaySky().kind), "snow");
  });
  await withWeather({
    storage: seedMemos(["2026-06-10T09:00:00+09:00"]),
    server: skyServer({ code: 0, precip: 0, cloud: 5 }),
  }, async page => {
    await page.waitForFunction(() =>
      window.weatherTodaySky && weatherTodaySky() &&
      weatherTodaySky().kind === "clear");
    assert.equal(await page.locator(".drop").count(), 0);
    assert.equal(await page.locator(".flake").count(), 0);
    /* noon, clear: the drifting clouds are thinned out
       and the sun is in the FIX window */
    const cloudOpacity = await page.evaluate(() =>
      Number(document.getElementById("winClipFixClouds")
        .getAttribute("opacity")));
    assert.ok(cloudOpacity < 0.4, String(cloudOpacity));
    assert.ok(await page.locator("#skyBody circle").count() > 0);
  });
});

test("window sky: a fresh kept copy is used without fetching", () => {
  const hours = Array.from({ length: 24 }, () =>
    ({ code: 0, precip: 0, cloud: 5 }));
  hours[12] = { code: 63, precip: 3, cloud: 95 };
  return withWeather({
    storage: {
      ...seedMemos(["2026-06-10T09:00:00+09:00"]),
      [WEATHER_KEY]: JSON.stringify({ region: null,
        regions: { default: { days: {}, today: {
          date: TODAY,
          fetchedAt: Date.parse("2026-06-10T12:00:00+09:00"),
          hours } } } }),
    },
  }, async (page, server) => {
    await page.waitForSelector(".drop");
    assert.equal(server.requests.length, 0);
    assert.equal(await page.evaluate(() =>
      weatherTodaySky().kind), "rain");
  });
});

test("window sky: old saved shape and missing items keep the old sky", async () => {
  /* an entry saved before today's sky existed, and the
     forecast failing: the room still draws, with the
     date-picked sky, and the days load as before */
  await withWeather({
    storage: {
      ...seedMemos(["2026-06-10T09:00:00+09:00"]),
      [WEATHER_KEY]: JSON.stringify({ region: null,
        regions: { default: { days: { "2026-06-09":
          { temp: 20, humidity: 50, pressure: 1000,
            source: "archive" } } } } }),
    },
    server: { failForecast: true },
  }, async page => {
    await page.waitForTimeout(300);
    assert.equal(await page.evaluate(() => weatherTodaySky()),
      null);
    assert.equal(await page.evaluate(() => weather().real),
      false);
    assert.ok(await page.locator("#roomSvg").count());
    const days = (await stored(page, WEATHER_KEY))
      .regions.default.days;
    assert.equal(days["2026-06-09"].temp, 20);
  });
  /* a response without the new items still averages the
     days; only the window sky stays as it was */
  await withWeather({
    storage: seedMemos(["2026-06-10T09:00:00+09:00"]),
    server: { omitSky: true },
  }, async page => {
    await openDash(page);
    await settled(page);
    const saved = await stored(page, WEATHER_KEY);
    assert.equal(saved.regions.default.days[TODAY].temp, 20);
    assert.equal(saved.regions.default.today, undefined);
    assert.equal(await page.evaluate(() => weatherTodaySky()),
      null);
    assert.match(await page.textContent(".weather-credit"),
      /Weather data by Open-Meteo\.com/);
  });
});

test("window sky: changing the region changes the sky", () =>
  withWeather({
    storage: seedMemos(["2026-06-10T09:00:00+09:00"]),
    server: {
      forecast: (date, lat) => ({ ...generic(date),
        sky: lat < 32 ? { code: 61, precip: 2, cloud: 90 }
                      : { code: 0, precip: 0, cloud: 5 } }),
    },
  }, async page => {
    await page.waitForFunction(() =>
      window.weatherTodaySky && weatherTodaySky() &&
      weatherTodaySky().kind === "clear");
    assert.equal(await page.locator(".drop").count(), 0);
    await openMenu(page);
    await page.selectOption("#weatherRegion", "miyazaki");
    await page.waitForSelector(".drop");
    assert.equal(await page.evaluate(() =>
      weatherTodaySky().kind), "rain");
    const saved = await stored(page, WEATHER_KEY);
    assert.equal(saved.region, "miyazaki");
    assert.equal(
      saved.regions.miyazaki.today.hours[12].code, 61);
    /* back to the default: its fresh clear copy returns */
    await page.selectOption("#weatherRegion", "default");
    await page.waitForFunction(() =>
      document.querySelectorAll(".drop").length === 0);
    assert.equal(await page.evaluate(() =>
      weatherTodaySky().kind), "clear");
  }));
