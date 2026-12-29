"use strict";
/* お片付け箱: 部屋の上限を超えた小物と、手でしまった小物 */
  /* ---------- the tidy box ----------
     The room never holds more small items than the
     chosen cap (settings.roomLimit: 20, 40, 60 or all
     of them; 40 unless changed) — the cap is strict,
     dragged items included. Which items fill the room
     is worked out on every render, in this order of
     priority, oldest first within each kind: items
     brought back from the box by hand (the most
     recently brought back first), items dragged to a
     place by hand (a saved itemPos), then the oldest
     items up to the cap. Everything else — items past
     the cap that were never dragged or brought back,
     automatic items pushed out by dragged or returned
     ones when the room was already over the cap, and
     any item put away by hand from its tap card, a
     dragged one included — lives in the box drawn in
     the room, in the one shared frame with the graph
     entry at the lower right, instead of not being
     drawn at all.
     Nothing is deleted to enforce the cap: an item
     pushed into the box keeps its record and its
     dragged place, and comes back on its own when a
     place opens for it (the cap is raised, or a
     dragged item is put away) — but putting an item
     away never pulls an item past the cap that was
     never dragged or brought back into the room, so
     tidying still simply leaves the room with fewer.
     With the cap at "all" nothing is boxed on its
     own: only what was put away by hand is in the box.
     Tapping the box lists what is inside, grouped by
     kind and shown as each item's own picture; a name
     is not shown until its picture is tapped (tapping
     again hides it), and post text is never shown,
     here or anywhere else in the room. An item comes
     back from the box at once while the room holds
     fewer than the cap. At the cap, pressing its
     return button instead starts a swap: a short
     guide asks for one item in the room to be put
     away, the list closes, and tapping a room item
     puts that item in the box and brings the chosen
     one out in its place, so the room stays at the
     cap. The guide's cancel button, tapping the box
     again, or Escape calls the swap off and reopens
     the list. Which side each item is on is kept in
     its own storage entry (see storage.js); the
     memos, their {date, text, kind} shape, the
     existing keys and every dragged place (itemPos,
     the box's own included) are untouched, so an
     item that returns lands where it was.
     renderRoom rebuilds tidyCatalog on every render:
     one entry per item, in the order the items were
     earned, with the title, majority kind and picture
     the room worked out for it and which side of the
     box it is on. */
  var tidyCatalog = [];
  var tidyRoomCount = 0, tidyBoxedCount = 0;
  var tidyBoxOpen = false;
  /* the boxed item waiting to swap with a room item,
     or null when no swap is being chosen */
  var tidySwapKey = null;

  /* the set of item keys in the room, from every item's
     key in earned order: hand-boxed items are out, and
     of the rest only returned, dragged and oldest-up-
     to-the-cap items are eligible at all, filling the
     cap in that priority order — so the room can
     never hold more than the cap, however many items
     were dragged or brought back before */
  function tidyRoomKeySet(keys){
    var cap = roomItemLimit();
    var room = {}, seen = {};
    if (cap === Infinity){
      keys.forEach(function(key){
        if (tidyBoxState.boxed.indexOf(key) === -1)
          room[key] = true;
      });
      return room;
    }
    var returnedRank = {};
    tidyBoxState.returned.forEach(function(key, i){
      returnedRank[key] = i;
    });
    var eligible = [];
    keys.forEach(function(key, index){
      if (seen[key]) return;
      seen[key] = true;
      if (tidyBoxState.boxed.indexOf(key) !== -1) return;
      var tier;
      if (tidyBoxState.returned.indexOf(key) !== -1) tier = 0;
      else if (itemPos[key]) tier = 1;
      else if (index < cap) tier = 2;
      else return;
      eligible.push({
        key:key, index:index, tier:tier,
        /* brought back most recently stays first */
        rank:tier === 0 ? -returnedRank[key] : index
      });
    });
    eligible.sort(function(a, b){
      return a.tier - b.tier || a.rank - b.rank ||
             a.index - b.index;
    });
    eligible.slice(0, cap).forEach(function(it){
      room[it.key] = true;
    });
    return room;
  }
  function tidyMoveToBox(key){
    var at = tidyBoxState.returned.indexOf(key);
    if (at !== -1) tidyBoxState.returned.splice(at, 1);
    if (tidyBoxState.boxed.indexOf(key) === -1)
      tidyBoxState.boxed.push(key);
    saveTidyBoxState();
  }
  /* mark an item as brought back by hand, so it is
     eligible past the cap and stays ahead of dragged
     and automatic items; the caller saves */
  function tidyMarkReturned(key){
    var at = tidyBoxState.boxed.indexOf(key);
    if (at !== -1) tidyBoxState.boxed.splice(at, 1);
    if (tidyBoxState.returned.indexOf(key) === -1)
      tidyBoxState.returned.push(key);
  }
  /* false while the room holds the cap: the item stays
     in the box and the caller starts a swap instead */
  function tidyReturnToRoom(key){
    if (tidyRoomCount >= roomItemLimit()) return false;
    tidyMarkReturned(key);
    saveTidyBoxState();
    return true;
  }

  /* ---------- swapping at the cap ----------
     The guide over the room while a swap is being
     chosen: short, and it never blocks a tap on the
     room itself — only its cancel button takes taps */
  function updateTidySwapGuide(){
    var guide = document.getElementById("tidySwapGuide");
    if (!guide) return;
    guide.hidden = !tidySwapKey;
    if (!tidySwapKey) return;
    document.getElementById("tidySwapText").textContent =
      t("tidySwapGuide");
    document.getElementById("tidySwapCancel").textContent =
      t("tidySwapCancel");
  }
  function startTidySwap(key){
    tidySwapKey = key;
    if (typeof closeItemWhy === "function") closeItemWhy();
    closeTidyBox();
    updateTidySwapGuide();
    /* the choice is made by tapping (or, by keyboard,
       pressing Enter on) a room item, so focus starts
       on the first of them */
    var first = document.querySelector("#objects .drag-item");
    if (first && first.focus) first.focus();
  }
  function cancelTidySwap(reopen){
    if (!tidySwapKey) return false;
    tidySwapKey = null;
    updateTidySwapGuide();
    if (reopen) openTidyBox();
    return true;
  }
  /* a room item was tapped while a swap was waiting:
     it goes in the box and the chosen item comes out
     in its place, the room staying at the cap */
  function completeTidySwap(roomKey){
    if (!tidySwapKey || roomKey === tidySwapKey ||
        roomKey === "tidy-box" || roomKey === "meister")
      return false;
    var desired = tidySwapKey;
    tidyMoveToBox(roomKey);
    tidyMarkReturned(desired);
    saveTidyBoxState();
    tidySwapKey = null;
    updateTidySwapGuide();
    if (typeof closeItemWhy === "function") closeItemWhy();
    renderRoom();
    showToast(t("tidySwappedToast"));
    var out = document.querySelector(
      '#objects .drag-item[data-key="' + desired + '"]');
    if (out && out.focus) out.focus();
    return true;
  }
  /* on every render: a waiting swap whose item is no
     longer in the box (the room was cleared, the memos
     regrouped) is called off quietly, and one whose
     room has dropped under the cap — the cap was
     raised in the settings, say — simply comes out */
  function settleTidySwap(){
    if (!tidySwapKey) return;
    var entry = null;
    tidyCatalog.forEach(function(it){
      if (it.key === tidySwapKey) entry = it;
    });
    if (!entry || !entry.inBox){
      tidySwapKey = null;
      updateTidySwapGuide();
      return;
    }
    if (tidyRoomCount < roomItemLimit()){
      var desired = tidySwapKey;
      tidySwapKey = null;
      updateTidySwapGuide();
      tidyMarkReturned(desired);
      saveTidyBoxState();
      renderRoom();
      showToast(t("returnedToast"));
      return;
    }
    updateTidySwapGuide();
  }

  /* the box in the room: its saved place (or, to start,
     its home place in the shared frame at the lower
     right, just left of the notebook entry pill
     (which sits between the box and the graph entry),
     its foot roughly level with the pills' pictures;
     a place dragged to by hand is never moved), the
     frame itself, the count on its label, and its
     name for assistive tech, refreshed on every
     render. The pills are HTML over the SVG room, so
     their places are converted into room coordinates
     through the current viewBox, and the frame —
     drawn in the room behind the box — is sized
     around the notebook and graph pills and the box
     together, so the three sit in the one frame
     however the room is fitted to the screen.
     A box dragged well away from home keeps its saved
     place and the frame holds the notebook and graph
     entries until the box is dragged back near home,
     where it settles into its slot in the frame,
     level with the notebook and graph entries — a
     place saved by an older
     layout near home must not leave the entries
     staggered inside the frame, with the box label
     spilling past its foot. While the graphs are open
     the pill is slipped away by a CSS transform, so
     its measured place is not its resting place: the
     home place and the frame keep their last resting
     geometry until it returns. */
  var tidyBoxHome = null;

  function dashIsSlippedAway(){
    var wrap = document.getElementById("roomWrap");
    return !!(wrap && wrap.classList.contains("dash-open"));
  }
  /* an entry pill's place in room coordinates, and
     the room units per screen pixel, or null */
  function entryPillPlace(id){
    var rect = currentRect || [50, -30, 800, 880];
    var svg = document.getElementById("roomSvg");
    var pill = document.getElementById(id);
    if (!svg || !pill) return null;
    var sr = svg.getBoundingClientRect();
    var pr = pill.getBoundingClientRect();
    if (!sr.width || !pr.width) return null;
    var scale = rect[2] / sr.width;
    return {
      rect: rect, scale: scale,
      left: rect[0] + (pr.left - sr.left) * scale,
      top: rect[1] + (pr.top - sr.top) * scale,
      right: rect[0] + (pr.right - sr.left) * scale,
      bottom: rect[1] + (pr.bottom - sr.top) * scale
    };
  }
  function graphPillPlace(){ return entryPillPlace("dashBubble"); }
  function notebookPillPlace(){
    return entryPillPlace("lifelogBubble");
  }

  function tidyBoxDefaultPlace(){
    if (dashIsSlippedAway() && tidyBoxHome) return tidyBoxHome;
    var rect = currentRect || [50, -30, 800, 880];
    var pill = notebookPillPlace() || graphPillPlace();
    if (pill){
      /* level with the notebook and graph entries:
         the box's foot on their pictures' feet (the
         label sits under each picture), its centre a
         picture's width left of the notebook pill */
      tidyBoxHome = {
        x: Math.max(rect[0] + 40,
             Math.min(rect[0] + rect[2] - 40,
               pill.left - (60 + 10 * pill.scale))),
        y: pill.top + 41 * pill.scale
      };
      return tidyBoxHome;
    }
    return { x: rect[0] + rect[2] - 300,
             y: Math.max(840, rect[1] + rect[3] - 110) };
  }

  /* where the box is drawn: its saved place, except
     near home, where it settles into its frame slot
     (the saved place itself is left untouched) */
  function tidyBoxPlace(){
    var saved = itemPos["tidy-box"];
    if (!saved) return tidyBoxDefaultPlace();
    var home = tidyBoxDefaultPlace();
    if (Math.hypot(saved.x - home.x, saved.y - home.y) <= 170)
      return home;
    return saved;
  }

  /* size the shared frame around the notebook and
     graph pills and, while the box is in its slot,
     the box as well: the frame is exactly the pills'
     height plus a little padding, so it stays short,
     all three labels sit inside it, and the gap
     above the bar below the room is kept */
  function updateFloorEntryFrame(pos){
    var frame = document.getElementById("floorEntryFrame");
    if (!frame || dashIsSlippedAway()) return;
    var pill = graphPillPlace();
    if (!pill) return;
    var home = tidyBoxDefaultPlace();
    var nearHome = Math.hypot(pos.x - home.x, pos.y - home.y) <= 170;
    var pad = 7 * pill.scale;
    var left = pill.left, top = pill.top,
        right = pill.right, bottom = pill.bottom;
    var notebook = notebookPillPlace();
    if (notebook){
      left = Math.min(left, notebook.left);
      top = Math.min(top, notebook.top);
      right = Math.max(right, notebook.right);
      bottom = Math.max(bottom, notebook.bottom);
    }
    if (nearHome)
      left = Math.min(left, pos.x - 62);
    left -= pad; top -= pad; right += pad; bottom += pad;
    var rx = Math.min(24 * pill.scale, (bottom - top) / 2);
    Array.prototype.forEach.call(frame.querySelectorAll("rect"),
      function(r){
        r.setAttribute("x", f1(left));
        r.setAttribute("y", f1(top));
        r.setAttribute("width", f1(right - left));
        r.setAttribute("height", f1(bottom - top));
        r.setAttribute("rx", f1(rx));
      });
  }

  function updateTidyBox(){
    var box = document.getElementById("tidyBox");
    if (!box) return;
    /* dragging lifts the box to the end of the SVG; put it
       back over the items and under the light */
    var ripples = document.getElementById("ripples");
    if (ripples && box.parentNode &&
        (ripples.compareDocumentPosition(box) &
         Node.DOCUMENT_POSITION_FOLLOWING))
      box.parentNode.insertBefore(box, ripples);
    var pos = tidyBoxPlace();
    box.setAttribute("transform",
      "translate(" + f1(pos.x) + " " + f1(pos.y) + ")");
    box.setAttribute("data-x", f1(pos.x));
    box.setAttribute("data-y", f1(pos.y));
    /* the drag lift scales the picture up; settle it
       back to its own size once the drag is over */
    var visual = box.querySelector(".item-visual");
    if (visual) visual.setAttribute("transform",
      "scale(" + (box.getAttribute("data-scale") || 1) + ")");
    updateFloorEntryFrame(pos);
    box.setAttribute("aria-label", t("tidyBoxAria"));
    var label = document.getElementById("tidyBoxLabel");
    if (label) label.textContent = t("tidyBoxShort");
    box.setAttribute("aria-expanded", tidyBoxOpen ? "true" : "false");
    settleTidySwap();
    if (tidyBoxOpen) renderTidyBoxList();
  }

  /* the list inside the box, by kind in KIND_ORDER, each
     item shown as its picture with its own way back to
     the room; its name stays hidden until the picture
     is tapped, and tapping again hides it. While the
     room holds the cap, the return button starts a
     swap instead of bringing the item straight out,
     and the note at the top says so. */
  function renderTidyBoxList(){
    var panel = document.getElementById("tidyBoxPanel");
    if (!panel) return;
    panel.setAttribute("aria-label", t("tidyBox"));
    document.getElementById("tidyBoxTitle").textContent = t("tidyBox");
    var closeBtn = document.getElementById("tidyBoxClose");
    closeBtn.setAttribute("aria-label", t("close"));
    var cap = roomItemLimit();
    document.getElementById("tidyBoxNote").textContent =
      t("tidyBoxNote", tidyRoomCount, cap, tidyBoxedCount);
    var full = tidyRoomCount >= cap && tidyBoxedCount > 0;
    var fullNote = document.getElementById("tidyBoxFull");
    fullNote.hidden = !full;
      fullNote.textContent = full ? t("tidyBoxFull") : "";
    var list = document.getElementById("tidyBoxList");
    list.textContent = "";
    if (!tidyBoxedCount){
      var empty = document.createElement("p");
      empty.className = "tidy-empty";
      empty.textContent = t("tidyBoxEmpty");
      list.appendChild(empty);
      return;
    }
    KIND_ORDER.forEach(function(kind){
      var rows = tidyCatalog.filter(function(it){
        return it.inBox && it.kind === kind;
      });
      if (!rows.length) return;
      var sec = document.createElement("section");
      sec.className = "tidy-sec";
      sec.setAttribute("data-kind", kind);
      var head = document.createElement("h3");
      var dot = document.createElement("span");
      dot.className = "tidy-dot";
      dot.style.background = KINDS[kind].color;
      var name = document.createElement("span");
      name.className = "tidy-kind-name";
      name.textContent = STR[lang].kindNames[kind];
      var n = document.createElement("span");
      n.className = "tidy-kind-count";
      n.textContent = t("tidyBoxCount", rows.length);
      head.appendChild(dot);
      head.appendChild(name);
      head.appendChild(n);
      sec.appendChild(head);
      rows.forEach(function(it){
        var row = document.createElement("div");
        row.className = "tidy-row";
        row.setAttribute("data-key", it.key);
        /* the item's own picture, as drawn for the room;
           tapping it shows or hides the name under it */
        var pic = document.createElement("button");
        pic.type = "button";
        pic.className = "tidy-item-pic";
        pic.setAttribute("aria-expanded", "false");
        pic.setAttribute("aria-label", t("tidyItemNameToggle"));
        pic.innerHTML = '<svg viewBox="-42 -70 84 78" ' +
          'aria-hidden="true" focusable="false">' +
          (it.svg || "") + "</svg>";
        var title = document.createElement("span");
        title.className = "tidy-item-name";
        title.textContent = it.title;
        title.hidden = true;
        pic.addEventListener("click", function(){
          title.hidden = !title.hidden;
          pic.setAttribute("aria-expanded",
                           title.hidden ? "false" : "true");
        });
        var back = document.createElement("button");
        back.type = "button";
        back.className = "tidy-return";
        back.textContent = t("returnToRoom");
        back.addEventListener("click", function(){
          if (tidyRoomCount >= roomItemLimit()){
            startTidySwap(it.key);
            return;
          }
          if (!tidyReturnToRoom(it.key)){
            renderTidyBoxList();
            return;
          }
          renderRoom(); /* redraws the room and, still
                           open, this list without the item */
          showToast(t("returnedToast"));
        });
        row.appendChild(pic);
        row.appendChild(title);
        row.appendChild(back);
        sec.appendChild(row);
      });
      list.appendChild(sec);
    });
  }

  function openTidyBox(){
    tidyBoxOpen = true;
    document.getElementById("tidyBoxPanel").hidden = false;
    updateTidyBox();
    var closeBtn = document.getElementById("tidyBoxClose");
    if (closeBtn && closeBtn.focus) closeBtn.focus();
  }
  function closeTidyBox(){
    tidyBoxOpen = false;
    document.getElementById("tidyBoxPanel").hidden = true;
    updateTidyBox();
  }
  function toggleTidyBox(){
    if (tidyBoxOpen) closeTidyBox();
    else openTidyBox();
  }
  /* language switch: the box and, if open, its list */
  function refreshTidyBoxUi(){ updateTidyBox(); }

  document.getElementById("tidyBoxClose")
    .addEventListener("click", closeTidyBox);
  document.getElementById("tidyBoxPanel")
    .addEventListener("click", function(ev){
      /* a tap on the dimmed room around the card closes */
      if (ev.target === this) closeTidyBox();
    });
  document.getElementById("tidySwapCancel")
    .addEventListener("click", function(){
      cancelTidySwap(true);
    });
  document.addEventListener("keydown", function(ev){
    if (ev.key !== "Escape") return;
    if (tidyBoxOpen){ closeTidyBox(); return; }
    /* a waiting swap is called off, back to the list —
       unless another layer (menu, graphs, picture) is
       the one Escape is meant for */
    var menu = document.getElementById("menuPanel");
    var dash = document.getElementById("dashOverlay");
    var png = document.getElementById("pngOverlay");
    if (tidySwapKey && menu && menu.hidden &&
        dash && dash.hidden && png && png.hidden)
      cancelTidySwap(true);
  });
