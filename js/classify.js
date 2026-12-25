"use strict";
/* メモのジャンル判定 */
  /* Classification is plain keyword matching, no AI: a
     memo is split among the kinds by how many distinct
     words hit in each (word length plays no part, and
     no kind is discounted), and a memo matching
     nothing is "other" (see memoKindShares). The room
     then weights those hits by rarity and kind
     frequency (see roomKindWeights); the graph does
     not. On top of the plain matching,
     short kana words need a clause boundary, conjugated
     forms count as their dictionary word, and cries,
     intention and desire count as feelings (see
     applyKindProcessing). The stored kind is the largest
     plain share, a tie going to the kind earlier in the
     kind order.
     Three
     word lists are matched together: this app's own
     keywords below, the Bunrui Goihyo vocabulary
     after them (see BUNRUI_WORDS), and the Wikidata
     proper nouns after that (see WIKIDATA_WORDS). The
     lists are deliberately wide — everyday words for each
     kind, people and daily feelings under feelings, and
     development / posting words under making, so a post
     about fixing or renaming the room itself lands in
     making instead of other. Latin-alphabet words are
     stored lowercase; detectKind lowercases the memo (and
     folds fullwidth letters) before matching. English
     words match on word boundaries only, so "cat" does
     not fire inside "category" (a trailing s/es/'s, and
     ing/ed on words of four letters or more, still count,
     so "cats", "walking" and "posted" match their base
     word). Korean words are stems and common conjugated
     forms, matched as substrings like the Japanese ones,
     so 만들 catches 만들었어요 and 행복해 catches
     행복해요. */
  var KEYWORDS = IR_DATA.KEYWORDS;

  /* Bunrui Goihyo vocabulary, matched alongside the app
     keywords above: words from the Bunrui Goihyo code
     correspondence table (分類語彙表 新旧コード対応表,
     National Institute for Japanese Language and
     Linguistics, CC BY 4.0), grouped into the five kinds
     by their classification codes — nature 3,272 words,
     food 465, movement 2,222, feelings 2,266, making
     2,784; "other" words are not embedded, since a memo
     matching nothing is "other" anyway. Kana words are
     three characters or more, with one-character kanji
     headwords kept, and words spanning several kinds are
     left out. Scoring is the same as the app keywords:
     substring matching, each matched word counted once
     however often it appears, adding one to its kind's
     count (see memoKindShares for how the counts become
     shares). A word that is already an app keyword is left
     out of this index entirely, so it is counted once,
     under the app keyword's kind — never twice, and
     never under the Bunrui kind when the two disagree.
     The index keys words by their first two characters
     (one-character words by that character), so a memo
     is scanned position by position against the few
     words that could start there instead of testing all
     11,009 words every time; the matches found are
     exactly the substring matches a full scan would
     find. Built lazily on the first classification. */
  var BUNRUI_WORDS = IR_DATA.BUNRUI_WORDS;
  /* The classification of every word above, from the same
     correspondence table, so an item can be chosen by what
     its representative word means in the table's own
     categories instead of by the app's six kinds alone
     (see wordDrivenVariant): だるい is 3.3003
     飢渇・酔い・疲労・睡眠など, so it brings a rest item,
     not whatever the feelings titles happen to hash to.
     BUNRUI_CODES holds, for each kind, the new code of
     each word in BUNRUI_WORDS in exactly the same order
     (the two lists must stay aligned word for word);
     "-" is the six words the table does not cover
     (路・履き・放し・刺し・越え・洋). 11,003 of the
     11,009 embedded words have a code this way.
     BUNRUI_CODE_NAMES names every code that occurs.
     BUNRUI_SUPPLEMENT covers app keywords that are not
     in BUNRUI_WORDS but are in the correspondence table
     itself (パン is 1.4310 料理): 439 words, and where
     the table lists a word under several categories the
     one whose department fits the keyword's own kind was
     taken. BUNRUI_VARIANTS is a small hand supplement on
     top: orthographic variants of a table entry
     (嬉しい for うれしい 3.3011 快・喜び, 犬 for the
     mammal category), app keywords the table does not
     list put in the category whose name or nearest entry
     covers them (怖い under 恐れ・怒り・悔しさ, greetings
     under 挨拶語), a few everyday words whose table
     category is a different sense (カレー the dish, not
     the spice; くたくた tired, not a shape), and the
     processing hits (感嘆) / (意志) / (ほしい). A word
     with no code at all — most English and Korean
     keywords — keeps the old kind-based choice. */
  var BUNRUI_CODES = IR_DATA.BUNRUI_CODES;
  var BUNRUI_CODE_NAMES = IR_DATA.BUNRUI_CODE_NAMES;
  var BUNRUI_SUPPLEMENT = IR_DATA.BUNRUI_SUPPLEMENT;
  var BUNRUI_VARIANTS = IR_DATA.BUNRUI_VARIANTS;
  var bunruiByPrefix = null, bunruiSingle = null;
  function buildBunruiIndex(){
    var appWords = Object.create(null);
    Object.keys(KEYWORDS).forEach(function(kind){
      KEYWORDS[kind].forEach(function(word){
        appWords[normalizeMemoText(word)] = true;
      });
    });
    bunruiByPrefix = Object.create(null);
    bunruiSingle = Object.create(null);
    Object.keys(BUNRUI_WORDS).forEach(function(kind){
      BUNRUI_WORDS[kind].split(" ").forEach(function(word){
        if (!word) return;
        var key = normalizeMemoText(word);
        if (appWords[key]) return;
        var entry = { w:key, kind:kind };
        if (key.length === 1){
          if (!bunruiSingle[key]) bunruiSingle[key] = [];
          bunruiSingle[key].push(entry);
        } else {
          var prefix = key.slice(0, 2);
          if (!bunruiByPrefix[prefix]) bunruiByPrefix[prefix] = [];
          bunruiByPrefix[prefix].push(entry);
        }
      });
    });
  }
  function addBunruiScores(normalized, scores, hits){
    if (!bunruiByPrefix) buildBunruiIndex();
    var counted = Object.create(null);
    for (var i = 0; i < normalized.length; i++){
      var singles = bunruiSingle[normalized.charAt(i)], j, entry;
      if (singles){
        for (j = 0; j < singles.length; j++){
          entry = singles[j];
          if (!counted[entry.w]){
            counted[entry.w] = true;
            scores[entry.kind] += 1;
            if (hits) hits.push({ w:entry.w, kind:entry.kind, pos:i });
          }
        }
      }
      if (i + 1 >= normalized.length) break;
      var candidates = bunruiByPrefix[normalized.slice(i, i + 2)];
      if (!candidates) continue;
      for (j = 0; j < candidates.length; j++){
        entry = candidates[j];
        if (!counted[entry.w] &&
            normalized.substr(i, entry.w.length) === entry.w){
          counted[entry.w] = true;
          scores[entry.kind] += 1;
          if (hits) hits.push({ w:entry.w, kind:entry.kind, pos:i });
        }
      }
    }
  }

  /* Proper-noun vocabulary from Wikidata (CC0), matched
     alongside the app keywords and the Bunrui Goihyo
     words: car and motorbike model names, ramen shop
     names, railway station and line names, mountain
     names and anime titles, taken in popularity
     order (by Wikidata sitelink count) and capped
     at the same 800 words per field so no field
     outweighs the others (3,273 words in all;
     ramen shops are only 73, which is all that
     were there to take). Each field
     belongs to one kind and one item family (see
     ITEM_POOLS): a car or motorbike name is movement
     and brings a car/motorbike item, a ramen shop is
     food and brings a ramen item, a station or line is
     movement and brings a railway item, a mountain is
     nature and brings a mountain item, and an anime
     title is making and brings an anime item — so
     someone who talks about cars a lot gets cars in
     the room. Scoring is the same as the other lists:
     substring matching on the normalised memo, each
     matched word counted once, and a word already in
     the app keywords or the Bunrui vocabulary is left
     out of this index entirely, so it is never counted
     twice and never under the Wikidata field's kind
     when the two disagree. A proper noun is one
     mention, so words that only appear inside it are
     not counted on top of it (the 黒 and 駅 inside
     黒部駅, the ラーメン inside ラーメンショップ),
     and where one proper noun sits inside a longer
     one the longer wins (see
     dropSubsumedByProperNouns) — otherwise the
     constituent words would outvote the name itself
     for representative word. Proper nouns do not
     conjugate, so no conjugated forms are generated
     from them. The index keys words by their first two
     characters like the Bunrui index, and keeps the
     original spelling for the tap card (the matching
     itself is on the normalised form, so BLEACH and
     bleach both hit). Built lazily on the first
     classification. */
  var WIKIDATA_FIELDS = {
    car_bike:{ kind:"movement", pool:"carBike",
      labelJa:"車・バイク", labelEn:"cars and motorbikes" },
    ramen:{ kind:"food", pool:"ramen",
      labelJa:"ラーメン屋", labelEn:"ramen shops" },
    railway:{ kind:"movement", pool:"railway",
      labelJa:"鉄道", labelEn:"railways" },
    mountain:{ kind:"nature", pool:"mountain",
      labelJa:"山", labelEn:"mountains" },
    anime:{ kind:"making", pool:"anime",
      labelJa:"アニメ", labelEn:"anime" }
  };
  var WIKIDATA_WORDS = IR_DATA.WIKIDATA_WORDS;
  /* Topic words for the three subjects people post
     about a lot — ramen, cafe drinks (スタバ and
     friends) and railways — matched through the same
     field mechanism as the Wikidata proper nouns
     above, but from the app's own list: a topic word
     belongs to one kind and one item family, and the
     word itself picks its item inside that family
     (とんこつ brings the とんこつラーメン bowl, みそ
     the みそラーメン, スタバ a green paper cup,
     フラペチーノ a whipped cold drink, 特急 an
     express train), so the same word brings the same
     thing (unless it is already among the items — see
     dedupeVariant) and different words bring different
     things. Unlike the Wikidata words, a
     topic word wins over an ordinary keyword of the
     same spelling (特急, カフェ, ココア), while a
     longer ordinary word still wins over a topic
     word inside it (みそ汁 over みそ, カフェラテ
     over ラテ) — see dropSubsumedByProperNouns.
     Station and line names keep coming from the
     Wikidata railway field and bring trains only: the
     representative names each have their own colour or
     kind of train, and every other name hashes into
     the trains left over (see RAILWAY_NAME_TITLES).
     No trademark artwork is drawn: the cafe
     items are plain green cups, tumblers and mugs. */
  var TOPIC_FIELDS = {
    ramen_topic:{ kind:"food", pool:"ramen",
      labelJa:"ラーメン", labelEn:"ramen" },
    cafe_topic:{ kind:"food", pool:"cafe",
      labelJa:"スタバ・カフェ", labelEn:"cafe drinks" },
    railway_topic:{ kind:"movement", pool:"railway",
      labelJa:"鉄道", labelEn:"railways" }
  };
  var TOPIC_WORDS = {
    ramen_topic:[
      "とんこつ", "豚骨", "みそ", "みそラーメン", "味噌ラーメン",
      "しょうゆ", "しょうゆラーメン", "醤油ラーメン",
      "しお", "しおラーメン", "塩ラーメン",
      "まぜそば", "台湾まぜそば", "つけ麺", "魚介つけ麺", "辛つけ麺",
      "担々麺", "汁なし担々麺", "油そば",
      "家系", "家系ラーメン", "二郎系", "二郎系ラーメン",
      "背脂", "背脂ラーメン", "チャーシュー", "チャーシュー麺",
      "味玉", "味玉ラーメン", "辛味噌ラーメン", "カレーラーメン",
      "中華そば", "鶏白湯", "鶏白湯ラーメン", "塩バターラーメン",
      "ネギラーメン", "ワンタンメン", "酸辣湯麺", "辛麺",
      "黒マー油ラーメン", "屋台ラーメン", "替え玉", "メンマ",
      "ラーメン屋", "らーめん", "らぁ麺", "ラーメンセット"
    ],
    cafe_topic:[
      "スタバ", "スターバックス", "フラペチーノ",
      "抹茶フラペチーノ", "いちごフラペチーノ",
      "タンブラー", "マグカップ", "湯呑み", "湯のみ",
      "ラテ", "カフェラテ", "キャラメルラテ", "アイスラテ",
      "ソイラテ", "抹茶ラテ", "チャイラテ", "ほうじ茶ラテ",
      "さくらラテ", "モカ", "カフェモカ", "ホワイトモカ",
      "アメリカーノ", "ドリップコーヒー", "エスプレッソ",
      "カプチーノ", "ココア", "紙カップ", "ストロー",
      "カフェ", "チャイ", "アイスコーヒー"
    ],
    railway_topic:[
      "電車", "列車", "新幹線", "特急", "通勤電車", "路面電車",
      "蒸気機関車", "貨物", "貨物列車", "寝台", "寝台列車",
      "気動車", "ワンマン", "地下鉄", "モノレール",
      "ケーブルカー", "ロープウェイ", "快速", "各駅停車",
      "機関車", "電気機関車", "ディーゼル機関車", "リニア",
      "トロッコ", "トロッコ列車", "夜行", "夜行列車",
      "観光列車", "ドクターイエロー"
    ]
  };
  var wikidataByPrefix = null;
  function buildWikidataIndex(){
    var existing = Object.create(null);
    Object.keys(KEYWORDS).forEach(function(kind){
      KEYWORDS[kind].forEach(function(word){
        existing[normalizeMemoText(word)] = true;
      });
    });
    Object.keys(BUNRUI_WORDS).forEach(function(kind){
      BUNRUI_WORDS[kind].split(" ").forEach(function(word){
        if (word) existing[normalizeMemoText(word)] = true;
      });
    });
    wikidataByPrefix = Object.create(null);
    /* topic words (see TOPIC_WORDS) are indexed first
       and are not skipped for already being a keyword:
       the topic reading wins over the ordinary one */
    var indexed = Object.create(null);
    Object.keys(TOPIC_WORDS).forEach(function(field){
      var kind = TOPIC_FIELDS[field].kind;
      TOPIC_WORDS[field].forEach(function(word){
        var key = normalizeMemoText(word);
        if (!key || indexed[key]) return;
        indexed[key] = true;
        var prefix = key.slice(0, 2);
        if (!wikidataByPrefix[prefix])
          wikidataByPrefix[prefix] = [];
        wikidataByPrefix[prefix].push(
          { w:key, display:word, kind:kind, field:field,
            topic:true });
      });
    });
    Object.keys(WIKIDATA_WORDS).forEach(function(field){
      var kind = WIKIDATA_FIELDS[field].kind;
      WIKIDATA_WORDS[field].forEach(function(word){
        var key = normalizeMemoText(word);
        if (!key || existing[key] || indexed[key]) return;
        existing[key] = true;
        var prefix = key.slice(0, 2);
        if (!wikidataByPrefix[prefix])
          wikidataByPrefix[prefix] = [];
        wikidataByPrefix[prefix].push(
          { w:key, display:word, kind:kind, field:field });
      });
    });
  }
  function addWikidataHits(normalized, hits){
    if (!wikidataByPrefix) buildWikidataIndex();
    var counted = Object.create(null);
    hits.forEach(function(hit){ counted[hit.w] = true; });
    for (var i = 0; i + 1 < normalized.length; i++){
      var candidates =
        wikidataByPrefix[normalized.slice(i, i + 2)];
      if (!candidates) continue;
      for (var j = 0; j < candidates.length; j++){
        var entry = candidates[j];
        if ((!counted[entry.w] || entry.topic) &&
            normalized.substr(i, entry.w.length) === entry.w){
          counted[entry.w] = true;
          hits.push({ w:entry.w, display:entry.display,
                      kind:entry.kind, field:entry.field,
                      topic:entry.topic, pos:i });
        }
      }
    }
  }

  /* Drop hits that only stand inside a Wikidata proper
     noun's span: the name is the mention, its
     constituent words are not separate ones, and a
     shorter proper noun inside a longer one gives way
     to the longer. A word that also occurs outside the
     name still counts. Conjugated-form hits carry the
     dictionary word, which is no longer than the form
     that matched, so their span check still holds. */
  function dropSubsumedByProperNouns(normalized, hits){
    var propers = hits.filter(function(hit){ return hit.field; });
    if (!propers.length) return hits;
    var spans = propers.map(function(hit){
      return [hit.pos, hit.pos + hit.w.length];
    });
    function inside(pos, len, skip, allowEqual){
      return spans.some(function(span, i){
        return i !== skip && pos >= span[0] &&
               pos + len <= span[1] &&
               (len < span[1] - span[0] || allowEqual);
      });
    }
    var plainSpans = hits.filter(function(hit){ return !hit.field; })
      .map(function(hit){ return [hit.pos, hit.pos + hit.w.length]; });
    return hits.filter(function(hit){
      if (hit.field){
        var at = propers.indexOf(hit);
        if (inside(hit.pos, hit.w.length, at)) return false;
        /* a field word that only stands inside a longer
           ordinary word gives way to it (みそ inside
           みそ汁, ラテ inside カフェラテ), so the
           longer, more specific word is the mention */
        return !plainSpans.some(function(span){
          return hit.pos >= span[0] &&
                 hit.pos + hit.w.length <= span[1] &&
                 hit.w.length < span[1] - span[0];
        });
      }
      /* an ordinary word of the same spelling as a
         topic word gives way to the topic reading
         (特急 the express train, カフェ the cafe) */
      if (!inside(hit.pos, hit.w.length, -1, true)) return true;
      var from = 0, idx;
      while ((idx = normalized.indexOf(hit.w, from)) !== -1){
        if (!inside(idx, hit.w.length, -1, true)) return true;
        from = idx + 1;
      }
      return false;
    });
  }

  /* A Latin-alphabet keyword only matches as a whole word:
     the character before it must not be a letter or digit,
     and what follows must end the word — allowing a plural
     or possessive ending (cats, buses, cat's) and, on words
     of four letters or more, a verb ending (walking,
     posted, loved), so short words stay strict: "cat" does
     not match "category", "car" does not match "card" or
     "caring", and "app" does not match "apple". Japanese
     and Korean keywords keep plain substring matching. */
  function matchesKeyword(normalized, word){
    if (!/^[a-z][a-z0-9' -]*$/.test(word))
      return normalized.indexOf(word) !== -1;
    var suffixes = word.length >= 4
      ? ["'s","ing","ed","es","s","d"]
      : ["'s","es","s"];
    var from = 0, idx;
    while ((idx = normalized.indexOf(word, from)) !== -1){
      var before = idx === 0 ? "" : normalized.charAt(idx - 1);
      if (!/[a-z0-9]/.test(before)){
        var afterIdx = idx + word.length;
        if (!/[a-z0-9]/.test(normalized.charAt(afterIdx))) return true;
        for (var s = 0; s < suffixes.length; s++){
          var suf = suffixes[s];
          /* the bare "d" ending is only for words ending in
             e (loved, danced), never sun+d or car+d */
          if (suf === "d" && word.charAt(word.length - 1) !== "e") continue;
          if (normalized.substr(afterIdx, suf.length) === suf &&
              !/[a-z0-9]/.test(normalized.charAt(afterIdx + suf.length)))
            return true;
        }
      }
      from = idx + 1;
    }
    return false;
  }

  /* Processing on top of the plain matching below, so the
     matching reads a memo a little more like a person
     would. Four rules, applied in this order to the hits
     the plain matching found (see scanKindWords):

     1. Short kana words need a clause boundary. A
        hiragana-only word of two characters or fewer
        (かも the duck, しか the deer, いか the squid…)
        counts only when it stands at a boundary: no kana
        before it, and after it punctuation, the end, a
        kanji or katakana, or a particle whose next
        character is not hiragana — so かもしれない,
        しかし, ありがとう and 確かに do not count as
        かも / しか / あり / かに. A katakana-only word
        that short counts only when it is not embedded in
        a longer katakana word (バラ in バランス and
        トラ in トライ do not count).
     2. Conjugated forms count as their dictionary word.
        The forms are generated mechanically from the
        verbs and i-adjectives already in the two word
        lists (がんばろう / がんばります → がんばる,
        思って / 思います → 思う, 困りました → 困る),
        about 31,000 forms built on the spot, so no new
        vocabulary is added and nothing extra is
        downloaded. Pure-kana Bunrui verbs are left out,
        because their forms collide with grammar
        (それって → それる, いかない → いかる). When
        forms overlap, only the longest counts, so
        突き抜けて does not also count 抜けて.
     3. A cry counts as feelings: はーー, あー, うわー,
        ハー and the like, long vowels folded, including
        hesitations (うーん, えー). It must stand at a
        clause boundary, and a katakana cry followed by
        more katakana is a longer katakana word (アート),
        not a cry.
     4. Intention and desire count as feelings: しよう
        and 〜ろう (except だろう) when the verb itself
        is not in the lists, and ほしい / 欲しい in its
        forms.

     The cry / intention / desire hits are recorded under
     the fixed words (感嘆) / (意志) / (ほしい), so they
     count once per memo however often they appear, like
     every other hit word. */
  function keepShortHira(normalized, w){
    var particles = "はがをにへとのもでやかねよなぁぃぅぇぉっー";
    var from = 0, idx;
    while ((idx = normalized.indexOf(w, from)) !== -1){
      var before = idx === 0 ? "" : normalized.charAt(idx - 1);
      var after = normalized.charAt(idx + w.length);
      var after2 = normalized.charAt(idx + w.length + 1);
      if (!/[ぁ-んァ-ヶー]/.test(before)){
        if (after === "" || /[、。！？!?\s」』…]/.test(after) ||
            /[一-龯ァ-ヶ]/.test(after)) return true;
        if (particles.indexOf(after) !== -1 &&
            (after2 === "" || !/[ぁ-ん]/.test(after2))) return true;
      }
      from = idx + 1;
    }
    return false;
  }
  function keepShortKata(normalized, w){
    var from = 0, idx;
    while ((idx = normalized.indexOf(w, from)) !== -1){
      var before = idx === 0 ? "" : normalized.charAt(idx - 1);
      var after = normalized.charAt(idx + w.length);
      if (!/[ァ-ヶ]/.test(before) && !/[ァ-ヶ]/.test(after))
        return true;
      from = idx + 1;
    }
    return false;
  }
  function dropShortKanaFalseHits(normalized, hits){
    return hits.filter(function(hit){
      /* a short topic word counts at a clause
         boundary even before a particle plus hiragana
         (みそがいい, しおが好き), but not inside a
         longer kana word (しおり, しおれた); a longer
         ordinary word around it still wins later, in
         dropSubsumedByProperNouns */
      if (hit.topic && hit.w.length <= 2 &&
          /^[ぁ-んー]+$/.test(hit.w)){
        var from = 0, idx;
        while ((idx = normalized.indexOf(hit.w, from)) !== -1){
          var before = idx === 0 ? "" : normalized.charAt(idx - 1);
          var after = normalized.charAt(idx + hit.w.length);
          if (!/[ぁ-んァ-ヶー]/.test(before) &&
              (after === "" ||
               /[、。！？!?\s」』…]/.test(after) ||
               /[一-龯ァ-ヶ]/.test(after) ||
               "はがをにへとのもでやかねよな".indexOf(after) !== -1))
            return true;
          from = idx + 1;
        }
        return false;
      }
      if (hit.w.length <= 2 && /^[ぁ-んー]+$/.test(hit.w))
        return keepShortHira(normalized, hit.w);
      if (hit.w.length <= 2 && /^[ァ-ヶー]+$/.test(hit.w))
        return keepShortKata(normalized, hit.w);
      return true;
    });
  }
  var GODAN_FORMS = {
    "う": ["わない", "います", "いました", "いません", "いましょう", "って", "った", "ったら", "ったり", "おう", "いたい", "えば", "わなかった", "わなくて"],
    "く": ["かない", "きます", "きました", "きません", "きましょう", "いて", "いた", "いたら", "いたり", "こう", "きたい", "けば", "かなかった", "かなくて"],
    "ぐ": ["がない", "ぎます", "ぎました", "ぎません", "ぎましょう", "いで", "いだ", "いだら", "いだり", "ごう", "ぎたい", "げば", "がなかった", "がなくて"],
    "す": ["さない", "します", "しました", "しません", "しましょう", "して", "した", "したら", "したり", "そう", "したい", "せば", "さなかった", "さなくて"],
    "つ": ["たない", "ちます", "ちました", "ちません", "ちましょう", "って", "った", "ったら", "ったり", "とう", "ちたい", "てば", "たなかった", "たなくて"],
    "ぬ": ["なない", "にます", "にました", "にません", "にましょう", "んで", "んだ", "んだら", "んだり", "のう", "にたい", "ねば", "ななかった", "ななくて"],
    "ぶ": ["ばない", "びます", "びました", "びません", "びましょう", "んで", "んだ", "んだら", "んだり", "ぼう", "びたい", "べば", "ばなかった", "ばなくて"],
    "む": ["まない", "みます", "みました", "みません", "みましょう", "んで", "んだ", "んだら", "んだり", "もう", "みたい", "めば", "まなかった", "まなくて"],
    "る": ["らない", "ります", "りました", "りません", "りましょう", "って", "った", "ったら", "ったり", "ろう", "りたい", "れば", "らなかった", "らなくて"]
  };
  function conjugationFormsOf(w, vocab){
    var out = [], seen = Object.create(null);
    function add(f){
      if (!seen[f]){ seen[f] = true; out.push(f); }
    }
    if (w.slice(-2) === "する" && w.length >= 3){
      var s = w.slice(0, -2);
      ["しない", "します", "しました", "しません", "しましょう", "して", "した", "したら", "したり", "しよう", "したい", "すれば", "しなかった", "しなくて"]
        .forEach(function(e){ add(s + e); });
    } else if (w === "くる" || w === "来る"){
      var a = w === "来る" ? "来" : "こ", b = w === "来る" ? "来" : "き";
      ["ない", "よう"].forEach(function(e){ add(a + e); });
      ["ます", "ました", "ません", "ましょう", "て", "た", "たら", "たり", "たい", "れば"]
        .forEach(function(e){ add(b + e); });
    } else {
      var last = w.charAt(w.length - 1), stem = w.slice(0, -1);
      if (GODAN_FORMS[last] &&
          (w.length >= 3 || /[一-龯]/.test(w.charAt(0))))
        GODAN_FORMS[last].forEach(function(e){ add(stem + e); });
      if (last === "る" &&
          (w.length >= 3 || /[一-龯]/.test(w.charAt(0))))
        ["ない", "ます", "ました", "ません", "ましょう", "て", "た", "たら", "たり", "よう", "たい", "れば", "なかった", "なくて"]
          .forEach(function(e){ add(stem + e); });
      if (last === "い" && w.length >= 3 && /[ぁ-ん]/.test(w))
        ["かった", "くない", "くなかった", "くて", "ければ"]
          .forEach(function(e){ add(stem + e); });
    }
    return out.filter(function(f){
      return f.length >= 3 && !vocab[f];
    });
  }
  /* The generated forms, indexed by their first two
     characters like the Bunrui index, each form carrying
     the dictionary words (and kinds) it can stand for.
     The vocabulary the forms are generated from is the
     same one the plain matching uses — app keywords
     first (feelings last, so a word listed under feelings
     and another kind belongs to the other kind), then
     Bunrui words not already in it. Built lazily on the
     first classification. */
  var conjugationByPrefix = null;
  function buildConjugationIndex(){
    var vocab = Object.create(null), vocabList = [];
    ["nature","food","movement","making","feelings"]
      .forEach(function(kind){
        KEYWORDS[kind].forEach(function(word){
          if (!vocab[word]){
            vocab[word] = true;
            vocabList.push({ w:word, kind:kind, src:"app" });
          }
        });
      });
    Object.keys(BUNRUI_WORDS).forEach(function(kind){
      BUNRUI_WORDS[kind].split(" ").forEach(function(word){
        if (!word) return;
        var key = normalizeMemoText(word);
        if (!vocab[key]){
          vocab[key] = true;
          vocabList.push({ w:key, kind:kind, src:"bunrui" });
        }
      });
    });
    conjugationByPrefix = Object.create(null);
    var formEntries = Object.create(null), formSeq = 0;
    vocabList.forEach(function(item){
      if (item.src !== "app" && !/[一-龯]/.test(item.w)) return;
      conjugationFormsOf(item.w, vocab).forEach(function(f){
        var entry = formEntries[f];
        if (!entry){
          entry = formEntries[f] =
            { f:f, seq:formSeq++, list:[] };
          var prefix = f.slice(0, 2);
          if (!conjugationByPrefix[prefix])
            conjugationByPrefix[prefix] = [];
          conjugationByPrefix[prefix].push(entry);
        }
        entry.list.push([item.w, item.kind]);
      });
    });
  }
  function conjugationAdds(normalized, existingWords){
    if (!conjugationByPrefix) buildConjugationIndex();
    var matches = [];
    for (var i = 0; i + 1 < normalized.length; i++){
      var candidates =
        conjugationByPrefix[normalized.slice(i, i + 2)];
      if (!candidates) continue;
      for (var j = 0; j < candidates.length; j++){
        var entry = candidates[j];
        if (normalized.substr(i, entry.f.length) !== entry.f)
          continue;
        for (var k = 0; k < entry.list.length; k++)
          matches.push({ f:entry.f, w:entry.list[k][0],
            kind:entry.list[k][1], idx:i,
            seq:entry.seq, li:k });
      }
    }
    /* longest form first; ties keep the order the forms
       were generated in, then position */
    matches.sort(function(x, y){
      return y.f.length - x.f.length || x.seq - y.seq ||
             x.idx - y.idx || x.li - y.li;
    });
    var seen = Object.create(null), spans = [], adds = [];
    existingWords.forEach(function(w){ seen[w] = true; });
    matches.forEach(function(m){
      if (seen[m.w]) return;
      for (var s = 0; s < spans.length; s++)
        if (m.idx < spans[s][1] &&
            spans[s][0] < m.idx + m.f.length) return;
      seen[m.w] = true;
      spans.push([m.idx, m.idx + m.f.length]);
      adds.push(m);
    });
    return adds;
  }
  var INTERJECTION_RE =
    /(はー+|ハー+|あー+|アー+|えー+|エー+|おー+|オー+|わー+|ワー+|うわーい|うわー+|ウワー+|うー+ん|うー+む|ウー+ン|えー+ん|もー+|モー+|ひょえー+|アアー+|うぉー+|きゃー+|キャー+|ふー+|フー+)/g;
  function interjectionHit(normalized){
    INTERJECTION_RE.lastIndex = 0;
    var m;
    while ((m = INTERJECTION_RE.exec(normalized)) !== null){
      var before = m.index === 0 ? ""
        : normalized.charAt(m.index - 1);
      var after = normalized.charAt(m.index + m[0].length);
      if (/^[ァ-ヶー]+$/.test(m[0]) && /[ァ-ヶ]/.test(after) &&
          after !== "ッ") continue;
      if (before === "" || /[、。！？!?\s「」『』…・]/.test(before) ||
          after === "" || /[、。！？!?\s」』…]/.test(after))
        return m.index;
    }
    return -1;
  }
  function intentHit(normalized){
    var shiyou = normalized.indexOf("しよう");
    var rou = -1, from = 0, idx;
    while ((idx = normalized.indexOf("ろう", from)) !== -1){
      if (idx === 0 || normalized.charAt(idx - 1) !== "だ"){
        rou = idx;
        break;
      }
      from = idx + 1;
    }
    if (shiyou === -1) return rou;
    if (rou === -1) return shiyou;
    return Math.min(shiyou, rou);
  }
  var DESIRE_RE =
    /ほしー*い|欲しー*い|ほしかった|欲しかった|ほしく|欲しく|ほしがる|欲しがる/;
  function addProcessingHit(hits, w, kind, pos){
    for (var i = 0; i < hits.length; i++)
      if (hits[i].w === w) return;
    hits.push({ w:w, kind:kind, pos:pos });
  }
  function applyKindProcessing(normalized, baseHits){
    var hits = dropShortKanaFalseHits(normalized, baseHits);
    var existing = baseHits.map(function(h){ return h.w; });
    conjugationAdds(normalized, existing).forEach(function(m){
      addProcessingHit(hits, m.w, m.kind, m.idx);
    });
    var cry = interjectionHit(normalized);
    if (cry !== -1) addProcessingHit(hits, "(感嘆)", "feelings", cry);
    var intent = intentHit(normalized);
    if (intent !== -1)
      addProcessingHit(hits, "(意志)", "feelings", intent);
    var desire = DESIRE_RE.exec(normalized);
    if (desire)
      addProcessingHit(hits, "(ほしい)", "feelings", desire.index);
    return hits;
  }

  /* One scan of a memo against all three word lists (the
     app keywords, the Bunrui Goihyo vocabulary and the
     Wikidata proper nouns): how many
     distinct words hit in each kind — each word counted
     once however often it appears, and never under two
     kinds (feelings is scanned last, so a word listed
     under feelings and another kind counts under the
     other kind; a Bunrui or Wikidata word that is also
     an app keyword is left out of that index, so it
     counts once, under the app keyword's kind) — plus
     the words that
     actually hit, with where each first appeared. The
     counts become shares in kindSharesFromHits, and the
     hit words are what the room's items are chosen by
     (see groupRepresentativeWord), so the item follows
     the same matching as the kind. The plain hits then
     go through the processing above (short-kana
     boundaries, conjugated forms, cries, intention and
     desire), and the counts are taken from the hits
     that survive it. */
  function scanKindWords(text){
    var normalized = normalizeMemoText(text);
    var order = ["nature","food","movement","making","feelings"];
    var scores = { nature:0, food:0, movement:0, feelings:0, making:0 };
    var hits = [], seen = Object.create(null);
    for (var i=0;i<order.length;i++){
      var kind = order[i], words = KEYWORDS[kind];
      for (var j=0;j<words.length;j++){
        if (!seen[words[j]] && matchesKeyword(normalized, words[j])){
          seen[words[j]] = true;
          scores[kind] += 1;
          var pos = normalized.indexOf(words[j]);
          hits.push({ w:words[j], kind:kind,
                      pos:pos === -1 ? normalized.length : pos });
        }
      }
    }
    addBunruiScores(normalized, scores, hits);
    addWikidataHits(normalized, hits);
    hits = applyKindProcessing(normalized, hits);
    hits = dropSubsumedByProperNouns(normalized, hits);
    scores = { nature:0, food:0, movement:0, feelings:0, making:0 };
    hits.forEach(function(hit){ scores[hit.kind] += 1; });
    return { scores:scores, hits:hits };
  }

  /* One memo's shares of the kinds, adding up to 1, by
     plain hit-word count: each kind's weight is how many
     distinct words hit in it, and no kind is discounted
     — feelings counts the same as the rest. This is the
     graph's counting, and the stored kind's. The room
     weights the same hits differently (see
     roomMemoKindShares), so the graph's shares and the
     balance seen in the room differ a little, on
     purpose. A memo where nothing hit is wholly its
     fallback kind — "other", or the kind an imported
     memo already carries, so a stored kind with no
     matching word is not silently reclassified by the
     shares. */
  function kindSharesFromHits(hits, fallbackKind){
    var order = ["nature","food","movement","feelings","making","other"];
    var counts = { nature:0, food:0, movement:0,
                   feelings:0, making:0 };
    var seen = Object.create(null), totalHits = 0;
    (hits || []).forEach(function(hit){
      if (!hit || seen[hit.w] || counts[hit.kind] === undefined) return;
      seen[hit.w] = true;
      counts[hit.kind]++;
      totalHits++;
    });
    var shares = {};
    order.forEach(function(k){ shares[k] = 0; });
    if (!totalHits){
      shares[order.indexOf(fallbackKind) !== -1
        ? fallbackKind : "other"] = 1;
      return shares;
    }
    order.forEach(function(k){
      if (k === "other") return;
      shares[k] = counts[k] / totalHits;
    });
    return shares;
  }

  /* The one kind stored for a memo: its largest plain
     share, a tie going to the kind earlier in the kind
     order — no kind is singled out. The shares
     themselves are not stored; the memo JSON stays
     {date, text, kind} and the shares are worked out
     from the text whenever they are needed. */
  function detectKind(text){
    var shares = kindSharesFromHits(memoMatchedWords(text), "other");
    var order = ["nature","food","movement","feelings","making","other"];
    var best = "other", bestShare = -1;
    order.forEach(function(k){
      if (shares[k] > bestShare + 1e-12){
        bestShare = shares[k];
        best = k;
      }
    });
    return best;
  }

  /* The hit words of a memo, remembered in memory only
     (nothing is stored; the memo JSON is untouched) so
     re-rendering the room does not rescan every memo
     against both word lists each time. */
  var matchedWordsCache = Object.create(null),
      matchedWordsCacheSize = 0;
  function memoMatchedWords(text){
    if (!matchedWordsCache){
      matchedWordsCache = Object.create(null);
      matchedWordsCacheSize = 0;
    }
    var key = String(text);
    var hits = matchedWordsCache[key];
    if (!hits){
      if (matchedWordsCacheSize > 2000){
        matchedWordsCache = Object.create(null);
        matchedWordsCacheSize = 0;
      }
      hits = scanKindWords(key).hits;
      matchedWordsCache[key] = hits;
      matchedWordsCacheSize++;
    }
    return hits;
  }

  /* A memo's kind shares (see kindSharesFromHits),
     remembered in memory only like the hit words, keyed
     by the fallback kind and the text. Callers only read
     the shares; nothing here is stored. */
  var kindSharesCache = Object.create(null),
      kindSharesCacheSize = 0;
  function memoKindShares(m){
    var text = typeof m === "string" ? m
      : String((m && m.text) || "");
    var fallback = (m && typeof m === "object" &&
        typeof KINDS !== "undefined" && KINDS[m.kind])
      ? m.kind : "other";
    if (typeof KEYWORDS === "undefined" ||
        typeof BUNRUI_WORDS === "undefined"){
      var only = { nature:0, food:0, movement:0, feelings:0,
                   making:0, other:0 };
      only[fallback] = 1;
      return only;
    }
    if (!kindSharesCache){
      kindSharesCache = Object.create(null);
      kindSharesCacheSize = 0;
    }
    var key = fallback + "|" + text;
    var shares = kindSharesCache[key];
    if (!shares){
      if (kindSharesCacheSize > 2000){
        kindSharesCache = Object.create(null);
        kindSharesCacheSize = 0;
      }
      shares = kindSharesFromHits(memoMatchedWords(text), fallback);
      kindSharesCache[key] = shares;
      kindSharesCacheSize++;
    }
    return shares;
  }
  /* Add one memo's plain shares into a counts object,
     for the dashboard's aggregates: one memo adds up
     to 1, split among the kinds it hit. The room's
     aggregates use addRoomKindShares instead. */
  function addMemoKindShares(counts, m){
    var shares = memoKindShares(m);
    ["nature","food","movement","feelings","making","other"]
      .forEach(function(k){
        if (shares[k]) counts[k] = (counts[k] || 0) + shares[k];
      });
  }

  /* The room's weighting of the same hits. The graph
     counts plainly (kindSharesFromHits); the room — the
     furniture and its taste, the skeleton features and
     the window decoration, the floor, the lamp, what
     falls, the colour tone, and the items' colours,
     majority kind and representative word — weights
     each hit word by how rare it is in this person's own
     posts and discounts kinds that come up often, so a
     common kind does not paint the whole room one
     colour. One principle for every kind, feelings
     included; there is no feelings-only halving any
     more. The word weight is the self-IDF
     ln((N+1)/(df+1))+1 — N the memo count, df how many
     of the memos the word hit in — divided by the
     square root of its kind's total hits across all the
     memos (the class_weight='balanced' idea: a kind
     that hits twice as often overall is discounted by
     sqrt(2) per word). While memos are still few, df is
     unstable, so the weighting is eased in: the full
     weight is raised to lambda = min(1, N/200), which
     is the plain count (weight 1 per word) at lambda 0
     and the full weighting once about 200 memos have
     gathered. Each memo's room shares still add up to
     1, so everything built on them keeps its scale.
     Nothing is stored: the statistics are worked out
     from the memos in the browser and cached by count
     and first/last memo, like the floor and style
     caches. */
  var roomWeightCache = null;
  function roomKindWeights(){
    if (typeof memos === "undefined" || !memos || !memos.length)
      return null;
    var key = memos.length + "|" + memos[0].date + "|" +
              memos[0].text + "|" +
              memos[memos.length - 1].date + "|" +
              memos[memos.length - 1].text;
    if (roomWeightCache && roomWeightCache.key === key)
      return roomWeightCache.stats;
    var df = Object.create(null);
    var totals = { nature:0, food:0, movement:0,
                   feelings:0, making:0 };
    memos.forEach(function(m){
      var seen = Object.create(null);
      memoMatchedWords(m.text).forEach(function(hit){
        if (!hit || seen[hit.w] ||
            totals[hit.kind] === undefined) return;
        seen[hit.w] = true;
        df[hit.w] = (df[hit.w] || 0) + 1;
        totals[hit.kind]++;
      });
    });
    var stats = { n:memos.length, df:df, totals:totals,
                  lambda:Math.min(1, memos.length / 200) };
    roomWeightCache = { key:key, stats:stats };
    return stats;
  }
  function roomWordWeight(hit, stats){
    if (!stats || !stats.lambda) return 1;
    var idf = Math.log((stats.n + 1) /
                       ((stats.df[hit.w] || 0) + 1)) + 1;
    var full = idf / Math.sqrt(
      Math.max(1, stats.totals[hit.kind] || 0));
    return Math.pow(full, stats.lambda);
  }
  /* One memo's room shares (see roomKindWeights): the
     same fallback as the plain shares when nothing hit,
     so a memo with no matching word is still wholly its
     stored kind in the room too. */
  function roomMemoKindShares(m){
    var text = typeof m === "string" ? m
      : String((m && m.text) || "");
    var fallback = (m && typeof m === "object" &&
        typeof KINDS !== "undefined" && KINDS[m.kind])
      ? m.kind : "other";
    var shares = { nature:0, food:0, movement:0,
                   feelings:0, making:0, other:0 };
    if (typeof KEYWORDS === "undefined" ||
        typeof BUNRUI_WORDS === "undefined"){
      shares[fallback] = 1;
      return shares;
    }
    var stats = roomKindWeights();
    var seen = Object.create(null), total = 0;
    memoMatchedWords(text).forEach(function(hit){
      if (!hit || seen[hit.w] ||
          shares[hit.kind] === undefined ||
          hit.kind === "other") return;
      seen[hit.w] = true;
      var w = roomWordWeight(hit, stats);
      shares[hit.kind] += w;
      total += w;
    });
    if (!total){
      shares[fallback] = 1;
      return shares;
    }
    Object.keys(shares).forEach(function(k){
      shares[k] = shares[k] / total;
    });
    return shares;
  }
  /* Add one memo's room shares into a counts object, in
     the same units as addMemoKindShares — one memo adds
     up to 1 — for the room's aggregates. */
  function addRoomKindShares(counts, m){
    var shares = roomMemoKindShares(m);
    ["nature","food","movement","feelings","making","other"]
      .forEach(function(k){
        if (shares[k]) counts[k] = (counts[k] || 0) + shares[k];
      });
  }

  /* The representative word of one item's group of memos:
     among the words that hit in the group, the one with
     the greatest total under the room weighting (see
     roomKindWeights). In each memo the hit words' room
     weights are normalised to add up to 1, so one memo
     contributes 1 in all — a rare word, or a word of a
     kind that seldom comes up, counts for more than an
     everyday word of a common kind, and word length
     plays no part. Ties go to the word hit in more
     memos, then the earliest memo and position, then
     kind order and the word itself, so the choice is
     fully determined by the group's texts and the whole
     memo list the weights come from. A group where
     nothing hit has no representative word and keeps
     the previous way of choosing its item. */
  function groupRepresentativeWord(group){
    var byKey = Object.create(null), list = [];
    var stats = roomKindWeights();
    group.forEach(function(m, gi){
      var hits = memoMatchedWords(m.text);
      if (!hits.length) return;
      var seen = Object.create(null), unique = [], total = 0;
      hits.forEach(function(hit){
        if (seen[hit.w]) return;
        seen[hit.w] = true;
        unique.push(hit);
        total += roomWordWeight(hit, stats);
      });
      if (!total) return;
      unique.forEach(function(hit){
        var key = hit.kind + "|" + hit.w;
        var entry = byKey[key];
        if (!entry){
          entry = byKey[key] = { w:hit.w, kind:hit.kind,
                                 field:hit.field || null,
                                 display:hit.display || hit.w,
                                 memos:0, score:0, firstMemo:gi,
                                 firstPos:hit.pos };
          list.push(entry);
        }
        entry.memos++;
        entry.score += roomWordWeight(hit, stats) / total;
      });
    });
    if (!list.length) return null;
    list.sort(function(a, b){
      var scoreDiff = b.score - a.score;
      if (Math.abs(scoreDiff) > 1e-12) return scoreDiff;
      if (b.memos !== a.memos) return b.memos - a.memos;
      if (a.firstMemo !== b.firstMemo) return a.firstMemo - b.firstMemo;
      if (a.firstPos !== b.firstPos) return a.firstPos - b.firstPos;
      var kindDiff = KIND_ORDER.indexOf(a.kind) -
                     KIND_ORDER.indexOf(b.kind);
      if (kindDiff) return kindDiff;
      return a.w < b.w ? -1 : a.w > b.w ? 1 : 0;
    });
    return list[0];
  }

  function hashStr(s){
    var h = 2166136261;
    for (var i=0;i<s.length;i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seed){
    var a = seed >>> 0;
    return function(){
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function pick(rand, arr){ return arr[Math.floor(rand()*arr.length)]; }
  function f1(n){ return Math.round(n*10)/10; }

