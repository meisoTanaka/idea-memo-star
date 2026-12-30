"use strict";
/* 天気（Open-Meteo）と投稿の相関注記 */
  /* Weather from Open-Meteo, for two things: the one
     correlation note under the posting wave (no weather
     line and no weather legend are drawn on the wave),
     and the sky outside the room's windows today.
     For the note, one archive (reanalysis) request
     covers the missing span up to yesterday — the
     archive refuses an end_date of today or later
     with a 400, so today is never asked of it — then,
     only for recent days the archive does not have
     yet (today included), one forecast request with
     past_days. Hourly temperature,
     humidity and surface pressure are averaged by day
     here; the pressure change from the day before is
     also worked out here, which is why the day before
     the window is fetched too. Each stored day keeps
     where it came from — "archive" (reanalysis) or
     "forecast" (forecast model) — and a forecast day is
     never written over an archive day, even though the
     source is no longer drawn. Days are cached per
     region in this one entry, apart from the memos: the
     records, the JSON shape {date, text, kind} and
     every existing key stay exactly as they were. Only
     missing days are fetched, except the latest three
     days, which are always fetched again so a forecast
     day can become a reanalysis day. A day with no
     complete hourly data stays missing — it is never
     counted as zero. A failed fetch leaves the posting
     wave on screen with a retry button beside the
     Open-Meteo credit under the wave, and is never
     retried on its own.
     For the window, today's hourly weather code,
     precipitation and cloud cover are fetched from the
     forecast model when the page opens (and when the
     region changes), kept per region beside the days,
     and the hour nearest to now (Asia/Tokyo, forecast
     hours included) decides rain, snow, cloud or clear
     outside the window; see weatherTodaySky and
     weather() in js/room.js. A copy under an hour old
     is reused instead of fetching again. The same three
     items also ride on the archive/forecast requests
     above, so opening the wave refreshes today's sky
     too. If fetching fails, or an older saved entry or
     response has none of these items, the window keeps
     the sky it always had. After delete-all, opening
     the page does not fetch again on its own — choosing
     a region or opening the wave does — so the wiped
     weather entry stays wiped across a reload.
     No GPS: the region is chosen in the hamburger
     menu's settings, from the 47 prefectural capitals
     below, and until one is chosen the default
     coordinates are used. Only coordinates, the period
     and the hourly items are sent. */
  var WEATHER_KEY = STORAGE_KEY + "-weather-v1";
  var WEATHER_DEFAULT = { id:"default", lat:35.685, lon:139.753 };
  /* prefectural capitals: id, prefecture, city,
     latitude, longitude */
  var WEATHER_REGIONS = [
    ["hokkaido","北海道","札幌",43.0642,141.3469],
    ["aomori","青森県","青森",40.8244,140.74],
    ["iwate","岩手県","盛岡",39.7036,141.1527],
    ["miyagi","宮城県","仙台",38.2682,140.8694],
    ["akita","秋田県","秋田",39.7186,140.1024],
    ["yamagata","山形県","山形",38.2404,140.3633],
    ["fukushima","福島県","福島",37.7608,140.4747],
    ["ibaraki","茨城県","水戸",36.3659,140.4712],
    ["tochigi","栃木県","宇都宮",36.5551,139.8828],
    ["gunma","群馬県","前橋",36.3895,139.0634],
    ["saitama","埼玉県","さいたま",35.8617,139.6455],
    ["chiba","千葉県","千葉",35.6074,140.1065],
    ["tokyo","東京都","新宿",35.6895,139.6917],
    ["kanagawa","神奈川県","横浜",35.4478,139.6425],
    ["niigata","新潟県","新潟",37.9161,139.0364],
    ["toyama","富山県","富山",36.6953,137.2113],
    ["ishikawa","石川県","金沢",36.5947,136.6256],
    ["fukui","福井県","福井",36.0652,136.2216],
    ["yamanashi","山梨県","甲府",35.6642,138.5684],
    ["nagano","長野県","長野",36.6513,138.181],
    ["gifu","岐阜県","岐阜",35.4233,136.7607],
    ["shizuoka","静岡県","静岡",34.9769,138.3831],
    ["aichi","愛知県","名古屋",35.1802,136.9066],
    ["mie","三重県","津",34.7303,136.5086],
    ["shiga","滋賀県","大津",35.0045,135.8686],
    ["kyoto","京都府","京都",35.0116,135.7681],
    ["osaka","大阪府","大阪",34.6937,135.5023],
    ["hyogo","兵庫県","神戸",34.6901,135.1955],
    ["nara","奈良県","奈良",34.6851,135.8048],
    ["wakayama","和歌山県","和歌山",34.226,135.1675],
    ["tottori","鳥取県","鳥取",35.5011,134.2351],
    ["shimane","島根県","松江",35.4723,133.0505],
    ["okayama","岡山県","岡山",34.6551,133.9195],
    ["hiroshima","広島県","広島",34.3853,132.4553],
    ["yamaguchi","山口県","山口",34.1859,131.4705],
    ["tokushima","徳島県","徳島",34.0658,134.5593],
    ["kagawa","香川県","高松",34.3401,134.0434],
    ["ehime","愛媛県","松山",33.8392,132.7657],
    ["kochi","高知県","高知",33.5597,133.5311],
    ["fukuoka","福岡県","福岡",33.5904,130.4017],
    ["saga","佐賀県","佐賀",33.2635,130.3009],
    ["nagasaki","長崎県","長崎",32.7503,129.8779],
    ["kumamoto","熊本県","熊本",32.7898,130.7417],
    ["oita","大分県","大分",33.2382,131.6126],
    ["miyazaki","宮崎県","宮崎",31.9111,131.4202],
    ["kagoshima","鹿児島県","鹿児島",31.5966,130.5571],
    ["okinawa","沖縄県","那覇",26.2124,127.6792]
  ].map(function(r){
    return { id:r[0], name:r[1], city:r[2],
             lat:r[3], lon:r[4] };
  });
  function weatherRegionById(id){
    if (id === WEATHER_DEFAULT.id) return WEATHER_DEFAULT;
    for (var i = 0; i < WEATHER_REGIONS.length; i++)
      if (WEATHER_REGIONS[i].id === id) return WEATHER_REGIONS[i];
    return null;
  }
  /* the stored shape: { region:<chosen id or null>,
     regions:{ <id>:{ days:{ "2026-06-10":
       { temp, humidity, pressure, source } },
       today:{ date:"2026-06-10", fetchedAt:<epoch ms>,
         hours:[ { code, precip, cloud } or null, ...24 ] }
       } } } — today is the window sky's copy; entries
     saved before it existed simply have no today, and
     load as they always did */
  var weatherStore = { region:null, regions:{} };
  (function loadWeather(){
    var saved = null;
    try{ saved = JSON.parse(localStorage.getItem(WEATHER_KEY) || "null"); }
    catch(e){}
    if (!saved || typeof saved !== "object" || Array.isArray(saved))
      return;
    if (saved.region && weatherRegionById(saved.region) &&
        saved.region !== WEATHER_DEFAULT.id)
      weatherStore.region = saved.region;
    if (!saved.regions || typeof saved.regions !== "object")
      return;
    Object.keys(saved.regions).forEach(function(id){
      if (!weatherRegionById(id)) return;
      var entry = saved.regions[id];
      if (!entry || typeof entry !== "object") return;
      var days = {};
      Object.keys(entry.days && typeof entry.days === "object"
        ? entry.days : {}).forEach(function(date){
        var d = entry.days[date];
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !d ||
            !isFinite(d.temp) || !isFinite(d.humidity) ||
            !isFinite(d.pressure) ||
            (d.source !== "archive" && d.source !== "forecast"))
          return;
        days[date] = { temp:d.temp, humidity:d.humidity,
          pressure:d.pressure, source:d.source };
      });
      var kept = { days:days };
      var today = entry.today;
      if (today && typeof today === "object" &&
          /^\d{4}-\d{2}-\d{2}$/.test(today.date || "") &&
          Array.isArray(today.hours)){
        var hours = [], any = false;
        for (var h = 0; h < 24; h++){
          var hour = today.hours[h], clean = null;
          if (hour && typeof hour === "object"){
            clean = {
              code:isFinite(hour.code) ? hour.code : null,
              precip:isFinite(hour.precip) ? hour.precip : null,
              cloud:isFinite(hour.cloud) ? hour.cloud : null
            };
            if (clean.code === null && clean.precip === null &&
                clean.cloud === null) clean = null;
          }
          if (clean) any = true;
          hours.push(clean);
        }
        if (any) kept.today = { date:today.date,
          fetchedAt:isFinite(today.fetchedAt)
            ? today.fetchedAt : 0,
          hours:hours };
      }
      weatherStore.regions[id] = kept;
    });
  })();
  function saveWeatherStore(){
    try{
      localStorage.setItem(WEATHER_KEY, JSON.stringify(weatherStore));
    }catch(e){}
  }
  function weatherSelectedRegion(){
    return weatherRegionById(weatherStore.region) || WEATHER_DEFAULT;
  }
  function weatherSetRegion(id){
    weatherStore.region =
      (id && id !== WEATHER_DEFAULT.id && weatherRegionById(id))
        ? id : null;
    saveWeatherStore();
  }
  function weatherDays(regionId){
    var entry = weatherStore.regions[regionId];
    return entry ? entry.days : {};
  }
  /* bumped when all saved data is deleted, so a fetch
     already in flight cannot save weather back after
     the wipe */
  var weatherGeneration = 0;
  var weatherReadyKeys = {}, weatherErrorKeys = {},
      weatherLoadingKeys = {};
  var weatherSkyLoadingKeys = {}, weatherSkyFailedKeys = {};
  function clearWeatherData(){
    weatherGeneration++;
    weatherStore = { region:null, regions:{} };
    weatherReadyKeys = {};
    weatherErrorKeys = {};
    weatherLoadingKeys = {};
    weatherSkyLoadingKeys = {};
    weatherSkyFailedKeys = {};
    try{ localStorage.removeItem(WEATHER_KEY); }catch(e){}
    if (typeof syncWeatherRegionUi === "function")
      syncWeatherRegionUi();
  }
  /* ---- dates, as plain YYYY-MM-DD strings ---- */
  function weatherFmtDate(d){
    function pad(n){ return (n < 10 ? "0" : "") + n; }
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) +
      "-" + pad(d.getDate());
  }
  function weatherParseDate(str){
    var p = str.split("-");
    return Date.UTC(+p[0], +p[1] - 1, +p[2]);
  }
  function weatherAddDays(str, n){
    var d = new Date(weatherParseDate(str) + n * 86400000);
    function pad(v){ return (v < 10 ? "0" : "") + v; }
    return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) +
      "-" + pad(d.getUTCDate());
  }
  function weatherDiffDays(a, b){
    return Math.round(
      (weatherParseDate(a) - weatherParseDate(b)) / 86400000);
  }
  /* now in Asia/Tokyo, the timezone the weather is
     fetched in, whatever timezone the device is in */
  function weatherTokyoParts(){
    try{
      var parts = new Intl.DateTimeFormat("en-CA", {
        timeZone:"Asia/Tokyo", year:"numeric",
        month:"2-digit", day:"2-digit", hour:"2-digit",
        minute:"2-digit", hourCycle:"h23"
      }).formatToParts(new Date());
      var got = {};
      parts.forEach(function(p){ got[p.type] = p.value; });
      if (got.year && got.month && got.day)
        return { date:got.year + "-" + got.month + "-" +
                   got.day,
                 hour:(parseInt(got.hour, 10) % 24) +
                   (parseInt(got.minute, 10) || 0) / 60 };
    }catch(e){}
    var now = new Date();
    return { date:weatherFmtDate(now),
             hour:now.getHours() + now.getMinutes() / 60 };
  }
  function weatherToday(){
    return weatherTokyoParts().date;
  }
  /* ---- fetching ---- */
  var WEATHER_HOURLY =
    "temperature_2m,relative_humidity_2m,surface_pressure," +
    "weather_code,precipitation,cloud_cover";
  var WEATHER_SKY_HOURLY =
    "weather_code,precipitation,cloud_cover";
  function weatherFetchJson(url){
    var controller = typeof AbortController !== "undefined"
      ? new AbortController() : null;
    var timer = controller ? setTimeout(function(){
      controller.abort();
    }, 20000) : null;
    return fetch(url, controller
        ? { signal:controller.signal } : undefined)
      .then(function(res){
        if (timer) clearTimeout(timer);
        if (!res.ok) throw new Error("weather " + res.status);
        return res.json();
      }, function(err){
        if (timer) clearTimeout(timer);
        throw err;
      });
  }
  /* hourly arrays -> one daily average per complete
     day; a day short of 24 values for any item, or
     with a null among them, is left out entirely */
  function weatherDailyAverages(json, source){
    var hourly = json && json.hourly;
    if (!hourly || !Array.isArray(hourly.time) ||
        !Array.isArray(hourly.temperature_2m) ||
        !Array.isArray(hourly.relative_humidity_2m) ||
        !Array.isArray(hourly.surface_pressure) ||
        hourly.temperature_2m.length !== hourly.time.length ||
        hourly.relative_humidity_2m.length !== hourly.time.length ||
        hourly.surface_pressure.length !== hourly.time.length)
      throw new Error("weather shape");
    var byDay = {};
    hourly.time.forEach(function(time, i){
      var date = String(time).slice(0, 10);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
      var day = byDay[date] ||
        (byDay[date] = { temp:[], humidity:[], pressure:[] });
      day.temp.push(hourly.temperature_2m[i]);
      day.humidity.push(hourly.relative_humidity_2m[i]);
      day.pressure.push(hourly.surface_pressure[i]);
    });
    var out = {};
    Object.keys(byDay).forEach(function(date){
      var day = byDay[date], avg = {};
      var complete = ["temp", "humidity", "pressure"]
        .every(function(k){
          if (day[k].length !== 24) return false;
          var sum = 0;
          for (var i = 0; i < 24; i++){
            if (typeof day[k][i] !== "number" ||
                !isFinite(day[k][i])) return false;
            sum += day[k][i];
          }
          avg[k] = Math.round(sum / 24 * 100) / 100;
          return true;
        });
      if (complete)
        out[date] = { temp:avg.temp, humidity:avg.humidity,
          pressure:avg.pressure, source:source };
    });
    return out;
  }
  /* ---- today's sky for the window ----
     The weather code is Open-Meteo's WMO code. Snow and
     rain codes decide precipitation first (so snow can
     fall outside winter and rain inside it); a positive
     precipitation amount with no code to say otherwise
     is rain. Fog, overcast code 3, or cloud cover of
     75% and up is cloudy; partly code 2 or 35% and up
     is partly; clear and mainly-clear codes, or less
     cloud than that, is clear. With nothing usable the
     answer is null and the window keeps its old sky. */
  function weatherSkyKind(code, precip, cloud){
    function num(v){ return typeof v === "number" && isFinite(v); }
    var snow = [71, 73, 75, 77, 85, 86];
    var rain = [51, 53, 55, 56, 57, 61, 63, 65, 66, 67,
                80, 81, 82, 95, 96, 99];
    if (num(code) && snow.indexOf(code) !== -1) return "snow";
    if (num(code) && rain.indexOf(code) !== -1) return "rain";
    if (num(precip) && precip > 0) return "rain";
    if (num(code) && (code === 45 || code === 48 || code === 3))
      return "cloudy";
    if (num(cloud) && cloud >= 75) return "cloudy";
    if (num(code) && code === 2) return "partly";
    if (num(cloud) && cloud >= 35) return "partly";
    if (num(code) || num(cloud)) return "clear";
    return null;
  }
  /* keep today's hourly code / precipitation / cloud
     cover from a response, when it has them; a response
     without the new items (or with only nulls for
     today, as the archive usually has) changes nothing,
     and a fuller copy already kept is never replaced
     by a thinner one */
  function weatherStoreTodaySky(regionId, json){
    var hourly = json && json.hourly;
    if (!hourly || !Array.isArray(hourly.time)) return false;
    function column(name){
      var values = hourly[name];
      return Array.isArray(values) &&
        values.length === hourly.time.length ? values : null;
    }
    var codes = column("weather_code"),
        precips = column("precipitation"),
        clouds = column("cloud_cover");
    if (!codes && !precips && !clouds) return false;
    var today = weatherToday();
    var hours = [], count = 0, h;
    for (h = 0; h < 24; h++) hours.push(null);
    hourly.time.forEach(function(time, i){
      var stamp = String(time);
      if (stamp.slice(0, 10) !== today) return;
      var hour = parseInt(stamp.slice(11, 13), 10);
      if (!(hour >= 0 && hour < 24) || hours[hour]) return;
      function value(values){
        var v = values ? values[i] : null;
        return typeof v === "number" && isFinite(v) ? v : null;
      }
      var entry = { code:value(codes), precip:value(precips),
                    cloud:value(clouds) };
      if (entry.code === null && entry.precip === null &&
          entry.cloud === null) return;
      hours[hour] = entry;
      count++;
    });
    if (!count) return false;
    if (!weatherStore.regions[regionId])
      weatherStore.regions[regionId] = { days:{} };
    var kept = weatherStore.regions[regionId].today;
    if (kept && kept.date === today){
      var keptCount = kept.hours.filter(function(e){
        return !!e;
      }).length;
      if (keptCount > count) return false;
    }
    weatherStore.regions[regionId].today = {
      date:today, fetchedAt:Date.now(), hours:hours
    };
    saveWeatherStore();
    return true;
  }
  /* the sky at the hour nearest to now, from the kept
     copy for the chosen region; the nearest usable hour
     within two hours stands in when the exact hour is
     missing, and anything older than today is no sky
     at all */
  function weatherTodaySky(){
    var region = weatherSelectedRegion();
    var entry = weatherStore.regions[region.id];
    var kept = entry && entry.today;
    var now = weatherTokyoParts();
    if (!kept || kept.date !== now.date) return null;
    var nearest = Math.min(23, Math.max(0, Math.round(now.hour)));
    var offsets = [0, -1, 1, -2, 2];
    for (var i = 0; i < offsets.length; i++){
      var hour = nearest + offsets[i];
      if (hour < 0 || hour > 23) continue;
      var value = kept.hours[hour];
      if (!value) continue;
      var kind = weatherSkyKind(value.code, value.precip,
                                value.cloud);
      if (kind) return { kind:kind, code:value.code,
        precip:value.precip, cloud:value.cloud, hour:hour };
    }
    return null;
  }
  /* fetch today's sky for the window, unless a copy
     under an hour old is already kept. A failure is
     remembered for this page and not retried on its
     own — choosing the region again (force) or opening
     the wave, whose requests carry the same items, is
     the way back. After delete-all the page opening
     alone does not fetch while no region is chosen, so
     the wiped entry stays wiped; an explicitly chosen
     region fetches as usual. */
  function weatherEnsureTodaySky(force){
    var region = weatherSelectedRegion();
    var today = weatherToday();
    var entry = weatherStore.regions[region.id];
    var kept = entry && entry.today;
    if (kept && kept.date === today &&
        Date.now() - kept.fetchedAt < 3600000) return;
    if (!force && !weatherStore.region &&
        typeof CLEARED_KEY !== "undefined"){
      var wasCleared = false;
      try{ wasCleared = !!localStorage.getItem(CLEARED_KEY); }
      catch(e){}
      if (wasCleared) return;
    }
    var key = region.id + "|" + today;
    if (weatherSkyLoadingKeys[key]) return;
    if (weatherSkyFailedKeys[key] && !force) return;
    weatherSkyLoadingKeys[key] = true;
    var generation = weatherGeneration;
    var url = "https://api.open-meteo.com/v1/forecast" +
      "?latitude=" + region.lat + "&longitude=" + region.lon +
      "&hourly=" + WEATHER_SKY_HOURLY +
      "&timezone=Asia%2FTokyo&forecast_days=1";
    weatherFetchJson(url).then(function(json){
      delete weatherSkyLoadingKeys[key];
      if (generation !== weatherGeneration) return;
      if (!weatherStoreTodaySky(region.id, json))
        throw new Error("weather sky shape");
      delete weatherSkyFailedKeys[key];
      if (typeof renderRoom === "function") renderRoom();
    }, function(){
      delete weatherSkyLoadingKeys[key];
      if (generation === weatherGeneration)
        weatherSkyFailedKeys[key] = true;
    }).then(null, function(){
      /* a response with no usable sky items counts as a
         failed fetch: the old sky stays, no retry loop */
      if (generation === weatherGeneration)
        weatherSkyFailedKeys[key] = true;
    });
  }
  /* what one window needs: the day before it through
     its last day, fetching only missing days and the
     latest three days again */
  function weatherWindow(model){
    var region = weatherSelectedRegion();
    var start = weatherFmtDate(model.windowStart);
    var end = weatherFmtDate(model.lastDay);
    var today = weatherToday();
    var days = weatherDays(region.id);
    var dates = [], needed = [];
    for (var date = weatherAddDays(start, -1);
         weatherDiffDays(date, end) <= 0;
         date = weatherAddDays(date, 1)){
      dates.push(date);
      var age = weatherDiffDays(today, date);
      if (age >= 0 && (!days[date] || age <= 2))
        needed.push(date);
    }
    return {
      region:region, start:start, end:end, today:today,
      dates:dates, needed:needed,
      key:region.id + "|" + start + "|" + end + "|" + today
    };
  }
  function weatherStatus(win){
    if (weatherLoadingKeys[win.key]) return "loading";
    if (weatherErrorKeys[win.key]) return "error";
    return "ready";
  }
  /* start the fetch for this window if it needs one;
     a window already fetched, loading, or failed in
     this page is left alone — a failure waits for the
     retry button, never retries by itself */
  function weatherEnsure(model){
    var win = weatherWindow(model);
    if (!win.needed.length || weatherReadyKeys[win.key] ||
        weatherErrorKeys[win.key] || weatherLoadingKeys[win.key])
      return win;
    weatherLoadingKeys[win.key] = true;
    var generation = weatherGeneration;
    var region = win.region;
    function alive(){ return generation === weatherGeneration; }
    function merge(fetched, onlyDates, overwriteArchive, json){
      if (!alive()) return;
      if (!weatherStore.regions[region.id])
        weatherStore.regions[region.id] = { days:{} };
      var days = weatherStore.regions[region.id].days;
      Object.keys(fetched).forEach(function(date){
        if (onlyDates && onlyDates.indexOf(date) === -1) return;
        if (!overwriteArchive && days[date] &&
            days[date].source === "archive") return;
        days[date] = fetched[date];
      });
      /* the same response carries today's sky items */
      if (json) weatherStoreTodaySky(region.id, json);
      saveWeatherStore();
    }
    function finish(ok){
      delete weatherLoadingKeys[win.key];
      if (!alive()) return;
      if (ok) weatherReadyKeys[win.key] = true;
      else weatherErrorKeys[win.key] = true;
      if (typeof renderRoom === "function") renderRoom();
      if (typeof dashIsOpen !== "undefined" && dashIsOpen &&
          typeof dashView !== "undefined" && dashView === "wave" &&
          typeof renderDashboard === "function")
        renderDashboard();
    }
    /* the archive's end_date may be yesterday at the
       latest: asking it for today is a 400, which used
       to fail the whole fetch before the forecast fill
       below could run. Today is left to that fill */
    var archiveNeeded = win.needed.filter(function(date){
      return date < win.today;
    });
    function forecastFill(){
      /* recent days the archive still has nothing
         complete for — or only a forecast day, among
         the latest three — are filled from the
         forecast model, in one past_days request */
      var days = weatherDays(region.id);
      var recentFrom = weatherAddDays(win.today, -14);
      var fill = win.needed.filter(function(date){
        return weatherDiffDays(date, recentFrom) >= 0 &&
          (!days[date] || days[date].source === "forecast");
      });
      if (!fill.length) return null;
      var pastDays = weatherDiffDays(win.today, fill[0]);
      var forecastUrl = "https://api.open-meteo.com/v1/forecast" +
        "?latitude=" + region.lat + "&longitude=" + region.lon +
        "&hourly=" + WEATHER_HOURLY + "&timezone=Asia%2FTokyo" +
        "&past_days=" + pastDays + "&forecast_days=1";
      return weatherFetchJson(forecastUrl).then(function(fjson){
        if (!alive()) return;
        merge(weatherDailyAverages(fjson, "forecast"), fill, false, fjson);
      });
    }
    var archiveDone;
    if (archiveNeeded.length){
      var archiveUrl = "https://archive-api.open-meteo.com/v1/archive" +
        "?latitude=" + region.lat + "&longitude=" + region.lon +
        "&start_date=" + archiveNeeded[0] +
        "&end_date=" + archiveNeeded[archiveNeeded.length - 1] +
        "&hourly=" + WEATHER_HOURLY + "&timezone=Asia%2FTokyo";
      archiveDone = weatherFetchJson(archiveUrl).then(function(json){
        if (!alive()) return null;
        /* reanalysis may replace a forecast day anywhere
           in the span it was fetched for */
        merge(weatherDailyAverages(json, "archive"), win.dates, true, json);
        return forecastFill();
      });
    } else {
      /* only today is needed: the forecast alone */
      archiveDone = Promise.resolve().then(forecastFill);
    }
    archiveDone.then(function(){ finish(true); },
            function(){ finish(false); });
    return win;
  }
  /* a fresh look at the wave — opening it, switching
     period or region — may fetch the missing and
     latest-three days again; re-renders in between
     (including the one a finished fetch causes) may
     not, or the latest three days would loop forever.
     Failures are not cleared here: they wait for the
     retry button */
  function weatherInvalidateReady(){
    weatherReadyKeys = {};
  }
  function weatherRetry(model){
    var win = weatherWindow(model);
    delete weatherErrorKeys[win.key];
    delete weatherReadyKeys[win.key];
  }
  /* ---- weather-and-posting tendency ----
     Rank correlation (Spearman: Pearson on the ranks,
     ties sharing the average of the ranks they span)
     is worked out here, in the browser, but its
     numbers are never shown. It only decides whether
     one plain note appears under the wave, and which
     pairing it names. Only these four pairings are
     ever compared, in this order:
       - pressure change from the day before x posts
       - pressure change from the day before x night
         posts (0h up to 6h)
       - daily mean temperature x posts
       - daily mean humidity x tone balance, where the
         balance is (positive - negative) /
         (positive + negative) word counts, so a busy
         day does not swing wider just for having more
         words; a day with no matched word at all has
         no balance and is left out of that pairing
         only, so it can rest on fewer days.
     One pair of values per day of the window, never
     per bucket, and only finished days count:
       - zero-post days after the records start are
         included as zero: a quiet day is data, and
         leaving it out would only compare busy days
         with each other;
       - days before the first record are left out:
         they are not quiet days, they are days the
         records do not cover, and counting them as
         zero would invent a step where the records
         happen to start;
       - today (and any later day) is left out: its
         counts are still growing and its weather is
         part forecast, so it is not a finished day;
       - a day missing the weather value a pairing
         needs is left out of that pairing (the
         pressure change also needs the day before
         it, so the day after a missing day leaves
         the pressure pairings but stays in the
         temperature and humidity ones);
       - display-test dummies timestamped exactly
         00:00:00.000Z are not counted, as in the
         topics ranking and the compare cards,
         and they do not start the records either.
     The bar depends on how many paired days a
     pairing rests on: under 28 days nothing is
     shown, then |rho| must reach 0.5 (28-44 days),
     0.4 (45-59 days), 0.35 (60-89 days) or 0.3
     (90 days and over). Only the strongest pairing
     that clears its bar is named — one note at most
     — and the wording states what happened in this
     period, with the day count, never a trait and
     never a cause. The note under it says a chance
     line is still possible: the bar is set so that
     even unrelated data would show one about once
     in twenty times (5%, estimated). Nothing is
     sent anywhere. */
  var WEATHER_TENDENCY_PAIRS = [
    { weather:"pressureDiff", metric:"posts" },
    { weather:"pressureDiff", metric:"night" },
    { weather:"temp", metric:"posts" },
    { weather:"humidity", metric:"tone" }
  ];
  function weatherRanks(values){
    var order = values.map(function(v, i){ return i; })
      .sort(function(a, b){ return values[a] - values[b]; });
    var ranks = new Array(values.length);
    for (var i = 0; i < order.length;){
      var j = i;
      while (j + 1 < order.length &&
             values[order[j + 1]] === values[order[i]]) j++;
      var avg = (i + j) / 2 + 1;
      for (var k = i; k <= j; k++) ranks[order[k]] = avg;
      i = j + 1;
    }
    return ranks;
  }
  /* null when there are too few days, or when either
     side never varies (every rank the same) */
  function weatherSpearman(xs, ys){
    var n = xs.length;
    if (n < 3) return null;
    var rx = weatherRanks(xs), ry = weatherRanks(ys);
    var mx = 0, my = 0, i;
    for (i = 0; i < n; i++){ mx += rx[i]; my += ry[i]; }
    mx /= n; my /= n;
    var num = 0, dx = 0, dy = 0;
    for (i = 0; i < n; i++){
      num += (rx[i] - mx) * (ry[i] - my);
      dx += (rx[i] - mx) * (rx[i] - mx);
      dy += (ry[i] - my) * (ry[i] - my);
    }
    if (!dx || !dy) return null;
    return num / Math.sqrt(dx * dy);
  }
  /* the |rho| a pairing must reach for its paired
     day count, or null when there are too few days
     to show one */
  function weatherTendencyBar(n){
    if (n < 28) return null;
    if (n < 45) return 0.5;
    if (n < 60) return 0.4;
    if (n < 90) return 0.35;
    return 0.3;
  }
  function weatherIsDummy(d){
    return d.getTime() % 86400000 === 0;
  }
  /* dated, when given, is every dated memo, so the
     records' first day can be found without the
     dummies even when it sits before the window */
  function weatherTendency(model, win, dated){
    var days = weatherDays(win.region.id);
    var first = null;
    (dated || model.shown || []).forEach(function(e){
      if (weatherIsDummy(e.d)) return;
      var date = weatherFmtDate(e.d);
      if (first === null || date < first) first = date;
    });
    if (first === null)
      first = weatherFmtDate(model.firstDay ||
        model.windowStart);
    /* posts, positive / negative word counts and
       night posts per day, from the same shown posts
       the wave itself counts, dummies left out */
    var daily = {};
    (model.shown || []).forEach(function(e){
      if (weatherIsDummy(e.d)) return;
      var date = weatherFmtDate(e.d);
      var day = daily[date] ||
        (daily[date] = { posts:0, pos:0, neg:0, night:0 });
      day.posts++;
      day.pos += e.pos || 0;
      day.neg += e.neg || 0;
      if (e.d.getHours() < 6) day.night++;
    });
    var rows = [];
    for (var i = 0; i < model.spanDays; i++){
      var date = weatherAddDays(win.start, i);
      if (date < first || date >= win.today) continue;
      var day = days[date];
      var prev = days[weatherAddDays(date, -1)];
      var own = daily[date] ||
        { posts:0, pos:0, neg:0, night:0 };
      var words = own.pos + own.neg;
      rows.push({
        temp:day ? day.temp : null,
        humidity:day ? day.humidity : null,
        pressureDiff:day && prev
          ? day.pressure - prev.pressure : null,
        posts:own.posts,
        tone:words ? (own.pos - own.neg) / words : null,
        night:own.night
      });
    }
    var best = null;
    WEATHER_TENDENCY_PAIRS.forEach(function(pair){
      var usable = rows.filter(function(row){
        return row[pair.weather] !== null &&
          row[pair.metric] !== null;
      });
      var bar = weatherTendencyBar(usable.length);
      if (bar === null) return;
      var rho = weatherSpearman(
        usable.map(function(row){ return row[pair.metric]; }),
        usable.map(function(row){ return row[pair.weather]; }));
      if (rho === null || Math.abs(rho) < bar) return;
      if (!best || Math.abs(rho) > Math.abs(best.rho))
        best = { weather:pair.weather, metric:pair.metric,
                 rho:rho, n:usable.length };
    });
    return best;
  }
  function weatherTendencyHtml(model, win, dated){
    var best = weatherTendency(model, win, dated);
    if (!best) return "";
    return '<p class="weather-tendency">' + dashEscape(
      t("weatherTendency", best.weather, best.metric,
        best.rho > 0, best.n)) + "</p>" +
      '<p class="weather-tendency-note">' + dashEscape(
        t("weatherTendencyNote")) + "</p>";
  }
  /* the region choice lives in the hamburger menu's
     settings now, not over the wave; this keeps its
     label, its note, its options and the chosen value
     in step with the saved region (also after
     delete-all resets it) */
  function syncWeatherRegionUi(){
    var label = document.getElementById(
      "setWeatherRegionLabel");
    var select = document.getElementById("weatherRegion");
    if (!label || !select) return;
    label.textContent = t("weatherRegion");
    select.setAttribute("aria-label", t("weatherRegion"));
    var note = document.getElementById(
      "setWeatherRegionNote");
    if (note) note.textContent = t("weatherRegionNote");
    var chosen = weatherSelectedRegion().id;
    select.innerHTML = '<option value="default">' +
      dashEscape(t("weatherUnselected")) + "</option>" +
      WEATHER_REGIONS.map(function(r){
        var name = r.name + "（" + r.city + "）";
        return '<option value="' + r.id + '">' +
          dashEscape(name) + "</option>";
      }).join("");
    select.value = chosen;
  }
  (function wireWeatherRegion(){
    var select = document.getElementById("weatherRegion");
    if (!select) return;
    select.addEventListener("change", function(){
      weatherSetRegion(select.value);
      weatherInvalidateReady();
      /* the window sky follows the new region at once:
         its kept copy if there is a fresh one, the old
         sky until the fetch lands */
      weatherEnsureTodaySky(true);
      if (typeof renderRoom === "function") renderRoom();
      /* if the wave is open behind the menu, it
         refetches for the new region at once; if it
         is closed, opening it fetches as usual */
      if (typeof dashIsOpen !== "undefined" && dashIsOpen &&
          typeof renderDashboard === "function")
        renderDashboard();
    });
  })();
  /* the Open-Meteo credit under the wave, with the
     fetch state and its retry button beside it, so
     both stay reachable with no weather line drawn;
     the credit itself is a .dash-credit, so it
     travels into the copied wave picture, while the
     status and retry do not */
  function weatherCreditHtml(win){
    var status = win ? weatherStatus(win) : "ready";
    var note = "";
    if (status === "loading")
      note = '<p class="weather-status-row">' +
        '<span class="weather-status" role="status">' +
        dashEscape(t("weatherLoading")) + "</span></p>";
    else if (status === "error")
      note = '<p class="weather-status-row">' +
        '<span class="weather-status" role="status">' +
        dashEscape(t("weatherFail")) + "</span>" +
        '<button type="button" class="weather-retry" ' +
        'id="weatherRetry">' + dashEscape(t("weatherRetry")) +
        "</button></p>";
    return '<p class="dash-credit weather-credit">' +
      dashEscape(t("weatherCreditBefore")) +
      '<a href="https://open-meteo.com/" target="_blank" ' +
      'rel="noopener">Weather data by Open-Meteo.com</a>' +
      dashEscape(t("weatherCreditAfter")) + "</p>" + note;
  }
