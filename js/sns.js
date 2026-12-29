"use strict";
/* Mastodon 連携 */
  /* ---------- SNS: Mastodon public + unlisted posts ----------
     Each visitor links their own account, and only their
     own: a new (or switched) link first proves ownership
     with a one-time passphrase — the page shows a random
     code, the visitor puts it in their profile bio or
     fields for a moment, and the page reads the public
     profile (accounts/lookup, no token) to check it is
     there. Typing someone else's handle alone never
     imports their posts. Only the instance and handle
     are saved, never the passphrase; an already-linked
     account keeps syncing with no re-check. Only public
     and unlisted (「ひかえめ」) posts are read, through the
     instance's public API — no login, no token; private
     (followers-only) and direct posts never land.
     Imported posts become ordinary
     memos {date, text, kind} merged into the existing
     list (dedupe by date+text, as everywhere else), so
     the JSON shape, the saved memos and the dragged
     item positions are all untouched. The linked handle
     and the newest imported post id are remembered on
     this browser only: the first sync takes the latest
     40 posts, later syncs fetch only posts newer than
     that id (min_id, paging forward 40 at a time so a
     burst of more than 40 is not skipped). Opening the
     page with a linked account runs that differential
     sync automatically, after the room is drawn; a
     failure there stays quiet and never blocks the room. */
  var SNS_KEY = STORAGE_KEY + "-mastodon-v1";
  var snsInput = document.getElementById("snsAccount");
  var snsSyncBtn = document.getElementById("snsSyncBtn");
  var snsUnlinkBtn = document.getElementById("snsUnlinkBtn");
  var snsLinkedEl = document.getElementById("snsLinked");
  var snsStatusEl = document.getElementById("snsStatus");
  var snsLeadMain = document.getElementById("snsLeadMain");
  var snsLeadAction = document.getElementById("snsLeadAction");
  var snsLeadTitleEl = document.getElementById("snsLeadTitle");
  var snsLeadSubEl = document.getElementById("snsLeadSub");
  var snsChallengeEl = document.getElementById("snsChallenge");
  var snsChallengeNoteEl = document.getElementById("snsChallengeNote");
  var snsPassEl = document.getElementById("snsPass");
  var snsPassCopy = document.getElementById("snsPassCopy");
  var snsVerifyBtn = document.getElementById("snsVerifyBtn");
  var snsCancelBtn = document.getElementById("snsCancelBtn");
  function setSnsStatus(msg){ snsStatusEl.textContent = msg; }
  /* "@user@instance.example" (the leading @ and a profile
     URL are also accepted) -> {user, instance, handle} */
  function parseHandle(raw){
    var s = String(raw || "").trim();
    var urlMatch = s.match(/^https?:\/\/([^\/\s]+)\/@([A-Za-z0-9_.-]+)\/?$/);
    if (urlMatch) s = urlMatch[2] + "@" + urlMatch[1];
    s = s.replace(/^@+/, "");
    var parts = s.split("@");
    if (parts.length !== 2) return null;
    var user = parts[0];
    var instance = parts[1].toLowerCase().replace(/\.$/, "");
    if (!/^[A-Za-z0-9_][A-Za-z0-9_.-]*$/.test(user)) return null;
    if (!/^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/.test(instance))
      return null;
    return { user:user, instance:instance, handle:"@" + user + "@" + instance };
  }
  var snsAccount = "", snsLastId = "";
  /* a pending passphrase check {handle, code}, held in
     memory only — reloading drops it and a fresh code is
     shown next time. snsVerifiedPending marks that the
     running sync follows a passed check, so its result
     can say the code may come off the profile */
  var snsChallenge = null, snsVerifying = false,
      snsVerifiedPending = false;
  /* whether unlisted posts are already covered: a link
     saved before they were included has no flag, so its
     next sync re-reads the latest 40 once (below) to pick
     up unlisted posts the advanced cursor already passed */
  var snsUnlistedReady = false;
  try{
    /* stored as {handle, lastId, unlisted}; the earlier
       plain-handle form still reads, with no lastId yet —
       its next sync takes the latest 40 once and sets
       the cursor */
    var rawSns = localStorage.getItem(SNS_KEY);
    var savedHandle = null;
    if (rawSns){
      try{
        var savedSns = JSON.parse(rawSns);
        if (savedSns && typeof savedSns === "object"){
          savedHandle = parseHandle(savedSns.handle);
          if (savedHandle && typeof savedSns.lastId === "string" &&
              /^[A-Za-z0-9_-]+$/.test(savedSns.lastId))
            snsLastId = savedSns.lastId;
          if (savedHandle && savedSns.unlisted === true)
            snsUnlistedReady = true;
        }
      }catch(e){}
      if (!savedHandle) savedHandle = parseHandle(rawSns);
    }
    if (savedHandle) snsAccount = savedHandle.handle;
    else { snsLastId = ""; snsUnlistedReady = false; }
  }catch(e){}
  function refreshSnsUi(){
    var linked = !!snsAccount;
    snsLinkedEl.hidden = !linked;
    if (linked) snsLinkedEl.textContent = t("linked", snsAccount);
    snsUnlinkBtn.hidden = !linked;
    var current = parseHandle(snsInput.value);
    var busy = snsBusy || snsVerifying;
    /* while a passphrase check is pending the handle is
       fixed (cancel to change it) and the main button
       gives way to the check's own buttons */
    snsInput.disabled = !!snsChallenge;
    snsSyncBtn.hidden = !!snsChallenge;
    snsSyncBtn.disabled = busy;
    snsUnlinkBtn.disabled = busy;
    snsVerifyBtn.disabled = busy;
    snsCancelBtn.disabled = busy;
    snsSyncBtn.textContent = snsBusy ? t("importing") :
      linked && current &&
      current.handle.toLowerCase() === snsAccount.toLowerCase()
        ? t("resync") : t("showPassphrase");
    snsChallengeEl.hidden = !snsChallenge;
    if (snsChallenge){
      snsChallengeNoteEl.textContent =
        t("snsChallengeNote", snsChallenge.handle);
      if (snsPassEl.value !== snsChallenge.code)
        snsPassEl.value = snsChallenge.code;
    }
    snsVerifyBtn.textContent =
      snsVerifying ? t("verifying") : t("verifyPassphrase");
    snsCancelBtn.textContent = t("cancelChallenge");
    /* the lead in the bottom bar mirrors the state:
       unlinked it invites linking, linked it names the
       account and its button syncs again */
    snsLeadTitleEl.textContent =
      linked ? t("linked", snsAccount) : t("snsLeadTitle");
    snsLeadSubEl.textContent =
      linked ? t("snsLeadLinkedSub") : t("snsLeadSub");
    if (typeof snsBusy === "undefined" || !snsBusy)
      snsLeadAction.textContent =
        linked ? t("resync") : t("snsLeadLink");
  }
  if (snsAccount) snsInput.value = snsAccount;
  refreshSnsUi();
  /* the lead on the top page: the main part opens the
     menu straight at the SNS section (account field
     focused while unlinked); the action button does the
     same to link, or syncs again on the spot once
     linked. stopPropagation keeps the menu's
     tap-elsewhere-to-close from shutting what we opened */
  function openSnsSection(focusInput){
    var panel = el("menuPanel");
    panel.hidden = false;
    el("menuBtn").setAttribute("aria-expanded", "true");
    var details = panel.querySelector(".sns-details");
    if (details) details.open = true;
    if (focusInput) snsInput.focus();
  }
  snsLeadMain.addEventListener("click", function(ev){
    ev.stopPropagation();
    openSnsSection(!snsAccount);
  });
  snsLeadAction.addEventListener("click", function(ev){
    ev.stopPropagation();
    if (snsAccount) syncMastodon();
    else openSnsSection(true);
  });
  snsInput.addEventListener("input", refreshSnsUi);
  snsInput.addEventListener("keydown", function(ev){
    if (ev.key === "Enter" && !ev.isComposing){
      ev.preventDefault();
      syncMastodon();
    }
  });
  /* post HTML -> plain text: paragraphs and line breaks
     survive, links keep their visible text (a shortened
     URL's hidden parts join back into the full URL) */
  function htmlToText(html){
    if (!html) return "";
    var doc = new DOMParser().parseFromString(String(html), "text/html");
    if (!doc.body) return "";
    Array.prototype.forEach.call(
      doc.body.querySelectorAll("script,style"),
      function(el){ el.remove(); });
    Array.prototype.forEach.call(
      doc.body.querySelectorAll("br"),
      function(el){ el.replaceWith(doc.createTextNode("\n")); });
    Array.prototype.forEach.call(
      doc.body.querySelectorAll("p,div,li,blockquote"),
      function(el){ el.appendChild(doc.createTextNode("\n\n")); });
    return doc.body.textContent
      .replace(/\u00a0/g, " ")
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }
  function fetchJson(url){
    var controller = window.AbortController ? new AbortController() : null;
    var timer = controller
      ? setTimeout(function(){ controller.abort(); }, 20000) : null;
    function settle(){ if (timer) clearTimeout(timer); }
    var options = { headers:{ "Accept":"application/json" } };
    if (controller) options.signal = controller.signal;
    return fetch(url, options).then(function(res){
      settle();
      if (!res.ok){
        var err = new Error("http " + res.status);
        err.status = res.status;
        throw err;
      }
      return res.json();
    }, function(err){ settle(); throw err; });
  }
  function snsErrorMessage(err, stage, parsed){
    if (err && err.name === "AbortError")
      return t("errTimeout");
    if (err && err.shape)
      return t("errShape");
    if (err && err.status === 404 && stage === "lookup")
      return t("errNotFound", parsed.handle);
    if (err && (err.status === 401 || err.status === 403))
      return t("errNoLogin");
    if (err && err.status === 429)
      return t("errRate");
    if (err && err.status)
      return t("errHttp", err.status);
    return t("errConnect");
  }
  /* post ids grow with time; compare numeric ids by value
     (they can exceed Number's safe range), others as text */
  function compareIds(a, b){
    a = String(a); b = String(b);
    if (/^\d+$/.test(a) && /^\d+$/.test(b)){
      a = a.replace(/^0+(?=\d)/, ""); b = b.replace(/^0+(?=\d)/, "");
      if (a.length !== b.length) return a.length < b.length ? -1 : 1;
    }
    return a < b ? -1 : a > b ? 1 : 0;
  }
  function maxStatusId(statuses){
    var max = "";
    statuses.forEach(function(st){
      if (st && st.id != null && String(st.id) &&
          (!max || compareIds(st.id, max) > 0))
        max = String(st.id);
    });
    return max;
  }
  /* a one-time passphrase: 12 random characters from an
     alphabet without look-alikes (no 0/o, 1/l/i), grouped
     for copying — about 60 bits, so it cannot be guessed
     or found already sitting in a stranger's profile */
  function makePassphrase(){
    var alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
    var chars = "";
    while (chars.length < 12){
      var bytes = new Uint8Array(16);
      if (window.crypto && crypto.getRandomValues)
        crypto.getRandomValues(bytes);
      else
        for (var i = 0; i < bytes.length; i++)
          bytes[i] = Math.floor(Math.random() * 256);
      for (var j = 0; j < bytes.length && chars.length < 12; j++)
        if (bytes[j] < 248) /* 248 = 8 * 31, no modulo bias */
          chars += alphabet[bytes[j] % alphabet.length];
    }
    return "innerroom-" + chars.slice(0, 4) + "-" +
      chars.slice(4, 8) + "-" + chars.slice(8, 12);
  }
  /* show the passphrase for this handle. Asking again for
     the same handle keeps the same code, in case it is
     already pasted into the profile */
  function startChallenge(parsed){
    if (!snsChallenge ||
        snsChallenge.handle.toLowerCase() !==
          parsed.handle.toLowerCase())
      snsChallenge = { handle:parsed.handle, code:makePassphrase() };
    snsInput.value = snsChallenge.handle;
    setSnsStatus("");
    refreshSnsUi();
  }
  /* letters and digits only, so the check still passes if
     the profile wraps the code or the hyphens are dropped */
  function passNorm(s){
    return String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  }
  /* read the public profile (no token) and look for the
     passphrase in the display name, bio and profile
     fields. Found: the account is the visitor's own, so
     syncing starts at once and only the handle is saved.
     Not found: nothing is linked, and the same code stays
     up for another try */
  function verifyPassphrase(){
    if (!snsChallenge || snsBusy || snsVerifying) return;
    var parsed = parseHandle(snsChallenge.handle);
    if (!parsed) return;
    snsVerifying = true;
    refreshSnsUi();
    setSnsStatus(t("snsVerifyingStatus", parsed.handle));
    fetchJson("https://" + parsed.instance +
              "/api/v1/accounts/lookup?acct=" +
              encodeURIComponent(parsed.user))
    .then(function(account){
      if (!account || !account.id){
        var err = new Error("shape"); err.shape = true; throw err;
      }
      /* the profile that answered must be the account
         asked for, not some other one */
      var acct = String(account.acct || "").toLowerCase();
      if (acct !== parsed.user.toLowerCase() &&
          acct !== (parsed.user + "@" + parsed.instance).toLowerCase()){
        var nf = new Error("http 404"); nf.status = 404; throw nf;
      }
      var hay = passNorm(account.display_name) +
        passNorm(htmlToText(account.note));
      if (Array.isArray(account.fields))
        account.fields.forEach(function(f){
          if (f) hay += passNorm(htmlToText(f.name)) +
                         passNorm(htmlToText(f.value));
        });
      if (hay.indexOf(passNorm(snsChallenge.code)) < 0){
        setSnsStatus(t("snsPassNotFound"));
        return;
      }
      snsVerifiedPending = true;
      snsInput.value = parsed.handle;
      syncMastodon({ verified:true });
    })
    .catch(function(err){
      setSnsStatus(snsErrorMessage(err, "lookup", parsed));
    })
    .then(function(){
      snsVerifying = false;
      refreshSnsUi();
    });
  }
  var snsBusy = false;
  var snsCheckingHandle = "";
  /* bumped by "delete all saved data" so a sync that
     was already in flight cannot re-save posts or the
     link after the wipe */
  var snsSyncGeneration = 0;
  function syncMastodon(opts){
    if (snsBusy) return;
    var auto = !!(opts && opts.auto);
    var parsed = parseHandle(auto ? snsAccount : snsInput.value);
    if (!parsed){
      if (!auto){
        setSnsStatus(t("snsBadHandle"));
        snsInput.focus();
      }
      return;
    }
    /* differential only for the already-linked account with
       a cursor; a new (or switched) account starts from its
       latest 40 */
    var sameAccount = !!snsAccount &&
      parsed.handle.toLowerCase() === snsAccount.toLowerCase();
    /* a new (or switched) account links only after the
       passphrase check — typing someone else's handle
       alone never imports their posts. The already-linked
       account, and the automatic sync on open, go straight
       through with no re-check */
    if (!auto && !(opts && opts.verified) && !sameAccount){
      startChallenge(parsed);
      return;
    }
    var sinceId = sameAccount ? snsLastId : "";
    /* one-time migration: a link from before unlisted
       posts were included may have a cursor already past
       unlisted posts that were skipped, so this sync also
       re-reads the latest 40 and lets dedupe fill the gap.
       A fresh link needs none of this — its first latest
       40 already includes unlisted posts. */
    var needsBackfill = sameAccount && !!sinceId && !snsUnlistedReady;
    var differentialMax = "";
    var syncGeneration = snsSyncGeneration;
    snsBusy = true;
    snsSyncBtn.disabled = true;
    snsUnlinkBtn.disabled = true;
    snsLeadAction.disabled = true;
    snsLeadAction.textContent = t("importing");
    snsCheckingHandle = parsed.handle;
    snsSyncBtn.textContent = t("importing");
    setSnsStatus(t("checking", parsed.handle));
    var stage = "lookup";
    var base = "https://" + parsed.instance;
    fetchJson(base + "/api/v1/accounts/lookup?acct=" +
              encodeURIComponent(parsed.user))
    .then(function(account){
      if (!account || !account.id){
        var err = new Error("shape"); err.shape = true; throw err;
      }
      stage = "statuses";
      var collected = [], cursor = sinceId;
      /* min_id returns the posts immediately newer than the
         cursor, so paging forward from each batch's newest
         id walks through a burst of more than 40 with no
         gap (since_id would jump straight to the newest 40
         and skip the middle). The page cap only pauses the
         walk: the cursor saved below stops at the newest
         fetched post, so the next sync resumes from there. */
      function fetchPage(){
        var url = base + "/api/v1/accounts/" +
          encodeURIComponent(account.id) +
          "/statuses?limit=40&exclude_replies=true&exclude_reblogs=true";
        if (cursor) url += "&min_id=" + encodeURIComponent(cursor);
        return fetchJson(url).then(function(batch){
          if (!Array.isArray(batch)){
            var err = new Error("shape"); err.shape = true; throw err;
          }
          collected = collected.concat(batch);
          if (!sinceId || batch.length < 40 ||
              collected.length >= 2000) return collected;
          var next = maxStatusId(batch);
          if (!next || compareIds(next, cursor) <= 0) return collected;
          cursor = next;
          return fetchPage();
        });
      }
      return fetchPage().then(function(){
        /* the cursor may only advance over this contiguous
           differential walk — never over the backfill batch
           below, which could jump a capped walk's gap */
        differentialMax = maxStatusId(collected);
        if (!needsBackfill) return collected;
        var url = base + "/api/v1/accounts/" +
          encodeURIComponent(account.id) +
          "/statuses?limit=40&exclude_replies=true&exclude_reblogs=true";
        return fetchJson(url).then(function(batch){
          if (!Array.isArray(batch)){
            var err = new Error("shape"); err.shape = true; throw err;
          }
          var seenIds = {};
          collected.forEach(function(st){
            if (st && st.id != null) seenIds[String(st.id)] = true;
          });
          batch.forEach(function(st){
            if (st && st.id != null && seenIds[String(st.id)]) return;
            if (st && st.id != null) seenIds[String(st.id)] = true;
            collected.push(st);
          });
          return collected;
        });
      });
    })
    .then(function(statuses){
      if (syncGeneration !== snsSyncGeneration) return;
      memos = dedupeMemos(memos);
      var seenKeys = {};
      memos.forEach(function(m){ seenKeys[memoKey(m)] = true; });
      var added = 0, duplicates = 0, excluded = 0;
      statuses.forEach(function(st){
        /* boosts and replies are already excluded by the
           request; checked again here, along with the
           visibility, so only public and unlisted
           (「ひかえめ」) posts land — private and direct
           posts stay out */
        if (!st || st.reblog || st.in_reply_to_id ||
            (st.visibility !== "public" &&
             st.visibility !== "unlisted")){ excluded++; return; }
        var text = htmlToText(st.content);
        var spoiler = String(st.spoiler_text || "").trim();
        if (spoiler) text = text ? spoiler + "\n" + text : spoiler;
        var date = typeof st.created_at === "string" ? st.created_at : "";
        if (!text || !date || isNaN(Date.parse(date))){ excluded++; return; }
        var key = memoKey({ date:date, text:text });
        /* recorded even when the post is already in the
           room, so an older import gains its colour the
           next time a sync meets it */
        recordMemoOrigin({ date:date, text:text }, "mastodon");
        if (seenKeys[key]){ duplicates++; return; }
        seenKeys[key] = true;
        memos.push({ date:date, text:text, kind:detectKind(text) });
        added++;
      });
      memos.sort(function(a,b){
        return String(a.date) < String(b.date) ? -1 :
               String(a.date) > String(b.date) ? 1 : 0;
      });
      var savedOk = save();
      saveMemoOrigins();
      /* remember the account only once a sync has actually
         worked, so a typo never becomes the linked account.
         The cursor advances to the newest fetched post —
         excluded posts included, so they are not refetched
         forever — but only once the memos are saved (or
         there was nothing new to save); if saving failed,
         the old cursor stays and the next sync refetches
         the same posts instead of skipping past them */
      /* with a backfill batch merged in, only the
         differential walk's newest post may move the
         cursor (see differentialMax above) */
      var fetchedMax = needsBackfill
        ? differentialMax : maxStatusId(statuses);
      var newLastId = sinceId;
      if (fetchedMax && (!sinceId || compareIds(fetchedMax, sinceId) > 0))
        newLastId = fetchedMax;
      snsAccount = parsed.handle;
      snsLastId = (savedOk || (added === 0 && duplicates === 0))
        ? newLastId : sinceId;
      /* unlisted coverage is settled once this sync's
         posts are saved (or there was nothing new to
         save); if saving failed with new posts in hand,
         the flag stays unset so the next sync re-reads
         the latest 40 instead of skipping past them */
      snsUnlistedReady = (sameAccount && snsUnlistedReady) ||
        savedOk || added === 0;
      try{
        localStorage.setItem(SNS_KEY,
          JSON.stringify({ handle:snsAccount, lastId:snsLastId,
                           unlisted:snsUnlistedReady }));
      }catch(e){}
      snsInput.value = snsAccount;
      renderRoom();
      var msg = t("snsResult", {
        isNew: !!(sinceId && !needsBackfill),
        checked: statuses.length, added: added,
        duplicates: duplicates, excluded: excluded,
        sinceId: sinceId, total: memos.length
      });
      if (snsVerifiedPending){
        /* the passphrase has done its job — it can come
           off the profile now, and the check closes */
        msg = t("snsVerifiedNote") + msg;
        snsVerifiedPending = false;
        snsChallenge = null;
      }
      if (!savedOk) msg += t("saveFailNote");
      setSnsStatus(msg);
      if (added) showToast(t("importedToast", added));
    })
    .catch(function(err){
      if (syncGeneration !== snsSyncGeneration) return;
      /* an automatic sync on open fails quietly: no toast,
         the room is already drawn and untouched — the
         reason only waits inside the SNS box */
      setSnsStatus(snsErrorMessage(err, stage, parsed));
    })
    .then(function(){
      snsBusy = false;
      snsSyncBtn.disabled = false;
      snsUnlinkBtn.disabled = false;
      snsLeadAction.disabled = false;
      refreshSnsUi();
    });
  }
  snsSyncBtn.addEventListener("click", function(){ syncMastodon(); });
  snsVerifyBtn.addEventListener("click", verifyPassphrase);
  snsCancelBtn.addEventListener("click", function(){
    snsChallenge = null; snsVerifiedPending = false;
    setSnsStatus("");
    refreshSnsUi();
    snsInput.focus();
  });
  snsPassEl.addEventListener("click", function(){ snsPassEl.select(); });
  snsPassCopy.addEventListener("click", function(){
    if (!snsPassEl.value) return;
    function fallback(){
      snsPassEl.focus(); snsPassEl.select();
      setSnsStatus(t("snsPassSelectHint"));
    }
    if (navigator.clipboard && navigator.clipboard.writeText)
      navigator.clipboard.writeText(snsPassEl.value).then(
        function(){ setSnsStatus(t("copied")); }, fallback);
    else fallback();
  });
  snsUnlinkBtn.addEventListener("click", function(){
    snsAccount = ""; snsLastId = ""; snsUnlistedReady = false;
    snsChallenge = null; snsVerifiedPending = false;
    try{ localStorage.removeItem(SNS_KEY); }catch(e){}
    snsInput.value = "";
    refreshSnsUi();
    setSnsStatus(t("unlinked"));
  });
