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
    clearBtn.textContent = t("clearRoom");
    memos = []; itemPos = {};
    clearMemoOrigins();
    clearTidyBoxState();
    clearLifelogChosen();
    /* the SNS link and its cursor stay, so the next open
       does not resurrect the cleared posts */
    save(true); /* the one explicit way to empty the room */
    saveItemPos(true);
    renderRoom();
    setStatus(t("cleared"));
  });

  /* the first wording and colours, here rather than beside
     applyLanguage: it reaches into files loaded after it */
  applyLanguage();
  applyThemeVars();
  fitRoom(memos.length, true);
  renderRoom();
  /* linked account: differential sync on open, after the
     room is drawn — it only ever adds newer posts */
  if (snsAccount) syncMastodon({ auto:true });
  /* the corner plant becomes a tree on Dec 1 and back on
     Dec 26 even if the page stays open across midnight */
  (function scheduleMidnight(){
    var now = new Date();
    var next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 5);
    setTimeout(function(){ renderRoom(); scheduleMidnight(); }, next - now);
  })();
  /* the sky outside follows the clock while the page stays
     open — dawn, day, dusk and night melt into each other
     a half-minute step at a time, recoloured in place so
     nothing else in the room moves (see refreshSky) */
  setInterval(refreshSky, 30000);
  document.addEventListener("visibilitychange", function(){
    if (!document.hidden) refreshSky();
  });
  var resizeTimer = null;
  window.addEventListener("resize", function(){
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function(){ fitRoom(memos.length, true); renderRoom(); }, 150);
  });
