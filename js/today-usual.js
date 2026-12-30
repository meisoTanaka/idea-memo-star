"use strict";
/* 「くらべる」: the most recent stretch of time
   against 「普段」 — the median of the same-length
   stretches before it — as one flat card in the
   diary's first tab (see js/lifelog.js): three
   sub-tabs, 「24時間」, 「7日」 and 「30日」, each
   opening on 24 hours. The card keeps the graphs'
   heading shape — title, i note, copy icon at the
   right end — so its copy icon copies this card
   alone, the same way a graph copies. The
   definition sits in the i note only, not under
   the card on screen; the copied picture still
   carries it (see js/share-image.js), because the
   picture leaves the page without the i note.
   Nothing is stored and nothing is sent: it
   recomputes from the dated memos each time the
   diary renders, the JSON shape {date, text, kind}
   and every storage key are untouched, and the
   timeline's period buttons do not move it.

   The stretches are cut by the clock, not the
   calendar: now is the right edge and the recent
   stretch is (now-L, now], with L = 24 hours,
   7x24 hours or 30x24 hours. 「普段」 lines up the
   non-overlapping stretches of the same length
   right before it — (now-2L, now-L],
   (now-3L, now-2L], and so on — up to 28 of them
   for 24 hours, 4 for 7 days and 3 for 30 days,
   and takes, for each metric separately, the
   median of the per-stretch values (for an even
   count, the mean of the middle two, so a median
   can read 3.5件）. A past stretch is used only
   when it is whole behind the records: the first
   counted record is at or before that stretch's
   start. The number of stretches actually used
   is n: with none, 「普段」 is — with no tendency;
   with fewer than the maximum, the median of
   those n is shown and the card states when the
   records start and that 「普段」 rests on n
   stretches; with the maximum, the usual note
   stands. A post exactly on a boundary belongs
   to the older stretch, one exactly at now to
   the recent stretch, and posts later than now
   are not counted yet. The four metrics are the
   usual ones: posts, burst time, tone difference
   (positive words minus negative words, Tohoku
   University dictionary, see js/dashboard-model.js)
   and night posts (0h up to 6h). Burst time is
   the existing definition — a run of three or
   more posts over all the records, each within
   thirty minutes of the one before, first post
   to last — counted whole in the stretch its
   start falls in, even when it crosses into the
   next stretch; a burst starting in a stretch
   that is not used (not whole, or beyond the
   maximum) belongs to no figure shown, and chains
   are read over all the records, so one is never
   cut at a stretch edge. Display-test dummies
   timestamped exactly 00:00:00.000Z are excluded,
   as in the topics ranking, and they do not start
   the records either. The recent stretch still
   shows what records there are, which may itself
   be short when the records start inside it. The
   wording only ever says how it looks — more,
   less, about the same — never a judgment of
   feelings or health, and the one headline rests
   on the post count alone. */
  var COMPARE_LENGTHS = {
    "24h":24 * 3600000,
    "7d":7 * 24 * 3600000,
    "30d":30 * 24 * 3600000
  };
  /* how many past stretches 「普段」 may line up,
     by kind: 28 days of days, 4 weeks of weeks,
     3 stretches of 30 days */
  var COMPARE_MAX_PERIODS = { "24h":28, "7d":4, "30d":3 };
  /* how the recent stretch looks against 「普段」:
     only past a small band — one post, five burst
     minutes, one tone word, one night post, or a
     fifth of the median's absolute value, whichever
     is larger — does it read as more or less, so a
     near-usual stretch is not talked up either way */
  function compareTrend(recent, usual, minBand){
    if (usual === null || usual === undefined)
      return null;
    var band = Math.max(minBand, Math.abs(usual) / 5);
    if (recent > usual + band) return "more";
    if (recent < usual - band) return "less";
    return "about";
  }
  function compareFmtDateTime(d){
    function pad(n){ return (n < 10 ? "0" : "") + n; }
    return dashFmtDate(d) + " " + pad(d.getHours()) +
      ":" + pad(d.getMinutes());
  }
  /* the median of a list of per-stretch values: the
     middle one, or the mean of the middle two when
     the count is even (so .5 values can stand) */
  function compareMedian(values){
    var sorted = values.slice().sort(function(a, b){
      return a - b;
    });
    var mid = Math.floor(sorted.length / 2);
    return sorted.length % 2
      ? sorted[mid]
      : (sorted[mid - 1] + sorted[mid]) / 2;
  }
  /* one comparison: the recent stretch (now-L, now]
     against 「普段」, the per-metric median over the
     whole past stretches of the same length lined
     up right before it. entries are dated memos
     with their polarity counts ({d, pos, neg}); a
     date string is accepted too, so the model can
     be exercised on its own */
  function recentCompareModel(entries, now, kind){
    if (!COMPARE_LENGTHS[kind]) kind = "24h";
    var lengthMs = COMPARE_LENGTHS[kind];
    var maxPeriods = COMPARE_MAX_PERIODS[kind];
    var nowDate = now ? new Date(now) : new Date();
    var nowMs = nowDate.getTime();
    var recentStart = new Date(nowMs - lengthMs);
    var eligible = [];
    (entries || []).forEach(function(e){
      if (!e) return;
      var d = e.d ? new Date(e.d) : new Date(e.date);
      if (isNaN(d.getTime()) || d > nowDate) return;
      /* exactly 00:00:00.000Z: a display-test dummy,
         never counted and never the records' start */
      if (d.getTime() % 86400000 === 0) return;
      eligible.push({ d:d, pos:e.pos || 0, neg:e.neg || 0 });
    });
    eligible.sort(function(a, b){ return a.d - b.d; });
    var first = eligible.length ? eligible[0].d : null;
    /* the past stretches that stand whole behind the
       records: stretch k (k = 1, 2, ...) is
       (now-(k+1)L, now-kL] and is used only when the
       first record is at or before its start. The
       starts only get earlier as k grows, so the
       used stretches are k = 1..n for some n, capped
       at the kind's maximum */
    var n = 0;
    while (n < maxPeriods && first &&
           first.getTime() <= nowMs - (n + 2) * lengthMs)
      n++;
    function emptyValues(){
      return { posts:0, burstMs:0, toneDiff:0,
               pos:0, neg:0, night:0 };
    }
    /* values per stretch: index 0 is the recent
       stretch, 1..maxPeriods the past ones. Past
       stretches past n are still tallied so a post
       or burst starting there lands in its own
       stretch and nowhere shown, never in a used
       one; only 1..n feed the median */
    var periods = [];
    for (var i = 0; i <= maxPeriods; i++)
      periods.push(emptyValues());
    /* the stretch a moment falls in: exactly on a
       boundary is the older stretch, exactly at now
       the recent one, anything before the oldest
       stretch lined up is none of them */
    function stretchOf(d){
      var k = Math.floor((nowMs - d.getTime()) / lengthMs);
      return k <= maxPeriods ? periods[k] : null;
    }
    eligible.forEach(function(e){
      var values = stretchOf(e.d);
      if (!values) return;
      values.posts++;
      values.pos += e.pos;
      values.neg += e.neg;
      if (e.d.getHours() < 6) values.night++;
    });
    /* bursts over all the records, counted whole in
       the stretch they started in, crossing a
       boundary without being cut */
    var chain = [];
    function closeChain(){
      if (chain.length >= 3){
        var values = stretchOf(chain[0].d);
        if (values)
          values.burstMs +=
            chain[chain.length - 1].d - chain[0].d;
      }
      chain = [];
    }
    eligible.forEach(function(e, idx){
      if (idx > 0 && e.d - eligible[idx - 1].d > 30 * 60000)
        closeChain();
      chain.push(e);
    });
    closeChain();
    periods.forEach(function(values){
      values.toneDiff = values.pos - values.neg;
    });
    var recentValues = periods[0];
    /* 「普段」: each metric's median over the n whole
       past stretches, on its own — the tone median
       is the median of the per-stretch differences,
       not a difference of medians. With no whole
       past stretch there is no 「普段」 at all */
    var usualValues = null;
    if (n > 0){
      var used = periods.slice(1, n + 1);
      usualValues = {
        posts:compareMedian(used.map(function(v){
          return v.posts; })),
        burstMs:compareMedian(used.map(function(v){
          return v.burstMs; })),
        toneDiff:compareMedian(used.map(function(v){
          return v.toneDiff; })),
        night:compareMedian(used.map(function(v){
          return v.night; }))
      };
    }
    return {
      kind:kind, lengthMs:lengthMs,
      maxPeriods:maxPeriods, now:nowDate, first:first,
      /* fewer whole past stretches than the maximum:
         the card says so, with the records' start */
      short:n < maxPeriods,
      current:{
        start:recentStart, end:nowDate,
        values:recentValues,
        /* the records start inside the recent stretch
           (or there are none yet): only what records
           there are is shown, never zeros before them
           dressed up as a full stretch */
        short:!first || first > recentStart
      },
      usual:{
        /* the span the used past stretches cover,
           (now-(n+1)L, now-L]; with none used, just
           the recent stretch's start, covering nothing */
        start:new Date(nowMs - (n + 1) * lengthMs),
        end:recentStart,
        values:usualValues,
        count:n, maxCount:maxPeriods,
        short:n < maxPeriods
      },
      trends:{
        posts:compareTrend(recentValues.posts,
          usualValues && usualValues.posts, 1),
        burst:compareTrend(recentValues.burstMs,
          usualValues && usualValues.burstMs,
          5 * 60000),
        tone:compareTrend(recentValues.toneDiff,
          usualValues && usualValues.toneDiff, 1),
        night:compareTrend(recentValues.night,
          usualValues && usualValues.night, 1)
      }
    };
  }
  /* the comparison card's one SVG picture, the same
     horizontal bars as the trial: blue for the recent
     stretch, grey for 「普段」 (a dash and no bar where
     no complete past stretch exists yet), each metric
     scaled to the larger of its two values, and the
     tone difference growing out of the centre */
  function compareBarsSvg(rows, title, curLabel, usualLabel){
    var X0 = 8, X1 = 472, headerH = 30, rowH = 64;
    var H = headerH + rows.length * rowH + 6;
    var svg = '<svg class="dash-svg compare-svg" viewBox="0 0 480 ' +
      H + '" role="img" aria-label="' + dashEscape(title) + '">';
    svg += '<circle cx="' + (X0 + 6) + '" cy="14" r="6" ' +
      'fill="#5b8cc0"/><text class="compare-legend-label" x="' +
      (X0 + 18) + '" y="19" font-size="13" fill="#3d4a56">' +
      dashEscape(curLabel) + "</text>" +
      '<circle cx="156" cy="14" r="6" fill="#b9c6cc"/>' +
      '<text class="compare-legend-label" x="168" y="19" ' +
      'font-size="13" fill="#8494a0">' +
      dashEscape(usualLabel) + "</text>";
    rows.forEach(function(r, i){
      var y = headerH + i * rowH;
      svg += '<g data-compare-row="' + r.key + '">' +
        '<text class="compare-label" x="' + X0 + '" y="' +
        (y + 18) + '" font-size="15" font-weight="700" ' +
        'fill="#3d4a56">' + dashEscape(r.label) +
        (r.sub ? ' <tspan font-size="11.5" font-weight="400" ' +
          'fill="#8494a0">' + dashEscape(r.sub) + "</tspan>" : "") +
        "</text>" +
        '<text class="compare-recent" x="368" y="' + (y + 19) +
        '" font-size="17" font-weight="700" text-anchor="end" ' +
        'fill="#477fb5">' + dashEscape(r.recentText) + "</text>" +
        '<text class="compare-usual" x="' + X1 + '" y="' +
        (y + 19) + '" font-size="15" text-anchor="end" ' +
        'fill="#8494a0">' + dashEscape(r.usualText) + "</text>";
      var barYs = [y + 28, y + 43], barH = 10, trackW = X1 - X0;
      var vals = [r.recent, r.usual];
      barYs.forEach(function(barY, bi){
        svg += '<rect class="compare-track" x="' + X0 + '" y="' +
          barY + '" width="' + trackW + '" height="' + barH +
          '" rx="5" fill="#e1eaee"/>';
        var v = vals[bi];
        if (v === null || v === undefined || !v) return;
        var fill = bi === 1 ? "#b9c6cc" : "#5b8cc0";
        var cls = bi === 1 ? "compare-bar-usual"
                           : "compare-bar-recent";
        if (r.diff){
          var maxAbs = Math.max(
            r.recent === null ? 0 : Math.abs(r.recent),
            r.usual === null || r.usual === undefined
              ? 0 : Math.abs(r.usual), 1);
          var cx = (X0 + X1) / 2;
          var w = Math.max(8, Math.abs(v) / maxAbs * trackW / 2);
          svg += '<rect class="' + cls + '" x="' +
            dashR(v > 0 ? cx : cx - w) + '" y="' + barY +
            '" width="' + dashR(w) + '" height="' + barH +
            '" rx="5" fill="' + fill + '"/>';
        } else {
          var maxV = Math.max(r.recent || 0,
            r.usual === null || r.usual === undefined
              ? 0 : r.usual, .0001);
          svg += '<rect class="' + cls + '" x="' + X0 +
            '" y="' + barY + '" width="' +
            dashR(Math.max(8, v / maxV * trackW)) +
            '" height="' + barH + '" rx="5" fill="' + fill + '"/>';
        }
      });
      if (r.diff)
        svg += '<line x1="' + (X0 + X1) / 2 + '" y1="' +
          (barYs[0] - 2) + '" x2="' + (X0 + X1) / 2 + '" y2="' +
          (barYs[1] + barH + 2) + '" stroke="#c3d0d6" ' +
          'stroke-width="1.5"/>';
      svg += "</g>";
    });
    return svg + "</svg>";
  }
  /* the comparison card, in the graphs' section
     shape: heading with its i note and copy icon at
     the right end, the flat panel under it — the
     recent stretch's date-and-time range and what
     「普段」 rests on, a headline from the post count
     alone, the horizontal bars, and the note naming
     any shortage — and the polarity source under
     that. The definition is in the i note only on
     screen; the copied picture carries this card's
     own definition (data-credit-kind, see
     js/share-image.js) */
  function recentCompareSectionHtml(m){
    var lengthLabel = t("compareTab" + m.kind);
    var curLabel = t("dashCompareRecentCol", lengthLabel);
    var usualLabel = t("dashCompareUsualCol");
    var title = t("dashCompareTitle", lengthLabel);
    var cur = m.current.values, usual = m.usual.values;
    var rows = [
      { key:"posts", label:t("dashComparePosts"), sub:"",
        recent:cur.posts, usual:usual ? usual.posts : null,
        recentText:t("dashCompareCount", cur.posts),
        usualText:usual
          ? t("dashCompareCount", usual.posts) : "—" },
      { key:"burst", label:t("dashCompareBurst"),
        sub:t("dashCompareBurstSub"),
        recent:cur.burstMs, usual:usual ? usual.burstMs : null,
        recentText:dashBurstTotalText(cur.burstMs),
        /* a median can land between whole minutes;
           rounded to the nearest minute, as the
           daily average is, a true zero staying zero */
        usualText:usual
          ? dashBurstAvgText(usual.burstMs) : "—" },
      { key:"tone", label:t("dashCompareTone"),
        sub:t("dashCompareToneSub"), diff:true,
        recent:cur.toneDiff, usual:usual ? usual.toneDiff : null,
        recentText:t("dashCompareDiff", cur.toneDiff),
        usualText:usual
          ? t("dashCompareDiff", usual.toneDiff) : "—" },
      { key:"night", label:t("dashCompareNight"),
        sub:t("dashCompareNightSub"),
        recent:cur.night, usual:usual ? usual.night : null,
        recentText:t("dashCompareCount", cur.night),
        usualText:usual
          ? t("dashCompareCount", usual.night) : "—" }
    ];
    var headline = !usual
        ? t("dashCompareHeadlineNone", curLabel)
      : m.trends.posts === "more"
        ? t("dashCompareHeadlineMore", usualLabel)
      : m.trends.posts === "less"
        ? t("dashCompareHeadlineLess", usualLabel)
      : t("dashCompareHeadlineAbout", usualLabel);
    var note = !m.first
        ? t("dashCompareNoteNoRecords")
      : m.usual.count === 0
        ? (m.current.short
            ? t("dashCompareNoteShort",
                compareFmtDateTime(m.first), curLabel)
            : t("dashCompareNoteUsualShort",
                compareFmtDateTime(m.first), curLabel))
      : m.usual.short
        ? t("dashCompareNotePartial",
            compareFmtDateTime(m.first),
            m.usual.count, m.usual.maxCount)
      : t("dashCompareNoteFull",
          m.usual.count, m.usual.maxCount);
    return '<div class="dash-sec dash-sec-today ' +
      'dash-sec-period" data-compare-card="' + m.kind +
      '" data-credit-kind="' + m.kind + '">' +
      dashHead("compare" + m.kind, title,
        t("dashCompareInfo", curLabel, m.maxPeriods),
        "compare-" + m.kind) +
      '<div class="dash-panel dash-panel-today">' +
      '<p class="today-summary">' + dashEscape(
        t("dashCompareSummary", curLabel,
          compareFmtDateTime(m.current.start) + "–" +
          compareFmtDateTime(m.current.end),
          m.usual.count)) + "</p>" +
      '<p class="dash-readout today-headline">' +
      dashEscape(headline) + "</p>" +
      compareBarsSvg(rows, title, curLabel, usualLabel) +
      '<p class="today-note">' + dashEscape(note) + "</p>" +
      "</div>" +
      dashCredit("dashPolarityCredit") +
      "</div>";
  }
