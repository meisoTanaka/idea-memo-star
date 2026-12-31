"use strict";
/* グラフの描画と切り替え */
  /* how one morphing value travels: point lists, colours
     and dot geometry ride the eased progress (which
     overshoots a little at the end); axis labels name
     the new period from the first frame — like the
     heading, legend and readout, which update at once —
     and only their opacity travels (the middle label
     fading in or out), so the axis never lags a period
     behind the button that was tapped */
  function dashInterpValue(type, from, to, e, t){
    if (type === "text"){
      return {
        text:to.text,
        opacity:Math.max(0, Math.min(1,
          from.opacity + (to.opacity - from.opacity) * t))
      };
    }
    if (type === "path")
      return from.map(function(p, i){
        return [p[0] + (to[i][0] - p[0]) * e,
          p[1] + (to[i][1] - p[1]) * e];
      });
    return from.map(function(v, i){ return v + (to[i] - v) * e; });
  }
  function cancelDashAnim(){
    if (dashAnimState){
      if (dashAnimState.raf)
        cancelAnimationFrame(dashAnimState.raf);
      if (dashAnimState.timer)
        clearTimeout(dashAnimState.timer);
    }
    dashAnimState = null;
  }
  /* where the running morph has got to, by item key, so a
     second period tap mid-flight starts from the shapes
     as they stand instead of snapping back */
  function dashAnimSnapshot(){
    if (!dashAnimState) return null;
    var state = dashAnimState, map = {};
    state.items.forEach(function(it){
      map[it.key] = dashInterpValue(it.type, it.from, it.to,
        state.e, state.t);
    });
    return map;
  }
  function startDashAnim(items){
    if (!items.length) return;
    /* the markup is drawn at the morph's starting values,
       so skipping the morph must still land on the final
       ones — with reduced motion the pictures used to
       stay drawn for the previous period while the
       heading and counts already showed the new one */
    if (window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches){
      items.forEach(function(it){
        if (it.el) it.apply(it.el, it.to);
      });
      return;
    }
    var state = { items:items, t:0, e:0, raf:0, timer:0 };
    dashAnimState = state;
    function applyAll(){
      items.forEach(function(it){
        if (it.el) it.apply(it.el,
          dashInterpValue(it.type, it.from, it.to, state.e, state.t));
      });
    }
    applyAll();
    var start = null, dur = 780;
    function frame(ts){
      if (dashAnimState !== state) return;
      if (start === null) start = ts;
      var t = Math.min(1, (ts - start) / dur);
      /* ease-out with a slight overshoot: the pictures
         stretch a touch past their new shape, then settle */
      var s = 1.2, q = t - 1;
      state.t = t;
      state.e = 1 + (s + 1) * q * q * q + s * q * q;
      applyAll();
      if (t < 1) state.raf = requestAnimationFrame(frame);
      else {
        clearTimeout(state.timer);
        dashAnimState = null;
      }
    }
    state.raf = requestAnimationFrame(frame);
    /* a morph whose frames stop arriving (the tab hidden
       mid-switch, a stalled frame) must not leave the
       pictures drawn for the old period: settle on the
       final values by timer as well */
    state.timer = setTimeout(function(){
      if (dashAnimState !== state) return;
      state.t = 1;
      state.e = 1;
      applyAll();
      dashAnimState = null;
    }, dur + 350);
  }
  function renderDashboard(animate){
    var body = el("dashBody");
    /* the topics section's edit draft survives the body
       being rebuilt, whichever tab is showing; a tapped
       topic word's posts leave the DOM with the rebuild */
    if (typeof topicCaptureDraft === "function"){
      if (topicSkipDraftCapture) topicSkipDraftCapture = false;
      else topicCaptureDraft();
    }
    if (typeof clearTopicPosts === "function")
      clearTopicPosts();
    /* the sections of the tab showing, when there is
       nothing to draw yet: the star tab still names
       its three graphs, and the stream tab still
       carries the topics section under it */
    function emptySecs(message){
      var heads = {
        wave:[["wave", t("dashWave"), t("dashWaveInfo")]],
        star:[["hours", t("dashHours"), t("dashHoursInfo")],
              ["burst", t("dashBurst"), t("dashBurstInfo")],
              ["burstBar", t("dashBurstBarTitle"),
               t("dashBurstBarInfo")]],
        stream:[["genre", t("dashGenre"), t("dashGenreInfo")]]
      }[dashView];
      var html = heads.map(function(head){
        return '<div class="dash-sec">' +
          dashHead(head[0], head[1], head[2]) +
          '<p class="dash-empty">' + dashEscape(message) +
          "</p></div>";
      }).join("");
      if (dashView === "stream" &&
          typeof topicsSectionHtml === "function")
        html += topicsSectionHtml();
      return html;
    }
    var total = (typeof memos !== "undefined" && memos)
      ? memos.length : 0;
    if (!total){
      cancelDashAnim();
      dashCurrentModel = null;
      el("dashPeriod").hidden = true;
      body.innerHTML = emptySecs(t("dashEmpty"));
      if (typeof topicsAfterRender === "function")
        topicsAfterRender();
      return;
    }
    var kindCounts = {}, covered = 0, dated = [];
    KIND_ORDER.forEach(function(k){ kindCounts[k] = 0; });
    memos.forEach(function(m){
      addMemoKindShares(kindCounts, m);
      var scan = scanPolarity(m.text);
      if (scan.pos + scan.neg > 0) covered++;
      var d = new Date(m.date);
      if (!isNaN(d.getTime()))
        dated.push({ d:d, m:m, pos:scan.pos, neg:scan.neg,
                     origin:memoOrigin(m), idx:dated.length });
    });
    /* overall kind shares, kept under the stream */
    var genreLegend = '<div class="genre-legend">';
    KIND_ORDER.forEach(function(k){
      genreLegend += '<div class="genre-row">' +
        '<span class="genre-dot" style="background:' +
        KINDS[k].color + '"></span><span class="g-name">' +
        dashEscape(STR.kindNames[k]) +
        '</span><span class="g-pct">' +
        (kindCounts[k] / total * 100).toFixed(1) +
        '%</span><span class="g-n">' +
        (Math.round(kindCounts[k] * 10) / 10) + "</span></div>";
    });
    genreLegend += "</div>";
    /* coverage as ten dots, always shown */
    var covPct = covered / total * 100;
    var covDots = "";
    for (var ci = 0; ci < 10; ci++)
      covDots += '<span class="cov-dot' +
        (ci < Math.round(covPct / 10) ? " on" : "") + '"></span>';
    var coverageLine = '<div class="cov-line">' +
      '<span class="cov-name">' + dashEscape(t("dashCoverage")) +
      '</span><span class="cov-dots" aria-hidden="true">' + covDots +
      "</span><b>" + covPct.toFixed(1) +
      '%</b><button type="button" class="dash-info-btn"' +
      ' aria-expanded="false" aria-controls="dashInfo-coverage"' +
      ' aria-label="' +
      dashEscape(t("dashInfoLabel", t("dashCoverage"))) +
      '">i</button><span class="cov-note-text">' +
      dashEscape(t("dashCoverageNote", covered, total)) +
      "</span></div>" +
      '<p class="dash-info" id="dashInfo-coverage" hidden>' +
      dashEscape(t("dashCoverageInfo")) + "</p>";
    if (!dated.length){
      cancelDashAnim();
      dashCurrentModel = null;
      el("dashPeriod").hidden = true;
      if (dashView === "stream"){
        body.innerHTML = '<div class="dash-sec">' +
          dashHead("genre", t("dashGenre"), t("dashGenreInfo")) +
          genreLegend + coverageLine +
          dashCredit("dashGenreCredit") + "</div>" +
          (typeof topicsSectionHtml === "function"
            ? topicsSectionHtml() : "");
      } else {
        body.innerHTML = emptySecs(t("dashNoDated"));
      }
      if (typeof topicsAfterRender === "function")
        topicsAfterRender();
      return;
    }
    dated.sort(function(a, b){ return a.d - b.d; });
    var m = dashWindowModel(dated, dashPeriodDays, total, kindCounts);
    /* the window the pictures morph from: the one on
       screen, when this render is a period switch */
    var fromModel = (animate && dashCurrentModel &&
      dashCurrentModel.periodDays !== m.periodDays)
      ? dashCurrentModel : null;
    var snapshot = animate ? dashAnimSnapshot() : null;
    cancelDashAnim();
    var fm = fromModel || m;
    el("dashPeriod").hidden = false;
    syncDashPeriodButtons();
    /* an i note left open stays open across the switch */
    var openInfo = [];
    if (animate)
      Array.prototype.forEach.call(
        body.querySelectorAll(".dash-info:not([hidden])"),
        function(note){ openInfo.push(note.id); });
    /* every morphing element is tagged in the markup and
       registered here in the same order, with the value it
       starts from (returned, for the initial attributes)
       and the value it travels to */
    var animItems = [];
    function anim(key, type, from, to, apply){
      if (snapshot &&
          Object.prototype.hasOwnProperty.call(snapshot, key))
        from = snapshot[key];
      animItems.push({ key:key, type:type, from:from, to:to,
        apply:apply, el:null });
      return from;
    }
    function applyWavePath(elm, pts){
      elm.setAttribute("d", dashWavePathD(pts));
    }
    function applyClosedPath(elm, pts){
      elm.setAttribute("d", dashClosedPathD(pts));
    }
    function applyHillPath(elm, pts){
      elm.setAttribute("d", dashHillPathD(pts));
    }
    function applyFill(elm, rgb){
      elm.setAttribute("fill", dashRGB(rgb));
    }
    function applyCircle(elm, v){
      elm.setAttribute("cx", dashR(v[0]));
      elm.setAttribute("cy", dashR(v[1]));
      elm.setAttribute("r", dashR(Math.max(0, v[2])));
      elm.setAttribute("opacity",
        dashR(Math.max(0, Math.min(1, v[3]))));
    }
    function applyOpacity(elm, v){
      elm.setAttribute("opacity",
        dashR(Math.max(0, Math.min(1, v[0]))));
    }
    function applyText(elm, v){
      elm.textContent = v.text;
      elm.setAttribute("opacity", dashR(v.opacity));
    }
    function axisLabels(key, x0, x1, y, fill){
      function midDate(model){
        return new Date((model.windowStart.getTime() +
          model.lastDay.getTime()) / 2);
      }
      var specs = [
        ["start", x0, "start", fm.windowStart, m.windowStart, 1, 1],
        ["mid", (x0 + x1) / 2, "middle", midDate(fm), midDate(m),
          fm.spanDays > 60 ? 1 : 0, m.spanDays > 60 ? 1 : 0],
        ["end", x1, "end", fm.lastDay, m.lastDay, 1, 1]
      ];
      var h = "";
      specs.forEach(function(spec){
        var from = anim(key + ":" + spec[0], "text",
          { text:dashFmtDate(spec[3]), opacity:spec[5] },
          { text:dashFmtDate(spec[4]), opacity:spec[6] },
          applyText);
        h += '<text data-dash-anim x="' + dashR(spec[1]) +
          '" y="' + y + '" font-size="11.5" text-anchor="' +
          spec[2] + '" fill="' + fill + '" opacity="' +
          dashR(from.opacity) + '">' + dashEscape(from.text) +
          "</text>";
      });
      return h;
    }
    var plotW = DASH_X1 - DASH_X0;
    var html = '<p class="dash-summary">' + dashEscape(
      t("dashSummary", total,
        dashFmtDate(m.windowStart) + "–" + dashFmtDate(m.lastDay),
        m.shown.length)) + "</p>";

    var lastB = m.buckets[m.nB - 1];
    /* ---- 1. the wave: height is posts per day, colour
       is the tone, dots are each day's actual count ---- */
    if (dashView === "wave"){
    /* the weather for this window and region, fetched
       if missing (see js/weather.js) for the one
       correlation note under the wave — no weather
       line or legend is drawn, and the posting wave
       is on screen at once, fetch or no fetch */
    var weatherWin = weatherEnsure(m);
    var waveFrom = anim("wave", "path", dashWavePts(fm),
      dashWavePts(m), applyWavePath);
    var waveSvg = '<svg class="dash-svg" viewBox="0 0 ' + DASH_W +
      ' 168" role="img" aria-label="' +
      dashEscape(t("dashWave")) + '">' +
      '<defs><clipPath id="dashWaveClip"><path data-dash-anim d="' +
      dashWavePathD(waveFrom) +
      '"/></clipPath></defs><g clip-path="url(#dashWaveClip)">';
    for (var si = 0; si < DASH_GRID; si++){
      var su = (si + .5) / DASH_GRID;
      var toneFrom = anim("tone:" + si, "fill",
        dashToneRGB(fm, su), dashToneRGB(m, su), applyFill);
      waveSvg += '<rect data-dash-anim shape-rendering="crispEdges" x="' +
        dashR(DASH_X0 + si / DASH_GRID * plotW) + '" y="0"' +
        ' width="' + dashR(DASH_X0 + (si + 1) / DASH_GRID * plotW -
          dashR(DASH_X0 + si / DASH_GRID * plotW)) + '" height="' +
        DASH_WAVE_BASE + '" fill="' + dashRGB(toneFrom) + '"/>';
    }
    waveSvg += "</g>";
    var dayDates = {}, dayKeys = [];
    [fm, m].forEach(function(model){
      Object.keys(model.daily).forEach(function(key){
        if (!dayDates[key]){
          dayDates[key] = model.daily[key].date;
          dayKeys.push(key);
        }
      });
    });
    dayKeys.sort(function(a, b){ return dayDates[a] - dayDates[b]; });
    dayKeys.forEach(function(key){
      var date = dayDates[key];
      var from = anim("daily:" + key, "circle",
        dashDailyGeom(fm, date), dashDailyGeom(m, date),
        applyCircle);
      waveSvg += '<circle data-dash-anim ' + dashCircleAttrs(from) +
        ' fill="#5d7a89"/>';
    });
    waveSvg += axisLabels("waveLabel", DASH_X0, DASH_X1, 160,
      "#8d9ca8");
    m.buckets.forEach(function(b, i){
      waveSvg += dashTapRect(dashBucketLeft(m, i), 0,
        plotW / m.nB, DASH_WAVE_BASE, "dashWaveReadout",
        t("dashWaveReadout", dashBucketLabel(m, i),
          dashR(m.perDay[i]), b.count, b.pos, b.neg));
    });
    waveSvg += "</svg>";
    html += '<div class="dash-sec">' +
      dashHead("wave", t("dashWave"), t("dashWaveInfo"), "wave") +
      '<div class="dash-panel dash-panel-wave">' +
      waveSvg +
      '<p class="dash-readout" id="dashWaveReadout" ' +
      'aria-live="polite">' + dashEscape(
        t("dashPeak", dashFmtDate(m.peakDay), m.peakCount) + " ・ " +
        t("dashWaveReadout", dashBucketLabel(m, m.nB - 1),
          dashR(m.perDay[m.nB - 1]), lastB.count, lastB.pos,
          lastB.neg)) + "</p>" +
      '<div class="dash-legend dash-tone-legend">' +
      '<span class="dash-tone-bar" aria-hidden="true"></span>' +
      '<span class="dash-tone-labels"><span>' +
      dashEscape(t("dashNegMore")) + "</span><span>" +
      dashEscape(t("dashToneNeutral")) + "</span><span>" +
      dashEscape(t("dashPosMore")) + "</span></span>" +
      '<span class="dash-legend-item"><span class="dash-dot" ' +
      'style="background:#dfe5e7"></span>' +
      dashEscape(t("dashNoWords")) + "</span></div>" +
      weatherTendencyHtml(m, weatherWin, dated) +
      coverageLine + "</div>" +
      weatherCreditHtml(weatherWin) +
      dashCredit("dashPolarityCredit") +
      dashCredit("dashHoursCredit") + "</div>";
    }
    /* ---- 2. the star field: one dot per memo, date
       across, time of day down ---- */
    if (dashView === "star"){
    var starSvg = '<svg class="dash-svg" viewBox="0 0 ' + DASH_W +
      ' 212" role="img" aria-label="' +
      dashEscape(t("dashHours")) + '">' +
      '<defs><clipPath id="dashStarClip"><rect x="' + DASH_STAR_X0 +
      '" y="' + DASH_STAR_TOP + '" width="' +
      (DASH_STAR_X1 - DASH_STAR_X0) + '" height="' +
      (DASH_STAR_BOT - DASH_STAR_TOP) + '"/></clipPath></defs>' +
      '<rect x="' + DASH_STAR_X0 + '" y="' + DASH_STAR_TOP +
      '" width="' + (DASH_STAR_X1 - DASH_STAR_X0) + '" height="' +
      dashR(dashStarY(6) - DASH_STAR_TOP) +
      '" fill="#ffffff" opacity=".13" rx="6"/>' +
      '<text x="' + (DASH_STAR_X0 + 7) + '" y="' +
      (DASH_STAR_TOP + 14) +
      '" font-size="11.5" fill="#d7e0f5">' +
      dashEscape(t("dashNightBand")) + "</text>";
    [0, 6, 12, 18, 24].forEach(function(hr){
      starSvg += '<line x1="' + DASH_STAR_X0 + '" y1="' +
        dashR(dashStarY(hr)) +
        '" x2="' + DASH_STAR_X1 + '" y2="' + dashR(dashStarY(hr)) +
        '" stroke="#ffffff" stroke-width="1" opacity=".12"/>' +
        '<text x="' + (DASH_STAR_X0 - 6) + '" y="' +
        dashR(dashStarY(hr) + 3.5) + '" font-size="11" ' +
        'text-anchor="end" fill="#aebdd9">' + hr + "</text>";
    });
    /* the shape of the counts by hour, as a hill at the
       right edge (smoothed round the clock) */
    var hillFrom = anim("hill", "path", dashHillPts(fm),
      dashHillPts(m), applyHillPath);
    starSvg += '<path data-dash-anim d="' + dashHillPathD(hillFrom) +
      '" fill="#a8bce0" opacity=".45"/>';
    /* Mastodon is the main stream of posts, so its dots
       are the yellow stars; by-hand and unknown memos
       stay in muted blue-greys behind them */
    var originColors = { mastodon:"#ffd23f", manual:"#a9bde0",
                         unknown:"#8d9ab5" };
    starSvg += '<g clip-path="url(#dashStarClip)">';
    dated.forEach(function(e){
      var fromG = dashStarGeom(fm, e), toG = dashStarGeom(m, e);
      if (!fromG[3] && !toG[3]) return;
      var from = anim("star:" + e.idx, "circle", fromG, toG,
        applyCircle);
      starSvg += '<circle data-dash-anim ' + dashCircleAttrs(from) +
        ' fill="' + originColors[e.origin] + '"/>';
    });
    starSvg += "</g>";
    starSvg += axisLabels("starLabel", DASH_STAR_X0, DASH_STAR_X1,
      204, "#aebdd9");
    m.buckets.forEach(function(b, i){
      starSvg += dashTapRect(
        DASH_STAR_X0 + i / m.nB * (DASH_STAR_X1 - DASH_STAR_X0), 0,
        (DASH_STAR_X1 - DASH_STAR_X0) / m.nB, DASH_STAR_BOT,
        "dashStarReadout",
        t("dashStarReadout", dashBucketLabel(m, i), b.night,
          b.count));
    });
    starSvg += "</svg>";
    var originLabels = {
      mastodon:t("dashOriginMastodon"),
      manual:t("dashOriginManual"),
      unknown:t("dashOriginUnknown")
    };
    var starLegend = '<div class="dash-legend">';
    ["mastodon", "manual", "unknown"].forEach(function(origin){
      if (origin === "unknown" && !m.originTotals.unknown) return;
      starLegend += '<span class="dash-legend-item">' +
        '<span class="dash-dot" style="background:' +
        originColors[origin] + '"></span>' +
        dashEscape(originLabels[origin]) + " " +
        m.originTotals[origin] + "</span>";
    });
    starLegend += "</div>";
    html += '<div class="dash-sec">' +
      dashHead("hours", t("dashHours"), t("dashHoursInfo"), "star") +
      '<div class="dash-panel dash-panel-star">' + starSvg +
      '<p class="dash-readout" id="dashStarReadout" ' +
      'aria-live="polite">' + dashEscape(
        t("dashStarReadout",
          dashFmtDate(m.windowStart) + "–" + dashFmtDate(m.lastDay),
          m.nightTotal, m.shown.length) + " ・ " +
        t("dashStarReadout", dashBucketLabel(m, m.nB - 1),
          lastB.night, lastB.count)) + "</p>" + starLegend +
      "</div>" + dashCredit("dashHoursCredit") + "</div>";

    }
    /* ---- 3. the stream of kinds ---- */
    if (dashView === "stream"){
    var streamSvg = '<svg class="dash-svg" viewBox="0 0 ' + DASH_W +
      ' 168" role="img" aria-label="' +
      dashEscape(t("dashGenre")) + '">';
    KIND_ORDER.forEach(function(k, ki){
      var from = anim("band:" + k, "path", dashBandPts(fm, ki),
        dashBandPts(m, ki), applyClosedPath);
      streamSvg += '<path data-dash-anim d="' +
        dashClosedPathD(from) + '" fill="' + KINDS[k].color + '"/>';
    });
    /* quiet stretches wash out */
    for (var wi = 0; wi < DASH_GRID; wi++){
      var wu = (wi + .5) / DASH_GRID;
      var washFrom = anim("wash:" + wi, "opacity",
        [dashSample(fm.emptyVals, fm.nB, wu) * .55],
        [dashSample(m.emptyVals, m.nB, wu) * .55], applyOpacity);
      streamSvg += '<rect data-dash-anim shape-rendering="crispEdges" x="' +
        dashR(DASH_X0 + wi / DASH_GRID * plotW) + '" y="' +
        (DASH_STREAM_CENTER - DASH_STREAM_HALF) + '" width="' +
        dashR(DASH_X0 + (wi + 1) / DASH_GRID * plotW -
          dashR(DASH_X0 + wi / DASH_GRID * plotW)) + '" height="' +
        (DASH_STREAM_HALF * 2) + '" fill="#faf5ec" opacity="' +
        dashR(washFrom[0]) + '"/>';
    }
    streamSvg += axisLabels("streamLabel", DASH_X0, DASH_X1, 160,
      "#a08b74");
    m.buckets.forEach(function(b, i){
      var sum = 0;
      KIND_ORDER.forEach(function(k){ sum += m.smoothKinds[k][i]; });
      var ranked = KIND_ORDER.map(function(k){
        return { k:k, share:sum > 0
          ? m.smoothKinds[k][i] / sum : kindCounts[k] / total };
      }).sort(function(a, c){ return c.share - a.share; });
      var parts = ranked.slice(0, 3).filter(function(r){
        return r.share >= .05;
      }).map(function(r){
        return STR.kindNames[r.k] + " " +
          Math.round(r.share * 100) + "%";
      }).join(" ・ ");
      streamSvg += dashTapRect(dashBucketLeft(m, i),
        DASH_STREAM_CENTER - DASH_STREAM_HALF, plotW / m.nB,
        DASH_STREAM_HALF * 2, "dashStreamReadout",
        t("dashStreamReadout", dashBucketLabel(m, i), parts));
    });
    streamSvg += "</svg>";
    var topKind = KIND_ORDER.slice().sort(function(a, b){
      return m.shownKindCounts[b] - m.shownKindCounts[a];
    })[0];
    html += '<div class="dash-sec">' +
      dashHead("genre", t("dashGenre"), t("dashGenreInfo"), "stream") +
      '<div class="dash-panel dash-panel-stream">' + streamSvg +
      '<p class="dash-readout" id="dashStreamReadout" ' +
      'aria-live="polite">' + dashEscape(
        t("dashStreamReadout",
          dashFmtDate(m.windowStart) + "–" + dashFmtDate(m.lastDay),
          STR.kindNames[topKind] + " " +
          Math.round(m.shownKindCounts[topKind] /
            m.shown.length * 100) + "%")) +
      "</p></div>" + genreLegend +
      dashCredit("dashGenreCredit") + "</div>";
    /* the topics ranking under the stream, in its own
       section with its own period row; its dictionary
       loads lazily the first time this tab opens */
    if (typeof topicsSectionHtml === "function")
      html += topicsSectionHtml();
    }

    /* ---- 4. under the star field, the burst and gap
       bands: one row per day, the time of day across,
       yellow where posting ran in a burst (brighter
       the more posts), pale blue where neighbouring posts sit
       three hours or more apart, the small hours
       washed purple; then, as its own graph with its
       own heading and copy icon, the daily burst-total
       bars ---- */
    if (dashView === "star"){
    var pitch = dashBandRowPitch(m);
    var rowsH = pitch * m.periodDays;
    var inset = pitch >= 11 ? 2.5 : 1;
    function applyBandRect(elm, v){
      elm.setAttribute("x", dashR(v[0]));
      elm.setAttribute("y", dashR(v[1]));
      elm.setAttribute("width", dashR(Math.max(0, v[2])));
      elm.setAttribute("height", dashR(Math.max(0, v[3])));
      elm.setAttribute("opacity",
        dashR(Math.max(0, Math.min(1, v[4]))));
    }
    var burstSvg = '<svg class="dash-svg" viewBox="0 0 ' + DASH_W +
      ' ' + dashBandHeight(m) + '" role="img" aria-label="' +
      dashEscape(t("dashBurst")) + '">';
    /* the hour axis across the top */
    [0, 6, 12, 18, 24].forEach(function(hr){
      var hx = dashBandTimeX(hr / 24);
      burstSvg += '<text x="' + dashR(hx) + '" y="15" ' +
        'font-size="11.5" text-anchor="' +
        (hr === 0 ? "start" : hr === 24 ? "end" : "middle") +
        '" fill="#aebdd9">' + hr + "</text>";
    });
    /* each day's row, alternating a shade so the rows
       stay apart where they run thin */
    m.dailyBands.forEach(function(day, i){
      burstSvg += '<rect class="dash-band-row" x="' +
        DASH_BAND_X0 + '" y="' +
        dashR(dashBandRowY(m, i) + inset) + '" width="' +
        (DASH_BAND_X1 - DASH_BAND_X0) + '" height="' +
        dashR(pitch - inset * 2) + '" rx="' +
        dashR(Math.min(5, (pitch - inset * 2) / 2)) +
        '" fill="#ffffff" opacity="' +
        (i % 2 ? ".1" : ".05") + '"/>';
    });
    /* the small hours, 0–6, washed purple behind the
       bands so a band there still reads as itself */
    burstSvg += '<rect class="dash-band-night" x="' +
      DASH_BAND_X0 + '" y="' + DASH_BAND_TOP + '" width="' +
      dashR(dashBandTimeX(6 / 24) - DASH_BAND_X0) +
      '" height="' + rowsH + '" fill="#dceffa" opacity=".28"/>';
    [6, 12, 18].forEach(function(hr){
      var gx = dashBandTimeX(hr / 24);
      burstSvg += '<line x1="' + dashR(gx) + '" y1="' +
        DASH_BAND_TOP + '" x2="' + dashR(gx) + '" y2="' +
        (DASH_BAND_TOP + rowsH) +
        '" stroke="#ffffff" stroke-width="1" opacity=".16"/>';
    });
    /* the bands both windows know, gaps first so a
       burst always sits on top of the quiet around it */
    var segByKey = {}, segList = [];
    [fm, m].forEach(function(model){
      model.bandSegments.forEach(function(seg){
        if (!segByKey[seg.key]){
          segByKey[seg.key] = seg;
          segList.push(seg);
        }
      });
    });
    segList.sort(function(a, b){
      if (a.kind !== b.kind) return a.kind === "gap" ? -1 : 1;
      return a.segStart - b.segStart;
    });
    var nightOver = '<rect class="dash-band-night-over" x="' +
      DASH_BAND_X0 + '" y="' + DASH_BAND_TOP + '" width="' +
      dashR(dashBandTimeX(6 / 24) - DASH_BAND_X0) +
      '" height="' + rowsH + '" fill="#dceffa" opacity=".16"/>';
    var nightOverDone = false;
    segList.forEach(function(desc){
      /* the purple wash again over the green, under
         the blue, so the small hours stay visible
         where a long gap covers them */
      if (desc.kind === "burst" && !nightOverDone){
        burstSvg += nightOver;
        nightOverDone = true;
      }
      var from = anim("band:" + desc.key, "band",
        dashBandSegGeom(fm, desc), dashBandSegGeom(m, desc),
        applyBandRect);
      var isBurst = desc.kind === "burst";
      burstSvg += '<rect data-dash-anim class="dash-band-seg ' +
        (isBurst ? "dash-band-burst" : "dash-band-gap") +
        '" x="' + dashR(from[0]) + '" y="' + dashR(from[1]) +
        '" width="' + dashR(from[2]) + '" height="' +
        dashR(from[3]) + '" rx="' +
        dashR(Math.min(4, from[3] / 2)) + '" fill="' +
        (isBurst ? dashBandBurstColor(desc.count) : "#7fc4f0") +
        '"' + (isBurst ? "" : ' fill-opacity=".5"') +
        ' opacity="' + dashR(from[4]) + '"/>';
    });
    if (!nightOverDone) burstSvg += nightOver;
    /* dates down the left: every day in the week view,
       sparser where a label per row would crowd */
    var labelStep = m.periodDays <= 7 ? 1
      : m.periodDays <= 30 ? 5 : 10;
    var weekdays = t("dashWeekdays").split(",");
    m.dailyBands.forEach(function(day, i){
      if (i % labelStep !== 0 && i !== m.periodDays - 1) return;
      burstSvg += '<text x="' + (DASH_BAND_X0 - 6) + '" y="' +
        dashR(dashBandRowY(m, i) + pitch / 2 + 3.5) +
        '" font-size="' + (m.periodDays <= 7 ? 11 : 10.5) +
        '" text-anchor="end" fill="#aebdd9">' +
        dashEscape(dashFmtShort(day.date) +
          (m.periodDays <= 7
            ? t("dashWeekdayMark", weekdays[day.date.getDay()])
            : "")) + "</text>";
    });
    /* tapping a row puts that day's two numbers under
       the picture, and nothing else */
    function bandDayText(day){
      return t("dashBurstDay", dashFmtDate(day.date),
        day.longestBurst
          ? dashBandDurText(day.longestBurst.durMs) : null,
        day.longestGap
          ? dashBandDurText(day.longestGap.durMs) : null);
    }
    m.dailyBands.forEach(function(day, i){
      burstSvg += dashTapRect(0, dashBandRowY(m, i), DASH_W,
        pitch, "dashBurstReadout", bandDayText(day));
    });
    burstSvg += "</svg>";
    /* the window's two numbers, with when they ran so
       the band can be found in the picture */
    function bandRange(item){
      function clock(d){
        var mins = d.getMinutes();
        return d.getHours() + ":" +
          (mins < 10 ? "0" : "") + mins;
      }
      var sameDay = item.start.getFullYear() ===
          item.end.getFullYear() &&
        item.start.getMonth() === item.end.getMonth() &&
        item.start.getDate() === item.end.getDate();
      return dashFmtShort(item.start) + " " + clock(item.start) +
        "–" + (sameDay ? "" : dashFmtShort(item.end) + " ") +
        clock(item.end);
    }
    var burstStat = t("dashLongestBurst",
      m.longestBurst ? dashBandDurText(m.longestBurst.durMs) : null,
      m.longestBurst ? bandRange(m.longestBurst) : null);
    var gapStat = t("dashLongestGap",
      m.longestGap ? dashBandDurText(m.longestGap.durMs) : null,
      m.longestGap ? bandRange(m.longestGap) : null);
    /* ---- 4b. each day's total burst time as one
       orange bar, the weekly average as a blue line
       with its number, and a grey dot where a day had
       posts but no burst ---- */
    function applyBarLine(elm, v){
      elm.setAttribute("x1", dashR(v[0]));
      elm.setAttribute("y1", dashR(v[1]));
      elm.setAttribute("x2", dashR(v[2]));
      elm.setAttribute("y2", dashR(v[1]));
      elm.setAttribute("opacity",
        dashR(Math.max(0, Math.min(1, v[3]))));
    }
    function applyBarLabel(elm, v){
      elm.setAttribute("x", dashR(v[0]));
      elm.setAttribute("y", dashR(v[1]));
      elm.setAttribute("opacity",
        dashR(Math.max(0, Math.min(1, v[2]))));
    }
    var barSvg = '<svg class="dash-svg dash-burst-bar-svg" ' +
      'viewBox="0 0 ' + DASH_W + ' ' + DASH_BAR_H +
      '" role="img" aria-label="' +
      dashEscape(t("dashBurstBarTitle")) + '">';
    /* the scale's top and middle, labelled in the
       gutter the band dates use */
    [m.burstBarScaleMs, m.burstBarScaleMs / 2].forEach(
      function(ms){
        var gy = dashBarY(m, ms);
        barSvg += '<line x1="' + DASH_BAR_X0 + '" y1="' +
          dashR(gy) + '" x2="' + DASH_BAR_X1 + '" y2="' +
          dashR(gy) + '" stroke="#ffffff" stroke-width="1" ' +
          'opacity=".18"/>' +
          '<text x="' + (DASH_BAR_X0 - 6) + '" y="' +
          dashR(gy + 3.5) + '" font-size="10.5" ' +
          'text-anchor="end" fill="#aebdd9">' +
          dashEscape(dashBurstTotalText(ms)) + "</text>";
      });
    barSvg += '<line x1="' + DASH_BAR_X0 + '" y1="' +
      DASH_BAR_BASE + '" x2="' + DASH_BAR_X1 + '" y2="' +
      DASH_BAR_BASE + '" stroke="#8fa3c4" stroke-width="1.5"/>' +
      '<text x="' + (DASH_BAR_X0 - 6) + '" y="' +
      (DASH_BAR_BASE + 3.5) + '" font-size="10.5" ' +
      'text-anchor="end" fill="#aebdd9">0</text>';
    /* the days both windows know, so bars and grey
       dots travel to their new slots as the period
       changes, fading out as they leave the window */
    var barDayByKey = {}, barDayList = [];
    [fm, m].forEach(function(model){
      model.burstDays.forEach(function(day){
        var key = day.date.getTime();
        if (!barDayByKey[key]){
          barDayByKey[key] = day;
          barDayList.push(day);
        }
      });
    });
    barDayList.sort(function(a, b){ return a.date - b.date; });
    barDayList.forEach(function(day){
      var from = anim("bar:" + day.date.getTime(), "band",
        dashBarGeom(fm, day.date), dashBarGeom(m, day.date),
        applyBandRect);
      barSvg += '<rect data-dash-anim class="dash-bar" x="' +
        dashR(from[0]) + '" y="' + dashR(from[1]) +
        '" width="' + dashR(from[2]) + '" height="' +
        dashR(from[3]) + '" rx="' +
        dashR(Math.min(3, from[2] / 2)) +
        '" fill="#f2a65a" opacity="' + dashR(from[4]) + '"/>';
    });
    barDayList.forEach(function(day){
      var from = anim("barZero:" + day.date.getTime(), "circle",
        dashBarZeroGeom(fm, day.date),
        dashBarZeroGeom(m, day.date), applyCircle);
      barSvg += '<circle data-dash-anim class="dash-bar-zero" ' +
        dashCircleAttrs(from) + ' fill="#c3cede"/>';
    });
    /* the weekly averages, keyed by each week's last
       day (the weeks count back from the latest day
       in every window, so they keep their identity);
       the number names the new period from the first
       frame, like the axis labels */
    var barWeekByKey = {}, barWeekList = [];
    [fm, m].forEach(function(model){
      model.burstWeeks.forEach(function(week){
        var key = week.endDate.getTime();
        if (!barWeekByKey[key]){
          barWeekByKey[key] = week;
          barWeekList.push(week);
        }
      });
    });
    barWeekList.sort(function(a, b){
      return a.endDate - b.endDate;
    });
    barWeekList.forEach(function(week){
      var from = anim("barWeek:" + week.endDate.getTime(),
        "barLine", dashBarWeekGeom(fm, week.endDate),
        dashBarWeekGeom(m, week.endDate), applyBarLine);
      barSvg += '<line data-dash-anim class="dash-bar-week" ' +
        'x1="' + dashR(from[0]) + '" y1="' + dashR(from[1]) +
        '" x2="' + dashR(from[2]) + '" y2="' + dashR(from[1]) +
        '" stroke="#7fc4f0" stroke-width="2.5" ' +
        'stroke-linecap="round" opacity="' +
        dashR(from[3]) + '"/>';
    });
    var weekLabelSize = m.periodDays <= 7 ? 11.5
      : m.periodDays <= 30 ? 10.5 : 9;
    barWeekList.forEach(function(week){
      var shownWeek = dashBarWeekEntry(m, week.endDate) || week;
      var from = anim("barWeekLabel:" + week.endDate.getTime(),
        "barLabel", dashBarWeekLabelGeom(fm, week.endDate),
        dashBarWeekLabelGeom(m, week.endDate), applyBarLabel);
      barSvg += '<text data-dash-anim ' +
        'class="dash-bar-week-label" x="' + dashR(from[0]) +
        '" y="' + dashR(from[1]) + '" font-size="' +
        weekLabelSize + '" font-weight="700" ' +
        'text-anchor="middle" fill="#7fc4f0" ' +
        'stroke="#3a4c70" stroke-width="3" ' +
        'paint-order="stroke" opacity="' + dashR(from[2]) +
        '">' + dashEscape(dashBurstAvgText(shownWeek.avgMs)) +
        "</text>";
    });
    /* dates under the bars, as sparse as the band rows */
    var barSlot = dashBarSlotW(m);
    m.burstDays.forEach(function(day, i){
      if (i % labelStep !== 0 && i !== m.periodDays - 1) return;
      barSvg += '<text x="' +
        dashR(DASH_BAR_X0 + (i + .5) * barSlot) + '" y="' +
        (DASH_BAR_BASE + 18) + '" font-size="' +
        (m.periodDays <= 7 ? 11 : 10.5) +
        '" text-anchor="middle" fill="#aebdd9">' +
        dashEscape(dashFmtShort(day.date) +
          (m.periodDays <= 7
            ? t("dashWeekdayMark", weekdays[day.date.getDay()])
            : "")) + "</text>";
    });
    /* tapping a bar puts that day's burst total, burst
       count and post count under the picture */
    function barDayText(day){
      return t("dashBurstBarDay", dashFmtDate(day.date),
        dashBurstTotalText(day.totalMs), day.burstCount,
        day.postCount);
    }
    m.burstDays.forEach(function(day, i){
      barSvg += dashTapRect(DASH_BAR_X0 + i * barSlot,
        DASH_BAR_TOP - 8, barSlot,
        DASH_BAR_BASE - DASH_BAR_TOP + 8,
        "dashBurstBarReadout", barDayText(day));
    });
    barSvg += "</svg>";
    var barStat = t("dashBurstBarStats",
      dashBurstTotalText(m.burstTotalMs),
      dashBurstAvgText(m.burstTotalMs / m.periodDays));
    html += '<div class="dash-sec">' +
      dashHead("burst", t("dashBurst"), t("dashBurstInfo"),
        "burst") +
      '<div class="dash-panel dash-panel-burst">' + burstSvg +
      '<div class="dash-burst-stats">' +
      '<p class="dash-stat-line dash-copy-line">' +
      '<span class="dash-swatch dash-swatch-band ' +
      'dash-swatch-burst"></span><span>' +
      dashEscape(burstStat) + "</span></p>" +
      '<p class="dash-stat-line dash-copy-line">' +
      '<span class="dash-swatch dash-swatch-band ' +
      'dash-swatch-gap"></span><span>' +
      dashEscape(gapStat) + "</span></p></div>" +
      '<p class="dash-readout" id="dashBurstReadout" ' +
      'aria-live="polite">' +
      dashEscape(bandDayText(
        m.dailyBands[m.dailyBands.length - 1])) + "</p>" +
      '<div class="dash-legend">' +
      '<span class="dash-legend-item">' +
      '<span class="dash-swatch dash-swatch-scale">' +
      '<span style="background:#ffeaa8"></span>' +
      '<span style="background:#ffdf74"></span>' +
      '<span style="background:#ffd23f"></span></span>' +
      dashEscape(t("dashLegendBurstBand")) + "</span>" +
      '<span class="dash-legend-item">' +
      '<span class="dash-swatch dash-swatch-band ' +
      'dash-swatch-gap"></span>' +
      dashEscape(t("dashLegendGapBand")) + "</span>" +
      '<span class="dash-legend-item">' +
      '<span class="dash-swatch dash-swatch-band ' +
      'dash-swatch-night"></span>' +
      dashEscape(t("dashLegendNightBand")) + "</span></div>" +
      "</div>" + dashCredit("dashHoursCredit") + "</div>";
    html += '<div class="dash-sec">' +
      dashHead("burstBar", t("dashBurstBarTitle"),
        t("dashBurstBarInfo"), "burst-bar") +
      '<div class="dash-panel dash-panel-burst">' + barSvg +
      '<div class="dash-burst-stats dash-bar-stats">' +
      '<p class="dash-stat-line dash-copy-line">' +
      '<span class="dash-swatch dash-swatch-bar"></span><span>' +
      dashEscape(barStat) + "</span></p></div>" +
      '<p class="dash-readout" id="dashBurstBarReadout" ' +
      'aria-live="polite">' +
      dashEscape(barDayText(
        m.burstDays[m.burstDays.length - 1])) + "</p>" +
      '<div class="dash-legend dash-bar-legend">' +
      '<span class="dash-legend-item">' +
      '<span class="dash-swatch dash-swatch-bar"></span>' +
      dashEscape(t("dashLegendBurstBar")) + "</span>" +
      '<span class="dash-legend-item">' +
      '<span class="dash-swatch dash-swatch-line"></span>' +
      dashEscape(t("dashLegendWeekAvg")) + "</span>" +
      '<span class="dash-legend-item">' +
      '<span class="dash-swatch dash-swatch-zero"></span>' +
      dashEscape(t("dashLegendZeroDay")) + "</span></div>" +
      "</div>" + dashCredit("dashHoursCredit") + "</div>";
    }
    body.innerHTML = html;
    if (typeof topicsAfterRender === "function")
      topicsAfterRender();
    openInfo.forEach(function(id){
      var note = el(id);
      if (!note) return;
      note.hidden = false;
      var btn = body.querySelector(
        '[aria-controls="' + id + '"]');
      if (btn) btn.setAttribute("aria-expanded", "true");
    });
    var tagged = body.querySelectorAll("[data-dash-anim]");
    animItems.forEach(function(it, i){ it.el = tagged[i] || null; });
    dashCurrentModel = m;
    if (animate && (fromModel || snapshot))
      startDashAnim(animItems);
  }
  /* the pill's wording: it only ever opens the graphs,
     starting from the wave; switching between graphs is
     the tabs' job, inside the card */
  function syncDashBubble(){
    var bubble = el("dashBubble");
    if (!bubble) return;
    bubble.setAttribute("aria-expanded",
      dashIsOpen ? "true" : "false");
    el("dashBubbleLabel").textContent = t("dashBubble");
    bubble.setAttribute("aria-label", t("dashOpen"));
    bubble.title = bubble.getAttribute("aria-label");
  }
  /* the three graph tabs: labels in the current language,
     the cushion under the picture showing (data-view on
     the row drives it in CSS), aria-selected to match */
  function syncDashTabs(){
    var tabs = el("dashTabs");
    if (!tabs) return;
    tabs.setAttribute("aria-label", t("dashTabsLabel"));
    tabs.setAttribute("data-view", dashView);
    Array.prototype.forEach.call(
      tabs.querySelectorAll("[data-view]"), function(tab){
        var view = tab.getAttribute("data-view");
        tab.querySelector(".dash-tab-label").textContent =
          t("dashTab" + view.charAt(0).toUpperCase() + view.slice(1));
        tab.setAttribute("aria-selected",
          view === dashView ? "true" : "false");
      });
  }
  (function wireDashboard(){
    var stage = el("dashOverlay");
    var wrap = el("roomWrap");
    var room = el("roomSvg");
    var bubble = el("dashBubble");
    var tabs = el("dashTabs");
    var body = el("dashBody");
    /* Tapping the pill sends the room picture away
       downwards (CSS on .dash-open) and the negaposi wave
       rises in its place, starting from one week; the
       pill slips away with the room and the three tabs
       in the card switch between wave, star field
       (with the burst bands and daily-total bars under
       it) and stream (with the topics ranking under
       it). Closing brings
       the room — and
       the pill —
       back. Reduced motion gets each change at once,
       no travel. */
    var reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)");
    var closeTimer = null, switchTimer = null, switchInTimer = null;
    function cancelSwitch(){
      if (switchTimer){ clearTimeout(switchTimer); switchTimer = null; }
      if (switchInTimer){
        clearTimeout(switchInTimer); switchInTimer = null;
      }
      body.classList.remove("dash-switch-out", "dash-switch-in");
    }
    function openDash(){
      if (dashIsOpen) return;
      if (closeTimer){ clearTimeout(closeTimer); closeTimer = null; }
      cancelSwitch();
      if (typeof closeItemWhy === "function") closeItemWhy();
      dashIsOpen = true;
      dashView = "wave";
      weatherInvalidateReady();
      /* each opening starts from one week, as the wave
         does; the period chosen last time is not kept */
      dashPeriodDays = 7;
      renderDashboard();
      stage.hidden = false;
      stage.classList.remove("dash-leaving");
      wrap.classList.add("dash-open");
      room.inert = true;
      syncDashBubble();
      syncDashTabs();
      if (!reduced.matches){
        stage.classList.remove("dash-entering");
        void stage.offsetWidth;
        stage.classList.add("dash-entering");
      }
      el("dashClose").focus();
    }
    function finishClose(){
      closeTimer = null;
      stage.hidden = true;
      stage.classList.remove("dash-entering", "dash-leaving");
      cancelDashAnim();
    }
    function closeDash(refocus){
      if (!dashIsOpen) return;
      /* a tapped topic word's posts leave the DOM at
         once, not when the card finishes leaving */
      if (typeof clearTopicPosts === "function")
        clearTopicPosts();
      dashIsOpen = false;
      cancelSwitch();
      wrap.classList.remove("dash-open");
      room.inert = false;
      syncDashBubble();
      if (reduced.matches){
        finishClose();
      } else {
        stage.classList.remove("dash-entering");
        void stage.offsetWidth;
        stage.classList.add("dash-leaving");
        if (closeTimer) clearTimeout(closeTimer);
        closeTimer = setTimeout(finishClose, 560);
      }
      if (refocus) bubble.focus();
    }
    function switchDash(view){
      if (DASH_VIEWS.indexOf(view) === -1 || view === dashView)
        return;
      /* the picture slides the way the tabs lie: picking
         a tab to the right sends the old picture left */
      if (typeof clearTopicPosts === "function")
        clearTopicPosts();
      weatherInvalidateReady();
      body.style.setProperty("--switch-dir",
        DASH_VIEWS.indexOf(view) > DASH_VIEWS.indexOf(dashView)
          ? "1" : "-1");
      dashView = view;
      syncDashTabs();
      if (reduced.matches){
        cancelSwitch();
        renderDashboard();
        return;
      }
      /* the old picture slips away, then the new one is
         drawn and stretches in; a quick second tap just
         retargets the picture again */
      body.classList.remove("dash-switch-in");
      body.classList.add("dash-switch-out");
      if (switchTimer) clearTimeout(switchTimer);
      switchTimer = setTimeout(function(){
        switchTimer = null;
        renderDashboard();
        body.classList.remove("dash-switch-out");
        void body.offsetWidth;
        body.classList.add("dash-switch-in");
        if (switchInTimer) clearTimeout(switchInTimer);
        switchInTimer = setTimeout(function(){
          switchInTimer = null;
          body.classList.remove("dash-switch-in");
        }, 640);
      }, 215);
    }
    bubble.addEventListener("click", openDash);
    tabs.addEventListener("click", function(ev){
      var tab = ev.target.closest
        ? ev.target.closest("[data-view]") : null;
      if (tab) switchDash(tab.getAttribute("data-view"));
    });
    /* arrow keys walk the tabs, as tabs are expected to */
    tabs.addEventListener("keydown", function(ev){
      if (ev.key !== "ArrowLeft" && ev.key !== "ArrowRight") return;
      var i = DASH_VIEWS.indexOf(dashView) +
        (ev.key === "ArrowRight" ? 1 : -1);
      i = (i + DASH_VIEWS.length) % DASH_VIEWS.length;
      switchDash(DASH_VIEWS[i]);
      var tab = tabs.querySelector(
        '[data-view="' + DASH_VIEWS[i] + '"]');
      if (tab) tab.focus();
      ev.preventDefault();
    });
    /* the i buttons toggle their note and the copy
       icons copy their graph; delegated,
       because the stage's contents are rebuilt on
       every open */
    body.addEventListener("click", function(ev){
      if (ev.target.closest &&
          ev.target.closest("#weatherRetry")){
        if (dashCurrentModel) weatherRetry(dashCurrentModel);
        renderDashboard();
        return;
      }
      var tap = ev.target.closest
        ? ev.target.closest("[data-readout]") : null;
      if (tap){
        var out = el(tap.getAttribute("data-readout-target"));
        if (out) out.textContent = tap.getAttribute("data-readout");
        return;
      }
      var copyBtn = ev.target.closest
        ? ev.target.closest(".dash-copy-btn") : null;
      if (copyBtn){
        copyDashGraph(copyBtn);
        return;
      }
      var infoBtn = ev.target.closest
        ? ev.target.closest(".dash-info-btn") : null;
      if (!infoBtn) return;
      var note = el(infoBtn.getAttribute("aria-controls"));
      if (!note) return;
      note.hidden = !note.hidden;
      infoBtn.setAttribute("aria-expanded",
        note.hidden ? "false" : "true");
    });
    el("dashPeriodOpts").addEventListener("click", function(ev){
      /* the graphs' period only; the topics section's
         own period buttons are handled in js/topics.js
         and never move the graphs */
      var opt = ev.target.closest
        ? ev.target.closest("[data-days]") : null;
      if (!opt) return;
      var days = parseInt(opt.getAttribute("data-days"), 10);
      if (days === dashPeriodDays){
        /* tapping the chosen period again while its morph
           is still travelling settles the pictures on it
           at once, instead of leaving them mid-flight */
        if (dashAnimState){
          cancelSwitch();
          renderDashboard();
        }
        return;
      }
      dashPeriodDays = days;
      weatherInvalidateReady();
      syncDashPeriodButtons();
      cancelSwitch();
      renderDashboard(true);
    });
    el("dashClose").addEventListener("click", function(){
      closeDash(true);
    });
    stage.addEventListener("click", function(ev){
      if (ev.target === stage) closeDash(true);
    });
    document.addEventListener("keydown", function(ev){
      if (ev.key === "Escape" && dashIsOpen) closeDash(true);
    });
  })();

