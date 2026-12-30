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
     is one of the graphs, a copy icon sits at the
     right end of the heading too (copyView names the
     graph), copying that one graph alone as a picture
     the same way the room is copied (see
     copyDashGraph) — the star field, the burst bands
     and the daily-total bars in the star tab each copy
     separately, as do the wave and the stream; the
     empty states and the topics ranking pass no
     copyView */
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
     Flat-colour pictures over one shared time axis,
     in three tabs — wave; star field with the burst
     bands and daily-total bars under it; stream with
     the topics ranking under it (js/topics.js) —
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
       4. under the star field, one row per day, the
          time of day across:
          yellow bands where posting ran in a burst,
          brighter the more posts the burst holds, blue
          bands where neighbouring posts inside the
          window sit three hours or more apart, and
          the small hours (0–6) washed purple behind
          them. A burst is a run of three or more
          posts each within thirty minutes of the one
          before, lasting first post to last; a lone
          post or a pair is not a burst and draws no
          band. Only posts inside the window count,
          so a burst cut by the window's edge counts
          only its posts inside, and the quiet before
          the window's first post and after its last
          is never counted as a gap. The only numbers
          are the longest burst and the longest gap,
          for the window and, on tapping a row, for
          that day; a burst or gap past midnight is
          split between the two days' rows but its
          length is the whole of it. Under the bands,
          a bar chart of each day's total burst time:
          one orange bar per day, a burst's whole
          length counted on the day it started (even
          past midnight), a blue line and number for
          each week counted back in sevens from the
          latest day (that week's daily average; a
          short week at the edge divides by its own
          days), the period total and daily average
          under it, and a grey dot on a day that had
          posts but no burst (a total of zero).
          Tapping a bar gives that day's burst total,
          burst count and post count. The bands and the
          bars are two graphs, each with its own heading
          and copy icon.
     The period buttons above the pictures choose the
     window for the graphs at once — the latest week,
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
     The two ends are kept soft and a little light —
     muted orange against muted blue, still plainly
     apart — and the palest grey is kept apart for
     stretches where no word matched at all, which is
     not the same as neutral */
  function dashToneColor(pos, neg){
    if (!pos && !neg) return "#dfe5e7";
    var diff = pos - neg;
    var strength = Math.min(1, Math.abs(diff) / 8);
    if (diff >= 0)
      return dashMix("#c6cccd", "#df9c63", strength);
    return dashMix("#c6cccd", "#6d94b8", strength);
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
  /* the burst and gap bands: date labels in the left
     gutter, one row per day, the time of day across
     the rest; rows grow taller in the shorter windows
     so a week reads large and three months still fit
     one row to a day */
  var DASH_BAND_X0 = 62, DASH_BAND_X1 = 472;
  var DASH_BAND_TOP = 24;
  var dashCurrentModel = null, dashAnimState = null;
  /* the period row at the top of the card is the
     graphs' alone — 1 week / 1 month / 3 months for
     the wave, the star field with its burst bands and
     bars, and the stream. The topics section under
     the stream carries its own period row inside
     itself (see topicPeriodHtml in js/topics.js), so
     the two periods never share buttons */
  function syncDashPeriodButtons(){
    var wrap = el("dashPeriod");
    if (!wrap) return;
    wrap.setAttribute("aria-label", t("dashPeriod"));
    el("dashPeriodLabel").textContent = t("dashPeriod");
    el("dashPeriodOpts").innerHTML = [7, 30, 90].map(
      function(days){
        return '<button type="button" class="set-opt" ' +
          'data-days="' + days + '" aria-pressed="' +
          (days === dashPeriodDays ? "true" : "false") +
          '">' + dashEscape(t("dashPeriod" + days)) +
          "</button>";
      }).join("");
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
    /* the first day the records cover at all: days
       before it are not quiet days, they are days
       with no records, and must not be counted as
       zero posts (the weather correlation uses this) */
    var firstDay = midnight(dated[0].d);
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
    /* bursts and gaps, from the shown posts alone: a
       burst is a run of three or more posts where each
       follows the one before within thirty minutes
       (the boundary itself counts); a lone post or a
       pair is not a burst. A gap is simply the quiet
       between two neighbouring shown posts — the
       quiet before the window's first post and after
       its last is never a gap, as neither end is a
       post inside the window */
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
    var gaps = [];
    for (var gi = 1; gi < shown.length; gi++)
      gaps.push({
        start:shown[gi - 1].d, end:shown[gi].d,
        durMs:shown[gi].d - shown[gi - 1].d
      });
    function longestOf(items){
      var best = null;
      items.forEach(function(item){
        if (!best || item.durMs > best.durMs) best = item;
      });
      return best;
    }
    /* one entry per day of the window, posts or not, so
       every day has its row; a day's numbers are the
       longest burst and the longest gap that touch
       that day, each at its whole length even when it
       runs past midnight into the next row */
    var dailyBands = [];
    for (var di = 0; di < periodDays; di++)
      dailyBands.push({
        date:new Date(windowStart.getTime() + di * DAY),
        longestBurst:null, longestGap:null
      });
    function touchesDay(item, dayStart){
      var dayEnd = dayStart.getTime() + DAY;
      if (item.start.getTime() >= dayEnd) return false;
      if (item.end.getTime() > dayStart.getTime()) return true;
      /* a burst of posts at one instant still sits on
         its day */
      return item.start.getTime() >= dayStart.getTime();
    }
    dailyBands.forEach(function(day){
      day.longestBurst = longestOf(bursts.filter(function(b){
        return touchesDay(b, day.date);
      }));
      day.longestGap = longestOf(gaps.filter(function(g){
        return touchesDay(g, day.date);
      }));
    });
    /* the bands themselves, cut at midnight so each
       piece sits on its own day's row: every burst,
       and every gap of three hours or more (shorter
       quiet stays the row's own colour) */
    var bandSegments = [], bandSegByKey = {};
    function addSegments(kind, item){
      var firstIdx = Math.max(0, Math.floor(
        (item.start - windowStart) / DAY));
      var lastMoment = item.end > item.start
        ? new Date(item.end.getTime() - 1) : item.end;
      var lastIdx = Math.min(periodDays - 1, Math.floor(
        (lastMoment - windowStart) / DAY));
      for (var idx = firstIdx; idx <= lastIdx; idx++){
        var dayStart = dailyBands[idx].date;
        var dayEnd = new Date(dayStart.getTime() + DAY);
        var seg = {
          kind:kind, dayIdx:idx, date:dayStart,
          start:item.start, end:item.end,
          segStart:item.start > dayStart ? item.start : dayStart,
          segEnd:item.end < dayEnd ? item.end : dayEnd,
          count:item.count || 0,
          key:kind + ":" + item.start.getTime() + ":" +
            item.end.getTime() + ":" + dayStart.getTime()
        };
        bandSegments.push(seg);
        bandSegByKey[seg.key] = seg;
      }
    }
    gaps.forEach(function(g){
      if (g.durMs >= 3 * 3600000) addSegments("gap", g);
    });
    bursts.forEach(function(b){ addSegments("burst", b); });
    /* the bar chart under the bands: each day's total
       burst time, a burst counted whole on the day it
       started even when it runs past midnight, with
       that day's burst count and post count for the
       tap readout. The weeks for the average line are
       counted back in sevens from the latest day, so
       the newest week is always the last seven days;
       a short week left at the far edge divides by
       its own days */
    var burstDays = dailyBands.map(function(day){
      return { date:day.date, totalMs:0, burstCount:0,
               postCount:0 };
    });
    function burstDayIdx(d){
      return Math.round((midnight(d) - windowStart) / DAY);
    }
    shown.forEach(function(e){
      var idx = burstDayIdx(e.d);
      if (burstDays[idx]) burstDays[idx].postCount++;
    });
    var burstTotalMs = 0;
    bursts.forEach(function(b){
      var idx = burstDayIdx(b.start);
      if (!burstDays[idx]) return;
      burstDays[idx].totalMs += b.durMs;
      burstDays[idx].burstCount++;
      burstTotalMs += b.durMs;
    });
    var burstWeeks = [];
    for (var wEnd = periodDays; wEnd > 0; wEnd -= 7){
      var wStart = Math.max(0, wEnd - 7), wTotal = 0;
      for (var wi2 = wStart; wi2 < wEnd; wi2++)
        wTotal += burstDays[wi2].totalMs;
      burstWeeks.push({
        startIdx:wStart, endIdx:wEnd - 1,
        startDate:burstDays[wStart].date,
        endDate:burstDays[wEnd - 1].date,
        days:wEnd - wStart, totalMs:wTotal,
        avgMs:wTotal / (wEnd - wStart)
      });
    }
    burstWeeks.reverse();
    /* the bar scale: a round duration at or above the
       tallest bar and the highest weekly average, with
       a little headroom so the average's number never
       sits on the title; the steps halve cleanly for
       the middle gridline's label */
    var burstBarRawMs = 0;
    burstDays.forEach(function(day){
      burstBarRawMs = Math.max(burstBarRawMs, day.totalMs);
    });
    burstWeeks.forEach(function(week){
      burstBarRawMs = Math.max(burstBarRawMs, week.avgMs);
    });
    var burstBarScaleMs = 30 * 60000;
    [30, 60, 90, 120, 150, 180, 240, 300, 360, 480, 600,
     720, 960, 1440, 2880, 4320, 7200, 10080,
     20160].forEach(function(mins){
      if (burstBarRawMs * 1.12 > burstBarScaleMs &&
          mins * 60000 >= burstBarRawMs * 1.12)
        burstBarScaleMs = mins * 60000;
    });
    if (burstBarRawMs * 1.12 > burstBarScaleMs)
      burstBarScaleMs = Math.ceil(
        burstBarRawMs * 1.12 / 86400000) * 86400000;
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
      lastDay:lastDay, firstDay:firstDay,
      spanDays:spanDays, bucketDays:bucketDays,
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
      bursts:bursts, gaps:gaps,
      longestBurst:longestOf(bursts),
      longestGap:longestOf(gaps),
      dailyBands:dailyBands,
      bandSegments:bandSegments, bandSegByKey:bandSegByKey,
      burstDays:burstDays, burstWeeks:burstWeeks,
      burstTotalMs:burstTotalMs,
      burstBarScaleMs:burstBarScaleMs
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

  /* ---------- burst and gap bands: geometry ----------
     One row per day, the time of day across the row;
     the row pitch shrinks as the window grows so a
     week reads large and three months still keep one
     row to a day */
  function dashBandRowPitch(m){
    return m.periodDays <= 7 ? 22
      : m.periodDays <= 30 ? 11 : 5;
  }
  function dashBandHeight(m){
    return DASH_BAND_TOP + dashBandRowPitch(m) * m.periodDays + 6;
  }
  function dashBandRowY(m, dayIdx){
    return DASH_BAND_TOP + dayIdx * dashBandRowPitch(m);
  }
  function dashBandTimeX(frac){
    return DASH_BAND_X0 + frac * (DASH_BAND_X1 - DASH_BAND_X0);
  }
  /* a band piece in one window: [x, y, width, height,
     opacity]. The piece keeps its place across the
     row (the time axis never moves) and travels to
     its day's new row as the period changes; a piece
     the window does not hold sits on the row its day
     would take, faded out, so it fades in or away */
  function dashBandSegGeom(m, desc){
    var DAY = 86400000;
    var seg = m.bandSegByKey[desc.key] || desc;
    var dayStart = seg.date.getTime();
    var from = Math.max(0, Math.min(1,
      (seg.segStart.getTime() - dayStart) / DAY));
    var to = Math.max(0, Math.min(1,
      (seg.segEnd.getTime() - dayStart) / DAY));
    var x = dashBandTimeX(from);
    /* a burst of posts at nearly one instant still
       shows as a short band */
    var w = Math.max(3, dashBandTimeX(to) - x);
    if (x + w > DASH_BAND_X1) x = DASH_BAND_X1 - w;
    var dayIdx = Math.round((seg.date - m.windowStart) / DAY);
    var clamped = Math.max(-1, Math.min(m.periodDays, dayIdx));
    var pitch = dashBandRowPitch(m);
    var inset = pitch >= 11 ? 2.5 : 1;
    return [x, dashBandRowY(m, clamped) + inset, w,
      pitch - inset * 2,
      m.bandSegByKey[desc.key] ? 1 : 0];
  }
  /* a burst band's yellow on the star tab's navy,
     brighter the more posts the burst holds, like a
     band of stars: three posts is the dimmest, twelve
     or more the brightest */
  function dashBandBurstColor(count){
    var strength = Math.min(1, Math.max(0, (count - 3) / 9));
    return dashMix("#ffeaa8", "#ffd23f", strength);
  }

  /* a duration in words, through the i18n table, in
     days, hours and whole minutes (the seconds are
     dropped, but a length that is really there never
     reads as a flat zero) */
  function dashDurText(ms){
    var mins = Math.floor(ms / 60000);
    return t("dashDur", Math.floor(mins / 1440),
      Math.floor(mins % 1440 / 60), mins % 60);
  }
  function dashBandDurText(ms){
    if (ms < 60000) return t("dashDurMin", 0);
    return dashDurText(ms);
  }
  /* a burst total, where a real zero reads as zero
     (a day with posts but no burst), not as a length
     too small to name */
  function dashBurstTotalText(ms){
    if (ms <= 0) return t("dashDurZero");
    return dashBandDurText(ms);
  }
  /* an average, rounded to the nearest minute rather
     than floored, so a week averaging just under a
     minute a day still says so, and a true zero
     stays zero */
  function dashBurstAvgText(ms){
    if (ms <= 0) return t("dashDurZero");
    var mins = Math.round(ms / 60000);
    if (!mins) return t("dashDurMin", 0);
    return t("dashDur", Math.floor(mins / 1440),
      Math.floor(mins % 1440 / 60), mins % 60);
  }

  /* ---------- daily burst totals: geometry ----------
     One orange bar per day under the bands, sharing
     their left gutter and right edge so the two
     pictures line up; the weekly average is a blue
     line across its seven days with its number
     above it, and a day with posts but no burst
     keeps a grey dot on the baseline */
  var DASH_BAR_X0 = 62, DASH_BAR_X1 = 472;
  var DASH_BAR_TOP = 20, DASH_BAR_BASE = 160;
  var DASH_BAR_H = 190;
  function dashBarSlotW(m){
    return (DASH_BAR_X1 - DASH_BAR_X0) / m.periodDays;
  }
  function dashBarY(m, ms){
    return DASH_BAR_BASE - ms / m.burstBarScaleMs *
      (DASH_BAR_BASE - DASH_BAR_TOP);
  }
  function dashBarDayEntry(m, date){
    var DAY = 86400000;
    var idx = Math.round((date - m.windowStart) / DAY);
    return { idx:idx,
             day:(idx >= 0 && idx < m.periodDays)
               ? m.burstDays[idx] : null };
  }
  /* a day's bar in one window: [x, y, width, height,
     opacity], like a band piece. A day the window
     does not hold sits where its slot would fall,
     faded out with no height, so the morph carries
     it in or away; a burst too short to see still
     stands two units tall */
  function dashBarGeom(m, date){
    var found = dashBarDayEntry(m, date);
    var slot = dashBarSlotW(m);
    var w = Math.max(1.6, slot * .62);
    var x = DASH_BAR_X0 + found.idx * slot + (slot - w) / 2;
    if (!found.day || !found.day.totalMs)
      return [x, DASH_BAR_BASE, w, 0, found.day ? 1 : 0];
    var y = dashBarY(m, found.day.totalMs);
    var h = Math.max(2, DASH_BAR_BASE - y);
    return [x, DASH_BAR_BASE - h, w, h, 1];
  }
  /* the grey dot for a day with posts but no burst:
     [cx, cy, r, opacity] on the baseline */
  function dashBarZeroGeom(m, date){
    var found = dashBarDayEntry(m, date);
    var slot = dashBarSlotW(m);
    var show = found.day && found.day.postCount > 0 &&
      !found.day.totalMs;
    return [DASH_BAR_X0 + (found.idx + .5) * slot,
      DASH_BAR_BASE - 4,
      m.periodDays <= 7 ? 3.4 : m.periodDays <= 30 ? 3 : 2.2,
      show ? 1 : 0];
  }
  function dashBarWeekEntry(m, endDate){
    var found = null;
    m.burstWeeks.forEach(function(week){
      if (week.endDate.getTime() === endDate.getTime())
        found = week;
    });
    return found;
  }
  /* a week's average line in one window: [x1, y, x2,
     opacity] across its days' slots. The weeks are
     counted back from the latest day in every
     window, so a week keeps its identity (its last
     day) as the period changes; one the window does
     not hold collapses to where its last day would
     fall, faded out */
  function dashBarWeekGeom(m, endDate){
    var DAY = 86400000;
    var week = dashBarWeekEntry(m, endDate);
    var slot = dashBarSlotW(m);
    if (!week){
      var idx = Math.round((endDate - m.windowStart) / DAY);
      var x = DASH_BAR_X0 + (idx + 1) * slot;
      x = Math.max(DASH_BAR_X0 - 24,
        Math.min(DASH_BAR_X1 + 24, x));
      return [x, DASH_BAR_BASE, x, 0];
    }
    return [DASH_BAR_X0 + week.startIdx * slot,
      dashBarY(m, week.avgMs),
      DASH_BAR_X0 + (week.endIdx + 1) * slot, 1];
  }
  /* the number above a week's line: [x, y, opacity] */
  function dashBarWeekLabelGeom(m, endDate){
    var line = dashBarWeekGeom(m, endDate);
    return [(line[0] + line[2]) / 2,
      Math.max(DASH_BAR_TOP + 4, line[1] - 7), line[3]];
  }
