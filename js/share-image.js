"use strict";
/* 画像としての書き出しとコピー */
  /* ---------- room as a PNG, for sharing ---------- */
  /* done is called exactly once, whatever happens: a
     render that throws or never finishes must still
     settle, or the clipboard write waiting on it hangs
     and the tap looks like it did nothing at all */
  function pngDoneOnce(done){
    var finished = false;
    var timer = setTimeout(function(){ finish(null); }, 15000);
    function finish(blob){
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      done(blob || null);
    }
    return finish;
  }
  function roomPngBlob(done0){
    var done = pngDoneOnce(done0);
    var svg = document.getElementById("roomSvg");
    var clone = svg.cloneNode(true);
    var vb = (svg.getAttribute("viewBox") || "0 0 800 680").split(/\s+/).map(Number);
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    clone.setAttribute("width", Math.round(vb[2] * 2));
    clone.setAttribute("height", Math.round(vb[3] * 2));
    /* the invisible drag hit areas are only hidden by page CSS,
       which does not travel with the serialized SVG — left in,
       they render as black circles in the copied PNG, so the
       clone drops them (the live room keeps them for dragging) */
    var hits = clone.querySelectorAll(".hit");
    for (var i = hits.length - 1; i >= 0; i--) hits[i].remove();
    /* the shared frame at the lower right holds the
       graph entry too, which is not part of the room
       picture, so the frame itself stays out of the
       copied PNG (the box in it stays, where it sits) */
    var frame = clone.querySelector("#floorEntryFrame");
    if (frame) frame.remove();
    var xml = new XMLSerializer().serializeToString(clone);
    var url = URL.createObjectURL(new Blob([xml], { type:"image/svg+xml;charset=utf-8" }));
    var img = new Image();
    img.onload = function(){
     try{
      /* full-bleed, like the garden: the room as it fills the
         screen, with a small label pill in the corner */
      var W = 1170, H = Math.round(W * vb[3] / vb[2]);
      var canvas = document.createElement("canvas");
      canvas.width = W; canvas.height = H;
      var ctx = canvas.getContext("2d");
      ctx.fillStyle = "#d9eaf8";
      ctx.fillRect(0, 0, W, H);
      ctx.drawImage(img, 0, 0, W, H);
      URL.revokeObjectURL(url);
      var sansFont = "system-ui,-apple-system,'Segoe UI','Hiragino Sans','Yu Gothic UI',sans-serif";
      var d = new Date();
      var label = t("pngLabel", memos.length,
        d.getFullYear() + "." + (d.getMonth()+1) + "." + d.getDate());
      ctx.font = "500 30px " + sansFont;
      var tw = ctx.measureText(label).width;
      ctx.fillStyle = "rgba(255,255,255,.82)";
      var px = 28, py = H - 84, pw = tw + 44, ph = 56, pr2 = 28;
      ctx.beginPath();
      ctx.moveTo(px+pr2, py);
      ctx.arcTo(px+pw, py, px+pw, py+ph, pr2);
      ctx.arcTo(px+pw, py+ph, px, py+ph, pr2);
      ctx.arcTo(px, py+ph, px, py, pr2);
      ctx.arcTo(px, py, px+pw, py, pr2);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#3d4a56";
      ctx.fillText(label, px + 22, py + 39);
      canvas.toBlob(function(blob){ done(blob); }, "image/png");
     }catch(e){ URL.revokeObjectURL(url); done(null); }
    };
    img.onerror = function(){ URL.revokeObjectURL(url); done(null); };
    img.src = url;
  }
  /* One dashboard graph as a PNG, for sharing the same
     way: the heading, the period line, the coloured panel
     with the picture, the numbers under it and its legend
     (and, for the wave, the coverage dots; for the stream,
     the kind shares under the panel; for the burst bands,
     the longest burst and gap lines; for the daily-total
     bars, the period total and daily average; for
     the wave, the weather tendency line and its
     chance note when one is shown), then the source line
     that sits under that graph on screen — so the picture
     still says what it counts once it leaves the page.
     Each graph copies alone: the star field, the burst
     bands and the daily-total bars in the star tab have
     a copy icon each and never travel together, and the
     stream copies without the topics ranking under it.
     The compare cards in the diary （直近24時間と
     普段・直近7日と普段・直近30日と普段）
     copy the same way, as one picture each: they
     have no SVG, so their rows are drawn as text in
     the panel instead, with their own date-and-time
     range line rather than the graphs' period line. On screen the definition
     sits in the card's i note only, with just the
     polarity source under the card; the copied
     picture carries that card's own definition as a
     credit too — the section's data-credit-kind says
     which one — because it leaves the page without
     the i note to explain what it counts.
     Everything is read from that graph's section as it
     stands, so a readout the reader tapped out is the
     one copied. Nothing is stored or changed by
     copying. */
  function dashGraphPngBlob(sec, done0){
    var done = pngDoneOnce(done0);
    var panel = sec.querySelector(".dash-panel");
    /* the section's own picture (one per graph now);
       every picture in the panel travels into the
       copied image, stacked as they stand on screen,
       and nothing from the neighbouring graphs does */
    var svgs = panel
      ? panel.querySelectorAll("svg.dash-svg") : [];
    var todayRowEls = panel
      ? panel.querySelectorAll(".today-row") : [];
    if (!panel || (!svgs.length && !todayRowEls.length)){
      done(null); return;
    }
    var titleEl = sec.querySelector("h3");
    var title = titleEl ? titleEl.textContent : "";
    /* the period line above the picture, minus the tap
       instruction, which means nothing in a still
       picture; a compare card carries its own line */
    var summary;
    if (todayRowEls.length){
      var todaySummaryEl = sec.querySelector(".today-summary");
      summary = todaySummaryEl
        ? todaySummaryEl.textContent : "";
    } else {
      var summaryEl = document.querySelector(".dash-summary");
      summary = summaryEl ? summaryEl.textContent
        .replace(/ ・ 図をタップするとその時期の数字が出ます$/, "")
        .replace(/ · tap a picture for that period's numbers$/, "")
        : "";
    }
    var readoutEl = panel.querySelector(".dash-readout");
    var readouts = [];
    /* the weather tendency line under the wave, and
       the chance note under it, are part of the
       wave's story, so they travel too */
    Array.prototype.forEach.call(
      panel.querySelectorAll(
        ".dash-readout,.weather-tendency," +
        ".weather-tendency-note"),
      function(el){ readouts.push(el.textContent); });
    function dotColor(item){
      var dot = item.querySelector(
        ".dash-dot,.genre-dot,.dash-swatch,.today-dot");
      var color = dot ? getComputedStyle(dot).backgroundColor : "";
      return color && color !== "rgba(0, 0, 0, 0)" &&
        color !== "transparent" ? color : "#8494a0";
    }
    /* a legend or stat swatch keeps its shape in the
       picture: a band for a burst, gap or the small
       hours, the blue in three steps for the burst
       density, a dot for everything else */
    function swatchShape(item){
      if (item.querySelector(".dash-swatch-scale")) return "scale";
      if (item.querySelector(".dash-swatch-band")) return "band";
      if (item.querySelector(".dash-swatch-bar")) return "bar";
      if (item.querySelector(".dash-swatch-line")) return "line";
      return "dot";
    }
    /* the wave's legend is the tone scale itself; the star
       field's is a row of coloured dots */
    var toneEl = panel.querySelector(".dash-tone-legend");
    var toneLabels = [], toneItem = null, legendItems = [];
    if (toneEl){
      Array.prototype.forEach.call(
        toneEl.querySelectorAll(".dash-tone-labels span"),
        function(span){ toneLabels.push(span.textContent); });
      var toneItemEl = toneEl.querySelector(".dash-legend-item");
      if (toneItemEl) toneItem = {
        text:toneItemEl.textContent.trim(), color:dotColor(toneItemEl) };
    }
    /* the wave has no weather line or legend to
       carry any more; its legend is the tone scale
       above. The other graphs' legend items travel */
    if (!toneEl){
      Array.prototype.forEach.call(
        panel.querySelectorAll(".dash-legend-item"),
        function(item){
          legendItems.push({ text:item.textContent.trim(),
                             color:dotColor(item),
                             shape:swatchShape(item) });
        });
    }
    /* the wave panel also carries the coverage dots */
    var covEl = panel.querySelector(".cov-line");
    var cov = null;
    if (covEl){
      var covDots = covEl.querySelectorAll(".cov-dot");
      var covOn = covEl.querySelector(".cov-dot.on");
      var covOff = covEl.querySelector(".cov-dot:not(.on)");
      cov = {
        name:covEl.querySelector(".cov-name").textContent,
        pct:covEl.querySelector("b").textContent,
        note:covEl.querySelector(".cov-note-text").textContent,
        dots:covDots.length,
        on:covEl.querySelectorAll(".cov-dot.on").length,
        onColor:covOn ? getComputedStyle(covOn).backgroundColor
                      : "#5f8fb4",
        offColor:covOff ? getComputedStyle(covOff).backgroundColor
                        : "#d3dde0"
      };
    }
    /* the stream's kind shares sit under its panel */
    var genreRows = [];
    Array.prototype.forEach.call(
      sec.querySelectorAll(".genre-row"), function(row){
        genreRows.push({
          name:row.querySelector(".g-name").textContent,
          pct:row.querySelector(".g-pct").textContent,
          n:row.querySelector(".g-n").textContent,
          color:dotColor(row)
        });
      });
    /* headline lines that sit above the readout on
       screen (the band picture's longest burst and
       longest gap), copied in the same place */
    var extraLines = [];
    Array.prototype.forEach.call(
      panel.querySelectorAll(".dash-copy-line"),
      function(line){
        extraLines.push({ text:line.textContent.trim(),
                          color:dotColor(line),
                          shape:swatchShape(line) });
      });
    var credits = [];
    /* the compare card's definition, which the screen
       keeps in its i note alone, travels in the
       picture ahead of the source line under the
       card; data-credit-kind on the section names
       the stretch length (24h, 7d or 30d), so each
       card's picture defines itself in its own
       直近／普段（中央値） wording — with that
       kind's maximum number of past stretches —
       ahead of the polarity
       source line read from under the card below */
    if (todayRowEls.length){
      var creditKind = sec.getAttribute("data-credit-kind");
      if (!COMPARE_LENGTHS[creditKind]) creditKind = "24h";
      var creditLength = t("compareTab" + creditKind);
      credits.push(t("dashCompareCredit",
        t("dashCompareRecentCol", creditLength),
        COMPARE_MAX_PERIODS[creditKind]));
    }
    Array.prototype.forEach.call(
      sec.querySelectorAll(".dash-credit"),
      function(credit){ credits.push(credit.textContent); });
    /* the compare card's rows, header and note,
       read as they stand so the picture carries the
       same numbers, tendency words and short-record
       note as the screen */
    var todayHead = [], todayRows = [], todayNote = "";
    if (todayRowEls.length){
      Array.prototype.forEach.call(
        panel.querySelectorAll(".today-head > span"),
        function(cell){ todayHead.push(cell.textContent); });
      Array.prototype.forEach.call(todayRowEls,
        function(row){
          var trendEl = row.querySelector(".today-trend");
          todayRows.push({
            label:row.querySelector(".today-label")
              .textContent.trim(),
            today:row.querySelector(".today-value")
              .textContent.trim(),
            usual:row.querySelector(".today-usual")
              .textContent.trim(),
            trend:trendEl.textContent.trim(),
            trendKind:trendEl.getAttribute("data-trend"),
            color:dotColor(row)
          });
        });
      var todayNoteEl = panel.querySelector(".today-note");
      todayNote = todayNoteEl ? todayNoteEl.textContent : "";
    }
    var panelBg = getComputedStyle(panel).backgroundColor;
    var readoutColor = readoutEl
      ? getComputedStyle(readoutEl).color : "#3d4a56";
    var legendEl = panel.querySelector(".dash-legend");
    var legendColor = legendEl
      ? getComputedStyle(legendEl).color : "#8494a0";

    /* each picture serialized on its own and redrawn
       on the canvas below — never foreignObject, which
       several browsers refuse to rasterize */
    var svgParts = [];
    Array.prototype.forEach.call(svgs, function(svg){
      var clone = svg.cloneNode(true);
      var vb = (svg.getAttribute("viewBox") || "0 0 480 168")
        .split(/\s+/).map(Number);
      clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      clone.setAttribute("width", Math.round(vb[2] * 3));
      clone.setAttribute("height", Math.round(vb[3] * 3));
      /* the axis labels inherit the page font on screen;
         the serialized picture needs it named */
      clone.setAttribute("font-family",
        "system-ui,-apple-system,'Segoe UI','Hiragino Sans','Yu Gothic UI',sans-serif");
      /* the invisible tap areas are only hidden by their
         opacity, and they carry the readouts as attributes —
         the copied picture drops them, like the room drops
         its drag hit areas */
      var taps = clone.querySelectorAll(".dash-tap");
      for (var ti = taps.length - 1; ti >= 0; ti--) taps[ti].remove();
      var xml = new XMLSerializer().serializeToString(clone);
      svgParts.push({
        vb:vb,
        url:URL.createObjectURL(new Blob([xml],
          { type:"image/svg+xml;charset=utf-8" }))
      });
    });

    var sansFont = "system-ui,-apple-system,'Segoe UI','Hiragino Sans','Yu Gothic UI',sans-serif";
    var ink = "#3d4a56", muted = "#8494a0";
    var W = 1170, PAD = 56, CW = W - PAD * 2;
    var panelPad = 28, innerW = CW - panelPad * 2;
    var svgGap = 36;
    var svgH = svgParts.length
      ? svgGap * (svgParts.length - 1) : 0;
    svgParts.forEach(function(part){
      part.h = innerW * part.vb[3] / part.vb[2];
      svgH += part.h;
    });
    var measure = document.createElement("canvas").getContext("2d");
    /* wrap by character (Japanese has no spaces to break
       on), backing up to the last space when there is one
       nearby so English words stay whole */
    function wrap(text, font, maxW){
      measure.font = font;
      var lines = [], line = "";
      for (var i = 0; i < text.length; i++){
        var ch = text[i];
        if (line && measure.measureText(line + ch).width > maxW){
          var sp = line.lastIndexOf(" ");
          /* a run of letters/digits (a year, ver.1.0) is
             not split across lines either */
          var run = /[A-Za-z0-9][A-Za-z0-9._%/-]*$/.exec(line);
          if (sp > line.length - 14 && sp > 0){
            lines.push(line.slice(0, sp));
            line = line.slice(sp + 1);
          } else if (run && /[A-Za-z0-9]/.test(ch) &&
                     run.index > 0 && run[0].length < 24){
            lines.push(line.slice(0, run.index));
            line = run[0];
          } else {
            lines.push(line);
            line = "";
          }
          if (ch === " " && !line) continue;
        }
        line += ch;
      }
      if (line) lines.push(line);
      return lines;
    }
    var summaryLines = summary
      ? wrap(summary, "500 30px " + sansFont, CW) : [];
    var readoutLines = [];
    readouts.forEach(function(readout){
      wrap(readout, "34px " + sansFont, innerW - 8)
        .forEach(function(line){ readoutLines.push(line); });
    });
    var extraWrapped = extraLines.map(function(line){
      return wrap(line.text, "34px " + sansFont, innerW - 48);
    });
    var extraH = 0;
    extraWrapped.forEach(function(lines){
      extraH += lines.length * 50;
    });
    if (extraLines.length) extraH += 6;
    var covNoteLines = cov
      ? wrap(cov.note, "30px " + sansFont, innerW - 8) : [];
    var creditLines = credits.map(function(credit){
      return wrap(credit, "26px " + sansFont, CW);
    });
    /* the star legend flows onto a second row if the
       counts ever grow long */
    var legendRows = 0;
    if (legendItems.length){
      measure.font = "32px " + sansFont;
      var rowW = 0;
      legendRows = 1;
      legendItems.forEach(function(item){
        var itemW = (item.shape === "dot" ? 36 : 56) +
          measure.measureText(item.text).width;
        if (rowW && rowW + 40 + itemW > innerW){
          legendRows++;
          rowW = itemW;
        } else {
          rowW += (rowW ? 40 : 0) + itemW;
        }
      });
    }
    var legendH = toneEl ? 18 + 24 + 12 + 40 + (toneItem ? 14 + 42 : 0) +
        (legendRows ? 14 + legendRows * 44 : 0)
      : legendRows ? 18 + legendRows * 44 : 0;
    var covH = cov ? 22 + 46 + covNoteLines.length * 42 : 0;
    /* the compare card's table under its headline: a
       header row, one white row per metric, then the
       note (the two stretches standing whole, or how
       short the records are) */
    var todayNoteLines = todayNote
      ? wrap(todayNote, "30px " + sansFont, innerW - 8) : [];
    var todayH = todayRows.length
      ? 18 + 44 + todayRows.length * 68 - 12 +
        (todayNoteLines.length
          ? 16 + todayNoteLines.length * 42 : 0)
      : 0;
    var panelH = panelPad + svgH + 22 + extraH +
      readoutLines.length * 50 + todayH + legendH + covH +
      panelPad;
    var genreH = genreRows.length
      ? 28 + Math.ceil(genreRows.length / 2) * 50 : 0;
    var creditH = 0;
    creditLines.forEach(function(lines){
      creditH += 22 + lines.length * 40;
    });
    var H = Math.round(48 + 58 +
      (summaryLines.length ? 12 + summaryLines.length * 44 : 0) +
      28 + panelH + genreH + creditH + 48);

    var imgs = [], imgsLoaded = 0, imgsFailed = false;
    function revokeSvgUrls(){
      svgParts.forEach(function(part){
        URL.revokeObjectURL(part.url);
      });
    }
    svgParts.forEach(function(part){
      var img = new Image();
      imgs.push(img);
      img.onload = function(){
        imgsLoaded++;
        if (imgsLoaded === svgParts.length) drawPicture();
      };
      img.onerror = function(){
        if (imgsFailed) return;
        imgsFailed = true;
        revokeSvgUrls();
        done(null);
      };
      img.src = part.url;
    });
    /* a compare card has no picture to wait for */
    if (!svgParts.length) drawPicture();
    function drawPicture(){
     try{
      var canvas = document.createElement("canvas");
      canvas.width = W; canvas.height = H;
      var ctx = canvas.getContext("2d");
      function rr(x, y, w, h, r){
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
      }
      function dot(x, y, r, color){
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      function drawLines(lines, x, y, font, color, lh){
        ctx.font = font;
        ctx.fillStyle = color;
        ctx.textAlign = "left";
        lines.forEach(function(line, i){
          ctx.fillText(line, x, y + i * lh);
        });
        return y + lines.length * lh;
      }
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, W, H);
      var y = 48;
      ctx.font = "700 46px " + sansFont;
      ctx.fillStyle = ink;
      ctx.textAlign = "left";
      ctx.fillText(title, PAD, y + 46);
      ctx.font = "500 28px " + sansFont;
      ctx.fillStyle = muted;
      ctx.textAlign = "right";
      ctx.fillText("InnerRoom", PAD + CW, y + 46);
      y += 58;
      if (summaryLines.length)
        y = drawLines(summaryLines, PAD, y + 12 + 32,
          "500 30px " + sansFont, muted, 44) - 32;
      y += 28;
      var panelY = y;
      rr(PAD, panelY, CW, panelH, 36);
      ctx.fillStyle = panelBg;
      ctx.fill();
      var svgY = panelY + panelPad;
      svgParts.forEach(function(part, pi){
        ctx.drawImage(imgs[pi], PAD + panelPad, svgY,
          innerW, part.h);
        svgY += part.h + svgGap;
      });
      revokeSvgUrls();
      y = panelY + panelPad + svgH + 22;
      function swatch(x, cy, shape, color){
        if (shape === "band"){
          rr(x, cy - 8, 44, 16, 8);
          ctx.fillStyle = color;
          ctx.fill();
        } else if (shape === "bar"){
          rr(x + 8, cy - 15, 20, 30, 5);
          ctx.fillStyle = color;
          ctx.fill();
        } else if (shape === "line"){
          rr(x, cy - 3, 44, 6, 3);
          ctx.fillStyle = color;
          ctx.fill();
        } else if (shape === "scale"){
          ["#ffeaa8", "#ffdf74", "#ffd23f"].forEach(
            function(step, si){
              rr(x + si * 17, cy - 8, 14, 16, 8);
              ctx.fillStyle = step;
              ctx.fill();
            });
        } else {
          dot(x + 12, cy, 12, color);
        }
      }
      extraLines.forEach(function(line, li){
        swatch(PAD + panelPad, y + 24, line.shape, line.color);
        y = drawLines(extraWrapped[li], PAD + panelPad + 60,
          y + 36, "34px " + sansFont, readoutColor, 50) - 36;
      });
      if (extraLines.length) y += 6;
      y = drawLines(readoutLines, PAD + panelPad + 4, y + 36,
        "34px " + sansFont, readoutColor, 50) - 36;
      if (todayRows.length){
        /* the same flat white rows as on screen: label
           with its dot, the recent stretch large, the
           one before it muted, and the tendency as a
           soft pill — orange-tinted for more / longer /
           more positive, blue for the other way, grey
           for about the same */
        var todayX = PAD + panelPad;
        var todayColR = todayX + 440;
        var usualColR = todayX + 700;
        var trendColR = todayX + innerW - 18;
        y += 18;
        ctx.font = "28px " + sansFont;
        ctx.fillStyle = muted;
        ctx.textAlign = "right";
        if (todayHead[1]) ctx.fillText(todayHead[1],
          todayColR, y + 30);
        if (todayHead[2]) ctx.fillText(todayHead[2],
          usualColR, y + 30);
        if (todayHead[3]) ctx.fillText(todayHead[3],
          trendColR, y + 30);
        y += 44;
        todayRows.forEach(function(row){
          rr(todayX, y, innerW, 56, 16);
          ctx.fillStyle = "#ffffff";
          ctx.fill();
          dot(todayX + 28, y + 28, 11, row.color);
          ctx.font = "34px " + sansFont;
          ctx.fillStyle = ink;
          ctx.textAlign = "left";
          ctx.fillText(row.label, todayX + 52, y + 40);
          ctx.font = "700 40px " + sansFont;
          ctx.textAlign = "right";
          ctx.fillText(row.today, todayColR, y + 42);
          ctx.font = "34px " + sansFont;
          ctx.fillStyle = muted;
          ctx.fillText(row.usual, usualColR, y + 40);
          ctx.font = "29px " + sansFont;
          var pillW = ctx.measureText(row.trend).width + 36;
          rr(trendColR - pillW, y + 9, pillW, 38, 19);
          ctx.fillStyle =
            row.trendKind === "more" ||
            row.trendKind === "longer" ||
            row.trendKind === "positive" ? "#fde3cf"
            : row.trendKind === "less" ||
              row.trendKind === "shorter" ||
              row.trendKind === "negative" ? "#dcebf5"
            : "#e7edef";
          ctx.fill();
          ctx.fillStyle = "#4e6b7a";
          ctx.textAlign = "center";
          ctx.fillText(row.trend, trendColR - pillW / 2,
            y + 36);
          y += 68;
        });
        y -= 12;
        if (todayNoteLines.length){
          y += 16;
          y = drawLines(todayNoteLines, todayX + 4,
            y + 30, "30px " + sansFont, muted, 42) - 30;
        }
      }
      if (toneEl){
        y += 18;
        /* the same scale as .dash-tone-bar on screen */
        var grad = ctx.createLinearGradient(
          PAD + panelPad, 0, PAD + panelPad + innerW, 0);
        grad.addColorStop(0, "#6d94b8");
        grad.addColorStop(.5, "#c6cccd");
        grad.addColorStop(1, "#df9c63");
        rr(PAD + panelPad, y, innerW, 24, 12);
        ctx.fillStyle = grad;
        ctx.fill();
        y += 24 + 12;
        ctx.font = "30px " + sansFont;
        ctx.fillStyle = legendColor;
        if (toneLabels[0]){
          ctx.textAlign = "left";
          ctx.fillText(toneLabels[0], PAD + panelPad, y + 30);
        }
        if (toneLabels[1]){
          ctx.textAlign = "center";
          ctx.fillText(toneLabels[1], PAD + CW / 2, y + 30);
        }
        if (toneLabels[2]){
          ctx.textAlign = "right";
          ctx.fillText(toneLabels[2], PAD + panelPad + innerW, y + 30);
        }
        y += 40;
        if (toneItem){
          y += 14;
          dot(PAD + panelPad + 12, y + 20, 12, toneItem.color);
          ctx.font = "32px " + sansFont;
          ctx.fillStyle = legendColor;
          ctx.textAlign = "left";
          ctx.fillText(toneItem.text, PAD + panelPad + 36, y + 32);
          y += 42;
        }
        if (legendItems.length){
          y += 14;
          ctx.font = "32px " + sansFont;
          var wx = PAD + panelPad;
          legendItems.forEach(function(item){
            var textOff = item.shape === "dot" ? 36 : 56;
            var itemW = textOff +
              ctx.measureText(item.text).width;
            if (wx > PAD + panelPad &&
                wx + itemW > PAD + panelPad + innerW){
              wx = PAD + panelPad;
              y += 44;
            }
            swatch(wx, y + 20, item.shape, item.color);
            ctx.fillStyle = legendColor;
            ctx.textAlign = "left";
            ctx.fillText(item.text, wx + textOff, y + 32);
            wx += itemW + 40;
          });
          y += 44;
        }
      } else if (legendItems.length){
        y += 18;
        ctx.font = "32px " + sansFont;
        var lx = PAD + panelPad;
        legendItems.forEach(function(item){
          var textOff = item.shape === "dot" ? 36 : 56;
          var itemW = textOff + ctx.measureText(item.text).width;
          if (lx > PAD + panelPad && lx + itemW > PAD + panelPad + innerW){
            lx = PAD + panelPad;
            y += 44;
          }
          swatch(lx, y + 20, item.shape, item.color);
          ctx.fillStyle = legendColor;
          ctx.textAlign = "left";
          ctx.fillText(item.text, lx + textOff, y + 32);
          lx += itemW + 40;
        });
        y += 44;
      }
      if (cov){
        y += 22;
        ctx.font = "32px " + sansFont;
        ctx.fillStyle = muted;
        ctx.textAlign = "left";
        ctx.fillText(cov.name, PAD + panelPad, y + 34);
        var covX = PAD + panelPad +
          ctx.measureText(cov.name).width + 22;
        for (var di = 0; di < cov.dots; di++)
          dot(covX + di * 30 + 10, y + 22, 10,
            di < cov.on ? cov.onColor : cov.offColor);
        ctx.font = "700 34px " + sansFont;
        ctx.fillStyle = ink;
        ctx.fillText(cov.pct, covX + cov.dots * 30 + 14, y + 34);
        y += 46;
        y = drawLines(covNoteLines, PAD + panelPad + 4, y + 30,
          "30px " + sansFont, muted, 42) - 30;
      }
      y = panelY + panelH;
      if (genreRows.length){
        y += 28;
        var colW = (CW - 48) / 2;
        genreRows.forEach(function(row, i){
          var gx = PAD + (i % 2) * (colW + 48);
          var gy = y + Math.floor(i / 2) * 50;
          rr(gx, gy + 8, 28, 28, 9);
          ctx.fillStyle = row.color;
          ctx.fill();
          ctx.font = "34px " + sansFont;
          ctx.fillStyle = ink;
          ctx.textAlign = "left";
          ctx.fillText(row.name, gx + 44, gy + 36);
          ctx.font = "32px " + sansFont;
          ctx.fillStyle = muted;
          ctx.textAlign = "right";
          ctx.fillText(row.n, gx + colW, gy + 36);
          var nW = ctx.measureText(row.n).width;
          ctx.font = "700 34px " + sansFont;
          ctx.fillStyle = ink;
          ctx.fillText(row.pct, gx + colW - nW - 22, gy + 36);
        });
        y += Math.ceil(genreRows.length / 2) * 50;
      }
      creditLines.forEach(function(lines){
        y = drawLines(lines, PAD, y + 22 + 28,
          "26px " + sansFont, muted, 40) - 28;
      });
      canvas.toBlob(function(blob){ done(blob); }, "image/png");
     }catch(e){ revokeSvgUrls(); done(null); }
    }
  }
  /* Copying an image is finicky, especially on iOS Safari and
     in webviews: the ClipboardItem has to be handed to the
     clipboard synchronously inside the tap, with a Promise for
     the PNG that is still being rendered — waiting for the
     render first loses the tap's permission and the write is
     refused, so nothing lands on the clipboard to paste.
     If the clipboard still refuses (or does not exist here),
     the finished PNG is shown in an overlay instead, where it
     can be long-pressed to save/share or downloaded. The
     toast only claims success when a write actually resolves. */
  var pngOverlay = document.getElementById("pngOverlay");
  var pngImg = document.getElementById("pngImg");
  var pngNote = document.getElementById("pngNote");
  var pngDownload = document.getElementById("pngDownload");
  var pngShareBtn = document.getElementById("pngShare");
  var pngObjectUrl = null, pngBlob = null;
  var pngFilename = "inner-room.png";
  function roomPngPromise(){
    return new Promise(function(resolve, reject){
      roomPngBlob(function(blob){
        if (blob) resolve(blob);
        else reject(new Error("png render failed"));
      });
    });
  }
  function showPngOverlay(blob, filename, label){
    pngBlob = blob;
    pngFilename = filename || "inner-room.png";
    if (label){
      pngOverlay.setAttribute("aria-label", label);
      pngImg.alt = label;
    }
    if (pngObjectUrl) URL.revokeObjectURL(pngObjectUrl);
    pngObjectUrl = URL.createObjectURL(blob);
    pngImg.src = pngObjectUrl;
    pngDownload.href = pngObjectUrl;
    pngDownload.download = pngFilename;
    pngNote.textContent = t("pngNoteFail");
    var canShareFile = false;
    try{
      canShareFile = !!(navigator.canShare && navigator.share &&
        navigator.canShare({ files:[new File([blob], pngFilename, { type:"image/png" })] }));
    }catch(e){ canShareFile = false; }
    pngShareBtn.hidden = !canShareFile;
    pngOverlay.hidden = false;
    document.getElementById("pngClose").focus();
  }
  function hidePngOverlay(){ pngOverlay.hidden = true; }
  document.getElementById("pngClose").addEventListener("click", hidePngOverlay);
  pngOverlay.addEventListener("click", function(ev){
    if (ev.target === pngOverlay) hidePngOverlay();
  });
  document.addEventListener("keydown", function(ev){
    if (ev.key === "Escape" && !pngOverlay.hidden) hidePngOverlay();
  });
  pngShareBtn.addEventListener("click", function(){
    if (!pngBlob || !navigator.share) return;
    var file = new File([pngBlob], pngFilename, { type:"image/png" });
    navigator.share({ files:[file], title:"InnerRoom" }).then(
      function(){ showToast(t("shared")); },
      function(err){
        if (err && err.name === "AbortError") return;
        showToast(t("shareFail"));
      }
    );
  });
  /* the one copy path, for the room and for each graph:
     the ClipboardItem is handed over synchronously inside
     the tap, carrying the still-rendering PNG as a Promise.
     On success the tapped icon itself turns into a check
     for a few seconds, beside the toast */
  var COPY_CHECK_SVG = '<svg viewBox="0 0 24 24" fill="none"' +
    ' stroke="currentColor" stroke-width="2.4"' +
    ' stroke-linecap="round" stroke-linejoin="round"' +
    ' aria-hidden="true"><path d="M4 12.5 9.5 18 20 6.5"/></svg>';
  function showCopiedCheck(btn){
    if (!btn) return;
    if (!btn._copyIconHtml) btn._copyIconHtml = btn.innerHTML;
    btn.innerHTML = COPY_CHECK_SVG;
    btn.classList.add("copied");
    if (btn._copyCheckTimer) clearTimeout(btn._copyCheckTimer);
    btn._copyCheckTimer = setTimeout(function(){
      btn._copyCheckTimer = null;
      btn.innerHTML = btn._copyIconHtml;
      btn.classList.remove("copied");
    }, 2400);
  }
  function copyPngBlob(blobPromise, filename, label, btn){
    blobPromise.catch(function(){}); /* handled on every path below */
    var settled = false;
    function copied(){
      if (settled) return; settled = true;
      showToast(t("copied"));
      showCopiedCheck(btn);
    }
    function fallback(){
      if (settled) return; settled = true;
      blobPromise.then(function(blob){
        /* one more try with the finished Blob, for browsers
           whose ClipboardItem does not accept a Promise */
        if (navigator.clipboard && window.ClipboardItem){
          var item;
          try{ item = new ClipboardItem({ "image/png": blob }); }
          catch(e){ showPngOverlay(blob, filename, label); return; }
          var write;
          try{ write = navigator.clipboard.write([item]); }
          catch(e){
            showToast(t("copyFail"));
            showPngOverlay(blob, filename, label);
            return;
          }
          write.then(
            function(){
              showToast(t("copied"));
              showCopiedCheck(btn);
            },
            function(){
              showToast(t("copyFail"));
              showPngOverlay(blob, filename, label);
            }
          );
        } else {
          showToast(t("copyUnsupported"));
          showPngOverlay(blob, filename, label);
        }
      }, function(){ showToast(t("pngFail")); });
    }
    if (navigator.clipboard && window.ClipboardItem){
      try{
        var item = new ClipboardItem({ "image/png": blobPromise });
        navigator.clipboard.write([item]).then(copied, fallback);
      }catch(e){ fallback(); }
    } else {
      fallback();
    }
  }
  document.getElementById("pngCopyBtn").addEventListener("click", function(){
    copyPngBlob(roomPngPromise(), "inner-room.png", t("roomImage"), this);
  });
  /* a graph's copy icon: render that section and copy it
     through the same path as the room, still inside the
     tap so the clipboard accepts the Promise */
  function copyDashGraph(btn){
    var sec = btn.closest ? btn.closest(".dash-sec") : null;
    if (!sec) return;
    var titleEl = sec.querySelector("h3");
    var blobPromise = new Promise(function(resolve, reject){
      dashGraphPngBlob(sec, function(blob){
        if (blob) resolve(blob);
        else reject(new Error("png render failed"));
      });
    });
    copyPngBlob(blobPromise,
      "inner-room-" + btn.getAttribute("data-dash-copy") + ".png",
      titleEl ? titleEl.textContent : t("dashboard"), btn);
  }

