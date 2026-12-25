"use strict";
/* 定数、言語と期間の初期状態 */
  var STORAGE_KEY = "hakoniwa-memo-v1";
  var MAX_RENDERED = 180;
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
  /* which dashboard picture is showing — the negaposi
     wave first, then the star field, then the stream of
     kinds, chosen with the three tabs in the card (see
     wireDashboard); in memory only, like the period */
  var DASH_VIEWS = ["wave", "star", "stream"];
  var dashView = "wave";
  var dashIsOpen = false;
  var lang = "ja";
  try{ if (localStorage.getItem(LANG_KEY) === "en") lang = "en"; }catch(e){}
