"use strict";
/* グラフの集計と形 */
  /* ---------- dashboard ----------
     One picture at a time in place of the room, opened
     from the rounded pill in the upper right (see
     wireDashboard) — there is no dashboard row in the
     hamburger menu.
     Sentiment here is counted with an outside dictionary,
     not the room's own valence words: the Japanese
     Sentiment Polarity Dictionary ver.1.0 (Tohoku
     University, Inui-Okazaki Lab), verb and noun volumes
     together, words of two or more characters containing
     Japanese, embedded below exactly as distributed
     (pos 3801 words, neg 5592 words, space-separated).
     The noun volume was built using part of Hiroya
     Takamura's word sentiment polarity table as seed
     data; the source line under each polarity graph
     says so, and each graph carries its own source so
     none can be misread as covering the others. A memo is
     scanned left to right taking the longest dictionary
     word at each position, never overlapping, and a
     following negation (ない and its kin, as in the
     room's mood) flips that word's sign. Coverage — the
     share of memos where at least one polarity word
     matched — is always shown as ten dots, so the
     reach of the dictionary is never hidden. Nothing is stored: the
     panel recomputes from the memos each time it opens,
     and the JSON shape, records and room are untouched. */
  var POLARITY_POS = IR_DATA.POLARITY_POS;
  var POLARITY_NEG = IR_DATA.POLARITY_NEG;
  var polarityByFirst = null;
  function buildPolarity(){
    polarityByFirst = Object.create(null);
    function add(list, v){
      list.split(" ").forEach(function(word){
        if (!word) return;
        var key = normalizeMemoText(word);
        var first = key.charAt(0);
        if (!polarityByFirst[first]) polarityByFirst[first] = [];
        polarityByFirst[first].push({ w:word, key:key, v:v });
        /* an i-adjective also matches its く / かった forms
           (悲しくない, おいしかった), so the negation flip
           below can reach it; the word counted is still
           the dictionary's own */
        if (key.length >= 3 && key.charAt(key.length - 1) === "い"){
          var stem = key.slice(0, -1);
          polarityByFirst[first].push({ w:word, key:stem + "く", v:v });
          polarityByFirst[first].push({ w:word, key:stem + "かった", v:v });
        }
      });
    }
    add(POLARITY_POS, 1);
    add(POLARITY_NEG, -1);
    Object.keys(polarityByFirst).forEach(function(first){
      polarityByFirst[first].sort(function(a, b){
        return b.key.length - a.key.length;
      });
    });
  }
  var polarityCache = Object.create(null), polarityCacheSize = 0;
  function scanPolarity(text){
    var cacheKey = String(text);
    if (Object.prototype.hasOwnProperty.call(polarityCache, cacheKey))
      return polarityCache[cacheKey];
    if (!polarityByFirst) buildPolarity();
    var s = normalizeMemoText(cacheKey);
    var pos = 0, neg = 0;
    var i = 0;
    while (i < s.length){
      var candidates = polarityByFirst[s.charAt(i)];
      var hit = null;
      if (candidates){
        for (var j = 0; j < candidates.length; j++){
          if (s.substr(i, candidates[j].key.length) ===
              candidates[j].key){ hit = candidates[j]; break; }
        }
      }
      if (!hit){ i++; continue; }
      var v = hit.v;
      var after = s.slice(i + hit.key.length, i + hit.key.length + 8);
      if (/^(く|か|わ|ま|え|め|れ|では|じゃ|は|が|も|し)?(ない|なかった|ありません|ません|ぬ|ず)/.test(after))
        v = -v;
      if (v > 0) pos++; else neg++;
      i += hit.key.length;
    }
    var result = { pos:pos, neg:neg };
    if (polarityCacheSize > 4000){
      polarityCache = Object.create(null);
      polarityCacheSize = 0;
    }
    polarityCache[cacheKey] = result;
    polarityCacheSize++;
    return result;
  }
  function dashEscape(text){
    return String(text).replace(/[&<>"']/g, function(ch){
      return { "&":"&amp;", "<":"&lt;", ">":"&gt;",
               '"':"&quot;", "'":"&#39;" }[ch];
    });
  }
  /* a dashboard section heading with its i button: tapping
     the i opens a short note under the heading saying what
     the chart counts and how it is judged, so the numbers
     never have to speak for themselves. When the section
     is one of the four graphs, a copy icon sits at the
     right end of the heading too (copyView names the
     graph), copying that graph as a picture the same way
     the room is copied (see copyDashGraph); the empty
     states pass no copyView, as there is no graph yet */
  function dashCredit(key){
    return '<p class="dash-credit">' + dashEscape(t(key)) + "</p>";
  }
  function dashHead(id, title, info, copyView){
    return '<div class="dash-sec-head"><h3>' + dashEscape(title) +
      '</h3><button type="button" class="dash-info-btn"' +
      ' aria-expanded="false" aria-controls="dashInfo-' + id +
      '" aria-label="' + dashEscape(t("dashInfoLabel", title)) +
      '">i</button>' +
      (copyView
        ? '<button type="button" class="dash-copy-btn"' +
          ' data-dash-copy="' + copyView + '"' +
          ' aria-label="' + dashEscape(t("dashCopyLabel", title)) +
          '" title="' + dashEscape(t("copyImage")) + '">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"' +
          ' stroke-width="1.8" stroke-linecap="round"' +
          ' stroke-linejoin="round" aria-hidden="true">' +
          '<rect x="9" y="9" width="11" height="11" rx="2.5"/>' +
          '<path d="M5 15H4.5A2.5 2.5 0 0 1 2 12.5v-8' +
          'A2.5 2.5 0 0 1 4.5 2h8A2.5 2.5 0 0 1 15 4.5V5"/></svg></button>'
        : "") +
      '</div>' +
      '<p class="dash-info" id="dashInfo-' + id + '" hidden>' +
      dashEscape(info) + "</p>";
  }
  /* ---------- the dashboard pictures ----------
     Four flat-colour pictures over one shared time axis,
     in the room's own language of colour faces with no
     main outline, instead of bar charts:
       1. a wave whose height is posts per day (the
          posting bursts) and whose colour is the tone
          difference — neutral grey where the difference is
          small, strengthening to orange where positive
          words ran ahead and blue where negative ones did,
          in proportion to the difference — with each day's
          actual count
          as a small dot, and the coverage as ten dots;
       2. a star field of posting times, one dot per memo,
          date across and time of day down, the night and
          early-morning hours as a pale band at the top and
          the shape of the counts by hour as a hill at the
          right edge;
       3. a flowing stream of kinds, each band's thickness
          that period's share, with the overall shares
          underneath;
       4. one bar per day: the day's total burst time.
          A burst is a run of three or more posts each
          within thirty minutes of the one before, and
          its length is first post to last, the quiet
          minutes between posts included; a lone post
          or a pair is not a burst and adds nothing.
          A burst counts under the day it started, even
          past midnight, and only posts inside the
          window count, so a burst cut by the window's
          edge counts only its posts inside. Days are
          grouped in sevens counting back from the
          newest day — alternate weeks shaded, a blue
          line across each week at its daily average,
          labelled with that average — so one week can
          be compared with the next at a glance. A day
          with posts but no burst keeps a small grey
          dot on the baseline, so it is not mistaken
          for a day with no posts at all.
     The period buttons above the pictures choose the
     window for all three at once — the latest week,
     month or three months, ending on the newest memo's
     day, one week by default. Switching periods
     morphs the pictures: each shape is sampled on a fixed
     grid across the plot, so the wave, the tone colours,
     the stream bands and the hour hill can be interpolated
     point by point whatever the bucket count, and the
     dots slide to their new places, fading out as they
     leave the window and in as they enter it, with a
     slight overshoot so the change stretches a little
     before it settles. Tapping a period in any picture
     puts that period's numbers in the line under it, so
     the text stays minimal until it is asked for. Memos
     before the window still count in the overall shares
     and the coverage. Nothing is stored: this recomputes
     from the memos each time the sheet opens, the chosen
     period lives only in memory, and memo text is never
     shown. */
  function dashR(n){ return Math.round(n * 10) / 10; }
  function dashFmtDate(d){
    return d.getFullYear() + "/" + (d.getMonth() + 1) + "/" +
      d.getDate();
  }
  function dashFmtShort(d){
    return (d.getMonth() + 1) + "/" + d.getDate();
  }
  function dashMix(a, b, t){
    var out = "#";
    for (var i = 1; i < 7; i += 2){
      var va = parseInt(a.substr(i, 2), 16);
      var vb = parseInt(b.substr(i, 2), 16);
      var v = Math.round(va + (vb - va) * t).toString(16);
      out += v.length === 1 ? "0" + v : v;
    }
    return out;
  }
  /* tone colour, by the size of the difference itself
     (pos and neg are smoothed counts per day): a small
     difference stays near the neutral grey however many
     words matched — 11 positive against 11 negative is
     grey, not warm — and the colour strengthens in
     proportion to the difference, orange where positive
     runs ahead and blue where negative does, reaching
     full strength at a difference of eight words a day.
     The palest grey is kept apart for stretches where no
     word matched at all, which is not the same as neutral */
  function dashToneColor(pos, neg){
    if (!pos && !neg) return "#d3dbdd";
    var diff = pos - neg;
    var strength = Math.min(1, Math.abs(diff) / 8);
    if (diff >= 0)
      return dashMix("#b7bfc1", "#de8433", strength);
    return dashMix("#b7bfc1", "#477fb5", strength);
  }
  /* a smooth curve through points (Catmull-Rom as cubic
     Beziers), as a path fragment starting with M or L */
  function dashCurve(pts, move){
    if (!pts.length) return "";
    var d = (move ? "M" : "L") + dashR(pts[0][0]) + " " +
      dashR(pts[0][1]);
    for (var i = 0; i < pts.length - 1; i++){
      var p0 = pts[Math.max(0, i - 1)], p1 = pts[i],
          p2 = pts[i + 1],
          p3 = pts[Math.min(pts.length - 1, i + 2)];
      var loY = Math.min(p1[1], p2[1]), hiY = Math.max(p1[1], p2[1]);
      var loX = Math.min(p1[0], p2[0]), hiX = Math.max(p1[0], p2[0]);
      function clamp(v, lo, hi){ return Math.max(lo, Math.min(hi, v)); }
      d += "C" + dashR(clamp(p1[0] + (p2[0] - p0[0]) / 6, loX, hiX)) +
        " " + dashR(clamp(p1[1] + (p2[1] - p0[1]) / 6, loY, hiY)) +
        " " + dashR(clamp(p2[0] - (p3[0] - p1[0]) / 6, loX, hiX)) +
        " " + dashR(clamp(p2[1] - (p3[1] - p1[1]) / 6, loY, hiY)) +
        " " + dashR(p2[0]) + " " + dashR(p2[1]);
    }
    return d;
  }
  /* [1,2,1] smoothing into the neighbouring periods */
  function dashSmooth(vals){
    return vals.map(function(v, i){
      var sum = 0, w = 0;
      [-1, 0, 1].forEach(function(o){
        var j = i + o;
        if (j < 0 || j >= vals.length) return;
        var ww = o === 0 ? 2 : 1;
        sum += vals[j] * ww; w += ww;
      });
      return sum / w;
    });
  }
  function dashTapRect(x, y, w, h, target, text){
    return '<rect class="dash-tap" x="' + dashR(x) + '" y="' + y +
      '" width="' + dashR(w) + '" height="' + h +
      '" fill="#ffffff" opacity="0" data-readout-target="' +
      target + '" data-readout="' + dashEscape(text) + '"/>';
  }
  /* shared plot geometry; the morph samples every shape
     on DASH_GRID segments across the plot so shapes from
     different windows line up point for point */
  var DASH_W = 480, DASH_X0 = 8, DASH_X1 = 472, DASH_GRID = 56;
  var DASH_WAVE_BASE = 138, DASH_WAVE_TOP = 16;
  var DASH_STAR_X0 = 32, DASH_STAR_X1 = 418;
  var DASH_STAR_TOP = 14, DASH_STAR_BOT = 182;
  var DASH_STREAM_CENTER = 76, DASH_STREAM_HALF = 58;
  /* the burst bars: duration labels in the left gutter,
     one bar per day across the rest */
  var DASH_BURST_X0 = 48, DASH_BURST_X1 = 472;
  var DASH_BURST_TOP = 22, DASH_BURST_BASE = 176;
  var dashCurrentModel = null, dashAnimState = null;
  function syncDashPeriodButtons(){
    var wrap = el("dashPeriod");
    if (!wrap) return;
    wrap.setAttribute("aria-label", t("dashPeriod"));
    el("dashPeriodLabel").textContent = t("dashPeriod");
    Array.prototype.forEach.call(
      el("dashPeriodOpts").querySelectorAll("[data-days]"),
      function(btn){
        var days = parseInt(btn.getAttribute("data-days"), 10);
        btn.textContent = t("dashPeriod" + days);
        btn.setAttribute("aria-pressed",
          days === dashPeriodDays ? "true" : "false");
      });
  }
  /* everything one window of the pictures needs, computed
     from the dated memos; the window ends on the newest
     memo's day and runs periodDays back from there */
  function dashWindowModel(dated, periodDays, total, kindCounts){
    var DAY = 86400000;
    function midnight(d){
      return new Date(d.getFullYear(), d.getMonth(), d.getDate());
    }
    var lastDay = midnight(dated[dated.length - 1].d);
    var windowStart = new Date(lastDay.getTime() -
      (periodDays - 1) * DAY);
    var spanDays = periodDays;
    var bucketDays = Math.max(1, Math.ceil(spanDays / 56));
    var nB = Math.ceil(spanDays / bucketDays);
    var buckets = [];
    for (var bi = 0; bi < nB; bi++){
      var bk = { count:0, pos:0, neg:0, night:0, kinds:{} };
      KIND_ORDER.forEach(function(k){ bk.kinds[k] = 0; });
      buckets.push(bk);
    }
    var shown = dated.filter(function(e){
      return e.d >= windowStart;
    });
    var daily = {}, peakDay = null, peakCount = 0;
    var hourCounts = [], originTotals =
      { mastodon:0, manual:0, unknown:0 }, nightTotal = 0;
    var shownKindCounts = {};
    KIND_ORDER.forEach(function(k){ shownKindCounts[k] = 0; });
    for (var hi = 0; hi < 24; hi++) hourCounts.push(0);
    shown.forEach(function(e){
      var day = midnight(e.d);
      var dayIdx = Math.round((day - windowStart) / DAY);
      var idx = Math.min(nB - 1, Math.floor(dayIdx / bucketDays));
      var b = buckets[idx];
      b.count++; b.pos += e.pos; b.neg += e.neg;
      addMemoKindShares(b.kinds, e.m);
      addMemoKindShares(shownKindCounts, e.m);
      if (e.d.getHours() < 6){ b.night++; nightTotal++; }
      hourCounts[e.d.getHours()]++;
      originTotals[e.origin]++;
      var key = day.getFullYear() + "-" + day.getMonth() + "-" +
        day.getDate();
      if (!daily[key]) daily[key] = { date:day, count:0 };
      daily[key].count++;
      if (daily[key].count > peakCount){
        peakCount = daily[key].count;
        peakDay = day;
      }
    });
    /* bursts, from the shown posts alone: a burst is a
       run of three or more posts where each follows the
       one before within thirty minutes (the boundary
       itself counts); a lone post or a pair adds
       nothing. Each burst's whole length, first post to
       last, counts under the day it started */
    var bursts = [];
    var chain = [];
    function closeChain(){
      if (chain.length >= 3)
        bursts.push({
          start:chain[0].d, end:chain[chain.length - 1].d,
          count:chain.length,
          durMs:chain[chain.length - 1].d - chain[0].d
        });
      chain = [];
    }
    shown.forEach(function(e, i){
      if (i > 0 && e.d - shown[i - 1].d > 30 * 60000)
        closeChain();
      chain.push(e);
    });
    closeChain();
    /* one entry per day of the window, posts or not, so
       every day has its bar (or its place on the
       baseline) */
    var dailyBurst = [];
    for (var di = 0; di < periodDays; di++)
      dailyBurst.push({
        date:new Date(windowStart.getTime() + di * DAY),
        count:0, totalMs:0, burstCount:0
      });
    shown.forEach(function(e){
      var idx = Math.round((midnight(e.d) - windowStart) / DAY);
      if (dailyBurst[idx]) dailyBurst[idx].count++;
    });
    var burstTotalMs = 0, burstMaxDay = null;
    bursts.forEach(function(b){
      var idx = Math.round((midnight(b.start) - windowStart) / DAY);
      if (!dailyBurst[idx]) return;
      dailyBurst[idx].totalMs += b.durMs;
      dailyBurst[idx].burstCount++;
      burstTotalMs += b.durMs;
    });
    dailyBurst.forEach(function(day){
      if (day.totalMs > 0 &&
          (!burstMaxDay || day.totalMs > burstMaxDay.totalMs))
        burstMaxDay = day;
    });
    /* weeks of seven days counting back from the newest
       day, so the latest week is always a whole week
       and every whole week holds the same weekdays;
       only the first group can be shorter (the two
       leftover days of a month, six of three months).
       fromEnd keeps a week's shading the same whichever
       period is showing */
    var burstWeeks = [];
    for (var we = periodDays - 1, fromEnd = 0; we >= 0;
         we -= 7, fromEnd++){
      var ws = Math.max(0, we - 6), wTotal = 0;
      for (var wi2 = ws; wi2 <= we; wi2++)
        wTotal += dailyBurst[wi2].totalMs;
      burstWeeks.unshift({
        startIdx:ws, endIdx:we, days:we - ws + 1,
        startDate:dailyBurst[ws].date,
        endDate:dailyBurst[we].date,
        totalMs:wTotal, avgMs:wTotal / (we - ws + 1),
        fromEnd:fromEnd
      });
    }
    /* a round scale for the bars: the smallest step
       that keeps the tallest day within three steps,
       an hour's worth when there is nothing to show */
    var burstMaxMin = burstMaxDay
      ? burstMaxDay.totalMs / 60000 : 0;
    var burstTickMin = 60, burstScaleMin = 60;
    [5, 10, 15, 30, 60, 120, 180, 240, 360, 480, 720, 1440]
      .forEach(function(step){
        if (burstScaleMin === 60 && burstMaxMin > 60 &&
            Math.ceil(burstMaxMin / step) <= 3){
          burstTickMin = step;
          burstScaleMin = Math.ceil(burstMaxMin / step) * step;
        }
      });
    if (burstMaxMin > burstScaleMin){
      burstTickMin = 1440;
      burstScaleMin = Math.ceil(burstMaxMin / 1440) * 1440;
    }
    if (burstMaxMin > 0 && burstMaxMin <= 60){
      burstTickMin = [5, 10, 15, 30].filter(function(step){
        return Math.ceil(burstMaxMin / step) <= 3;
      })[0] || 30;
      burstScaleMin = Math.ceil(burstMaxMin / burstTickMin) *
        burstTickMin;
    }
    var perDay = buckets.map(function(b, i){
      var days = Math.min(bucketDays, spanDays - i * bucketDays);
      return b.count / Math.max(1, days);
    });
    var smoothPerDay = dashSmooth(perDay);
    var smoothPos = dashSmooth(buckets.map(function(b){
      return b.pos;
    }));
    var smoothNeg = dashSmooth(buckets.map(function(b){
      return b.neg;
    }));
    var maxSmooth = Math.max.apply(null, smoothPerDay.concat([.01]));
    var smoothKinds = {};
    KIND_ORDER.forEach(function(k){
      smoothKinds[k] = dashSmooth(buckets.map(function(b){
        return b.kinds[k];
      }));
    });
    var bandEdges = buckets.map(function(b, i){
      var sum = 0;
      KIND_ORDER.forEach(function(k){ sum += smoothKinds[k][i]; });
      var edges = [DASH_STREAM_CENTER - DASH_STREAM_HALF], acc = 0;
      KIND_ORDER.forEach(function(k){
        var share = sum > 0 ? smoothKinds[k][i] / sum
          : kindCounts[k] / total;
        acc += share;
        edges.push(DASH_STREAM_CENTER - DASH_STREAM_HALF +
          acc * DASH_STREAM_HALF * 2);
      });
      return edges;
    });
    var edgeCols = KIND_ORDER.map(function(k, ki){
      return bandEdges.map(function(edges){ return edges[ki]; });
    });
    edgeCols.push(bandEdges.map(function(edges){
      return edges[KIND_ORDER.length];
    }));
    return {
      periodDays:periodDays, windowStart:windowStart,
      lastDay:lastDay, spanDays:spanDays, bucketDays:bucketDays,
      nB:nB, buckets:buckets, shown:shown, daily:daily,
      peakDay:peakDay, peakCount:peakCount,
      hourCounts:hourCounts, originTotals:originTotals,
      nightTotal:nightTotal, shownKindCounts:shownKindCounts,
      perDay:perDay, smoothPerDay:smoothPerDay,
      smoothPos:smoothPos, smoothNeg:smoothNeg,
      scaleMax:maxSmooth * 1.55, smoothKinds:smoothKinds,
      bandEdges:bandEdges, edgeCols:edgeCols,
      emptyVals:buckets.map(function(b){ return b.count ? 0 : 1; }),
      dotR:shown.length > 900 ? 1.6 : shown.length > 350 ? 2 : 2.6,
      bursts:bursts, dailyBurst:dailyBurst,
      burstWeeks:burstWeeks, burstTotalMs:burstTotalMs,
      burstAvgMs:burstTotalMs / periodDays,
      burstMaxDay:burstMaxDay,
      burstTickMin:burstTickMin, burstScaleMin:burstScaleMin
    };
  }
  function dashBucketLabel(m, i){
    var DAY = 86400000;
    var start = new Date(m.windowStart.getTime() +
      i * m.bucketDays * DAY);
    var end = new Date(Math.min(m.lastDay.getTime(),
      start.getTime() + (m.bucketDays - 1) * DAY));
    return m.bucketDays === 1 ? dashFmtDate(start)
      : dashFmtShort(start) + "–" + dashFmtShort(end);
  }
  function dashBucketLeft(m, i){
    return DASH_X0 + i / m.nB * (DASH_X1 - DASH_X0);
  }
  /* a per-bucket series read at a position u across the
     plot (0 at the left edge, 1 at the right), linearly
     between bucket centres and flat past the end ones */
  function dashSample(vals, nB, u){
    var x = u * nB - .5;
    if (x <= 0) return vals[0];
    if (x >= nB - 1) return vals[nB - 1];
    var i = Math.floor(x), f = x - i;
    return vals[i] * (1 - f) + vals[i + 1] * f;
  }
  function dashWaveY(m, v){
    return DASH_WAVE_BASE -
      Math.sqrt(Math.max(0, v) / m.scaleMax) *
      (DASH_WAVE_BASE - DASH_WAVE_TOP);
  }
  function dashGridPts(yAt){
    var pts = [];
    for (var i = 0; i <= DASH_GRID; i++){
      var u = i / DASH_GRID;
      pts.push([DASH_X0 + u * (DASH_X1 - DASH_X0), yAt(u)]);
    }
    return pts;
  }
  function dashWavePts(m){
    return dashGridPts(function(u){
      return dashWaveY(m, dashSample(m.smoothPerDay, m.nB, u));
    });
  }
  function dashToneRGB(m, u){
    /* per day, so the three-month window (two-day
       buckets) colours on the same scale as the others */
    var hex = dashToneColor(
      dashSample(m.smoothPos, m.nB, u) / m.bucketDays,
      dashSample(m.smoothNeg, m.nB, u) / m.bucketDays);
    return [parseInt(hex.substr(1, 2), 16),
      parseInt(hex.substr(3, 2), 16),
      parseInt(hex.substr(5, 2), 16)];
  }
  function dashBandPts(m, ki){
    var top = dashGridPts(function(u){
      return dashSample(m.edgeCols[ki], m.nB, u);
    });
    var bot = dashGridPts(function(u){
      return dashSample(m.edgeCols[ki + 1], m.nB, u);
    });
    return top.concat(bot.reverse());
  }
  function dashStarY(hours){
    return DASH_STAR_TOP + hours / 24 *
      (DASH_STAR_BOT - DASH_STAR_TOP);
  }
  function dashHillPts(m){
    var hourSmooth = m.hourCounts.map(function(v, i){
      return (m.hourCounts[(i + 23) % 24] + v * 2 +
        m.hourCounts[(i + 1) % 24]) / 4;
    });
    var maxHour = Math.max.apply(null, hourSmooth.concat([.01]));
    return hourSmooth.map(function(v, hr){
      return [426 + v / maxHour * 40, dashStarY(hr + .5)];
    });
  }
  /* a day's dot in one window: [cx, cy, r, opacity]; a day
     outside the window sits just past the edge it left by,
     faded out, so the morph carries it in or out */
  function dashDailyGeom(m, date){
    var DAY = 86400000;
    var key = date.getFullYear() + "-" + date.getMonth() + "-" +
      date.getDate();
    var entry = m.daily[key];
    var dayIdx = Math.round((date - m.windowStart) / DAY);
    var x = DASH_X0 + (dayIdx + .5) / m.spanDays *
      (DASH_X1 - DASH_X0);
    x = Math.max(DASH_X0 - 24, Math.min(DASH_X1 + 24, x));
    if (!entry) return [x, DASH_WAVE_BASE - 4, 1.8, 0];
    var isPeak = entry.count === m.peakCount;
    return [x, Math.max(9, dashWaveY(m, entry.count)),
      isPeak ? 3.4 : 1.8, isPeak ? .85 : .32];
  }
  function dashStarGeom(m, e){
    var DAY = 86400000;
    var spanMs = (m.lastDay.getTime() + DAY) -
      m.windowStart.getTime();
    var x = DASH_STAR_X0 + (e.d - m.windowStart) / spanMs *
      (DASH_STAR_X1 - DASH_STAR_X0);
    x = Math.max(DASH_STAR_X0 - 26,
      Math.min(DASH_STAR_X1 + 26, x));
    var inside = e.d >= m.windowStart &&
      e.d.getTime() < m.lastDay.getTime() + DAY;
    var main = e.origin === "mastodon";
    return [x, dashStarY(e.d.getHours() + e.d.getMinutes() / 60),
      m.dotR * (main ? 1.18 : .82),
      inside ? (main ? .96 : e.origin === "manual" ? .55 : .42) : 0];
  }
  function dashRGB(rgb){
    return "rgb(" + Math.round(rgb[0]) + "," +
      Math.round(rgb[1]) + "," + Math.round(rgb[2]) + ")";
  }
  function dashWavePathD(pts){
    return dashCurve(pts, true) + "L" + DASH_X1 + " " +
      DASH_WAVE_BASE + "L" + DASH_X0 + " " + DASH_WAVE_BASE + "Z";
  }
  function dashClosedPathD(pts){
    return dashCurve(pts, true) + "Z";
  }
  function dashHillPathD(pts){
    return "M426 " + DASH_STAR_TOP + dashCurve(pts, false) +
      "L426 " + DASH_STAR_BOT + "Z";
  }
  function dashCircleAttrs(v){
    return 'cx="' + dashR(v[0]) + '" cy="' + dashR(v[1]) +
      '" r="' + dashR(Math.max(0, v[2])) + '" opacity="' +
      dashR(Math.max(0, Math.min(1, v[3]))) + '"';
  }

  /* ---------- daily burst time: geometry ----------
     One bar per day, its height the day's total burst
     time on a round minute scale; weeks of seven days
     counting back from the newest day are shaded in
     turn and carry a line at their daily average */
  function dashBurstSlotW(m){
    return (DASH_BURST_X1 - DASH_BURST_X0) / m.periodDays;
  }
  function dashBurstDayIdx(m, date){
    var DAY = 86400000;
    var day = new Date(date.getFullYear(), date.getMonth(),
      date.getDate());
    return Math.round((day - m.windowStart) / DAY);
  }
  function dashBurstSlotX(m, dayIdx){
    return DASH_BURST_X0 + dayIdx * dashBurstSlotW(m);
  }
  function dashBurstY(m, ms){
    return DASH_BURST_BASE - ms / (m.burstScaleMin * 60000) *
      (DASH_BURST_BASE - DASH_BURST_TOP);
  }
  /* a day's bar in one window: [x, y, width, height,
     opacity]; a day outside the window sits just past
     the edge it left by, flat on the baseline and faded
     out, so the morph grows it in or shrinks it away */
  function dashBurstBarGeom(m, date){
    var dayIdx = dashBurstDayIdx(m, date);
    var inside = dayIdx >= 0 && dayIdx < m.periodDays;
    var clamped = Math.max(-1, Math.min(m.periodDays, dayIdx));
    var slotW = dashBurstSlotW(m);
    var w = Math.max(1.6, slotW * .62);
    var totalMs = inside ? m.dailyBurst[dayIdx].totalMs : 0;
    var y = dashBurstY(m, totalMs);
    return [dashBurstSlotX(m, clamped) + (slotW - w) / 2, y, w,
      DASH_BURST_BASE - y, inside ? 1 : 0];
  }
  /* the baseline dot for a day with posts but no burst:
     [cx, cy, r, opacity], faded out in any window where
     the day is outside, empty, or has a bar of its own */
  function dashBurstZeroGeom(m, date){
    var dayIdx = dashBurstDayIdx(m, date);
    var inside = dayIdx >= 0 && dayIdx < m.periodDays;
    var clamped = Math.max(-1, Math.min(m.periodDays, dayIdx));
    var day = inside ? m.dailyBurst[dayIdx] : null;
    return [dashBurstSlotX(m, clamped) + dashBurstSlotW(m) / 2,
      DASH_BURST_BASE - 3.5, 2.4,
      day && day.count > 0 && !day.totalMs ? .65 : 0];
  }
  function dashBurstWeekOf(m, endDate){
    var found = null;
    m.burstWeeks.forEach(function(week){
      if (week.endDate.getTime() === endDate.getTime())
        found = week;
    });
    return found;
  }
  /* a week's shading in one window: [x, width, opacity];
     a week the window does not reach sits past the left
     edge it came from, faded out. Weeks are keyed by
     their last day, which is the same day in every
     period, so a week keeps its place and its shading
     as the period changes */
  function dashBurstWeekGeom(m, endDate){
    var week = dashBurstWeekOf(m, endDate);
    if (!week)
      return [DASH_BURST_X0 - dashBurstSlotW(m) * 7,
        dashBurstSlotW(m) * 7, 0];
    return [dashBurstSlotX(m, week.startIdx),
      dashBurstSlotW(m) * week.days, 1];
  }
  /* a week's daily-average line: [x1, y, x2, opacity],
     across the week's days at the average's height */
  function dashBurstAvgGeom(m, endDate){
    var week = dashBurstWeekOf(m, endDate);
    if (!week)
      return [DASH_BURST_X0 - dashBurstSlotW(m) * 7,
        DASH_BURST_BASE, DASH_BURST_X0, 0];
    var inset = Math.min(3, dashBurstSlotW(m) * .3);
    return [dashBurstSlotX(m, week.startIdx) + inset,
      dashBurstY(m, week.avgMs),
      dashBurstSlotX(m, week.endIdx + 1) - inset, 1];
  }

  /* a duration in words, through the i18n table: days
     only from two days up, so a very long total
     reads as days and hours rather than hundreds of
     hours */
  function dashDurText(ms){
    var mins = Math.floor(ms / 60000);
    return t("dashDur", Math.floor(mins / 1440),
      Math.floor(mins % 1440 / 60), mins % 60);
  }
  /* a burst total in words: whole minutes, dropping
     the seconds, but never a flat zero for a total
     that is really there */
  function dashBurstDurText(ms){
    if (!ms) return t("dashDurShort", 0);
    if (ms < 60000) return t("dashDurMin", 0);
    return dashDurText(ms);
  }
  /* a daily average in words: rounded to the minute,
     as an average is read, with the same care at zero */
  function dashBurstAvgText(ms){
    var mins = Math.round(ms / 60000);
    if (!mins) return ms > 0 ? t("dashDurMin", 0)
      : t("dashDurShort", 0);
    return dashDurText(mins * 60000);
  }
  /* a short duration for the axis and the average
     labels, where the full words would not fit:
     minutes up to two hours, hours beyond */
  function dashBurstShortText(mins){
    return t("dashDurShort", mins);
  }
