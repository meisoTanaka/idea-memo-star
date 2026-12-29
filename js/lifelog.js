"use strict";
/* ライフログ: 日ごとの件数と、自動で決めた1件の年表 */
  /* ---------- lifelog ----------
     A separate page opened from the notebook between
     the tidy box and the graph entry in the shared
     frame at the lower right (see index.html and
     js/tidy-box.js), with its own way back to the room.
     This is the one place post text is shown — the
     one post kept for a day — and only while the page
     is open: closing it empties the page again, and
     the room, the box and the item cards never show
     post text, as before.
     There is nothing to choose. No AI and nothing
     sent anywhere: a day's posts are grouped where
     each follows the one before within ten minutes
     (exactly ten minutes still joins), and the day's
     one post is decided automatically — the
     representative of the largest group (when groups
     tie for size, the stronger representative, then
     the newest, comes first), the representative
     itself picked inside its group by plain rules: a
     made-or-finished word first, then a link, then
     length. Past days are decided the same way, so a
     day missed at the time still gets its one. The
     timeline lists, newest first, each day in the
     chosen period that has posts, with its post
     count and that automatic one; the period is the
     graphs' own — one week, one month or three
     months, ending on the newest memo's day, one
     week each time the page opens.
     The one post is worked out from the memos each
     time the page opens, so nothing new is stored:
     the records, the JSON shape {date, text, kind},
     the JSON written out and every existing storage
     key are unchanged, and an entry left in the
     lifelog's own key (LIFELOG_KEY in js/storage.js)
     by the earlier choose-it-yourself version is
     left untouched and not read. */
  var lifelogIsOpen = false;
  var lifelogPeriodDays = 7;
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
  function renderLifelog(){
    var body = el("lifelogBody");
    if (!body) return;
    body.textContent = "";

    /* --- the timeline: each day's count and the one
       post picked for it automatically --- */
    var timeline = lifelogEl("section", "lifelog-sec");
    timeline.appendChild(lifelogEl("h3", null, t("lifelogTimeline")));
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
  /* the notebook entry's and the page's wording, in the
     current language; an open page is redrawn so its
     timeline follows too */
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
    el("lifelogNote").textContent = t("lifelogNote");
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
    /* each opening starts from one week, like the graphs */
    lifelogPeriodDays = 7;
    syncLifelogUi(); /* wording, period buttons and the page */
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
    el("lifelogBubble").addEventListener("click", openLifelog);
    el("lifelogClose").addEventListener("click", function(){
      closeLifelog(true);
    });
    el("lifelogOverlay").addEventListener("click", function(ev){
      if (ev.target === el("lifelogOverlay")) closeLifelog(true);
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
      if (ev.key === "Escape" && lifelogIsOpen)
        closeLifelog(true);
    });
  })();
