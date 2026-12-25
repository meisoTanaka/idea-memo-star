"use strict";
/* 言葉に合う小物の選択と置き場所 */
  /* the same list grouped by shape name, for the choice
     that prefers shapes not yet in the room */
  var VARIANTS_BY_KIND = {};
  Object.keys(VARIANTS).forEach(function(kind){
    var byName = {}, names = [];
    VARIANTS[kind].forEach(function(v){
      if (!byName[v[0]]){ byName[v[0]] = []; names.push(v[0]); }
      byName[v[0]].push(v);
    });
    VARIANTS_BY_KIND[kind] = { names:names, byName:byName };
  });

  /* The item for a representative word (see
     groupRepresentativeWord), chosen by the word's
     classification in the Bunrui Goihyo correspondence
     table (see BUNRUI_CODES): the word's category decides
     a family of items whose meaning fits it, and the
     word itself picks deterministically inside that
     family, so the same word brings the same thing —
     unless that thing is already among the items, when
     renderRoom swaps in an as-yet-unseen item from the
     same family instead (see dedupeVariant) — and the
     connection can be read off the tap
     card (だるい is 飢渇・酔い・疲労・睡眠など, so a rest
     item; うれしい is 快・喜び, so a bright, celebratory
     one; いたわり is 好悪・愛憎, so an affection item —
     where hashing the whole feelings kind used to land
     だるい on a wind chime). The families below are the
     existing titles regrouped by meaning — a title
     may sit in several families, and a family may draw
     on several kinds (a rest item can be a feelings
     cushion or a nature cloud cushion); "kind:a-b" in a
     family means that kind's titles a through b, where
     the titles already run in one subject. The mapping
     from category to family is by the code's last four
     digits (部門・中項目・分類項目; the leading digit is
     only the word class — noun, verb, adjective — and
     1.3011, 2.3011 and 3.3011 are all 快・喜び), with
     the feelings categories kept apart on purpose:
     3003 疲労・睡眠 rest, 3011 快・喜び celebrate,
     3012 恐れ・怒り・悔しさ calming, 3013 安心・焦燥・
     満足 soothing, 3014 苦悩・悲哀 comforting, 3020
     好悪・愛憎 affection, 3021 敬意・感謝 gratitude,
     3040/3045 努力・意志 encouragement, 3042 欲望・
     期待 wishes. Nature follows the table's own split
     (哺乳類 mammals, 鳥類 birds, 魚類 fish, 昆虫
     insects, 木本 trees, 草本 herbs and flowers), food
     likewise (料理 dishes, 菓子 sweets, 飲料 drinks),
     and movement and making by department (乗り物
     vehicles by land, sea and air; 言語 words and
     writing, 音楽 music, 芸術 art, and so on). A code
     with no exact entry falls back to its 中項目, then
     its 部門, so every category that occurs has a
     family. Before the family is even consulted, a
     title that is exactly the word wins (なす the
     vegetable, 手紙 the letter), and inside the family
     a title naming the word wins over the hash (猫 in
     猫の置物, パン in 食パン), shortest first. A word
     with no code — most English and Korean keywords —
     keeps the previous choice within its own kind. The
     entry returned is only the shape, with the category
     facts for the tap card: where the item stands, its
     colour, count and any dragged place are still
     worked out exactly as before (see renderRoom), so
     nothing already placed moves, appears or
     disappears; only its shape may become the thing its
     word's category names. */
  var ITEM_POOLS = IR_DATA.ITEM_POOLS;
  var FULLCODE_POOL = {
    "4.3000":"soothe", "4.3210":"calm", "4.3310":"greeting"
  };
  var CODE_POOL = IR_DATA.CODE_POOL;
  var PREFIX3_POOL = IR_DATA.PREFIX3_POOL;
  var PREFIX2_POOL = {
    "10":"abstract", "11":"abstract", "12":"abstract", "13":"art", "14":"effort", "15":"travel",
    "16":"time", "17":"place", "18":"shape", "19":"number", "20":"people", "21":"family",
    "22":"people", "23":"people", "24":"work", "25":"place", "26":"place", "27":"place",
    "30":"feelingsGeneral", "31":"writing", "32":"art", "33":"home", "34":"people",
    "35":"people", "36":"people", "37":"money", "38":"work", "40":"goods", "41":"material",
    "42":"clothing", "43":"foodGeneral", "44":"home", "45":"tool", "46":"vehicleLand",
    "47":"road", "50":"weather", "51":"water", "52":"sky", "53":"animal", "54":"plant",
    "55":"animal", "56":"body", "57":"health"
  };
  /* titles for a word whose own spelling no title uses
     (ねこ for 猫の置物), or where the shortest title
     naming the word is only a part or accessory of it
     (自転車の鍵 for 自転車) */
  var TITLE_ALIASES = {
    "ねこ":"猫の置物", "ネコ":"猫の置物", "いぬ":"犬の置物",
    "とら":"トラの置物", "かめ":"亀の置物", "はち":"みつばちの置物",
    "くも":"木製のクモの置物", "からす":"カラスの置物",
    "かも":"あひるの置物", "自転車":"ミニチュアの自転車",
    "車":"ミニチュアの自動車", "ケーキ":"ショートケーキ",
    "魚":"さかなの置物", "虫":"てんとう虫の置物",
    "月":"三日月型ランプ", "雨":"雨粒型のモビール",
    "山":"登山用リュック", "カレー":"カレーライス",
    "絵":"絵の具パレット",
    "らーめん":"屋台ラーメン", "らぁ麺":"中華そば",
    "スタバ":"緑の紙カップ", "スターバックス":"緑のタンブラー",
    "フラペチーノ":"ホイップの冷たいドリンク",
    "抹茶フラペチーノ":"抹茶の冷たいドリンク",
    "いちごフラペチーノ":"いちごの冷たいドリンク",
    "タンブラー":"ステンレスタンブラー",
    "ラテ":"ラテアートのマグカップ",
    "エスプレッソ":"エスプレッソカップ",
    "紙カップ":"スリーブ付きカップ",
    "ストロー":"透明なタンブラー", "カフェ":"カフェのトレー",
    "さくらラテ":"桜色のタンブラー",
    "電車":"ミニチュアの電車", "列車":"観光列車",
    "新幹線":"ミニチュアの新幹線", "地下鉄":"ミニチュアの地下鉄",
    "路面電車":"ミニチュアの路面電車",
    "モノレール":"ミニチュアのモノレール",
    "ケーブルカー":"ミニチュアのケーブルカー",
    "ロープウェイ":"ミニチュアのロープウェイ",
    "機関車":"電気機関車", "ドクターイエロー":"黄色い新幹線"
  };
  var bunruiCodeByWord = null;
  function bunruiCategoryOf(word){
    if (BUNRUI_VARIANTS[word]) return BUNRUI_VARIANTS[word];
    if (BUNRUI_SUPPLEMENT[word]) return BUNRUI_SUPPLEMENT[word];
    if (!bunruiCodeByWord){
      bunruiCodeByWord = Object.create(null);
      Object.keys(BUNRUI_WORDS).forEach(function(kind){
        var words = BUNRUI_WORDS[kind].split(" ");
        var codes = BUNRUI_CODES[kind].split(" ");
        words.forEach(function(w, i){
          if (w && codes[i] && codes[i] !== "-")
            bunruiCodeByWord[normalizeMemoText(w)] = codes[i];
        });
      });
    }
    return bunruiCodeByWord[word] || null;
  }
  function poolForCode(code){
    if (FULLCODE_POOL[code]) return FULLCODE_POOL[code];
    var suffix = code.split(".")[1] || "";
    return CODE_POOL[suffix] ||
      PREFIX3_POOL[suffix.slice(0, 3)] ||
      PREFIX2_POOL[suffix.slice(0, 2)] || null;
  }
  var titleIndexByName = null, poolEntriesCache = {};
  function titleEntry(title){
    if (!titleIndexByName){
      titleIndexByName = Object.create(null);
      Object.keys(TITLES).forEach(function(kind){
        TITLES[kind].forEach(function(t, i){
          titleIndexByName[t] = { kind:kind, index:i, title:t };
        });
      });
    }
    return titleIndexByName[title] || null;
  }
  function poolEntries(poolName){
    if (poolEntriesCache[poolName]) return poolEntriesCache[poolName];
    var seen = Object.create(null), entries = [];
    ITEM_POOLS[poolName].titles.forEach(function(spec){
      var range = /^([a-z]+):(\d+)-(\d+)$/.exec(spec);
      if (range && TITLES[range[1]]){
        for (var i = +range[2]; i <= +range[3]; i++){
          var t = TITLES[range[1]][i];
          if (t && !seen[t]){
            seen[t] = true;
            entries.push({ kind:range[1], index:i, title:t });
          }
        }
      } else {
        var entry = titleEntry(spec);
        if (entry && !seen[entry.title]){
          seen[entry.title] = true;
          entries.push(entry);
        }
      }
    });
    poolEntriesCache[poolName] = entries;
    return entries;
  }
  function variantOf(entry){
    if (!entry) return null;
    var entries = VARIANTS_BY_KIND[entry.kind]
      .byName["t-" + entry.kind + "-" + entry.index];
    if (entries) return entries[0];
    /* a station/line-name train, kept out of the general
       variants (see STATION_TRAIN_FIRST_INDEX) */
    return ["t-" + entry.kind + "-" + entry.index,
            (TITLE_SPOTS[entry.kind][entry.index] || "floor")
              .split("|")[0]];
  }
  /* every title of one kind as pool entries (the
     station/line-name trains stay out of movement, as
     in VARIANTS), for the families that are a whole
     kind: a word with no category, or the melted and
     majority choices in renderRoom */
  var kindEntriesCache = {};
  function kindEntries(kind){
    if (kindEntriesCache[kind]) return kindEntriesCache[kind];
    var titles = TITLES[kind] || [];
    if (kind === "movement")
      titles = titles.slice(0, STATION_TRAIN_FIRST_INDEX);
    var entries = titles.map(function(title, i){
      return { kind:kind, index:i, title:title };
    });
    kindEntriesCache[kind] = entries;
    return entries;
  }
  /* No two items are the same thing while their family
     still has unseen things in it: when the shape a
     group would bring is already among the items (by
     title — the same title under another kind is the
     same drawing), an unseen entry from the same
     family takes its place, picked deterministically
     from the group's own memos, so re-rendering never
     reshuffles it and appending new memos never changes
     an item that came earlier. The first item of its
     kind is never swapped. Only the shape changes: the
     spot, colour, count and any dragged place are
     worked out in renderRoom exactly as before. When
     every entry of the family has appeared, the
     original shape repeats. */
  function dedupeVariant(variant, entries, drawnTitles, seedStr){
    if (!variant || !entries || !entries.length) return variant;
    if (!drawnTitles[itemTitle(variant[0])]) return variant;
    var start = hashStr(seedStr + "|dedupe|" + variant[0]) %
                entries.length;
    for (var i = 0; i < entries.length; i++){
      var entry = entries[(start + i) % entries.length];
      if (!drawnTitles[entry.title]) return variantOf(entry);
    }
    return variant;
  }
  /* Representative station and line names, each with its
     own train: no two of these names bring the same item.
     Shinkansen lines bring shinkansen colours, subway
     lines subway colours, and the rest a colour or kind
     of train of their own. Every other station or line
     name hashes into the trains of the railway pool that
     are left over (see wordDrivenVariant), so it never
     takes a representative name's train either. Keys are
     the normalised names, as repWord.w carries them. */
  var RAILWAY_NAME_TITLES = {
    "東海道新幹線":"青い新幹線", "東北新幹線":"緑の新幹線",
    "山陽新幹線":"黄色い新幹線", "九州新幹線":"赤い新幹線",
    "北陸新幹線":"茶色の新幹線", "北海道新幹線":"紫の新幹線",
    "上越新幹線":"水色の新幹線", "中央新幹線":"リニアモーターカー",
    "東京メトロ銀座線":"オレンジの地下鉄", "東京メトロ丸ノ内線":"赤い地下鉄",
    "東京メトロ日比谷線":"空色の地下鉄", "東京メトロ東西線":"水色の地下鉄",
    "東京メトロ千代田線":"緑の地下鉄", "東京メトロ有楽町線":"黄色い地下鉄",
    "東京メトロ半蔵門線":"紫の地下鉄", "東京メトロ南北線":"黄緑の地下鉄",
    "東京メトロ副都心線":"茶色の地下鉄", "都営地下鉄浅草線":"桃色の地下鉄",
    "都営地下鉄三田線":"青い地下鉄", "都営地下鉄大江戸線":"紺色の地下鉄",
    "御堂筋線":"ミニチュアの地下鉄", "都電荒川線":"レトロな路面電車",
    "江の島線":"緑の路面電車", "山手線":"緑の通勤電車",
    "中央本線":"オレンジの通勤電車", "中央線":"オレンジの快速電車",
    "京浜東北線":"水色の通勤電車", "東海道本線":"青い通勤電車",
    "埼京線":"緑の快速電車", "京葉線":"赤い通勤電車",
    "南武線":"黄色い通勤電車", "横須賀線":"紺色の通勤電車",
    "常磐線":"青い快速電車", "宇都宮線":"黄緑の通勤電車",
    "高崎線":"茶色の通勤電車", "東急東横線":"赤い特急電車",
    "京王線":"桃色の特急電車", "東京駅":"青い特急電車",
    "新宿駅":"緑の特急電車", "渋谷駅":"紫の通勤電車",
    "池袋駅":"桃色の通勤電車", "上野駅":"空色の通勤電車",
    "品川駅":"通勤電車", "秋葉原駅":"黄色い特急電車",
    "原宿駅":"桃色の観光列車", "浅草駅":"赤い路面電車",
    "新橋駅":"蒸気機関車", "横浜駅":"水色の特急電車",
    "新横浜駅":"空色の新幹線", "川崎駅":"青い貨物機関車",
    "大宮駅":"特急電車", "千葉駅":"青い気動車",
    "船橋駅":"紫の特急電車", "鎌倉駅":"緑の気動車",
    "小田原駅":"青い観光列車", "熱海駅":"水色の観光列車",
    "吉祥寺駅":"黄緑の特急電車", "立川駅":"茶色の特急電車",
    "名古屋駅":"オレンジの路面電車", "静岡駅":"青い路面電車",
    "浜松駅":"紫の路面電車", "岐阜駅":"黄緑の路面電車",
    "新潟駅":"茶色の路面電車", "長野駅":"紺色の特急電車",
    "金沢駅":"桃色の新幹線", "京都駅":"オレンジの新幹線",
    "大阪駅":"紫の観光列車", "新大阪駅":"黄緑の新幹線",
    "天王寺駅":"緑の観光列車", "神戸駅":"赤い観光列車",
    "姫路駅":"夜行列車", "奈良駅":"観光列車",
    "岡山駅":"各駅停車", "広島駅":"快速電車",
    "福山駅":"ワンマン列車", "博多駅":"寝台列車",
    "鹿児島中央駅":"気動車", "熊本駅":"トロッコ列車",
    "仙台駅":"貨物列車", "盛岡駅":"電気機関車",
    "秋田駅":"ディーゼル機関車", "青森駅":"ミニチュアの電車",
    "福島駅":"ミニチュアの路面電車", "札幌駅":"赤い快速電車",
    "函館駅":"紫の快速電車", "旭川駅":"青いワンマン列車",
    "高崎駅":"緑のワンマン列車", "宇都宮駅":"赤いワンマン列車",
    "水戸駅":"黄色いワンマン列車",
  };
  var RAILWAY_NAME_TITLE_SET = {};
  Object.keys(RAILWAY_NAME_TITLES).forEach(function(name){
    RAILWAY_NAME_TITLE_SET[RAILWAY_NAME_TITLES[name]] = true;
  });
  var railwayFallbackEntries = null;
  function wordDrivenVariant(repWord){
    /* a Wikidata proper noun or a topic word brings
       its field's family (see WIKIDATA_FIELDS and
       TOPIC_FIELDS), and the tap card names the field
       instead of a Bunrui category */
    var field = repWord.field &&
        (WIKIDATA_FIELDS[repWord.field] ||
         TOPIC_FIELDS[repWord.field])
      ? (WIKIDATA_FIELDS[repWord.field] ||
         TOPIC_FIELDS[repWord.field]) : null;
    var code = field ? null : bunruiCategoryOf(repWord.w);
    var poolName = field ? field.pool
      : (code ? poolForCode(code) : null);
    var category = poolName ? (field ? {
      code:null,
      name:field.labelJa,
      nameEn:field.labelEn,
      poolJa:ITEM_POOLS[poolName].ja,
      poolEn:ITEM_POOLS[poolName].en
    } : (code ? {
      code:code,
      name:BUNRUI_CODE_NAMES[code] || code,
      poolJa:ITEM_POOLS[poolName].ja,
      poolEn:ITEM_POOLS[poolName].en
    } : null)) : null;
    if (repWord.field === "railway"){
      /* a station or line name: trains only, the
         representative names each with their own (see
         RAILWAY_NAME_TITLES), and every other name hashed
         into the trains left over, so the same name always
         brings the same train and never a representative
         name's one */
      if (!railwayFallbackEntries)
        railwayFallbackEntries = poolEntries(poolName)
          .filter(function(entry){
            return !RAILWAY_NAME_TITLE_SET[entry.title];
          });
      var namedTitle = RAILWAY_NAME_TITLES[repWord.w];
      if (namedTitle)
        return { variant:variantOf(titleEntry(namedTitle)),
                 category:category,
                 entries:railwayFallbackEntries };
      var fallbackTrain = railwayFallbackEntries[
        hashStr("railway|" + repWord.w) %
        railwayFallbackEntries.length];
      return { variant:variantOf(fallbackTrain),
               category:category,
               entries:railwayFallbackEntries };
    }
    var exact = titleEntry(TITLE_ALIASES[repWord.w] || repWord.w);
    if (exact) return { variant:variantOf(exact), category:category,
      entries:poolName ? poolEntries(poolName)
                       : kindEntries(exact.kind) };
    if (poolName){
      var entries = poolEntries(poolName), best = null;
      entries.forEach(function(entry){
        if (entry.title.indexOf(repWord.w) === -1) return;
        if (!best || entry.title.length < best.title.length)
          best = entry;
      });
      var chosen = best || entries[hashStr(
        (field ? repWord.field : code) + "|" + repWord.w) %
        entries.length];
      return { variant:variantOf(chosen), category:category,
               entries:entries };
    }
    var titles = TITLES[repWord.kind];
    if (repWord.kind === "movement")
      /* station/line-name trains are not general
         movement shapes (see STATION_TRAIN_FIRST_INDEX) */
      titles = titles.slice(0, STATION_TRAIN_FIRST_INDEX);
    if (!titles || !titles.length) return null;
    var bestIndex = -1;
    for (var i = 0; i < titles.length; i++){
      if (titles[i].indexOf(repWord.w) === -1) continue;
      if (bestIndex === -1 ||
          titles[i].length < titles[bestIndex].length)
        bestIndex = i;
    }
    var index = bestIndex !== -1 ? bestIndex
      : hashStr(repWord.kind + "|" + repWord.w) % titles.length;
    return {
      variant:variantOf({ kind:repWord.kind, index:index }),
      category:null,
      entries:kindEntries(repWord.kind)
    };
  }
  /* spot type -> concrete places it may use */
  var SPOT_TYPES = {
    floor:["floor"],
    table:["desk","shelf","lowtable"],
    wall:["wallL","wallR"]
  };

  /* ---------- places an item can go ---------- */
  function buildSpots(){
    var spots = [];
    function add(type,x,y,scale,min,side){
      spots.push({ type:type, x:x, y:y, scale:scale, min:min||0, side:side });
    }
    /* floor: spread across the foreground in front of and
       beside the sofa, never on or behind it — items draw
       over the furniture, so a spot beside the backrest
       would look like it sits on the sofa. Clear of the
       shelf, desk chair, bed, rug and low table. Items are
       drawn big enough to see and grab on a phone. */
    /* right foreground is the permanent plant/tree, so no
       floor spot goes past x=640 */
    [[638,682],[598,798],[190,785],[110,725],[165,842],
     [505,848],[618,848],[425,858],[255,862],[95,828]
     ].forEach(function(p){ add("floor", p[0], p[1], 1.15, 0); });
    /* walls, clear of the windows and the shelf: the left
       wall's high spot uses the space the FIX window left,
       the right wall's spots stay clear of the FIX pane
       (x510-710, y-14-214) and the lower window */
    [[170,305],[390,200],[300,165]
     ].forEach(function(p){ add("wallL", p[0], p[1], 1.1, 0, "L"); });
    [[765,170],[545,235],[790,285],[625,310]].forEach(function(p){ add("wallR", p[0], p[1], 1.1, 0, "R"); });
    /* on the desk top */
    [[698,490],[750,491],[702,511]].forEach(function(p){ add("desk", p[0], p[1], .85, 0); });
    /* on the empty shelf boards: four places on each of the
       three rows of the long left shelf, bases resting on the
       board surfaces */
    [112,60,8].forEach(function(bh){
      [1.48,1.62,1.76,1.88].forEach(function(v){
        var p = P(.19, v, bh);
        add("shelf", p[0], p[1], .68, 0);
      });
    });
    /* on the low table in front of the sofa: the table top's
       own points carried through the same foreground shift
       and scale the table itself is drawn with */
    [[308,747],[338,761],[368,774]].forEach(function(p){
      add("lowtable", p[0], p[1], .88, 0);
    });
    return spots;
  }
  var SPOTS = buildSpots();

