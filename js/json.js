"use strict";
/* JSON の読み込みと書き出し */
  /* ---------- JSON: dig the memos back up ---------- */
  var statusEl = document.getElementById("status");
  function setStatus(msg){ statusEl.textContent = msg; }
  /* A real button opens the file picker: tapping a <label>
     for a hidden input does not reliably open it inside
     every in-app browser. The input carries no accept
     filter either — with one, some phones grey the JSON
     file out so it cannot be chosen at all; the parse
     below is what checks the shape. The JSON format
     itself is unchanged: an array of {date, text, kind},
     or {app, memos:[{date, text, kind}]} as before. */
  document.getElementById("importBtn").addEventListener("click", function(){
    document.getElementById("importFile").click();
  });
  document.getElementById("importFile").addEventListener("change", function(ev){
    var file = ev.target.files && ev.target.files[0];
    ev.target.value = "";
    if (!file) return;
    function fail(msg){
      setStatus(msg);
      showToast(msg);
    }
    function handleText(raw){
      var list;
      try{
        var data = JSON.parse(String(raw).replace(/^\uFEFF/, ""));
        list = Array.isArray(data) ? data : (data && Array.isArray(data.memos) ? data.memos : null);
        if (!list) throw new Error("format");
      }catch(e){
        fail(t("importBadFormat"));
        return;
      }
      memos = dedupeMemos(memos);
      var seenKeys = {};
      memos.forEach(function(m){ seenKeys[memoKey(m)] = true; });
      var added = 0, duplicates = 0, valid = 0;
      list.forEach(function(m){
        if (!m || typeof m.text !== "string" || !m.text.trim()) return;
        valid++;
        var date = typeof m.date === "string" && m.date ? m.date : new Date().toISOString();
        var key = memoKey({ date:date, text:m.text });
        if (seenKeys[key]){ duplicates++; return; }
        seenKeys[key] = true;
        /* no origin is recorded for a JSON-read memo:
           it counts as unknown in the time-of-day colours */
        memos.push({
          date: date, text: m.text.trim(),
          /* an imported "other" is reclassified with the
             current keywords, like a stored one on load */
          kind: (KINDS[m.kind] && m.kind !== "other")
            ? m.kind : detectKind(m.text)
        });
        added++;
      });
      if (!valid){
        fail(t("importNoMemos"));
        return;
      }
      memos.sort(function(a,b){ return String(a.date) < String(b.date) ? -1 : 1; });
      var savedOk = save();
      /* re-render from the same list the message counts,
         immediately — no silent catch hiding a stale room */
      renderRoom();
      var msg = t("importResult", added, duplicates, valid, memos.length);
      if (!savedOk) msg += t("saveFailNote");
      setStatus(msg);
      showToast(msg);
    }
    if (file.text){
      file.text().then(handleText, function(){
        fail(t("fileReadFail"));
      });
    } else {
      var reader = new FileReader();
      reader.onload = function(){ handleText(reader.result); };
      reader.onerror = reader.onabort = function(){
        fail(t("fileReadFail"));
      };
      reader.readAsText(file);
    }
  });

  /* Writing the memos back out, as a download or a copy.
     The passphrase check means nobody else's posts can be
     imported any more, so handing your own memos out is
     safe again. The shape is the one the import above
     reads — {app, memos:[{date, text, kind}]} — so a
     written-out file reads straight back in. Nothing is
     stored or changed by writing out. */
  function memosJson(){
    return JSON.stringify({
      app: "InnerRoom",
      memos: memos.map(function(m){
        return { date:m.date, text:m.text, kind:m.kind };
      })
    }, null, 2);
  }
  document.getElementById("exportBtn").addEventListener("click", function(){
    var blob = new Blob([memosJson()], { type:"application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "inner-room-memos.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function(){ URL.revokeObjectURL(url); }, 1000);
    var msg = t("exported", memos.length);
    setStatus(msg);
    showToast(msg);
  });
  document.getElementById("copyJsonBtn").addEventListener("click", function(){
    var text = memosJson();
    function done(){
      setStatus(t("copied"));
      showToast(t("copied"));
    }
    function fallback(){
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.focus(); ta.select();
      var ok = false;
      try{ ok = document.execCommand("copy"); }catch(e){}
      ta.remove();
      if (ok) done();
      else {
        setStatus(t("copyFail"));
        showToast(t("copyFail"));
      }
    }
    if (navigator.clipboard && navigator.clipboard.writeText)
      navigator.clipboard.writeText(text).then(done, fallback);
    else fallback();
  });

