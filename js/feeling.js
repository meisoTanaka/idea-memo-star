"use strict";
/* 種類の混ざりとネガポジ */
  /* ---------- 「無意識」: kinds melt into one item ----------
     This is the only way items are made now — there is no
     majority-vote mode to switch back to. A group is not
     settled by majority vote.
     The item's colour is the group's kind palettes blended
     in the group's own proportions — the room shares of
     the group's memos (see roomMemoKindShares) added up,
     so a
     group that is three-fifths food and two-fifths
     feelings by share makes a colour in that blend, and
     the minority stays in the colour instead of
     disappearing.
     Every kind contributes the palette entry at the same
     index the majority colour would have used, so a group
     of one kind keeps exactly its old colour, and the same
     group of memos always melts to the same colour (the
     blend is arithmetic on the counts, never a fresh roll).
     The shape is chosen by the representative word that
     actually hit in the group (see
     groupRepresentativeWord / wordDrivenVariant): the
     same word brings the same thing (unless it is
     already among the items — see dedupeVariant),
     tinted by everything else in the group. Only a group where no
     word hit falls back to proportions: a deterministic
     value hashed from the group's memos falls into the
     kinds' shares, so a kind with two of five memos
     supplies the shape about two times in five.
     Layout is deliberately not melted: the spot, jitter,
     scale and dragged positions are worked out from the
     majority kind exactly as before (a minority shape is
     picked among shapes that belong in the same kind of
     place), so melting changes colours and occasionally a
     shape, and nothing moves, appears or disappears. */
  var KIND_ORDER = ["nature","food","movement","feelings","making","other"];
  function blendKindColor(counts, groupSize, paletteIndex){
    var r = 0, g = 0, b = 0;
    KIND_ORDER.forEach(function(k){
      var n = counts[k] || 0;
      if (!n) return;
      var palette = PALETTES[k];
      var hex = palette[paletteIndex % palette.length];
      var share = n / groupSize;
      r += parseInt(hex.slice(1,3), 16) * share;
      g += parseInt(hex.slice(3,5), 16) * share;
      b += parseInt(hex.slice(5,7), 16) * share;
    });
    return "#" + [r,g,b].map(function(v){
      var s = Math.round(v).toString(16);
      return s.length === 1 ? "0" + s : s;
    }).join("");
  }
  function meltedKind(counts, groupSize, seedStr){
    var at = hashStr(seedStr + "|melt-kind") / 4294967296, acc = 0;
    for (var i=0;i<KIND_ORDER.length;i++){
      acc += (counts[KIND_ORDER[i]] || 0) / groupSize;
      if (at < acc) return KIND_ORDER[i];
    }
    return KIND_ORDER[KIND_ORDER.length - 1];
  }
  /* a shape of the melted kind that belongs in the same
     kind of place (floor / table / wall) as the shape the
     majority would have put there, preferring shapes not
     already drawn in the room, chosen deterministically
     from the group's memos */
  function meltedVariant(kind, spotType, seedStr, drawnShapes){
    var pool = VARIANTS_BY_KIND[kind];
    if (!pool) return null;
    var names = pool.names.filter(function(name){
      return pool.byName[name].some(function(v){ return v[1] === spotType; });
    });
    if (!names.length) names = pool.names;
    var leastUsed = Infinity;
    names.forEach(function(name){
      var n = drawnShapes[name] || 0;
      if (n < leastUsed) leastUsed = n;
    });
    var fresh = names.filter(function(name){
      return (drawnShapes[name] || 0) === leastUsed;
    });
    var rand = rng(hashStr(seedStr + "|melt-shape"));
    var name = fresh[Math.floor(rand() * fresh.length)];
    var entries = pool.byName[name].filter(function(v){
      return v[1] === spotType;
    });
    if (!entries.length) entries = pool.byName[name];
    return entries[Math.floor(rand() * entries.length)];
  }

  /* ---------- valence: feeling translated into colour ----------
     Behind the scenes only — no label, score or explanation
     is ever shown, and nothing is stored: each memo's
     valence is recomputed from its text whenever colours
     are needed, so the JSON shape, the count and the
     dragged positions are untouched. Plain keyword
     matching like the kind classification, Japanese first
     with basic English and Korean: positive words pull
     toward warm colour with higher saturation, negative
     words toward pale blue with lower saturation, and
     lightness steps plainly down or up with the feeling
     (see adjustValenceColor). A group's items take the group's
     average valence, so one sad memo among four neutral
     ones only mutes its item a little; the room and its
     window light take a recency-weighted average, mostly
     the latest hundred memos (see roomMoodValence).
     Japanese adjectives are stems (嬉し catches 嬉しい /
     嬉しく / 嬉しかった) except where a stem would catch
     an unrelated word (つらら the icicle, こわれる, きつね),
     which are listed as whole forms instead. Overlapping
     matches count once, longest first, so 大好き is not
     好き counted twice and 不合格 beats the 合格 inside
     it. A following ない / じゃない / できない and its
     kin flips the sign (嬉しくない, 不安じゃない,
     すっきりしない, 元気がない), as do English not /
     never before the word and Korean 안 / 못 before or
     지 않 after it. An intensifier (すごく, めっちゃ,
     very, 너무 …) strengthens whatever feeling is there.
     The score saturates: one strong word is about ±0.63,
     one mild word about ±0.4, several agreeing words
     approach ±0.85, and mixed words cancel. */
  function normalizeMemoText(text){
    return String(text)
      .replace(/[Ａ-Ｚａ-ｚ０-９]/g, function(ch){
        return String.fromCharCode(ch.charCodeAt(0) - 0xFEE0);
      })
      .toLowerCase()
      .replace(/[’‘]/g, "'")
      .replace(/([a-z])-([a-z])/g, "$1 $2");
  }
  var VALENCE_POS_STRONG = [
    "嬉し","うれし","楽し","たのし","幸せ","しあわせ","最高","大好き","だいすき","好き","愛し","ありがと","感謝","わくわく","ワクワク","ときめ","きゅん","笑顔","にこにこ","ほっと","安心","くつろ","癒","すっきり","気持ちい","気持ちよ","いい気分","絶好調","明るい気持ち","明るい気分","温かい気持ち","あたたかい気持ち","嬉し泣き","成功","達成","合格","できた","頑張れた","がんばれた","褒められ","ほめられ","助かった","仲直り","うまくい","良かった","よかった",
    "happy","joyful","joy","glad","delighted","grateful","thankful","love","loving","wonderful","amazing","fantastic","awesome","excited","excitement","relieved","relief","cheerful","thrilled","bliss","euphoric","elated","overjoyed","ecstatic","pleased","proud","confident","success","successful","succeeded","achieved","accomplished","best day","great day","good day","feel good","feeling good","feels good","thank you","enjoy","enjoyed","enjoying","pleasure","satisfied","dream come true",
    "행복","기쁘","기뻐","즐거","즐겁","재미있","재밌","좋아","사랑","감사","고마워","고맙","웃었","설레","설렜","신나","신났","최고","뿌듯","성공","해냈","안심",
    "😊","🥰","😍","🤗","😄","😁","😆","😂","🤣","🥳","🤩","💕","❤","♥","💖","💗","💓","💞"
  ];
  var VALENCE_POS_MILD = [
    "愛","愛情","愛され","笑","笑え","げらげら","くすくす","ほほえ","微笑","安ら","穏やか","おだやか","落ち着","爽快","爽やか","さわやか","心地よ","心地いい","気分がいい","ご機嫌","機嫌がいい","元気","好調","順調","調子がいい","具合がいい","前向き","ポジティブ","楽観","自信","勇気","やる気","やる気が出","集中でき","希望","期待","待ち遠し","軽い気持ち","気が軽","心が軽","優し","やさし","思いやり","気遣","かわいい","可愛い","かっこいい","すてき","素敵","きれい","綺麗","美し","おいし","美味し","うまい","お礼","おかげ","あこがれ","憧れ","尊い","推し","萌え","感動","じーん","面白","おもしろ","すごい","すばらし","素晴らし","立派","えらい","偉い","当選","当たった","できる","できそう","やれた","頑張った","がんばった","認められ","救われ","会えた","会えて","仲良し","許せた","理解され","支えられ","励まされ","慰められ","寄り添","共感","納得","満足","充実","解放","自由","平和","平穏","余裕","のんびり","まったり","ほのぼの","ほんわか","ぽかぽか","ゆっくり休","よく寝","ぐっすり","熟睡","快眠","回復","治った","良くなっ","よくなっ","改善","進ん","前進","見つかった","思い出した","間に合った","直った","正解","正し","退院","いい日","いいこと","いい夢","いい天気","いい感じ","いい朝","良い","よい","大丈夫","平気","楽にな","気が楽","温か","あたたか","支え","励ま","慰め",
    "nice","great","thanks","hope","hopeful","calm","peaceful","relaxed","relaxing","cozy","comfort","comforting","sweet","cute","fun","funny","kind","kindness","gentle","beautiful","lovely","pleasant","content","lucky","blessed","favorite","favourite","brilliant","laugh","laughed","laughing","smile","smiled","smiling","refreshed","energized","motivated","inspired","congratulations","congrats","well done","warm hearted",
    "웃음","미소","두근","멋져","예뻐","귀여워","맛있","편안","따뜻","포근","상쾌","개운","자랑스","잘됐","다행","희망","기대","반가워","반가웠","힐링","여유","평화","차분","좋았",
    "🙂","😀","😃","😌","😋","😎","😇","😘","👍","🙌","🎉","^^","^_^"
  ];
  var VALENCE_NEG_STRONG = [
    "悲し","かなし","寂し","さみし","つらい","つらく","つらかった","つらさ","つらすぎ","しんど","苦し","くるし","怖","こわい","こわく","こわかった","不安","心配","憂鬱","ゆううつ","落ち込","へこ","号泣","涙","しょんぼり","孤独","ひとりぼっち","一人ぼっち","絶望","限界","最悪","最低","がっかり","イライラ","いらいら","むかつ","腹立","腹が立","嫌","嫌い","きらい","憎","恨","冷笑","嘲笑","怒","叱られ","怒られ","怒鳴られ","仲間外れ","気持ち悪","どんより","暗い気持ち","暗い気分","重い気持ち","気が重","心が重","疲れ果て","へとへと","くたくた","ぐったり","げんなり","うんざり","眠れな","寝れな","死にたい","事故","失敗","不合格","うまくいか","自信がない","元気がない","楽しめな","笑えな",
    "sad","sadness","lonely","loneliness","anxious","anxiety","worried","worry","scared","afraid","fear","frightened","depressed","depression","miserable","unhappy","awful","terrible","horrible","worst","worst day","bad day","feel bad","feeling bad","feels bad","exhausted","angry","anger","frustrated","frustration","hate","hated","hating","crying","cried","tears","tearful","stressed","stress","overwhelmed","hopeless","helpless","guilty","ashamed","shame","embarrassed","disappointed","disappointment","failed","failure","suffering","suffer","gloomy","feeling blue","fed up","sick of","can't sleep","cannot sleep","insomnia","nightmare","panic","dread","heartbroken","devastated","furious",
    "슬프","슬퍼","슬펐","우울","외로워","외롭","외로웠","불안","걱정","무서워","무섭","무서웠","두려워","힘들","지쳤","지쳐","울었","눈물","절망","최악","답답","막막","괴로워","고통","악몽","잠이 안","못 자","외톨이","속상","서러워","서러웠","억울","불행",
    "😢","😭","🥺","😞","😔","😖","😣","😩","😫","😤","😡","🤬","😱","😨","😰","😥","😓","💔","😿"
  ];
  var VALENCE_NEG_MILD = [
    "泣","悪","悪い気分","気分が悪","機嫌が悪","不機嫌","不快","不満","不満足","文句","愚痴","喧嘩","けんか","仲が悪","孤立","別れ","離婚","死ん","亡くな","葬式","喪失","災害","被災","ミス","間違","忘れ","思い出せな","遅刻","遅れ","締切","締め切り","追われ","余裕がない","忙し","慌ただ","焦","あせる","あせっ","慌て","緊張","はらはら","ひやひや","そわそわ","ざわざわ","もやもや","眠気","ねむけ","だる","だらしな","きつい","きつく","きつかった","きつさ","疲れ","つかれ","眠い","ねむい","眠く","ねむく","眠た","寝不足","睡眠不足","頭痛","腹痛","腰痛","筋肉痛","痛","かゆ","吐き気","めまい","動悸","風邪","発熱","熱っぽ","体調が悪","調子が悪","具合が悪","病気","入院","怪我","けが","骨折","壊れ","壊し","失くし","なくし","見つからな","間に合わな","直らな","治らな","悪くなっ","悪化","後退","停滞","諦め","あきらめ","後悔","悔し","残念","ショック","恥ずかし","はずかし","惨め","みじめ","情けな","申し訳","すみません","ごめん","反省","自責","罪悪感","劣等感","嫉妬","妬","羨まし","頭にき","苦笑","期待外れ","納得いか","理解されな","会えな","許せな","頑張れな","がんばれな","食べられな","動けな","起きれな","立ち上がれな","できな","できなかった","やれな","集中できな","モチベーションが下が","やる気が出な","やる気がな","つまらな","退屈","面倒","めんどくさ","面倒くさ","ひど","酷い","酷く","だめ","ダメ","駄目","無理","ネガティブ","悲観","不調","まずい","まずく","苦手","冷たい態度","冷たくされ","ぼろぼろ","ふらふら","よれよれ","助けて",
    "cry","tired","sleepy","sick","sickness","ill","illness","hurt","pain","painful","headache","bored","boring","nervous","alone","empty","numb","difficult","tough","hard day","dark mood","mistake","wrong","broken","lost","forgot","dislike","upset","annoyed","irritated","regret","sorry","stressful",
    "피곤","졸려","졸리","졸렸","아파","아프","아팠","통증","두통","화나","화났","짜증","싫어","싫다","미워","울음","후회","미안","죄책감","부끄러워","부끄러웠","창피","실망","실패","실수","잘못","잊어버렸","늦었","스트레스","포기","한계","지루해","귀찮","부담","긴장","한숨","맛없",
    "😕","🙁","☹","😟","😦","😧","😪","🥱","🤒","🤕","😷","🙄","😑","orz","t_t",";_;"
  ];
  var VALENCE_INTENSIFIERS = [
    "すごく","すっごく","すげー","すげえ","とても","めっちゃ","めちゃくちゃ",
    "かなり","本当に","ほんとに","ほんとうに","マジで","まじで","死ぬほど",
    "涙が出るほど","泣くほど","超絶","너무","정말","진짜","엄청","완전","되게"
  ];
  var VALENCE_WORDS = [];
  (function buildValenceWords(){
    function add(words, value){
      words.forEach(function(w){
        var entry = { w:w, v:value, re:null };
        if (/^[a-z][a-z0-9' ]*$/.test(w)){
          var escaped = w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
          entry.re = new RegExp("(^|[^a-z0-9])(" + escaped +
                                ")(s|es|ed|ing|d|ly)?(?![a-z0-9])", "g");
        }
        VALENCE_WORDS.push(entry);
      });
    }
    add(VALENCE_POS_STRONG, 1);
    add(VALENCE_POS_MILD, .4);
    add(VALENCE_NEG_STRONG, -1);
    add(VALENCE_NEG_MILD, -.4);
  })();
  var valenceCache = Object.create(null), valenceCacheSize = 0;
  function memoValence(text){
    if (typeof VALENCE_WORDS === "undefined" || !VALENCE_WORDS.length)
      return 0;
    var key = String(text);
    if (Object.prototype.hasOwnProperty.call(valenceCache, key))
      return valenceCache[key];
    var normalized = normalizeMemoText(key);
    var matches = [];
    VALENCE_WORDS.forEach(function(entry){
      if (entry.re){
        entry.re.lastIndex = 0;
        var m;
        while ((m = entry.re.exec(normalized)) !== null){
          var start = m.index + m[1].length;
          matches.push({ start:start,
            end:start + m[2].length + (m[3] ? m[3].length : 0),
            v:entry.v });
          if (entry.re.lastIndex === m.index) entry.re.lastIndex++;
        }
      } else {
        var from = 0, idx;
        while ((idx = normalized.indexOf(entry.w, from)) !== -1){
          matches.push({ start:idx, end:idx + entry.w.length, v:entry.v });
          from = idx + 1;
        }
      }
    });
    /* longest match first, so a phrase beats the shorter
       word inside it and nothing is counted twice */
    matches.sort(function(a, b){
      return (b.end - b.start) - (a.end - a.start) ||
             Math.abs(b.v) - Math.abs(a.v);
    });
    var accepted = [], raw = 0;
    matches.forEach(function(match){
      for (var i = 0; i < accepted.length; i++)
        if (match.start < accepted[i].end && accepted[i].start < match.end)
          return;
      accepted.push(match);
      var value = match.v;
      var after = normalized.slice(match.end, match.end + 8);
      var before = normalized.slice(Math.max(0, match.start - 18),
                                    match.start);
      if (/^(く|か|わ|ま|え|め|れ|では|じゃ|は|が|も|し)?(ない|なかった|らない|らなかった|ありません|ません|いらない|いりません|ぬ|ず)/.test(after) ||
          /^でき(ない|なかった|ません)/.test(after) ||
          /^.{0,3}지\s*않/.test(after) ||
          /(not|never|no|n't|hardly|barely)(\s+\w+)?\s*$/.test(before) ||
          /(안|못)\s*$/.test(before))
        value = -value * .9;
      raw += value;
    });
    if (raw){
      var intensified = VALENCE_INTENSIFIERS.some(function(w){
        return normalized.indexOf(w) !== -1;
      }) || /(^|\s)(very|really|so|extremely|incredibly|totally|super)\s/
              .test(normalized);
      if (intensified) raw *= 1.3;
    }
    var valence = raw / (Math.abs(raw) + .6);
    if (valenceCacheSize > 4000){
      valenceCache = Object.create(null);
      valenceCacheSize = 0;
    }
    valenceCache[key] = valence;
    valenceCacheSize++;
    return valence;
  }


