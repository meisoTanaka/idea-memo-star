"use strict";
/* 保存、読み込み、復旧 */
  /* ---------- storage: the trial's own keys, never clobbered ----------
     Memos live in hakoniwa-memo-v1 (a plain array of
     {date, text, kind} — the JSON format is unchanged) and
     dragged item positions in hakoniwa-memo-v1-item-pos.
     Recovery rules, after a build showed 0 memos on a phone
     that had 200: the main key and the brief multi-room
     trial's -rooms-v1 are always read and merged, with
     duplicates dropped by date+text. Only when both give
     nothing (and the room was not cleared) are the backup
     copy, then the previous app's idea-memo-star-v1, then
     any other memo-shaped key read instead.
     An empty or unreadable main key never hides memos that
     survive in another key, nothing is written back on load
     unless a merge actually recovered something, and save()
     refuses to overwrite stored memos with fewer (or zero)
     memos — it merges the stored ones back in instead.
     The only way to empty the room is the explicit
     "保存データを全部消す" (delete all saved data)
     button in js/main.js, which removes the whole
     hakoniwa-memo-v1 family and the old key, unlinks
     Mastodon, and leaves only the cleared marker so
     recovery cannot resurrect anything. */
  var ROOMS_KEY = STORAGE_KEY + "-rooms-v1";
  var POS_KEY = STORAGE_KEY + "-item-pos";
  var POS_V2_KEY = STORAGE_KEY + "-pos-v2";
  var BACKUP_KEY = STORAGE_KEY + "-backup-v1";
  var OLD_KEY = "idea-memo-star-v1";
  var CLEARED_KEY = STORAGE_KEY + "-cleared-v1";
  var posIsV2 = false;
  try{ posIsV2 = !!localStorage.getItem(POS_V2_KEY); }catch(e){}
  /* Set when a stored memo that was "other" (or carried no
     usable kind) is reclassified by the current keyword
     lists while being read, so the load path knows to save
     the list back once. Only the kind changes — date, text,
     count and dragged positions are untouched, and a memo
     already in a real kind is never reclassified. */
  var kindReclassified = false;
  function sanitizeMemos(list){
    if (!Array.isArray(list)) return [];
    var kindMap = { move:"movement", feeling:"feelings", make:"making" };
    var out = [];
    list.forEach(function(m){
      if (!m || typeof m.text !== "string" || !m.text.trim()) return;
      var date = typeof m.date === "string" && m.date ? m.date
        : (m.ts ? new Date(m.ts).toISOString() : new Date(0).toISOString());
      var kind = kindMap[m.kind] || m.kind;
      if (!KINDS[kind] || kind === "other"){
        var detected = detectKind(m.text);
        if (detected !== "other") kindReclassified = true;
        kind = detected;
      }
      out.push({ date:date, text:m.text, kind:kind });
    });
    return out;
  }
  /* One memo identity everywhere — load, save, import and
     the displayed count all read the same deduped list.
     Identity is date+text, with the date compared by the
     instant it names (so "2026-01-01T00:00:00Z" and
     "2026-01-01T00:00:00.000Z" are the same memo, not two)
     and the text trimmed. The stored date and text are
     never rewritten; the one exception is kind, where a
     memo stored as "other" may be reclassified by newer
     keyword lists when it is read (see sanitizeMemos). */
  function memoKey(m){
    var t = Date.parse(m.date);
    return (isNaN(t) ? String(m.date || "") : t) + "|" + String(m.text).trim();
  }
  function dedupeMemos(list){
    var seen = {}, out = [];
    list.forEach(function(m){
      var key = memoKey(m);
      if (seen[key]) return;
      seen[key] = true;
      out.push(m);
    });
    return out;
  }
  /* Where each memo came from — Mastodon import or
     recorded by hand — for the dashboard's time-of-day
     colours only. It lives in its own storage entry, a
     map from a hash of the memo's date+text identity
     (the same identity dedupe uses) to "mastodon" or
     "manual", so the memos themselves and the JSON
     shape stay exactly {date, text, kind}. Memos from
     before this was recorded, and memos read in from
     JSON, have no entry and count as unknown; a post a
     later sync meets again is recorded then, even when
     it is already in the room. Clearing the room drops
     the map with the memos. */
  var ORIGIN_KEY = STORAGE_KEY + "-origin-v1";
  var memoOrigins = {};
  try{
    var savedOrigins = JSON.parse(
      localStorage.getItem(ORIGIN_KEY) || "null");
    if (savedOrigins && typeof savedOrigins === "object" &&
        !Array.isArray(savedOrigins)){
      Object.keys(savedOrigins).forEach(function(k){
        if (savedOrigins[k] === "mastodon" ||
            savedOrigins[k] === "manual")
          memoOrigins[k] = savedOrigins[k];
      });
    }
  }catch(e){}
  function originKey(m){
    var key = memoKey(m);
    return hashStr(key).toString(36) + "-" +
      hashStr("origin|" + key).toString(36);
  }
  function memoOrigin(m){
    var origin = memoOrigins[originKey(m)];
    return origin === "mastodon" || origin === "manual"
      ? origin : "unknown";
  }
  function recordMemoOrigin(m, origin){
    if (origin === "mastodon" || origin === "manual")
      memoOrigins[originKey(m)] = origin;
  }
  function saveMemoOrigins(){
    try{
      localStorage.setItem(ORIGIN_KEY, JSON.stringify(memoOrigins));
    }catch(e){}
  }
  function clearMemoOrigins(){
    memoOrigins = {};
    try{ localStorage.removeItem(ORIGIN_KEY); }catch(e){}
  }
  /* Which items are in the tidy box, in its own storage
     entry so the memos, the JSON shape {date, text, kind}
     and every existing key stay exactly as they were.
     Two lists of item keys (the same hash keys itemPos
     uses): `boxed` for items put away by hand, and
     `returned` for items brought back by hand. The cap
     (settings.roomLimit, all of them when the setting
     is "all") is strict, dragged items included: the
     room fills with returned items first, then items
     dragged to a place (itemPos), then the oldest
     items up to the cap, and the rest are in the box —
     worked out on every render, so enforcing the cap
     writes nothing and deletes no record or place.
     Keys for items that no longer exist (the frequency setting regrouped the
     memos, say) are kept, not pruned, so switching back
     finds the box as it was; they simply match nothing
     meanwhile. Clearing the room drops the box state
     with the memos. */
  var BOX_KEY = STORAGE_KEY + "-tidy-box-v1";
  var tidyBoxState = { boxed:[], returned:[] };
  try{
    var savedBox = JSON.parse(localStorage.getItem(BOX_KEY) || "null");
    if (savedBox && typeof savedBox === "object" &&
        !Array.isArray(savedBox)){
      ["boxed", "returned"].forEach(function(list){
        if (!Array.isArray(savedBox[list])) return;
        savedBox[list].forEach(function(k){
          if (typeof k === "string" && k &&
              tidyBoxState[list].indexOf(k) === -1 &&
              tidyBoxState.boxed.indexOf(k) === -1 &&
              tidyBoxState.returned.indexOf(k) === -1)
            tidyBoxState[list].push(k);
        });
      });
    }
  }catch(e){}
  function saveTidyBoxState(){
    try{
      localStorage.setItem(BOX_KEY, JSON.stringify(tidyBoxState));
      return true;
    }catch(e){ return false; }
  }
  function clearTidyBoxState(){
    tidyBoxState = { boxed:[], returned:[] };
    try{ localStorage.removeItem(BOX_KEY); }catch(e){}
  }
  /* The diary's own storage entry (the existing key
     plus its old lifelog suffix, kept as it was),
     apart from the memos: the
     records, the JSON shape {date, text, kind}, the
     JSON written out and every existing key stay
     exactly as they were. The day's one post is now
     picked automatically from the memos each time the
     page opens (see js/lifelog.js), so nothing is
     written here and an entry saved by the earlier
     choose-it-yourself version is left untouched —
     it is simply not read. Clearing the room drops
     the diary entry with the memos. */
  var LIFELOG_KEY = STORAGE_KEY + "-lifelog-v1";
  function clearLifelogChosen(){
    try{ localStorage.removeItem(LIFELOG_KEY); }catch(e){}
  }
  /* a stored value may be the plain memo array, an
     {app, memos:[...]} object, or the multi-room
     trial's {rooms:[{memos:[...]}]} — all read the same */
  function extractMemos(parsed){
    if (Array.isArray(parsed)) return sanitizeMemos(parsed);
    if (!parsed || typeof parsed !== "object") return null;
    if (Array.isArray(parsed.memos)) return sanitizeMemos(parsed.memos);
    if (Array.isArray(parsed.rooms)){
      var all = [];
      parsed.rooms.forEach(function(room){
        if (room && typeof room === "object")
          all = all.concat(sanitizeMemos(room.memos));
      });
      return all;
    }
    return null;
  }
  function readStored(key){
    var raw = null;
    try{ raw = localStorage.getItem(key); }catch(e){ return { raw:null, memos:null, parsed:null }; }
    if (!raw) return { raw:null, memos:null, parsed:null };
    try{
      var parsed = JSON.parse(raw);
      return { raw:raw, memos:extractMemos(parsed), parsed:parsed };
    }catch(e){
      return { raw:raw, memos:null, parsed:null, broken:true };
    }
  }
  function sanitizeItemPos(obj){
    var out = {};
    if (!obj || typeof obj !== "object") return out;
    Object.keys(obj).forEach(function(k){
      var pos = obj[k];
      if (!pos || !isFinite(pos.x) || !isFinite(pos.y)) return;
      if (pos.x < -200 || pos.x > 1100 || pos.y < -200 || pos.y > 2600) return;
      out[k] = { x:pos.x, y:pos.y };
    });
    return out;
  }
  var memos = [], itemPos = {};
  var loadNeedsSave = false;
  (function loadSaved(){
    var main = readStored(STORAGE_KEY);
    var rooms = readStored(ROOMS_KEY);
    var seen = {}, merged = [];
    function addAll(list){
      if (!list) return 0;
      var added = 0;
      list.forEach(function(m){
        var key = memoKey(m);
        if (seen[key]){ loadNeedsSave = true; return; }
        seen[key] = true;
        merged.push(m);
        added++;
      });
      return added;
    }
    addAll(main.memos);
    /* duplicates dropped from the main key (e.g. the same
       200 memos stored twice) are written back cleaned, so
       storage, the count and the items agree from now on */
    /* the multi-room trial's memos merge back in even when
       the main key already has some — but an empty rooms
       entry must never replace the main key's memos */
    if (addAll(rooms.memos)) loadNeedsSave = true;
    var wasCleared = false;
    try{ wasCleared = !!localStorage.getItem(CLEARED_KEY); }catch(e){}
    if (!merged.length && !wasCleared){
      /* main key empty, missing, or unreadable: recover
         from the backup, the previous app's key, or any
         other memo-shaped key this app may have used */
      if (addAll(readStored(BACKUP_KEY).memos)) loadNeedsSave = true;
      if (!merged.length && addAll(readStored(OLD_KEY).memos)) loadNeedsSave = true;
      if (!merged.length){
        try{
          for (var i=0;i<localStorage.length;i++){
            var k = localStorage.key(i);
            if (!k || k === STORAGE_KEY || k === ROOMS_KEY ||
                k === BACKUP_KEY || k === OLD_KEY || k === CLEARED_KEY ||
                k === ORIGIN_KEY || k === BOX_KEY ||
                k === LIFELOG_KEY ||
                k === STORAGE_KEY + "-weather-v1" ||
                k === STORAGE_KEY + "-cycle-v1" ||
                k === STORAGE_KEY + "-topics-v1") continue;
            if (!/hakoniwa|inside-?room|idea-memo/i.test(k)) continue;
            if (/pos/i.test(k)) continue;
            if (addAll(readStored(k).memos)){ loadNeedsSave = true; break; }
          }
        }catch(e){}
      }
      if (main.broken && merged.length){
        /* keep the unreadable original before replacing it */
        try{ localStorage.setItem(BACKUP_KEY + "-raw", main.raw); }catch(e){}
      }
    }
    memos = merged;
    if (rooms.raw && memos.length) loadNeedsSave = true;
    /* memos that were "other" and now match a kind are
       saved back with their new kind (same date/text, same
       count, positions keyed by date+text so they stay) */
    if (kindReclassified && memos.length) loadNeedsSave = true;
    try{
      var rawPos = localStorage.getItem(POS_KEY);
      if (rawPos) itemPos = sanitizeItemPos(JSON.parse(rawPos));
    }catch(e){}
    if (rooms.parsed && Array.isArray(rooms.parsed.rooms)){
      rooms.parsed.rooms.forEach(function(room){
        if (!room || typeof room !== "object") return;
        var pos = sanitizeItemPos(room.itemPos);
        Object.keys(pos).forEach(function(k){
          if (!itemPos[k]) itemPos[k] = pos[k];
        });
      });
    }
  })();
  /* Places saved while this trial was briefly a garden
     (flagged pos-v2) come back onto the room floor by their
     relative spot in the plot: garden point -> (u,v) ->
     room floor point. Items that would land on the sofa
     back/seat go back to their own place instead;
     メイスター may stay anywhere. */
  if (posIsV2){
    Object.keys(itemPos).forEach(function(k){
      var pos = itemPos[k];
      var v = Math.max(0, Math.min(2, (pos.y - 145) / 480));
      var t = v / 2, left = 105 - 75*t, width = 570 + 150*t;
      var u = Math.max(0, Math.min(2, 2 * (pos.x - left) / width));
      itemPos[k] = {
        x:Math.round(450 + 200*(u - v)),
        y:Math.round(400 + 92*(u + v))
      };
    });
  }
  /* Only garden-migrated places (pos-v2) that land on the
     sofa or the corner plant go back to their own spot.
     A place dragged there by hand — including the
     foreground floor in front of the sofa, which falls
     inside the same rectangle — is kept across reloads. */
  if (posIsV2) Object.keys(itemPos).forEach(function(k){
    var p = itemPos[k];
    if (k !== "meister" && ((p.x > 270 && p.x < 580 && p.y > 555 && p.y < 845) ||
        (p.x > 660 && p.y > 560))) delete itemPos[k]; /* sofa, and the corner plant */
  });
  function storedMemoCount(key){
    var stored = readStored(key);
    return stored.memos ? stored.memos.length : 0;
  }
  /* Returns true only when the memos really landed in
     storage. Unless allowEmpty (the explicit clear button),
     stored memos are merged back in first, so a save can
     never shrink or zero out what is already saved; and
     when there is nothing to save and nothing stored, the
     stored value (even an unreadable one) is left alone. */
  function save(allowEmpty){
    try{
      if (!allowEmpty){
        memos = dedupeMemos(memos);
        var seen = {};
        memos.forEach(function(m){ seen[memoKey(m)] = true; });
        [STORAGE_KEY, ROOMS_KEY, BACKUP_KEY].forEach(function(key){
          var stored = readStored(key);
          if (!stored.memos) return;
          stored.memos.forEach(function(m){
            var k = memoKey(m);
            if (!seen[k]){ seen[k] = true; memos.push(m); }
          });
        });
        if (!memos.length){
          if (storedMemoCount(BACKUP_KEY) > 0) return false;
          return false; /* nothing anywhere: write nothing */
        }
        memos.sort(function(a,b){
          return String(a.date) < String(b.date) ? -1 :
                 String(a.date) > String(b.date) ? 1 : 0;
        });
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(memos));
      if (Object.keys(itemPos).length || allowEmpty)
        localStorage.setItem(POS_KEY, JSON.stringify(itemPos));
      if (memos.length){
        /* the merge above already pulled every unique stored
           memo into memos, so the backup can safely become
           the same deduped list — a backup holding the same
           memos twice is cleaned instead of kept forever */
        try{ localStorage.setItem(BACKUP_KEY, JSON.stringify(memos)); }catch(e){}
      }
      if (allowEmpty && !memos.length){
        localStorage.removeItem(BACKUP_KEY);
        localStorage.removeItem(BACKUP_KEY + "-raw");
        /* remember the explicit clear, so recovery from an
           older key does not resurrect the memos next load */
        localStorage.setItem(CLEARED_KEY, "1");
      }
      if (memos.length) localStorage.removeItem(CLEARED_KEY);
      localStorage.removeItem(ROOMS_KEY);
      localStorage.removeItem(POS_V2_KEY);
      return true;
    }catch(e){ return false; }
  }
  function saveItemPos(allowEmpty){
    try{
      if (!Object.keys(itemPos).length && !allowEmpty){
        var raw = localStorage.getItem(POS_KEY);
        if (raw && Object.keys(sanitizeItemPos(JSON.parse(raw))).length)
          return false; /* never zero out saved places */
      }
      localStorage.setItem(POS_KEY, JSON.stringify(itemPos));
      return true;
    }catch(e){ return false; }
  }
  /* persist only an actual recovery/merge — a plain load
     writes nothing, so it cannot overwrite saved memos */
  if (loadNeedsSave && memos.length) save();
  else if (posIsV2 && saveItemPos(true)){
    try{ localStorage.removeItem(POS_V2_KEY); }catch(e){}
  }

  /* iso floor point: u toward the right wall, v toward the left wall,
     h = height of the level. Back corner P(0,0), right P(2,0),
     left P(0,2), front P(2,2). */
  function P(u, v, h){ return [450 + 200*(u-v), 400 + 92*(u+v) - (h||0)]; }
  function pts(list){ return list.map(function(p){ return f1(p[0]) + "," + f1(p[1]); }).join(" "); }
  function polyP(list, fill, extra){ return poly(pts(list), fill, extra); }

