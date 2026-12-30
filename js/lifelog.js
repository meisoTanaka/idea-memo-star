"use strict";
/* 日記: 「くらべる」と、自動で決めた1件の「これまで」 */
  /* ---------- diary (internal names: lifelog) ----------
     A separate page opened from the diary entry
     between the tidy box and the graph entry in the
     shared frame at the lower right (see index.html
     and js/tidy-box.js), with its own way back to
     the room. Inside, two tabs in the graphs' shape
     — the same sliding cushion, the same switch —
     hold 「くらべる」 first and 「これまで」 (the
     timeline) second, and each opening starts on
     the first tab.
     The first tab carries three smaller sub-tabs —
     「24時間」, 「7日」, 「30日」 — and each
     opening starts on 「24時間」: one card each,
     the most recent stretch of that length against
     「普段」, the median of the same-length stretches
     before it, cut by the clock from now rather
     than by the calendar
     (see recentCompareModel in js/today-usual.js).
     It recomputes from the memos each time it
     renders and stores nothing.
     The second tab is the timeline, the one place
     post text is shown — the one post kept for a
     day — and only while that tab is showing:
     switching away or closing the page empties it
     out of the DOM again, and the room, the box and
     the item cards never show post text, as before.
     There is nothing to choose for the timeline. No
     AI and nothing sent anywhere: a day's posts are
     grouped where each follows the one before within
     ten minutes (exactly ten minutes still joins),
     and the day's one post is decided automatically
     — the representative of the largest group (when
     groups tie for size, the stronger
     representative, then the newest, comes first),
     the representative itself picked inside its
     group by plain rules: a made-or-finished word
     first, then a link, then length. Past days are
     decided the same way, so a day missed at the
     time still gets its one. The timeline lists,
     newest first, each day in the chosen period that
     has posts, with its post count and that
     automatic one; the period is the graphs' own —
     one week, one month or three months, ending on
     the newest memo's day, one week each time the
     page opens — and it moves the timeline only,
     never the compare cards.
     Both tabs are worked out from the memos each
     time the page opens, so nothing new is stored:
     the records, the JSON shape {date, text, kind},
     the JSON written out and every existing storage
     key are unchanged — the internal lifelog names
     and the lifelog's own key (LIFELOG_KEY in
     js/storage.js) keep their old spelling — and an
     entry left in that key by the earlier
     choose-it-yourself version is left untouched and
     not read. */
  var lifelogIsOpen = false;
  var lifelogView = "usual";
  var lifelogPeriodDays = 7;
  var lifelogCompareView = "24h";
  var LIFELOG_VIEWS = ["usual", "timeline"];
  var LIFELOG_COMPARE_VIEWS = ["24h", "7d", "30d"];
  var LIFELOG_GROUP_MS = 10 * 60000;
  /* made-or-finished words: 完成・できた・作った and
     their kin, and the English equivalents. Wanting
     to make (作りたい) does not count — only the done
     forms are listed */
  var LIFELOG_MADE_RE = new RegExp(
    "完成|できた|出来た|作った|つくった|作りました|つくりました|" +
    "仕上が|終わった|おわった|達成|公開した|リリースした|" +
    "描いた|書いた|縫った|編んだ|焼いた|建てた|直した|" +
    "\\b(done|finished|completed|made|created|published|" +
    "released|built|drew|wrote)\\b", "i");
  var LIFELOG_LINK_RE = /https?:\/\/|www\./i;

  function lifelogDayKey(d){
    function pad(n){ return (n < 10 ? "0" : "") + n; }
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) +
      "-" + pad(d.getDate());
  }
  function lifelogParseDay(dayKey){
    var parts = String(dayKey).split("-").map(Number);
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }
  function lifelogDatedMemos(){
    var out = [];
    memos.forEach(function(m){
      var d = new Date(m.date);
      if (!isNaN(d)) out.push({ m:m, d:d });
    });
    out.sort(function(a, b){ return a.d - b.d; });
    return out;
  }
  /* one day's posts in groups: a post joins the group
     before it when it follows the previous post within
     ten minutes, the boundary itself included, so a
     run of posts each ten minutes apart is one group */
  function lifelogGroupsForDay(dayKey){
    var groups = [], current = null, prev = null;
    lifelogDatedMemos().forEach(function(entry){
      if (lifelogDayKey(entry.d) !== dayKey) return;
      if (!current || entry.d - prev.d > LIFELOG_GROUP_MS){
        current = [];
        groups.push(current);
      }
      current.push(entry);
      prev = entry;
    });
    return groups;
  }
  /* how strongly a post reads as the one to keep: a
     made-or-finished word outweighs a link, which
     outweighs length, and length is capped so a very
     long post alone never beats either */
  function lifelogScore(text){
    var s = String(text);
    var made = LIFELOG_MADE_RE.test(s);
    var link = LIFELOG_LINK_RE.test(s);
    var length = s.length;
    return {
      made:made, link:link, length:length,
      score:(made ? 100 : 0) + (link ? 40 : 0) +
        Math.min(length, 160) * 0.2
    };
  }
  function lifelogRepresentative(group){
    var best = null;
    group.forEach(function(entry){
      var scored = lifelogScore(entry.m.text);
      var cand = { entry:entry, made:scored.made,
                   link:scored.link, length:scored.length,
                   score:scored.score };
      if (!best || cand.score > best.score ||
          (cand.score === best.score &&
           (cand.length > best.length ||
            (cand.length === best.length &&
             cand.entry.d > best.entry.d))))
        best = cand;
    });
    return best;
  }
  /* the day's one post, decided automatically: one
     representative per group, the largest group first
     (within one size the stronger representative
     first, then the newest), and the first of those
     is the day's one — for today and for a past day
     alike, with no choosing. Null when the day has
     no posts */
  function lifelogAutoOne(dayKey){
    var groups = lifelogGroupsForDay(dayKey).map(
      function(group){
        var rep = lifelogRepresentative(group);
        return { group:group, count:group.length,
                 rep:rep.entry, made:rep.made,
                 link:rep.link, length:rep.length,
                 score:rep.score };
      });
    if (!groups.length) return null;
    groups.sort(function(a, b){
      return b.count - a.count || b.score - a.score ||
        b.rep.d - a.rep.d;
    });
    return groups[0];
  }
  /* the timeline rows for a period: the window ends on
     the newest memo's day (today when there are no
     memos), like the graphs, and a day is listed when
     it has posts, with its count and its automatic
     one */
  function lifelogTimeline(periodDays){
    var dated = lifelogDatedMemos();
    var endDay = dated.length
      ? lifelogParseDay(lifelogDayKey(dated[dated.length - 1].d))
      : lifelogParseDay(lifelogDayKey(new Date()));
    var startDay = new Date(endDay.getTime() -
      (periodDays - 1) * 86400000);
    var counts = {};
    dated.forEach(function(entry){
      var day = lifelogParseDay(lifelogDayKey(entry.d));
      if (day < startDay || day > endDay) return;
      var key = lifelogDayKey(entry.d);
      counts[key] = (counts[key] || 0) + 1;
    });
    return Object.keys(counts).sort().reverse().map(function(k){
      return { dayKey:k, date:lifelogParseDay(k),
               count:counts[k],
               auto:lifelogAutoOne(k) };
    });
  }
  function lifelogTimeText(d){
    function pad(n){ return (n < 10 ? "0" : "") + n; }
    return pad(d.getHours()) + ":" + pad(d.getMinutes());
  }
  function lifelogDateText(d){
    var weekdays = t("dashWeekdays").split(",");
    return dashFmtDate(d) +
      t("dashWeekdayMark", weekdays[d.getDay()]);
  }
  function lifelogEl(tag, className, text){
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }
  /* the first tab's three sub-tabs, a smaller row in
     the graphs' tab shape — the same sliding cushion,
     flat, no brown — over the panel they switch */
  function compareTabsHtml(){
    var labels = { "24h":"compareTab24h",
                   "7d":"compareTab7d",
                   "30d":"compareTab30d" };
    var html = '<div class="compare-tabs" role="tablist" ' +
      'data-compare-view="' + lifelogCompareView + '" ' +
      'aria-label="' + dashEscape(t("compareTabsLabel")) +
      '">';
    LIFELOG_COMPARE_VIEWS.forEach(function(view){
      html += '<button type="button" class="compare-tab" ' +
        'role="tab" data-compare-view="' + view + '" ' +
        'aria-selected="' +
        (view === lifelogCompareView ? "true" : "false") +
        '" aria-controls="comparePanel">' +
        '<span class="compare-tab-label">' +
        dashEscape(t(labels[view])) + "</span></button>";
    });
    return html + "</div>";
  }
  /* the first tab: the sub-tab row over the chosen
     comparison — one card alone, the recent stretch
     against 「普段」. The entries carry
     each memo's polarity counts, as the dashboard
     builds them, and everything is recomputed here
     — nothing is read from or written to storage */
  function renderLifelogUsual(body){
    var entries = memos.map(function(m){
      var scan = scanPolarity(m.text);
      return { d:new Date(m.date), pos:scan.pos, neg:scan.neg };
    });
    var content = recentCompareSectionHtml(
      recentCompareModel(entries, null,
        lifelogCompareView));
    body.innerHTML = compareTabsHtml() +
      '<div id="comparePanel" role="tabpanel">' +
      content + "</div>";
  }
  function renderLifelog(){
    var body = el("lifelogBody");
    if (!body) return;
    body.textContent = "";
    if (lifelogView === "usual"){
      renderLifelogUsual(body);
      return;
    }

    /* --- the timeline: each day's count and the one
       post picked for it automatically --- */
    var timeline = lifelogEl("section", "lifelog-sec");
    var rows = lifelogTimeline(lifelogPeriodDays);
    if (!rows.length){
      timeline.appendChild(lifelogEl("p", "lifelog-empty",
        t("lifelogTimelineEmpty")));
    } else {
      rows.forEach(function(row){
        var day = lifelogEl("div", "lifelog-day");
        day.setAttribute("data-day", row.dayKey);
        var head = lifelogEl("p", "lifelog-day-head");
        head.appendChild(lifelogEl("span", "lifelog-day-date",
          lifelogDateText(row.date)));
        head.appendChild(lifelogEl("span", "lifelog-day-count",
          t("lifelogDayCount", row.count)));
        day.appendChild(head);
        if (row.auto){
          var meta = [lifelogTimeText(row.auto.rep.d)];
          if (row.auto.group.length > 1)
            meta.push(t("lifelogGroup", row.auto.group.length));
          if (row.auto.made) meta.push(t("lifelogReasonMade"));
          if (row.auto.link) meta.push(t("lifelogReasonLink"));
          if (!row.auto.made && !row.auto.link &&
              row.auto.length >= 80)
            meta.push(t("lifelogReasonLong"));
          day.appendChild(lifelogEl("p", "lifelog-meta",
            meta.join(" ・ ")));
          day.appendChild(lifelogEl("p", "lifelog-text",
            row.auto.rep.m.text));
        }
        timeline.appendChild(day);
      });
    }
    body.appendChild(timeline);
  }
  /* the diary entry's and the page's wording, the
     tabs showing which tab is up, and the timeline's
     note and period row, which belong to that tab
     alone; an open page is redrawn so its contents
     follow too */
  /* the two tabs: labels, the cushion under the one
     showing (data-view on the row drives it in CSS),
     aria-selected to match — updated at once on a
     switch, while the contents travel */
  function syncLifelogTabs(){
    var tabs = el("lifelogTabs");
    if (!tabs) return;
    tabs.setAttribute("aria-label", t("lifelogTabsLabel"));
    tabs.setAttribute("data-view", lifelogView);
    Array.prototype.forEach.call(
      tabs.querySelectorAll("[data-lifelog-view]"),
      function(tab){
        var view = tab.getAttribute("data-lifelog-view");
        tab.querySelector(".dash-tab-label").textContent =
          t(view === "usual"
            ? "lifelogTabUsual" : "lifelogTabTimeline");
        tab.setAttribute("aria-selected",
          view === lifelogView ? "true" : "false");
      });
  }
  function syncLifelogUi(){
    var bubble = el("lifelogBubble");
    if (bubble){
      bubble.setAttribute("aria-expanded",
        lifelogIsOpen ? "true" : "false");
      bubble.setAttribute("aria-label", t("lifelogOpen"));
      bubble.title = t("lifelogOpen");
      el("lifelogBubbleLabel").textContent = t("lifelogShort");
    }
    var overlay = el("lifelogOverlay");
    if (!overlay) return;
    overlay.setAttribute("aria-label", t("lifelog"));
    el("lifelogTitle").textContent = t("lifelog");
    el("lifelogClose").textContent = t("lifelogBack");
    syncLifelogTabs();
    var onTimeline = lifelogView === "timeline";
    el("lifelogNote").hidden = !onTimeline;
    el("lifelogNote").textContent = t("lifelogNote");
    el("lifelogPeriod").hidden = !onTimeline;
    el("lifelogPeriod").setAttribute("aria-label", t("dashPeriod"));
    el("lifelogPeriodLabel").textContent = t("dashPeriod");
    Array.prototype.forEach.call(
      el("lifelogPeriodOpts").querySelectorAll("[data-days]"),
      function(btn){
        var days = parseInt(btn.getAttribute("data-days"), 10);
        btn.textContent = t("dashPeriod" + days);
        btn.setAttribute("aria-pressed",
          days === lifelogPeriodDays ? "true" : "false");
      });
    if (lifelogIsOpen) renderLifelog();
  }
  function openLifelog(){
    if (lifelogIsOpen) return;
    lifelogIsOpen = true;
    /* each opening starts on the compare tab, on
       「24時間」, with the timeline back at one
       week, like the graphs */
    lifelogView = "usual";
    lifelogCompareView = "24h";
    lifelogPeriodDays = 7;
    syncLifelogUi(); /* wording, tabs and the page */
    el("lifelogOverlay").hidden = false;
    el("roomSvg").inert = true;
    el("lifelogClose").focus();
  }
  function closeLifelog(refocus){
    if (!lifelogIsOpen) return;
    lifelogIsOpen = false;
    el("lifelogOverlay").hidden = true;
    /* post text lives on this page only while it is
       open; closing empties it again */
    el("lifelogBody").textContent = "";
    el("roomSvg").inert = false;
    syncLifelogUi();
    if (refocus) el("lifelogBubble").focus();
  }
  (function wireLifelog(){
    var body = el("lifelogBody");
    var tabs = el("lifelogTabs");
    var reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)");
    var switchTimer = null, switchInTimer = null;
    function cancelSwitch(){
      if (switchTimer){ clearTimeout(switchTimer); switchTimer = null; }
      if (switchInTimer){
        clearTimeout(switchInTimer); switchInTimer = null;
      }
      body.classList.remove("lifelog-switch-out",
        "lifelog-switch-in");
    }
    /* switching tabs the graphs' way: the old tab's
       contents slip away towards the side the new
       tab lies on, then the new contents are drawn
       and stretch in. The timeline's post text leaves
       the DOM with the redraw, whichever way the
       switch goes */
    function switchLifelog(view){
      if (LIFELOG_VIEWS.indexOf(view) === -1 ||
          view === lifelogView)
        return;
      body.style.setProperty("--switch-dir",
        LIFELOG_VIEWS.indexOf(view) >
          LIFELOG_VIEWS.indexOf(lifelogView) ? "1" : "-1");
      lifelogView = view;
      syncLifelogTabs();
      if (reduced.matches){
        cancelSwitch();
        syncLifelogUi();
        return;
      }
      body.classList.remove("lifelog-switch-in");
      body.classList.add("lifelog-switch-out");
      if (switchTimer) clearTimeout(switchTimer);
      switchTimer = setTimeout(function(){
        switchTimer = null;
        syncLifelogUi();
        body.classList.remove("lifelog-switch-out");
        void body.offsetWidth;
        body.classList.add("lifelog-switch-in");
        if (switchInTimer) clearTimeout(switchInTimer);
        switchInTimer = setTimeout(function(){
          switchInTimer = null;
          body.classList.remove("lifelog-switch-in");
        }, 640);
      }, 215);
    }
    el("lifelogBubble").addEventListener("click", openLifelog);
    el("lifelogClose").addEventListener("click", function(){
      cancelSwitch();
      closeLifelog(true);
    });
    el("lifelogOverlay").addEventListener("click", function(ev){
      if (ev.target === el("lifelogOverlay")){
        cancelSwitch();
        closeLifelog(true);
      }
    });
    tabs.addEventListener("click", function(ev){
      var tab = ev.target.closest
        ? ev.target.closest("[data-lifelog-view]") : null;
      if (tab)
        switchLifelog(tab.getAttribute("data-lifelog-view"));
    });
    /* arrow keys walk the tabs, as tabs are expected to */
    tabs.addEventListener("keydown", function(ev){
      if (ev.key !== "ArrowLeft" && ev.key !== "ArrowRight") return;
      var i = LIFELOG_VIEWS.indexOf(lifelogView) +
        (ev.key === "ArrowRight" ? 1 : -1);
      i = (i + LIFELOG_VIEWS.length) % LIFELOG_VIEWS.length;
      switchLifelog(LIFELOG_VIEWS[i]);
      var tab = tabs.querySelector(
        '[data-lifelog-view="' + LIFELOG_VIEWS[i] + '"]');
      if (tab) tab.focus();
      ev.preventDefault();
    });
    /* switching the compare sub-tabs redraws the
       first tab and keeps the focus on the tab that
       is now showing, since the row is rebuilt */
    function switchCompare(view){
      if (LIFELOG_COMPARE_VIEWS.indexOf(view) === -1 ||
          view === lifelogCompareView)
        return;
      lifelogCompareView = view;
      renderLifelog();
      var tab = body.querySelector(
        '.compare-tab[data-compare-view="' + view + '"]');
      if (tab) tab.focus();
    }
    /* arrow keys walk the sub-tabs, as tabs are
       expected to */
    body.addEventListener("keydown", function(ev){
      if (!ev.target.closest ||
          (ev.key !== "ArrowLeft" && ev.key !== "ArrowRight"))
        return;
      if (!ev.target.closest(".compare-tab")) return;
      var i = LIFELOG_COMPARE_VIEWS.indexOf(
        lifelogCompareView) +
        (ev.key === "ArrowRight" ? 1 : -1);
      i = (i + LIFELOG_COMPARE_VIEWS.length) %
        LIFELOG_COMPARE_VIEWS.length;
      switchCompare(LIFELOG_COMPARE_VIEWS[i]);
      ev.preventDefault();
    });
    /* inside the page: the card's i note and copy
       icon work as the graphs' do — delegated,
       because the page's contents are rebuilt on
       every switch */
    body.addEventListener("click", function(ev){
      if (!ev.target.closest) return;
      var compareTab = ev.target.closest(
        ".compare-tab[data-compare-view]");
      if (compareTab){
        switchCompare(
          compareTab.getAttribute("data-compare-view"));
        return;
      }
      var copyBtn = ev.target.closest(".dash-copy-btn");
      if (copyBtn){
        copyDashGraph(copyBtn);
        return;
      }
      var infoBtn = ev.target.closest(".dash-info-btn");
      if (!infoBtn) return;
      var note = el(infoBtn.getAttribute("aria-controls"));
      if (!note) return;
      note.hidden = !note.hidden;
      infoBtn.setAttribute("aria-expanded",
        note.hidden ? "false" : "true");
    });
    el("lifelogPeriodOpts").addEventListener("click", function(ev){
      var opt = ev.target.closest
        ? ev.target.closest("[data-days]") : null;
      if (!opt) return;
      lifelogPeriodDays =
        parseInt(opt.getAttribute("data-days"), 10);
      syncLifelogUi();
    });
    document.addEventListener("keydown", function(ev){
      if (ev.key === "Escape" && lifelogIsOpen){
        cancelSwitch();
        closeLifelog(true);
      }
    });
  })();
