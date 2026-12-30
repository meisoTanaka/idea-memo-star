"use strict";
/* 起動と時間で変わる処理 */
  /* the two menu sections never open at once; the
     picture guide nested inside SNS is not one of them */
  Array.prototype.forEach.call(
    document.querySelectorAll(".menu-panel>details"), function(d){
      d.addEventListener("toggle", function(){
        if (!d.open) return;
        Array.prototype.forEach.call(
          document.querySelectorAll(".menu-panel>details"), function(other){
            if (other !== d) other.open = false;
          });
      });
    });

  var clearBtn = document.getElementById("clearBtn");
  var clearArmed = false, clearTimer = null;
  clearBtn.addEventListener("click", function(){
    if (!clearArmed){
      clearArmed = true;
      clearBtn.textContent = t("clearConfirm");
      setStatus(t("clearWarning"));
      clearTimer = setTimeout(function(){
        clearArmed = false; clearBtn.textContent = t("clearRoom");
      }, 4000);
      return;
    }
    clearTimeout(clearTimer);
    clearArmed = false;
    /* delete every saved entry of this app: the whole
       hakoniwa-memo-v1 family (posts, backup, positions,
       box, origins, lifelog, settings, language, topic
       settings, weather, period dates, the Mastodon link) and the previous
       app's key. Only the cleared marker stays, so the
       recovery scan cannot resurrect anything on the
       next load; it holds no post or account data.
       A sync already in flight is invalidated by the
       generation bump, so it cannot re-save posts or
       the link after the wipe. */
    if (typeof snsSyncGeneration !== "undefined")
      snsSyncGeneration++;
    try{
      var doomed = [];
      for (var i = 0; i < localStorage.length; i++){
        var k = localStorage.key(i);
        if (!k || k === CLEARED_KEY) continue;
        if (k === STORAGE_KEY ||
            k.indexOf(STORAGE_KEY + "-") === 0 ||
            k === OLD_KEY) doomed.push(k);
      }
      doomed.forEach(function(k){ localStorage.removeItem(k); });
      localStorage.setItem(CLEARED_KEY, "1");
    }catch(e){}
    memos = []; itemPos = {};
    clearMemoOrigins();
    clearTidyBoxState();
    clearLifelogChosen();
    if (typeof clearWeatherData === "function")
      clearWeatherData();
    settings = { perItem:5, theme:"ao",
                 roomLimit:DEFAULT_ROOM_LIMIT };
    if (typeof topicDefaultSettings === "function"){
      topicSettings = topicDefaultSettings();
      topicResult = null; topicOpenWord = null;
      topicDraft = null; topicSaveNote = "";
      topicNounCache = Object.create(null);
      topicNounCacheSize = 0;
    }
    if (typeof clearTopicPosts === "function")
      clearTopicPosts();
    snsAccount = ""; snsLastId = "";
    snsUnlistedReady = false;
    snsChallenge = null; snsVerifiedPending = false;
    snsInput.value = "";
    clearBtn.textContent = t("clearRoom");
    applyWording();
    applyThemeVars();
    refreshSnsUi();
    setSnsStatus("");
    renderRoom();
    setStatus(t("cleared"));
  });

  /* the first wording and colours, here rather than beside
     applyWording: it reaches into files loaded after it */
  applyWording();
  applyThemeVars();
  fitRoom(memos.length, true);
  renderRoom();
  /* today's weather for the window sky, after the room
     is drawn; until it lands (or if it fails) the sky
     is the one the room has always had */
  if (typeof weatherEnsureTodaySky === "function")
    weatherEnsureTodaySky();
  /* linked account: differential sync on open, after the
     room is drawn — it only ever adds newer posts */
  if (snsAccount) syncMastodon({ auto:true });
  /* the corner plant becomes a tree on Dec 1 and back on
     Dec 26 even if the page stays open across midnight */
  (function scheduleMidnight(){
    var now = new Date();
    var next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 5);
    setTimeout(function(){
      renderRoom();
      if (typeof weatherEnsureTodaySky === "function")
        weatherEnsureTodaySky();
      scheduleMidnight();
    }, next - now);
  })();
  /* the sky outside follows the clock while the page stays
     open — dawn, day, dusk and night melt into each other
     a half-minute step at a time, recoloured in place so
     nothing else in the room moves (see refreshSky) */
  setInterval(refreshSky, 30000);
  document.addEventListener("visibilitychange", function(){
    if (!document.hidden){
      refreshSky();
      /* a sky copy gone stale while the page was away
         is fetched again; a fresh one is left alone */
      if (typeof weatherEnsureTodaySky === "function")
        weatherEnsureTodaySky();
    }
  });
  var resizeTimer = null;
  window.addEventListener("resize", function(){
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function(){ fitRoom(memos.length, true); renderRoom(); }, 150);
  });
