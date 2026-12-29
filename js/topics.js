"use strict";
/* 話題トップ5: 今の期間で増えた名詞を、直前の同じ長さの
   期間と比べて、流れタブのジャンルの流れの下に出す。
   形態素解析は同梱の kuromoji.js 0.1.2 + mecab-ipadic
   （vendor/kuromoji/、NOTICE.md 参照）で、流れタブを
   初めて開いたときだけ本体と辞書を遅延読込する。
   辞書12ファイルは base64 テキスト（*.dat.gz.b64.txt、
   大きいものは .01.txt .02.txt… に分割、合計約24MB）で同梱し、
   読み込み時に元の .dat.gz へ復元して kuromoji に渡す
   する。集計はすべてこの端末の中で行い、投稿本文を
   外へ送らない（外部AI・サーバーなし）。
   話題の期間ボタンはこの節の中に置き、上のグラフの
   期間ボタンとは分ける（1週間だけ有効、3か月・1年は
   無効表示）。
   不要語・まとめ語・下限は hakoniwa-memo-v1-topics-v1
   にだけ保存し、既存記録・JSON {date,text,kind}・
   既存保存キーは変えない。 */
  var TOPICS_KEY = STORAGE_KEY + "-topics-v1";
  /* 1wだけ有効。3m/1yはボタンだけ出して無効にし、
     enabled を true にすれば同じ集計で有効化できる
     （比較期間は常に対象期間の直前の同じ日数） */
  var TOPIC_PERIODS = [
    { id:"1w", days:7, enabled:true },
    { id:"3m", days:90, enabled:false },
    { id:"1y", days:365, enabled:false }
  ];
  var TOPIC_DICT_FILES = 12;
  var TOPIC_DICT_BYTES = 24034764; /* base64 テキストの合計 */
  /* 分割した辞書ファイルの断片数（他は1ファイル） */
  var TOPIC_DICT_PARTS = {
    "base.dat.gz":4, "cc.dat.gz":2, "check.dat.gz":3,
    "tid.dat.gz":2, "tid_map.dat.gz":2, "tid_pos.dat.gz":6
  };
  var TOPIC_DEFAULT_STOPWORDS = [
    "これ", "それ", "あれ", "ここ", "そこ", "あそこ",
    "こちら", "そちら", "あちら", "こと", "もの", "ため",
    "よう", "とき", "時", "感じ", "ところ", "わけ",
    "はず", "つもり", "あたり", "くらい", "ぐらい",
    "ほど", "まま", "方", "人", "今", "今日", "明日",
    "昨日", "今年", "去年", "来年", "最近", "自分",
    "みんな", "全部", "最初", "最後", "普通", "本当",
    "ほんと"
  ];
  var TOPIC_DEFAULT_ALIASES = {
    "鯖":"サーバー", "サーバ":"サーバー"
  };
  function topicDefaultSettings(){
    var aliases = {};
    Object.keys(TOPIC_DEFAULT_ALIASES).forEach(function(k){
      aliases[k] = TOPIC_DEFAULT_ALIASES[k];
    });
    return {
      stopwords:TOPIC_DEFAULT_STOPWORDS.slice(),
      aliases:aliases,
      minCount:5
    };
  }
  function topicSanitizeSettings(raw){
    var out = topicDefaultSettings();
    if (!raw || typeof raw !== "object" || Array.isArray(raw))
      return out;
    if (Array.isArray(raw.stopwords)){
      var seen = {}, list = [];
      raw.stopwords.forEach(function(w){
        if (typeof w !== "string") return;
        w = w.trim();
        if (w && !seen[w]){ seen[w] = true; list.push(w); }
      });
      out.stopwords = list;
    }
    if (raw.aliases && typeof raw.aliases === "object" &&
        !Array.isArray(raw.aliases)){
      var aliases = {};
      Object.keys(raw.aliases).forEach(function(k){
        var v = raw.aliases[k];
        k = String(k).trim();
        if (typeof v !== "string") return;
        v = v.trim();
        if (k && v && k !== v) aliases[k] = v;
      });
      out.aliases = aliases;
    }
    var min = parseInt(raw.minCount, 10);
    if (isFinite(min))
      out.minCount = Math.max(1, Math.min(100, min));
    return out;
  }
  var topicSettings = topicDefaultSettings();
  try{
    topicSettings = topicSanitizeSettings(JSON.parse(
      localStorage.getItem(TOPICS_KEY) || "null"));
  }catch(e){}
  function saveTopicSettings(){
    try{
      localStorage.setItem(TOPICS_KEY, JSON.stringify({
        stopwords:topicSettings.stopwords,
        aliases:topicSettings.aliases,
        minCount:topicSettings.minCount
      }));
      return true;
    }catch(e){ return false; }
  }
  function topicParseStopwords(text){
    var seen = {}, list = [];
    String(text || "").split(/[\n,、]+/).forEach(function(w){
      w = w.trim();
      if (w && !seen[w]){ seen[w] = true; list.push(w); }
    });
    return list;
  }
  function topicParseAliases(text){
    var aliases = {};
    String(text || "").split(/\n/).forEach(function(line){
      var parts = line.split(/→|->|=>|=|：|:/);
      if (parts.length < 2) return;
      var from = parts[0].trim();
      var to = parts.slice(1).join("").trim();
      if (from && to && from !== to) aliases[from] = to;
    });
    return aliases;
  }
  function topicFormatAliases(aliases){
    return Object.keys(aliases).map(function(k){
      return k + "→" + aliases[k];
    }).join("\n");
  }

  /* ---------- 前処理と名詞抽出 ---------- */
  /* URLと引用元の表記を取り除き、ハッシュタグは記号
     だけ外して語を残す。メンションとメールアドレスも
     引用元・宛先の表記として除く */
  function topicPreprocessText(text){
    var s = String(text || "");
    s = s.replace(/https?:\/\/[^\s<>"'）】]+/gi, " ");
    s = s.replace(/\bwww\.[^\s<>"'）】]+/gi, " ");
    s = s.replace(
      /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, " ");
    s = s.replace(
      /(^|\n)[ \t]*(引用元|出典|via|from)[ \t]*[:：][^\n]*/gi,
      "$1 ");
    s = s.replace(
      /(^|\n)[ \t]*(RT|QT)[ \t]+@[A-Za-z0-9_.-]+(@[A-Za-z0-9.-]+)?[ \t]*[:：]?/g,
      "$1 ");
    s = s.replace(
      /@[A-Za-z0-9_][A-Za-z0-9_.-]*(@[A-Za-z0-9.-]+\.[A-Za-z]{2,})?/g,
      " ");
    s = s.replace(/[#＃](?=[\p{L}\p{N}_])/gu, "");
    return s;
  }
  /* 名詞のうち一般・固有名詞・サ変接続・形容動詞語幹・
     副詞可能だけを基本形で拾う（代名詞・数・接尾・
     非自立などは除く）。未知語は基本形が * なので
     表層形を使う */
  var TOPIC_NOUN_DETAILS = {
    "一般":true, "固有名詞":true, "サ変接続":true,
    "形容動詞語幹":true, "副詞可能":true
  };
  function topicNounsFromTokens(tokens){
    var seen = {}, out = [];
    (tokens || []).forEach(function(token){
      if (!token || token.pos !== "名詞") return;
      if (!TOPIC_NOUN_DETAILS[token.pos_detail_1]) return;
      var word = token.basic_form &&
          token.basic_form !== "*"
        ? token.basic_form : token.surface_form;
      word = String(word || "").trim();
      if (!word || seen[word]) return;
      if (/^[\d０-９]+([.,][\d０-９]+)?$/.test(word)) return;
      if (/^[^\p{L}\p{N}]+$/u.test(word)) return;
      if (/^[A-Za-z]$/.test(word)) return;
      seen[word] = true;
      out.push(word);
    });
    return out;
  }
  function topicCanonicalWord(word, aliases){
    var seen = {}, cur = word;
    for (var i = 0; i < 10; i++){
      if (!aliases[cur] || seen[cur]) break;
      seen[cur] = true;
      cur = aliases[cur];
    }
    return cur;
  }
  /* まとめ語で寄せてから不要語を除く。同じ投稿の中では
     1語1件に数えるため、ここでも重複を落とす */
  function topicWordsForPost(rawNouns, settings){
    var stop = {};
    settings.stopwords.forEach(function(w){ stop[w] = true; });
    var seen = {}, out = [];
    (rawNouns || []).forEach(function(w){
      var word = topicCanonicalWord(w, settings.aliases);
      if (!word || stop[word] || seen[word]) return;
      seen[word] = true;
      out.push(word);
    });
    return out;
  }

  /* ---------- 期間の切り分けと集計 ---------- */
  /* 時刻がちょうど 00:00:00.000Z の投稿は表示確認用の
     ダミーとして集計から除く */
  function topicIsDummyDate(date){
    var ms = Date.parse(date);
    return !isNaN(ms) && ms % 86400000 === 0;
  }
  function topicAddDays(day, n){
    return new Date(day.getFullYear(), day.getMonth(),
      day.getDate() + n);
  }
  /* いちばん新しい対象投稿の日を右端に、今の days 日と
     その直前の days 日（重ならない）に分ける。記録が
     比較期間の途中からしかない（いちばん古い対象投稿が
     比較期間の初日より後）か、比較期間に投稿がなければ
     過去不足として順位を出さない */
  function topicSplitPeriods(list, days){
    var eligible = [];
    (list || []).forEach(function(m){
      if (!m || typeof m.text !== "string") return;
      var d = new Date(m.date);
      if (isNaN(d.getTime()) || topicIsDummyDate(m.date))
        return;
      eligible.push({ memo:m, date:d });
    });
    eligible.sort(function(a, b){ return a.date - b.date; });
    if (!eligible.length)
      return { current:[], comparison:[], pastShort:true,
               curStart:null, curEnd:null,
               compStart:null, compEnd:null };
    var latest = eligible[eligible.length - 1].date;
    var curEnd = new Date(latest.getFullYear(),
      latest.getMonth(), latest.getDate());
    var curStart = topicAddDays(curEnd, -(days - 1));
    var compStart = topicAddDays(curStart, -days);
    var compEnd = topicAddDays(curStart, -1);
    var current = [], comparison = [];
    eligible.forEach(function(e){
      if (e.date >= curStart) current.push(e);
      else if (e.date >= compStart) comparison.push(e);
    });
    var earliestDay = new Date(
      eligible[0].date.getFullYear(),
      eligible[0].date.getMonth(),
      eligible[0].date.getDate());
    return {
      current:current, comparison:comparison,
      curStart:curStart, curEnd:curEnd,
      compStart:compStart, compEnd:compEnd,
      pastShort:!comparison.length || earliestDay > compStart
    };
  }
  /* 対数尤度比 G2。a=今その語を含む投稿数、b=比較期間で
     含む投稿数、c=今の全投稿数、d=比較期間の全投稿数。
     E1=c(a+b)/(c+d), E2=d(a+b)/(c+d),
     G2=2(a ln(a/E1)+b ln(b/E2))、0の項は0 */
  function topicG2(a, b, c, d){
    if (!c || !d || a + b === 0) return 0;
    var e1 = c * (a + b) / (c + d);
    var e2 = d * (a + b) / (c + d);
    var sum = 0;
    if (a > 0) sum += a * Math.log(a / e1);
    if (b > 0) sum += b * Math.log(b / e2);
    return Math.max(0, 2 * sum);
  }
  /* current / comparison は {words, memo} の配列。
     a>=下限 かつ a/c>b/d の語だけを G2 降順に返す */
  function topicRank(current, comparison, minCount){
    var c = current.length, d = comparison.length;
    if (!c || !d) return [];
    var byWord = Object.create(null);
    function entry(word){
      if (!byWord[word])
        byWord[word] = { word:word, a:0, b:0, posts:[] };
      return byWord[word];
    }
    current.forEach(function(e){
      e.words.forEach(function(w){
        var en = entry(w);
        en.a++;
        en.posts.push(e.memo);
      });
    });
    comparison.forEach(function(e){
      e.words.forEach(function(w){ entry(w).b++; });
    });
    var ranked = [];
    Object.keys(byWord).forEach(function(w){
      var en = byWord[w];
      if (en.a < minCount) return;
      if (!(en.a / c > en.b / d)) return;
      en.c = c;
      en.d = d;
      en.g2 = topicG2(en.a, en.b, c, d);
      ranked.push(en);
    });
    ranked.sort(function(x, y){
      if (y.g2 !== x.g2) return y.g2 - x.g2;
      if (y.a !== x.a) return y.a - x.a;
      return x.word < y.word ? -1 : x.word > y.word ? 1 : 0;
    });
    return ranked;
  }

  /* ---------- 辞書の遅延読込 ---------- */
  var topicTokenizer = null;
  var topicLoadState = "idle"; /* idle/loading/ready/error */
  var topicLoadDone = 0, topicLoadBytes = 0;
  var topicLoadAttempt = 0;
  var topicResult = null, topicCounting = false;
  var topicOpenWord = null, topicDraft = null;
  var topicSkipDraftCapture = false;
  var topicSaveNote = "";
  var topicNounCache = Object.create(null);
  var topicNounCacheSize = 0;

  function topicPeriod(){
    for (var i = 0; i < TOPIC_PERIODS.length; i++)
      if (TOPIC_PERIODS[i].id === topicPeriodId &&
          TOPIC_PERIODS[i].enabled)
        return TOPIC_PERIODS[i];
    return TOPIC_PERIODS[0];
  }
  /* the topics section's own period row, under its
     heading and apart from the graphs' period row at
     the top of the card, so the two never read as one
     set of buttons: 1 week enabled, 3 months and
     1 year shown but disabled */
  function topicPeriodHtml(){
    return '<div class="topic-period" role="group" ' +
      'aria-label="' + dashEscape(t("dashTopicPeriodLabel")) +
      '"><span class="topic-period-label">' +
      dashEscape(t("dashTopicPeriodLabel")) +
      '</span><div class="set-opts">' +
      TOPIC_PERIODS.map(function(p){
        var label = t("dashTopicPeriod" + p.id);
        return '<button type="button" class="set-opt' +
          (p.enabled ? "" : " set-opt-soon") +
          '" data-topic-period="' + p.id +
          '" aria-pressed="' +
          (p.id === topicPeriod().id ? "true" : "false") + '"' +
          (p.enabled ? "" : ' disabled title="' +
            dashEscape(t("dashTopicPeriodSoon")) + '"') +
          ">" + dashEscape(label) + "</button>";
      }).join("") + "</div></div>";
  }
  function topicLoadProgressPct(){
    var byFiles = topicLoadDone / TOPIC_DICT_FILES;
    var byBytes = topicLoadBytes / TOPIC_DICT_BYTES;
    return Math.max(0, Math.min(100,
      Math.round(Math.max(byFiles, byBytes) * 100)));
  }
  function topicUpdateProgress(){
    var bar = el("topicLoadBar");
    if (bar) bar.style.width = topicLoadProgressPct() + "%";
    var wrap = el("topicLoadProgress");
    if (wrap)
      wrap.setAttribute("aria-valuenow",
        String(topicLoadProgressPct()));
    var label = el("topicLoadLabel");
    if (label)
      label.textContent = t("dashTopicLoading",
        topicLoadDone, TOPIC_DICT_FILES);
  }
  /* kuromoji のローダーは進捗を返さないので、辞書への
     XHR だけを見てファイル数と受信量を数える。読込が
     終われば元の XHR に戻す */
  function topicWatchDictXhr(attempt, done){
    var proto = XMLHttpRequest.prototype;
    var origOpen = proto.open, origSend = proto.send;
    var bytesByUrl = {};
    function restore(){
      if (proto.open === watchedOpen) proto.open = origOpen;
      if (proto.send === watchedSend) proto.send = origSend;
    }
    function watchedOpen(method, url){
      this.__topicDictUrl =
        String(url).indexOf("vendor/kuromoji/dict/") !== -1
          ? String(url) : null;
      return origOpen.apply(this, arguments);
    }
    function watchedSend(){
      var xhr = this, url = xhr.__topicDictUrl;
      if (url){
        /* 辞書は base64 テキストで同梱しているので、
           .dat.gz の要求を .dat.gz.b64.txt へ振り替え、
           復元した ArrayBuffer を kuromoji の onload へ
           渡す（kuromoji 本体は無改変） */
        var fileName = url.split("/").pop();
        var partCount = TOPIC_DICT_PARTS[fileName] || 1;
        var partTexts = new Array(partCount);
        var partsLeft = partCount, failed = false;
        function partDone(index, text){
          if (failed) return;
          partTexts[index] = text;
          if (--partsLeft > 0) return;
          try{
            var bin = atob(partTexts.join("")
              .replace(/\s+/g, ""));
            var bytes = new Uint8Array(bin.length);
            for (var i = 0; i < bin.length; i++)
              bytes[i] = bin.charCodeAt(i);
            Object.defineProperty(xhr, "status",
              { value:200, configurable:true });
            Object.defineProperty(xhr, "response",
              { value:bytes.buffer, configurable:true });
          }catch(e){
            failed = true;
            if (xhr.onerror) xhr.onerror(e);
            return;
          }
          if (attempt === topicLoadAttempt){
            topicLoadDone = Math.min(TOPIC_DICT_FILES,
              topicLoadDone + 1);
            topicUpdateProgress();
          }
          if (xhr.onload) xhr.onload();
        }
        for (var pi = 0; pi < partCount; pi++){
          (function(index){
            var textXhr = new XMLHttpRequest();
            var partUrl = url + ".b64" + (partCount > 1
              ? "." + ("0" + (index + 1)).slice(-2) : "") + ".txt";
            origOpen.call(textXhr, "GET", partUrl, true);
            textXhr.responseType = "text";
            textXhr.addEventListener("progress", function(ev){
              if (attempt !== topicLoadAttempt) return;
              bytesByUrl[partUrl] = ev.loaded || 0;
              var sum = 0;
              Object.keys(bytesByUrl).forEach(function(k){
                sum += bytesByUrl[k];
              });
              topicLoadBytes = sum;
              topicUpdateProgress();
            });
            textXhr.onload = function(){
              if (textXhr.status > 0 && textXhr.status !== 200){
                if (!failed){
                  failed = true;
                  if (xhr.onerror) xhr.onerror(
                    new Error("dictionary " + textXhr.status));
                }
                return;
              }
              partDone(index, String(textXhr.responseText || ""));
            };
            textXhr.onerror = function(err){
              if (!failed){
                failed = true;
                if (xhr.onerror) xhr.onerror(err);
              }
            };
            origSend.call(textXhr);
          })(pi);
        }
        return;
      }
      return origSend.apply(this, arguments);
    }
    proto.open = watchedOpen;
    proto.send = watchedSend;
    return restore;
  }
  function topicLoadFailed(attempt){
    if (attempt !== topicLoadAttempt) return;
    topicLoadState = "error";
    topicTokenizer = null;
    if (dashView === "stream" && dashIsOpen)
      renderDashboard();
  }
  function topicBuildTokenizer(attempt){
    if (!window.kuromoji ||
        typeof window.kuromoji.builder !== "function"){
      topicLoadFailed(attempt);
      return;
    }
    var restore = topicWatchDictXhr(attempt);
    var settled = false;
    var timer = setTimeout(function(){
      if (settled) return;
      settled = true;
      restore();
      topicLoadFailed(attempt);
    }, 180000);
    try{
      window.kuromoji.builder({
        dicPath:"vendor/kuromoji/dict"
      }).build(function(err, tokenizer){
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        restore();
        if (attempt !== topicLoadAttempt) return;
        if (err || !tokenizer){
          topicLoadFailed(attempt);
          return;
        }
        topicTokenizer = tokenizer;
        topicLoadState = "ready";
        topicLoadDone = TOPIC_DICT_FILES;
        topicResult = null;
        if (dashView === "stream" && dashIsOpen)
          renderDashboard();
      });
    }catch(e){
      if (!settled){
        settled = true;
        clearTimeout(timer);
        restore();
        topicLoadFailed(attempt);
      }
    }
  }
  function topicLoadTokenizer(){
    if (topicTokenizer || topicLoadState === "loading")
      return;
    topicLoadState = "loading";
    topicLoadDone = 0;
    topicLoadBytes = 0;
    var attempt = ++topicLoadAttempt;
    if (window.kuromoji){
      topicBuildTokenizer(attempt);
      return;
    }
    var script = document.createElement("script");
    script.src = "vendor/kuromoji/kuromoji.js" +
      (attempt > 1 ? "?retry=" + attempt : "");
    script.onload = function(){
      script.remove();
      if (attempt === topicLoadAttempt)
        topicBuildTokenizer(attempt);
    };
    script.onerror = function(){
      script.remove();
      topicLoadFailed(attempt);
    };
    document.head.appendChild(script);
  }

  /* ---------- 集計（非同期に少しずつ） ---------- */
  function topicResultStale(split){
    if (!topicResult) return true;
    return topicResult.memosLength !== memos.length ||
      topicResult.periodId !== topicPeriod().id ||
      topicResult.settingsJson !==
        JSON.stringify(topicSettings) ||
      topicResult.curEnd !==
        (split.curEnd ? split.curEnd.getTime() : null);
  }
  function topicCompute(split){
    if (topicCounting) return;
    topicCounting = true;
    var entries = split.current.concat(split.comparison);
    var current = [], comparison = [];
    var i = 0;
    function step(){
      var until = Math.min(entries.length, i + 40);
      for (; i < until; i++){
        var e = entries[i];
        var key = memoKey(e.memo);
        var raw = topicNounCache[key];
        if (!raw){
          raw = topicNounsFromTokens(topicTokenizer.tokenize(
            topicPreprocessText(e.memo.text)));
          if (topicNounCacheSize > 4000){
            topicNounCache = Object.create(null);
            topicNounCacheSize = 0;
          }
          topicNounCache[key] = raw;
          topicNounCacheSize++;
        }
        var entry = {
          memo:e.memo,
          words:topicWordsForPost(raw, topicSettings)
        };
        if (i < split.current.length) current.push(entry);
        else comparison.push(entry);
      }
      if (i < entries.length){
        setTimeout(step, 0);
        return;
      }
      topicCounting = false;
      topicResult = {
        memosLength:memos.length,
        periodId:topicPeriod().id,
        settingsJson:JSON.stringify(topicSettings),
        curEnd:split.curEnd ? split.curEnd.getTime() : null,
        ranked:topicRank(current, comparison,
          topicSettings.minCount)
      };
      if (dashView === "stream" && dashIsOpen)
        renderDashboard();
    }
    step();
  }

  /* ---------- 画面 ---------- */
  function topicCaptureDraft(){
    var stop = el("topicStopwords");
    if (!stop) return;
    topicDraft = {
      stopwords:stop.value,
      aliases:el("topicAliases").value,
      minCount:el("topicMinCount").value,
      editOpen:el("topicEdit").open,
      moreOpen:el("topicMore")
        ? el("topicMore").open : false
    };
  }
  function topicEditHtml(){
    var draft = topicDraft;
    var stop = draft ? draft.stopwords
      : topicSettings.stopwords.join("\n");
    var aliases = draft ? draft.aliases
      : topicFormatAliases(topicSettings.aliases);
    var min = draft ? draft.minCount : topicSettings.minCount;
    return '<details class="topic-edit" id="topicEdit"' +
      (draft && draft.editOpen ? " open" : "") + ">" +
      "<summary>" + dashEscape(t("dashTopicEdit")) +
      "</summary>" +
      '<label class="topic-edit-label" for="topicStopwords">' +
      dashEscape(t("dashTopicStopLabel")) + "</label>" +
      '<textarea class="topic-edit-text" id="topicStopwords" ' +
      'rows="4" spellcheck="false">' + dashEscape(stop) +
      "</textarea>" +
      '<label class="topic-edit-label" for="topicAliases">' +
      dashEscape(t("dashTopicAliasLabel")) + "</label>" +
      '<textarea class="topic-edit-text" id="topicAliases" ' +
      'rows="3" spellcheck="false">' + dashEscape(aliases) +
      "</textarea>" +
      '<label class="topic-edit-label" for="topicMinCount">' +
      dashEscape(t("dashTopicMinLabel")) + "</label>" +
      '<input class="topic-edit-min" id="topicMinCount" ' +
      'type="number" min="1" max="100" step="1" value="' +
      dashEscape(String(min)) + '" />' +
      '<div class="topic-edit-actions">' +
      '<button type="button" class="topic-save" ' +
      'id="topicSaveBtn">' + dashEscape(t("dashTopicSave")) +
      "</button>" +
      '<button type="button" class="topic-reset" ' +
      'id="topicResetBtn">' + dashEscape(t("dashTopicReset")) +
      "</button></div>" +
      (topicSaveNote
        ? '<p class="topic-save-note" role="status">' +
          dashEscape(topicSaveNote) + "</p>"
        : "") +
      "</details>";
  }
  function topicWordRow(en, rank){
    return '<li class="topic-row">' +
      '<span class="topic-rank">' + rank + "</span>" +
      '<button type="button" class="topic-word" ' +
      'data-topic-word="' + dashEscape(en.word) +
      '" aria-expanded="' +
      (topicOpenWord === en.word ? "true" : "false") + '">' +
      dashEscape(en.word) + "</button>" +
      '<span class="topic-counts">' +
      dashEscape(t("dashTopicCounts", en.a, en.c, en.b, en.d)) +
      '</span><span class="topic-g2">G2 ' +
      en.g2.toFixed(1) + "</span></li>";
  }
  function clearTopicPosts(){
    var panel = el("topicPosts");
    if (panel) panel.innerHTML = "";
    topicOpenWord = null;
    Array.prototype.forEach.call(
      document.querySelectorAll("[data-topic-word]"),
      function(btn){
        btn.setAttribute("aria-expanded", "false");
      });
  }
  function topicShowPosts(word, btn){
    var panel = el("topicPosts");
    if (!panel || !topicResult) return;
    if (topicOpenWord === word){
      clearTopicPosts();
      return;
    }
    var en = null;
    topicResult.ranked.forEach(function(r){
      if (r.word === word) en = r;
    });
    if (!en) return;
    clearTopicPosts();
    topicOpenWord = word;
    if (btn) btn.setAttribute("aria-expanded", "true");
    var row = btn ? btn.closest(".topic-row") : null;
    if (row && row.parentNode)
      row.parentNode.insertBefore(panel, row.nextSibling);
    var head = document.createElement("div");
    head.className = "topic-posts-head";
    var title = document.createElement("span");
    title.textContent = t("dashTopicPostsTitle",
      word, en.posts.length);
    var close = document.createElement("button");
    close.type = "button";
    close.className = "topic-posts-close";
    close.id = "topicPostsClose";
    close.textContent = t("dashTopicPostsClose");
    head.appendChild(title);
    head.appendChild(close);
    panel.appendChild(head);
    en.posts.slice().sort(function(a, b){
      return Date.parse(b.date) - Date.parse(a.date);
    }).forEach(function(m){
      var item = document.createElement("div");
      item.className = "topic-post";
      var d = new Date(m.date);
      var when = document.createElement("p");
      when.className = "topic-post-date";
      when.textContent = dashFmtDate(d) + " " +
        d.getHours() + ":" +
        (d.getMinutes() < 10 ? "0" : "") + d.getMinutes();
      var text = document.createElement("p");
      text.className = "topic-post-text";
      text.textContent = m.text;
      item.appendChild(when);
      item.appendChild(text);
      panel.appendChild(item);
    });
    if (panel.scrollIntoView)
      panel.scrollIntoView({ block:"nearest" });
  }
  /* what to start once the section is on screen (the
     dictionary load, or the counting): renderDashboard
     runs it after the new markup is in, so a load that
     finishes synchronously cannot be overwritten by
     the render that asked for it */
  var topicPendingAction = null;
  function topicsAfterRender(){
    var action = topicPendingAction;
    topicPendingAction = null;
    if (action) action();
  }
  /* the topics section under the stream graph, as
     markup for renderDashboard to place; the edit
     draft is captured there, before the body is
     rebuilt, whichever tab is showing */
  function topicsSectionHtml(){
    topicPendingAction = null;
    var total = (typeof memos !== "undefined" && memos)
      ? memos.length : 0;
    var head = dashHead("topics", t("dashTopics"),
      t("dashTopicInfo")) + topicPeriodHtml();
    var credit = dashCredit("dashTopicCredit");
    if (!total){
      return '<div class="dash-sec dash-sec-topics">' + head +
        '<p class="dash-empty">' +
        dashEscape(t("dashTopicEmpty")) + "</p>" +
        credit + "</div>";
    }
    var split = topicSplitPeriods(memos, topicPeriod().days);
    var range = split.curStart
      ? '<p class="topic-range">' + dashEscape(
          t("dashTopicRange",
            dashFmtDate(split.curStart) + "–" +
              dashFmtDate(split.curEnd),
            dashFmtDate(split.compStart) + "–" +
              dashFmtDate(split.compEnd))) + "</p>"
      : "";
    /* 過去不足・今の投稿なしは辞書を読まずに分かる */
    if (!split.current.length || split.pastShort){
      return '<div class="dash-sec dash-sec-topics">' + head +
        '<div class="dash-panel dash-panel-topics">' + range +
        '<p class="dash-empty">' + dashEscape(t(
          split.current.length
            ? "dashTopicPastShort" : "dashTopicNoCurrent")) +
        "</p></div>" + topicEditHtml() + credit + "</div>";
    }
    if (topicLoadState === "idle" ||
        topicLoadState === "loading"){
      var needLoad = topicLoadState === "idle";
      var loadingHtml = '<div class="dash-sec dash-sec-topics">' +
        head +
        '<div class="dash-panel dash-panel-topics">' + range +
        '<p class="topic-load-label" id="topicLoadLabel" ' +
        'role="status">' + dashEscape(t("dashTopicLoading",
          topicLoadDone, TOPIC_DICT_FILES)) + "</p>" +
        '<div class="topic-load-track" id="topicLoadProgress" ' +
        'role="progressbar" aria-valuemin="0" ' +
        'aria-valuemax="100" aria-valuenow="' +
        topicLoadProgressPct() + '">' +
        '<div class="topic-load-bar" id="topicLoadBar" ' +
        'style="width:' + topicLoadProgressPct() +
        '%"></div></div></div>' +
        topicEditHtml() + credit + "</div>";
      /* 読込開始は描画のあと。同期的に終わる場合でも
         完了側の描画を上書きしないため */
      if (needLoad) topicPendingAction = topicLoadTokenizer;
      return loadingHtml;
    }
    if (topicLoadState === "error"){
      return '<div class="dash-sec dash-sec-topics">' + head +
        '<div class="dash-panel dash-panel-topics">' + range +
        '<p class="dash-empty" role="status">' +
        dashEscape(t("dashTopicLoadFail")) + "</p>" +
        '<button type="button" class="topic-retry" ' +
        'id="topicRetryBtn">' +
        dashEscape(t("dashTopicRetry")) +
        "</button></div>" + topicEditHtml() + credit +
        "</div>";
    }
    if (topicResultStale(split)){
      var countingHtml =
        '<div class="dash-sec dash-sec-topics">' + head +
        '<div class="dash-panel dash-panel-topics">' + range +
        '<p class="dash-empty" role="status">' +
        dashEscape(t("dashTopicCounting")) +
        "</p></div>" + topicEditHtml() + credit + "</div>";
      /* 集計開始は描画のあと（同期的に終わっても
         完了側の描画を上書きしない） */
      topicPendingAction = function(){ topicCompute(split); };
      return countingHtml;
    }
    /* 開いていた語の投稿は再描画で消えるので、開いた
       状態もここで閉じる（本文をDOMに残さない） */
    topicOpenWord = null;
    var ranked = topicResult.ranked;
    var panel = range;
    if (!ranked.length){
      panel += '<p class="dash-empty">' +
        dashEscape(t("dashTopicNone")) + "</p>";
    } else {
      panel += '<ol class="topic-list">' +
        ranked.slice(0, 5).map(function(en, i){
          return topicWordRow(en, i + 1);
        }).join("") + "</ol>" +
        '<div id="topicPosts" class="topic-posts"></div>';
      if (ranked.length > 5){
        panel += '<details class="topic-more" id="topicMore"' +
          (topicDraft && topicDraft.moreOpen ? " open" : "") +
          "><summary>" + dashEscape(t("dashTopicMore")) +
          '</summary><ol class="topic-list topic-list-more">' +
          ranked.slice(5, 20).map(function(en, i){
            return topicWordRow(en, i + 6);
          }).join("") + "</ol></details>";
      }
    }
    return '<div class="dash-sec dash-sec-topics">' + head +
      '<div class="dash-panel dash-panel-topics">' + panel +
      "</div>" + topicEditHtml() + credit + "</div>";
  }
  (function wireTopics(){
    var body = el("dashBody");
    if (!body) return;
    body.addEventListener("click", function(ev){
      /* the topics section's own periods; 3m and 1y are
         disabled buttons until they are enabled, and
         they never touch the graphs' period above */
      var topicOpt = ev.target.closest
        ? ev.target.closest("[data-topic-period]") : null;
      if (topicOpt){
        if (topicOpt.disabled) return;
        topicPeriodId = topicOpt.getAttribute(
          "data-topic-period");
        renderDashboard();
        return;
      }
      var target = ev.target.closest
        ? ev.target.closest(
            "[data-topic-word],#topicPostsClose," +
            "#topicRetryBtn,#topicSaveBtn,#topicResetBtn")
        : null;
      if (!target) return;
      if (target.id === "topicPostsClose"){
        clearTopicPosts();
        return;
      }
      if (target.id === "topicRetryBtn"){
        topicLoadState = "idle";
        topicLoadTokenizer();
        renderDashboard();
        return;
      }
      if (target.id === "topicSaveBtn" ||
          target.id === "topicResetBtn"){
        if (target.id === "topicSaveBtn"){
          topicSettings = topicSanitizeSettings({
            stopwords:topicParseStopwords(
              el("topicStopwords").value),
            aliases:topicParseAliases(el("topicAliases").value),
            minCount:el("topicMinCount").value
          });
        } else {
          topicSettings = topicDefaultSettings();
        }
        topicSaveNote = t(saveTopicSettings()
          ? "dashTopicSaved" : "dashTopicSaveFail");
        topicDraft = null;
        topicSkipDraftCapture = true;
        topicResult = null;
        topicOpenWord = null;
        renderDashboard();
        return;
      }
      topicShowPosts(
        target.getAttribute("data-topic-word"), target);
    });
  })();
