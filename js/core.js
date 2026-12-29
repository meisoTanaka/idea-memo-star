"use strict";
/* 定数、言語と期間の初期状態 */
  var STORAGE_KEY = "hakoniwa-memo-v1";
  /* How many small items the room holds at most is a
     setting (settings.roomLimit in js/theme.js): 20, 40
     or 60, or all of them; 40 unless changed. The cap
     is strict, dragged items included: the room fills
     with items brought back from the box by hand first,
     then items dragged to a place by hand (a saved
     itemPos), then the oldest items up to the cap, and
     everything else — and any item put away by hand —
     lives in the tidy box in the room instead of not
     being drawn at all (see js/tidy-box.js). With "all"
     nothing goes to the box on its own — only what was
     put away by hand is there. Putting an item in the
     box does not pull an item past the cap into the
     room; an item comes back from the box at once
     while the room holds fewer than the cap, and at
     the cap it swaps with a room item the user taps,
     so the room never holds more than the cap. */
  var DEFAULT_ROOM_LIMIT = 40;
  /* ---------- UI language: Japanese / English ----------
     Only the interface wording switches; memos, item
     positions and the JSON shape are untouched. The
     choice is remembered on this browser, defaulting
     to Japanese. */
  var LANG_KEY = STORAGE_KEY + "-lang-v1";
  /* dashboard window in days (1 week / 1 month / 3 months,
     one week by default); kept in memory only, so the
     stored records and keys are untouched */
  var dashPeriodDays = 7;
  /* which dashboard tab is showing — the negaposi wave,
     the star field (with the burst and gap bands and
     the daily burst-total bars under it), and the
     stream of kinds (with the topics ranking under
     it), chosen with the three tabs in the card (see
     wireDashboard); in memory only, like the period */
  var DASH_VIEWS = ["wave", "star", "stream"];
  var dashView = "wave";
  /* the topics section in the stream tab has its own
     periods, apart from the graphs' period above it
     (1 week now, 3 months and 1 year shown but not
     yet enabled — see TOPIC_PERIODS in js/topics.js);
     in memory only */
  var topicPeriodId = "1w";
  var dashIsOpen = false;
  var lang = "ja";
  try{ if (localStorage.getItem(LANG_KEY) === "en") lang = "en"; }catch(e){}
