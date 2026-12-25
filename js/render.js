"use strict";
/* 画面への合わせ込み、描画、ドラッグ、タップ */
  /* ---------- fit the room to the screen ----------
     Like the garden, the room fills the whole frame: the
     core rect below is the smallest view that holds all the
     furniture (shelf to desk, windows to the floor in front
     of the low table), and it is expanded to the screen's
     aspect — wider screens see more wall and floor to the
     sides, taller screens more wall above and floor in
     front — so the room is as large as it can be without
     cropping any furniture, and wall/floor meet every edge. */
  function mapX(x){ return x; }
  function mapY(y){ return y; }
  var currentRect = null, rectAnim = null;
  function baseRect(total){
    return [50, -30, 800, 880];
  }
  function fitRoom(total, instant){
    var wrap = document.getElementById("roomWrap");
    var W = wrap.clientWidth, H = wrap.clientHeight;
    if (!W || !H) return;
    var A = W / H, base = baseRect(total || 0), r = base.slice(0, 4);
    if (r[2] / r[3] < A){
      var w = r[3] * A; r[0] = 450 - w / 2; r[2] = w;
    } else {
      var h = r[2] / A; r[1] -= (h - r[3]) * .52; r[3] = h;
    }
    var svg = document.getElementById("roomSvg");
    function apply(rect){
      svg.setAttribute("viewBox", rect.map(function(n){ return f1(n); }).join(" "));
    }
    if (!currentRect || instant || window.matchMedia("(prefers-reduced-motion: reduce)").matches){
      currentRect = r; apply(r); return;
    }
    var from = currentRect.slice(), to = r, start = null;
    if (rectAnim) cancelAnimationFrame(rectAnim);
    function step(ts){
      if (!start) start = ts;
      var t = Math.min(1, (ts - start) / 750);
      var e = 1 - Math.pow(1 - t, 3);
      currentRect = from.map(function(v, i){ return v + (to[i] - v) * e; });
      apply(currentRect);
      if (t < 1) rectAnim = requestAnimationFrame(step);
    }
    rectAnim = requestAnimationFrame(step);
  }

  /* ---------- render ---------- */
  /* why each item was chosen, by item key, rebuilt on
     every render for the tap card (see showItemWhy):
     the item's name, its representative word if one hit,
     and the group's kind shares. Memo text itself is
     never put here — only the whole, as in the room. */
  var itemWhy = {};
  function renderRoom(newIndex){
    /* the rug, bed throw and skirting follow the room
       colours: the chosen theme leaned a little toward all
       the memos' kinds together (see roomTheme). The page
       background follows the same leaned wall colour, so it
       is re-applied here, where the memos are known */
    var tint = roomTheme().tint;
    var total = memos.length;
    applyThemeVars();
    /* the count reflects the same memos list before any
       drawing happens, so it can never sit at a stale 0
       while storage and import see hundreds */
    document.getElementById("totalCount").textContent = total;

    fitRoom(total);
    document.getElementById("built").innerHTML = building(tint, total);
    document.getElementById("sunlight").innerHTML = sunlight();
    document.getElementById("falling").innerHTML = fallingParticles();

    /* one small item per settings.perItem memos (5 unless
       changed in the settings). The group's majority kind
       picks the genre; the group's memos together hash to
       the variant, color and place — same group, same item.
       The shape itself is chosen by the representative
       word that hit in the group (see
       groupRepresentativeWord), falling back to the melted
       shape when no word hit; the colour melts across
       the group's kinds (see blendKindColor / meltedKind),
       and the group's average feeling tints the drawing's
       hue, saturation and lightness (see memoValence /
       tintItemColors), while the place, size and count
       stay exactly as worked out here. Items never move
       as the room grows, unless dragged by hand (itemPos).
       The
       variant choice prefers shapes not yet in the room:
       within a kind, a shape only repeats once every shape
       of that kind has appeared, and repeats then go to the
       least-shown shapes first, so the room fills with
       different things instead of many of the same. The
       word-driven choice is held to the same rule below
       (see dedupeVariant): a shape already among the items
       is swapped for an unseen one from the same family,
       so three of the same cushion cannot pile up just
       because the same word kept coming up. */
    var perItem = settings.perItem;
    itemWhy = {};
    var occupied = {}, items = [], newPos = null, usedShapes = {},
        drawnShapes = {}, drawnTitles = {};
    var itemCount = Math.floor(total / perItem);
    /* every item is worked out, not just the room's.
       Which of them are in the room is settled before
       the loop, from their keys alone: the chosen cap
       (settings.roomLimit) is strict, dragged items
       included, and the room fills with brought-back
       items first, then dragged ones, then the oldest
       up to the cap (see tidyRoomKeySet in
       js/tidy-box.js); the rest, and any put away by
       hand, go to the tidy box's list by kind and
       picture instead of being drawn in the room, and
       with the cap at "all" only hand-boxed items are
       in the box. The shape, colour and spot sequence
       runs over all of them in earned order exactly as
       before, and a boxed item still counts as
       occupying its spot, so boxing one item never
       moves another and a returned item lands where
       it was. */
    tidyCatalog = [];
    tidyRoomCount = 0;
    tidyBoxedCount = 0;
    var itemKeys = [], itemSeeds = [];
    for (var k=0;k<itemCount;k++){
      var keySeed = hashStr(memos.slice(k*perItem, k*perItem + perItem)
        .map(function(m){ return m.date + "|" + m.text; }).join("||"));
      itemSeeds.push(keySeed);
      itemKeys.push(keySeed.toString(16));
    }
    var tidyRoomKeys = tidyRoomKeySet(itemKeys);
    for (var g=0;g<itemCount;g++){
      var group = memos.slice(g*perItem, g*perItem + perItem);
      var gCounts = {}, gLast = {}, gValence = 0;
      group.forEach(function(m, gi){
        var shares = roomMemoKindShares(m);
        KIND_ORDER.forEach(function(k){
          if (!shares[k]) return;
          gCounts[k] = (gCounts[k] || 0) + shares[k];
          gLast[k] = gi;
        });
        gValence += memoValence(m.text);
      });
      var kind = "other", kindBest = -1, kindLast = -1;
      Object.keys(gCounts).forEach(function(k){
        var diff = gCounts[k] - kindBest;
        var tieWin = Math.abs(diff) <= 1e-12 &&
          (gLast[k] || 0) > kindLast;
        if (diff > 1e-12 || tieWin){
          kind = k; kindBest = gCounts[k]; kindLast = gLast[k] || 0;
        }
      });
      var seedStr = group.map(function(m){ return m.date + "|" + m.text; }).join("||");
      var seed = itemSeeds[g];
      var itemKey = itemKeys[g];
      var rand = rng(seed);
      var pool = VARIANTS_BY_KIND[kind];
      var leastUsed = Infinity;
      pool.names.forEach(function(name){
        var n = usedShapes[name] || 0;
        if (n < leastUsed) leastUsed = n;
      });
      var freshNames = pool.names.filter(function(name){
        return (usedShapes[name] || 0) === leastUsed;
      });
      var shapeName = freshNames[Math.floor(rand()*freshNames.length)];
      usedShapes[shapeName] = (usedShapes[shapeName] || 0) + 1;
      var shapeEntries = pool.byName[shapeName];
      var variant = shapeEntries[Math.floor(rand()*shapeEntries.length)];
      var colorIndex = Math.floor(rand()*PALETTES[kind].length);
      var color = PALETTES[kind][colorIndex];
      /* The shape is chosen by the words that actually hit
         in this group: its representative word, through
         that word's Bunrui Goihyo category, picks the
         item (see groupRepresentativeWord /
         wordDrivenVariant), so the same word brings the
         same thing into the room — unless that thing is
         already among the items, when dedupeVariant
         swaps in an unseen one from the same family
         (the first of its kind never changes, and a
         family that has run out of unseen things
         repeats). Only the
         shape follows the word — the spot, jitter, scale
         and colour below are worked out exactly as before
         from the group's hash and its melted kind
         proportions, so an item already placed keeps its
         place (and any place it was dragged to) and only
         becomes the thing its word's category names. A
         group where no word hit keeps the melted shape
         choice as before. */
      var drawVariant = variant, repCategory = null,
          drawEntries = kindEntries(kind);
      color = blendKindColor(gCounts, group.length, colorIndex);
      var repWord = groupRepresentativeWord(group);
      if (repWord){
        var driven = wordDrivenVariant(repWord);
        if (driven && driven.variant){
          drawVariant = driven.variant;
          repCategory = driven.category;
          if (driven.entries) drawEntries = driven.entries;
        }
      } else {
        var meltKind = meltedKind(gCounts, group.length, seedStr);
        if (meltKind !== kind){
          drawVariant = meltedVariant(meltKind, variant[1],
                                      seedStr, drawnShapes) || variant;
          drawEntries = kindEntries(meltKind);
        }
      }
      /* the same thing twice only once its family is
         exhausted; the swap is by title over every item
         in earned order, boxed ones included, so the
         cap and the box never reshuffle a shape */
      drawVariant = dedupeVariant(drawVariant, drawEntries,
                                  drawnTitles, seedStr);
      drawnShapes[drawVariant[0]] = (drawnShapes[drawVariant[0]] || 0) + 1;
      drawnTitles[itemTitle(drawVariant[0])] = true;
      /* the tap card's facts for this item: kind shares of
         the group as whole percents summing to 100
         (largest remainder), biggest first */
      var shareRows = KIND_ORDER
        .map(function(k){
          return { kind:k, pct:(gCounts[k] || 0) / group.length * 100 };
        })
        .filter(function(r){ return r.pct > 0; })
        .sort(function(a, b){ return b.pct - a.pct; });
      var floored = 0;
      shareRows.forEach(function(r){
        r.whole = Math.floor(r.pct); floored += r.whole;
      });
      shareRows.slice()
        .sort(function(a, b){ return (b.pct - b.whole) - (a.pct - a.whole); })
        .forEach(function(r){ if (floored < 100){ r.whole++; floored++; } });
      itemWhy[itemKey] = {
        title:itemTitle(drawVariant[0]),
        rep:repWord ? { w:repWord.w, kind:repWord.kind,
                        display:repWord.display || repWord.w,
                        category:repCategory } : null,
        shares:shareRows.filter(function(r){ return r.whole > 0; })
      };
      var inBox = !tidyRoomKeys[itemKey];
      if (inBox) tidyBoxedCount++; else tidyRoomCount++;
      /* a boxed item carries its own picture for the
         box list, drawn plainly (no wall strings) in
         the colour and feeling it would have in the
         room; room items are drawn below as before */
      var boxSvg = "";
      if (inBox){
        try{
          boxSvg = tintItemColors(
            softenItemColors(
              drawItem(drawVariant[0], null, color, null)),
            gValence / group.length) || "";
        }
        catch(e){ boxSvg = ""; }
      }
      tidyCatalog.push({
        key:itemKey, title:itemTitle(drawVariant[0]),
        kind:kind, inBox:inBox, index:g,
        shape:drawVariant[0], svg:boxSvg
      });
      var allowedTypes = SPOT_TYPES[variant[1]];
      var allowed = [];
      for (var s=0;s<SPOTS.length;s++){
        if (allowedTypes.indexOf(SPOTS[s].type) !== -1 && SPOTS[s].min <= (g+1)*perItem) allowed.push(s);
      }
      var start = allowed.length ? (seed >>> 8) % allowed.length : 0;
      var chosen = -1, layer = 0;
      for (var probe=0; probe<allowed.length; probe++){
        var idx = allowed[(start+probe) % allowed.length];
        if (!occupied[idx]){ chosen = idx; break; }
      }
      if (chosen === -1 && allowed.length){
        chosen = allowed[start];
        layer = 1 + (occupied[chosen] || 1);
      }
      if (chosen === -1) continue;
      occupied[chosen] = (occupied[chosen] || 0) + 1;
      var spot = SPOTS[chosen];
      var onFurniture = spot.type === "desk" || spot.type === "shelf" ||
                        spot.type === "lowtable";
      var jx = (rand()-.5)*10 + (layer ? ((layer%3)-1)*16 : 0);
      var jy = (rand()-.5)*6 + (layer ? Math.floor(layer/3)*10 - (layer%2)*5 : 0);
      if (onFurniture && !layer){ jx *= .35; jy *= .35; }
      var x = spot.x + jx, y = spot.y + jy;
      var custom = itemPos[itemKey];
      if (custom){ x = custom.x; y = custom.y; }
      var scale = spot.scale * (.92 + rand()*.16) * (layer ? Math.max(.66, 1-layer*.1) : 1);
      /* in the box: counted and listed, not drawn — its
         spot above stays occupied on paper so nothing
         else in the room shifts */
      if (inBox) continue;
      var isWall = spot.type === "wallL" || spot.type === "wallR";
      var meta = { side: spot.side || "R", wall: isWall };
      /* one bad drawing must never blank the whole room:
         butterfly/bee once returned undefined (a line break
         right after `return`), which threw here and left
         the count at 0 with no items at all */
      var inner = "";
      try{
        inner = tintItemColors(
          softenItemColors(drawItem(drawVariant[0], rand, color, meta)),
          gValence / group.length) || "";
      }
      catch(e){ inner = ""; }
      var scaleStr = f1(scale*100)/100;
      items.push({
        depth: y - (isWall && !custom ? 200 : 0),
        /* the hit circle sits OUTSIDE the scaled drawing, so it is
           always 152 units across — about 68px on a phone screen —
           however small the item itself is drawn */
        svg: '<g class="drag-item" tabindex="0" role="button" aria-label="' + itemTitle(drawVariant[0]) + t("dragSuffix") + '"' +
             ' data-key="' + itemKey + '" data-x="' + f1(x) + '" data-y="' + f1(y) +
             '" data-scale="' + scaleStr + '"' +
             ' transform="translate(' + f1(mapX(x)) + ' ' + f1(mapY(y)) + ')">' +
             '<circle class="hit" cx="0" cy="-22" r="76" fill="transparent" fill-opacity="0" opacity="0"/>' +
             '<g class="item-visual" transform="scale(' + scaleStr + ')">' +
             (g === newIndex ? '<g class="obj-new">' + inner + '</g>' : inner) + '</g></g>'
      });
      if (g === newIndex) newPos = { x:x, y:y };
    }
    items.sort(function(a,b){ return a.depth - b.depth; });
    document.getElementById("objects").innerHTML = items.map(function(it){ return it.svg; }).join("");

    if (newPos){
      document.getElementById("ripples").innerHTML =
        '<ellipse class="ripple-ring" cx="' + f1(mapX(newPos.x)) + '" cy="' + f1(mapY(newPos.y)-8) +
        '" rx="28" ry="12" fill="none" stroke="#ffffff" stroke-width="3.5"/>';
      setTimeout(function(){ document.getElementById("ripples").innerHTML = ""; }, 2200);
    }

    /* メイスター: saved drag position, or the bed to start.
       The copied PNG clones the whole SVG, so it follows. */
    var meister = document.getElementById("meisterPos");
    var mp = itemPos["meister"] || { x:452, y:448 };
    meister.setAttribute("transform", "translate(" + f1(mp.x) + " " + f1(mp.y) + ")");
    meister.setAttribute("data-x", f1(mp.x));
    meister.setAttribute("data-y", f1(mp.y));
    var mVisual = meister.querySelector(".item-visual");
    if (mVisual) mVisual.setAttribute("transform", "scale(1)");

    /* the tidy box: saved place, count on its label, and
       its list if it is open (see js/tidy-box.js) */
    if (typeof updateTidyBox === "function") updateTidyBox();

    document.getElementById("totalCount").textContent = total;
  }

  /* ---------- toast ----------
     The memo input is gone — posts arrive through the
     Mastodon link (or a JSON import). The saved memos,
     the JSON shape and every storage key are exactly
     as before; only the input and its button went. */
  var wrapEl = document.getElementById("roomWrap");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function showToast(text){
    var toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = text;
    wrapEl.appendChild(toast);
    if (!reduced){
      toast.animate([
        { opacity:0, transform:"translateX(-50%) translateY(8px)" },
        { opacity:1, transform:"translateX(-50%) translateY(0)", offset:.18 },
        { opacity:1, transform:"translateX(-50%) translateY(0)", offset:.82 },
        { opacity:0, transform:"translateX(-50%) translateY(-6px)" }
      ], { duration:2800, easing:"ease-out" });
    }
    setTimeout(function(){ if (toast.parentNode) toast.remove(); }, 2900);
  }

  /* ---------- drag earned items by hand ---------- */
  var svgEl = document.getElementById("roomSvg");
  function svgPoint(ev){
    var pt = svgEl.createSVGPoint();
    pt.x = ev.clientX; pt.y = ev.clientY;
    var m = svgEl.getScreenCTM();
    if (!m) return { x:0, y:0 };
    var p = pt.matrixTransform(m.inverse());
    return { x:p.x, y:p.y };
  }
  function clampItem(x, y){
    /* items and メイスター can be put anywhere in the visible
       room, including the foreground floor at the bottom of
       the screen that taller screens reveal: the lower bound
       is the bottom of the visible room itself (which ends
       just above the input bar), with a small margin so the
       item's base stays in view and is never hidden behind
       the bar. The other sides keep to the core room, so
       nothing is lost on a differently shaped screen. */
    var r = currentRect || baseRect(0);
    return {
      x:Math.max(Math.max(56, r[0] + 36), Math.min(Math.min(844, r[0] + r[2] - 36), x)),
      y:Math.max(Math.max(36, r[1] + 44), Math.min(r[1] + r[3] - 16, y))
    };
  }
  /* ---------- why this item: tap card ----------
     A tap (press without dragging) on an item shows a
     small card by it: the item's name, the representative
     word that chose it with its Bunrui Goihyo category
     and the item family that category brought — or that
     no word hit and it came from the kind shares — and
     the group's kind shares. The memo text itself is
     never shown. Tapping the item again, tapping
     elsewhere in the room, the ×, or Escape closes it;
     dragging closes it too. */
  var whyCard = null, whyOpenKey = null;
  function closeItemWhy(){
    whyOpenKey = null;
    if (whyCard) whyCard.hidden = true;
  }
  function showItemWhy(key){
    var info = itemWhy[key];
    var g = svgEl.querySelector('[data-key="' + key + '"]');
    if (!info || !g){ closeItemWhy(); return; }
    if (!whyCard){
      whyCard = document.createElement("div");
      whyCard.className = "item-why";
      whyCard.setAttribute("role", "status");
      wrapEl.appendChild(whyCard);
    }
    whyCard.textContent = "";
    var head = document.createElement("h2");
    head.textContent = info.title;
    var why = document.createElement("p");
    why.textContent = info.rep
      ? (info.rep.category
          ? t("whyRepCat", info.rep.display || info.rep.w,
              lang === "en"
                ? (info.rep.category.nameEn ||
                   info.rep.category.name)
                : info.rep.category.name,
              lang === "en" ? info.rep.category.poolEn
                            : info.rep.category.poolJa)
          : t("whyRep", info.rep.display || info.rep.w,
              STR[lang].kindNames[info.rep.kind]))
      : t("whyNoWord");
    var kinds = document.createElement("p");
    kinds.className = "why-kinds";
    kinds.textContent = t("whyKinds") + info.shares.map(function(r){
      return STR[lang].kindNames[r.kind] + " " + r.whole + "%";
    }).join(t("whyJoin"));
    var closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "why-close";
    closeBtn.textContent = "×";
    closeBtn.setAttribute("aria-label", t("close"));
    closeBtn.addEventListener("click", closeItemWhy);
    /* and the way into the tidy box: the item leaves the
       room and its place is kept; nothing past the cap
       takes its spot (an automatic item the strict cap
       had pushed into the box may come back, though) */
    var boxBtn = document.createElement("button");
    boxBtn.type = "button";
    boxBtn.className = "why-box-btn";
    boxBtn.textContent = t("putInBox");
    boxBtn.addEventListener("click", function(){
      tidyMoveToBox(key);
      closeItemWhy();
      renderRoom();
      showToast(t("boxedToast"));
    });
    whyCard.appendChild(head);
    whyCard.appendChild(why);
    whyCard.appendChild(kinds);
    whyCard.appendChild(boxBtn);
    whyCard.appendChild(closeBtn);
    whyCard.hidden = false;
    whyOpenKey = key;
    /* by the item, above it unless that runs off the top,
       and kept inside the room on both sides */
    var pt = svgEl.createSVGPoint();
    pt.x = parseFloat(g.getAttribute("data-x"));
    pt.y = parseFloat(g.getAttribute("data-y")) - 22;
    var m = svgEl.getScreenCTM();
    var wrapRect = wrapEl.getBoundingClientRect();
    var px = wrapRect.width / 2, py = wrapRect.height / 2;
    if (m){
      var sp = pt.matrixTransform(m);
      px = sp.x - wrapRect.left; py = sp.y - wrapRect.top;
    }
    var w = whyCard.offsetWidth, h = whyCard.offsetHeight;
    var left = Math.max(8, Math.min(wrapRect.width - w - 8, px - w / 2));
    var top = py - h - 40;
    if (top < 8) top = Math.min(wrapRect.height - h - 8, py + 40);
    whyCard.style.left = Math.round(left) + "px";
    whyCard.style.top = Math.round(top) + "px";
  }
  document.addEventListener("keydown", function(ev){
    if (ev.key === "Escape") closeItemWhy();
  });

  var drag = null;
  /* Listen on the whole room, capture the pointer on the room
     itself (a stable element that is never re-rendered), and
     keep touch-action:none on the room (see CSS) so the browser
     never takes the gesture over as a scroll. */
  svgEl.addEventListener("pointerdown", function(ev){
    if (drag) return;
    var g = ev.target.closest ? ev.target.closest(".drag-item") : null;
    if (!g){ closeItemWhy(); return; }
    ev.preventDefault();
    var p = svgPoint(ev);
    var visual = g.querySelector(".item-visual");
    drag = {
      g:g, visual:visual, key:g.getAttribute("data-key"),
      scale:parseFloat(g.getAttribute("data-scale")),
      x:parseFloat(g.getAttribute("data-x")), y:parseFloat(g.getAttribute("data-y")),
      startX:p.x, startY:p.y, nx:null, ny:null, moved:false, pointerId:ev.pointerId
    };
    if (svgEl.setPointerCapture){
      try{ svgEl.setPointerCapture(ev.pointerId); }catch(e){}
    }
    if (g.parentNode) g.parentNode.appendChild(g);
    g.classList.add("dragging");
    if (visual) visual.setAttribute("transform", "scale(" + f1(drag.scale * 112) / 100 + ")");
  });
  svgEl.addEventListener("pointermove", function(ev){
    if (!drag || ev.pointerId !== drag.pointerId) return;
    ev.preventDefault();
    var p = svgPoint(ev);
    var pos = clampItem(drag.x + p.x - drag.startX, drag.y + p.y - drag.startY);
    if (Math.abs(pos.x - drag.x) + Math.abs(pos.y - drag.y) > 2){
      if (!drag.moved) closeItemWhy();
      drag.moved = true;
    }
    drag.nx = pos.x; drag.ny = pos.y;
    drag.g.setAttribute("transform",
      "translate(" + f1(pos.x) + " " + f1(pos.y) + ")");
    drag.g.setAttribute("data-x", f1(pos.x));
    drag.g.setAttribute("data-y", f1(pos.y));
  });
  /* belt and braces: while dragging, no touch scrolling at all */
  svgEl.addEventListener("touchmove", function(ev){
    if (drag) ev.preventDefault();
  }, { passive:false });
  svgEl.addEventListener("contextmenu", function(ev){ ev.preventDefault(); });
  function endDrag(ev, isTap){
    if (!drag || ev.pointerId !== drag.pointerId) return;
    var finished = drag;
    drag = null;
    if (finished.moved && finished.nx !== null){
      itemPos[finished.key] = { x:Math.round(finished.nx), y:Math.round(finished.ny) };
      saveItemPos();
    }
    renderRoom();
    /* a press that never moved is a tap, not a drag: it
       toggles the why card for that item (メイスター has
       none, so tapping there just closes), and tapping
       the tidy box opens or closes its list */
    if (isTap && !finished.moved){
      if (finished.key === "tidy-box"){
        /* tapping the box calls a waiting swap off */
        cancelTidySwap(false);
        closeItemWhy();
        toggleTidyBox();
      }
      /* while a swap is waiting, tapping a room item
         puts it in the box and brings the chosen item
         out instead of opening its card (メイスター is
         not a small item, so tapping there waits) */
      else if (tidySwapKey && finished.key !== "meister")
        completeTidySwap(finished.key);
      else if (tidySwapKey) { /* keep waiting */ }
      else if (whyOpenKey === finished.key) closeItemWhy();
      else showItemWhy(finished.key);
    }
  }
  svgEl.addEventListener("pointerup", function(ev){ endDrag(ev, true); });
  svgEl.addEventListener("pointercancel", endDrag);
  svgEl.addEventListener("lostpointercapture", endDrag);
  svgEl.addEventListener("keydown", function(ev){
    var g = ev.target.closest ? ev.target.closest(".drag-item") : null;
    if (!g) return;
    if (ev.key === "Enter" || ev.key === " "){
      ev.preventDefault();
      var tapKey = g.getAttribute("data-key");
      if (tapKey === "tidy-box"){
        cancelTidySwap(false);
        closeItemWhy();
        toggleTidyBox();
      }
      else if (tidySwapKey && tapKey !== "meister")
        completeTidySwap(tapKey);
      else if (tidySwapKey) { /* keep waiting */ }
      else if (whyOpenKey === tapKey) closeItemWhy();
      else showItemWhy(tapKey);
      return;
    }
    var step = ev.shiftKey ? 24 : 8, dx = 0, dy = 0;
    if (ev.key === "ArrowLeft") dx = -step;
    else if (ev.key === "ArrowRight") dx = step;
    else if (ev.key === "ArrowUp") dy = -step;
    else if (ev.key === "ArrowDown") dy = step;
    else return;
    ev.preventDefault();
    var pos = clampItem(parseFloat(g.getAttribute("data-x")) + dx,
                        parseFloat(g.getAttribute("data-y")) + dy);
    var key = g.getAttribute("data-key");
    itemPos[key] = { x:Math.round(pos.x), y:Math.round(pos.y) };
    saveItemPos();
    renderRoom();
    var again = svgEl.querySelector('[data-key="' + key + '"]');
    if (again && again.focus) again.focus();
  });

