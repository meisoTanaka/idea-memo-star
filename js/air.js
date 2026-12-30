"use strict";
/* 日差しと降るもの */
  /* Sunlight through the high FIX window: one soft shaft
     slanting down-left across the room. Sunny days get
     the full shaft; cloudy days a faint, cooler one;
     rain and snow barely any. The room's recent mood
     rides on top of the weather the other way round from
     the walls: the sadder the recent words run, the
     stronger and whiter the window light pours in — a
     comforting light, with a floor under its strength so
     it shows even through rain — while a happy stretch
     gets the ordinary light, no more. The walls, floor
     and furniture also step clearly down in lightness
     when sad and up when happy, and this light is left
     out of that step, so against the quieter sad room
     the white shaft stands out all the more.
     The light also respects height and blocking. It
     comes slanting down from the high window, so the
     tall back of the sofa catches it first and throws a
     shadow forward over what is lower and in front of
     it: the backrest top and the armrest tops are lit,
     the seat only along its front edge where the light
     clears the backrest (less on the right, where the
     armrest adds its shadow), the low table only along
     its front part — its back part, nearer the sofa,
     stays in the sofa's shadow — and the floor in front
     of the sofa carries that shadow as a soft cool shape
     the pool of light has to go around: one lobe slips
     past the sofa's left side, the other lands beyond
     the shadow in front of the table. The shaft itself
     is only the beam in the air, fading along its length
     so the sofa's front and the table's legs, low and
     vertical, catch almost none of it. The pool and the
     floor shadow are drawn with the room, under the
     furniture (see building), so the sofa and table
     stand in them instead of glowing through; the shaft
     and the lit patches sit over the furniture and items
     (see #sunlight). Small items are left as they are —
     the beam over them is enough. All of it is plain SVG
     shapes and a gradient — no page CSS — so the copied
     PNG shows the same light. */
  function sunParams(){
    var wx = weather(), mood = roomMoodValence();
    var sad = Math.max(0, Math.min(1, -mood));
    /* the light follows the clock with the sky: full at
       midday, warm and weaker as the sun nears the horizon,
       and at night only a faint cool shaft of moonlight, so
       the room's own colours and the lamp carry the night
       and nothing glares against the dark windows. The sad
       stretch's comforting floor stays, scaled by the same
       daylight — a soft moonlight at night, the full white
       pour by day. */
    var daylight = wx.sky.daylight;
    var strength = (wx.precip ? .22 : wx.cloudy ? .42
      : wx.partly ? .75 : 1.12) *
      (1 + 1.75 * sad) * (.10 + .90 * daylight);
    if (sad) strength = Math.max(strength, sad * (.30 + .70 * daylight));
    var col = wx.precip ? "#eef3f6" : wx.cloudy ? "#f5f9fc"
      : wx.partly ? "#f7fbfe" : "#f8fbff";
    if (wx.sky.body.moon){
      col = mixHex(col, "#d9e4f2", .5 * wx.sky.dark);
    } else {
      var warmth = Math.min(1, Math.max(0, 1 - wx.sky.body.alt * 2.2));
      col = mixHex(col, "#ffcf9e", .45 * warmth);
    }
    /* sadder, whiter — the light is white, never yellow */
    if (sad > .02) col = mixHex(col, "#ffffff", .55 * sad);
    return { strength:strength, col:col };
  }
  function sunOp(sp, v){ return Math.min(.74, v * sp.strength).toFixed(3); }
  /* where the beam lands, and where it cannot: the sofa's
     shadow first — a soft cool shape thrown forward and
     to the left of the sofa, under the table — then the
     pool in two lobes that avoid it, one past the sofa's
     left side and one beyond the shadow in front of the
     table, each layered toward its centre so the edges
     feather. The shadow deepens with the same strength
     as the light, the way a stronger light throws a
     clearer shadow. */
  function floorPool(){
    var sp = sunParams(), h = "";
    /* a taller sofa back (the fluffy feelings sofa) throws
       its shadow further forward and to the left; a low
       bench back throws a shorter one */
    var geom = sofaGeom(furnitureFamily());
    var shX = -(geom.backH - 84) * .55, shY = (geom.backH - 84) * .7;
    function layered(pts, centre, fill, layers){
      var out = "";
      layers.forEach(function(layer){
        var t = layer[0];
        out += polyP(pts.map(function(p){
                       return [centre[0] + (p[0] - centre[0]) * t,
                               centre[1] + (p[1] - centre[1]) * t];
                     }), fill,
                     ' fill-opacity="' + sunOp(sp, layer[1]) + '"');
      });
      return out;
    }
    h += layered([[252, 732], [471, 810], [445 + shX, 845 + shY],
                  [300 + shX, 838 + shY], [214 + shX, 788 + shY]],
                 [340, 795], "#5f7d94", [[1, .075], [.82, .06]]);
    h += layered([[170, 712], [252, 732], [214, 788],
                  [245, 830], [150, 782]],
                 [205, 775], sp.col,
                 [[1, .05], [.82, .07], [.62, .09]]);
    h += layered([[245, 830], [300, 838], [445, 845],
                  [405, 915], [260, 895]],
                 [350, 868], sp.col,
                 [[1, .05], [.82, .07], [.62, .09]]);
    return h;
  }
  function sunlight(){
    var sp = sunParams(), col = sp.col;
    function lerp(a, b, t){ return [a[0] + (b[0] - a[0]) * t,
                                    a[1] + (b[1] - a[1]) * t]; }
    /* the window's own quad carried along the light's
       direction, all the way down to the floor pool, in
       three nested layers under a gradient that fades
       along its length */
    var topL = [510, -14], topR = [710, 78],
        botR = [480, 856], botL = [280, 764],
        topM = [610, 32], botM = [380, 810];
    var h = '<defs><linearGradient id="sunShaftGrad" ' +
      'gradientUnits="userSpaceOnUse" x1="610" y1="32" x2="380" y2="810">' +
      '<stop offset="0" stop-color="' + col + '" stop-opacity=".9"/>' +
      '<stop offset=".55" stop-color="' + col + '" stop-opacity=".6"/>' +
      '<stop offset=".82" stop-color="' + col + '" stop-opacity=".25"/>' +
      '<stop offset="1" stop-color="' + col + '" stop-opacity=".06"/>' +
      '</linearGradient></defs>';
    [[1, .06], [.8, .08], [.55, .10]].forEach(function(layer){
      var t = layer[0];
      h += polyP([lerp(topM, topL, t), lerp(topM, topR, t),
                  lerp(botM, botR, t), lerp(botM, botL, t)],
                 "url(#sunShaftGrad)",
                 ' fill-opacity="' + sunOp(sp, layer[1]) + '"');
    });
    /* the upward faces the slanting light can actually
       reach, by height and by what stands in its way:
       the same iso points and foreground shifts sofa()
       and lowTable() draw with, so each patch lies
       exactly on that face, but cut by a diagonal shadow
       edge where a taller part blocks the light. The
       backrest top (h84) catches the most, its far right
       tip falling off the beam's edge; the armrest tops
       (h64) next, the left one's back part in the
       backrest's shadow; the seat (h50) only along its
       front edge, the lit band narrowing toward the
       right armrest; and the table top (h26), lower and
       further forward, only along its front part, wider
       on the left where the light slips past the sofa —
       its back part stays in the sofa's shadow, as the
       floor under it does (see floorPool). The vertical
       faces — back cushion, sofa front, table edge — get
       no patch at all: the light comes from behind and
       above them, so only the faded foot of the shaft
       crosses them. The heights and arm widths come from
       sofaGeom, so when the dominant kind rebuilds the
       sofa — a low bench back, a tall fluffy one, thin
       sleek arms — each patch still lies on the face it
       lights, and a lower back lets the seat's lit band
       reach further back while a taller one narrows it.
       A round table top gets a patch inset to its curve. */
    var fam = furnitureFamily(), geom = sofaGeom(fam);
    var backH = geom.backH, armH = geom.armH, backV = geom.backV;
    var armL = .72 + geom.armW, armR = 1.48 - geom.armW;
    /* how far back the seat's lit band reaches: the taller
       the backrest, the more of the seat it shadows */
    var seatReach = Math.max(.04, Math.min(.16,
                      .12 - (backH - 84) * .004));
    function sofaPt(u, v, hh){
      var p = P(u, v, hh);
      return [424 + 1.24 * (p[0] - 424), 739.6 + 1.24 * (p[1] - 600)];
    }
    function tablePt(u, v, hh){
      var p = P(u, v, hh);
      return [338 + 1.24 * (p[0] - 338), 795.6 + 1.24 * (p[1] - 656)];
    }
    function patch(pt, list, opacity){
      return polyP(list.map(function(q){ return pt(q[0], q[1], q[2]); }),
                   col, ' fill-opacity="' + sunOp(sp, opacity) + '"');
    }
    /* backrest top, the beam's edge cutting its right tip */
    h += patch(sofaPt, [[.72, 1.04, backH], [1.42, 1.04, backH],
                        [armR, backV, backH], [.72, backV, backH]], .23);
    /* armrest tops: left one shadowed at the back by the
       backrest, right one lit almost whole */
    h += patch(sofaPt, [[.72, backV + .08, armH], [armL, backV + .02, armH],
                        [armL, 1.42, armH], [.72, 1.42, armH]], .19);
    h += patch(sofaPt, [[armR, backV, armH], [1.48, backV, armH],
                        [1.48, 1.38, armH], [armR, 1.42, armH]], .20);
    /* seat: a lit band along the front edge, narrowing
       toward the right armrest's shadow */
    h += patch(sofaPt, [[armL, 1.42 - seatReach, 50],
                        [armL + .13, 1.42 - seatReach - .07, 50],
                        [armR, 1.42 - seatReach + .05, 50],
                        [armR, 1.42, 50], [armL, 1.42, 50]], .17);
    /* table top: lit along the front, wider on the left;
       the back part is in the sofa's shadow. An oval top
       (nature, food, feelings) keeps the patch inside its
       curve instead of spilling over the corners */
    var oval = furnitureStyle("low") === "round";
    h += oval
      ? patch(tablePt, [[.96, 1.63, 26], [1.26, 1.73, 26],
                        [1.20, 1.79, 26], [.94, 1.78, 26]], .19)
      : patch(tablePt, [[.94, 1.61, 26], [1.34, 1.73, 26],
                        [1.34, 1.80, 26], [.90, 1.80, 26]], .19);
    return h;
  }

  /* ---------- falling things: the air follows the main kind ----------
     One quiet layer in the air, decided by the main kind of
     the posts — nature sheds petals with a leaf among
     them now and then, food glows with soft out-of-focus
     orbs of warm light drifting slowly up, movement glides
     paper planes diagonally across the room, feelings let
     plain sparkles of yellowish light down, making sparkles
     with star grains, and other — the unclassified rest —
     floats soap bubbles, free rather than dusty. The mood
     also changes what falls, not only how much: a happy
     stretch (mood at least .3) fills the air with bright
     yellow sparkles, a very happy one (at least .55) turns
     them into pale translucent hearts, and an ordinary or
     sad one (at most -.3) leaves only a few of them,
     dimmer and greyer the sadder it runs. Nature
     sheds mostly petals when happy and leaves only when
     sad, the food orbs brighten or dim to a blue-grey,
     the making sparkles turn vivid or dull, and the
     bubbles take rainbow rims or go grey; the paper
     planes simply come in greater or smaller numbers,
     slower when sad, by the amount and pace below.
     A second axis sits over the kinds: about a hundred
     representative proper nouns and topic words (see
     FALL_THEME_WORDS — railways, cars, mountains, anime,
     ramen, cafe drinks, drawn from the Wikidata and
     topic vocabularies). When one of those themes is
     mentioned in roughly the latest hundred memos, small
     flat things of that theme drift through the air
     instead of the kind's particles — trains and cars
     flow across, mountains, film frames, ramen bowls
     and cups come gently down, all colour with no main
     outline. The theme with the most mentioning memos
     in that window wins (ties go to the most recent),
     so one passing mention colours the air for a while
     and the theme only turns over as the hundred-memo
     window moves on; with no hit at all the air falls
     back to the kind particles above. The winning
     word fixes the base colour, so the same name keeps
     the same colour. Words that name
     a falling thing （花びら, 紙飛行機, ハート, シャボン玉 …)
     lean the choice when they keep appearing: one passing mention only tips a close race,
     a habit of writing about hearts makes it hearts.
     The recent feeling sets the amount and the pace, the
     same mood that lights the room (see roomMoodValence):
     a happy stretch fills the air a little more and moves
     a little quicker, a sad stretch thins it out and slows
     it right down. Positions come from a fixed pool hashed
     from the earliest memos, so the same person's air keeps
     its places and a happier week only adds a few more of
     the same pool instead of reshuffling. Everything is
     plain SVG shapes at a resting place, with the drift in
     page CSS only (see .fall-particle), so the copied PNG
     keeps them as a still frame and prefers-reduced-motion
     simply leaves them hanging still. Nothing is stored:
     the memo JSON and the dragged positions are untouched. */
  var FALL_HINTS = {
    nature:["花びら","はなびら","桜吹雪","落ち葉","葉っぱが舞","petal","petals","falling leaves"],
    food:["湯気","ゆげ","蒸気","ほかほか","あつあつ","steam","steaming"],
    movement:["紙飛行機","紙吹雪","風に舞","paper plane","paper airplane","confetti"],
    feelings:["ハート","黄色い光","きらめく光","heart","hearts","yellow light","glowing sparkles"],
    making:["キラキラ","きらきら","星粒","星屑","ほしくず","sparkle","sparkles","glitter","stardust"],
    other:["シャボン玉","しゃぼん玉","泡が浮","soap bubble","bubbles"]
  };
  /* pace, travel and quietness per kind; the light orbs
     and bubbles rise (negative dy), the rest come down —
     the planes mostly across, gliding — and sparkles only
     twinkle in place */
  var FALL_PARAMS = {
    nature:  { dur:12,   dy:150,  dx:46, rot:170, op:.95, many:.9 },
    food:    { dur:13,   dy:-72,  dx:26, rot:0,   op:.95, many:.8 },
    movement:{ dur:8.5,  dy:54,   dx:70, rot:14,  op:.98, many:.78 },
    feelings:{ dur:14,   dy:120,  dx:58, rot:75,  op:.98, many:.8 },
    making:  { dur:6.5,  dy:16,   dx:10, rot:38,  op:.92, many:1.1, twinkle:true },
    other:   { dur:13,   dy:-95,  dx:34, rot:0,   op:.95, many:.9 }
  };
  /* the proper-noun axis over the falling things: 108
     representative names and topic words, 18 to a theme,
     picked from the Wikidata proper nouns and the topic
     lists above (a few anime titles in their short form,
     as people write them). One mentioning memo in the
     latest hundred is enough; the theme with the most
     mentioning memos in that window wins. */
  var FALL_THEME_WORDS = {
    train:["東海道新幹線","山手線","東北新幹線","山陽新幹線",
      "九州新幹線","北陸新幹線","北海道新幹線","上越新幹線",
      "東京メトロ銀座線","東京メトロ丸ノ内線","京浜東北線",
      "中央線","湘南新宿ライン","東京駅","新宿駅","京都駅",
      "渋谷駅","名古屋駅"],
    car:["スープラ","ランドクルーザー","スカイライン","ジムニー",
      "プリウス","カローラ","クラウン","フェアレディZ","GT-R",
      "RX-7","インプレッサ","ロードスター","アルファード",
      "ハイエース","デミオ","タント","ハスラー","ベスパ"],
    mountain:["富士山","高尾山","筑波山","阿蘇山","浅間山",
      "比叡山","高野山","六甲山","大雪山","羊蹄山","岩手山",
      "鳥海山","穂高岳","槍ヶ岳","白馬岳","谷川岳","蔵王連峰",
      "開聞岳"],
    anime:["千と千尋の神隠し","となりのトトロ","もののけ姫",
      "君の名は","天気の子","すずめの戸締まり","ドラゴンボール",
      "新世紀エヴァンゲリオン","機動戦士ガンダム",
      "ポケットモンスター","魔法少女まどか☆マギカ","進撃の巨人",
      "鬼滅の刃","ONE PIECE","BLEACH","名探偵コナン","ドラえもん",
      "天空の城ラピュタ"],
    ramen:["ラーメン二郎","ラーショ","ラーメンショップ",
      "野郎ラーメン","金龍ラーメン","麺屋極鶏","王道家本店",
      "どういうわけで、","ラーメン暖暮","家系ラーメン",
      "二郎系ラーメン","中華そば","とんこつ","みそラーメン",
      "しょうゆラーメン","まぜそば","つけ麺","担々麺"],
    cafe:["スタバ","スターバックス","フラペチーノ",
      "抹茶フラペチーノ","カフェラテ","キャラメルラテ",
      "抹茶ラテ","ほうじ茶ラテ","カフェモカ","アメリカーノ",
      "エスプレッソ","カプチーノ","アイスコーヒー",
      "ドリップコーヒー","タンブラー","マグカップ","湯呑み",
      "チャイラテ"]
  };
  /* trains and cars flow across the room; the rest come
     gently down. Fewer than the kind particles, and
     slower, so a bowl or a cup in the air stays quiet */
  var FALL_THEME_PARAMS = {
    train:   { dur:12,   dy:8,   dx:150, rot:0,  op:.95, many:.58, flow:true },
    car:     { dur:11,   dy:8,   dx:150, rot:0,  op:.95, many:.58, flow:true },
    mountain:{ dur:14,   dy:105, dx:26,  rot:10, op:.95, many:.66 },
    anime:   { dur:12.5, dy:115, dx:34,  rot:26, op:.95, many:.7 },
    ramen:   { dur:13.5, dy:100, dx:24,  rot:12, op:.95, many:.62 },
    cafe:    { dur:13,   dy:105, dx:26,  rot:14, op:.95, many:.62 }
  };
  function fallThemeContains(text, word){
    var w = normalizeMemoText(word), at = text.indexOf(w);
    if (at < 0) return false;
    if (!/^[a-z0-9 ]+$/.test(w)) return true;
    /* a latin name (BLEACH, ONE PIECE, GT-R) must stand
       on its own, not inside another latin word */
    while (at >= 0){
      var before = at ? text.charAt(at - 1) : "",
          after = text.charAt(at + w.length);
      if (!/[a-z0-9]/.test(before) && !/[a-z0-9]/.test(after))
        return true;
      at = text.indexOf(w, at + 1);
    }
    return false;
  }
  function fallTheme(){
    if (!memos.length) return null;
    var order = memos.map(function(m, i){ return i; });
    order.sort(function(a, b){
      var da = String(memos[a].date), db = String(memos[b].date);
      return da < db ? -1 : da > db ? 1 : a - b;
    });
    var stats = {};
    order.slice(-100).forEach(function(idx, rank){
      var tx = normalizeMemoText(memos[idx].text);
      Object.keys(FALL_THEME_WORDS).forEach(function(key){
        var matched = FALL_THEME_WORDS[key].filter(function(w){
          return fallThemeContains(tx, w);
        });
        if (!matched.length) return;
        var st = stats[key] ||
          (stats[key] = { hits:0, last:-1, words:{} });
        st.hits++; st.last = rank;
        matched.forEach(function(w){
          var ws = st.words[w] || (st.words[w] = { n:0, last:-1 });
          ws.n++; ws.last = rank;
        });
      });
    });
    var best = null;
    Object.keys(stats).forEach(function(key){
      var st = stats[key];
      if (!best || st.hits > best.hits ||
          (st.hits === best.hits && st.last > best.last))
        best = { key:key, hits:st.hits, last:st.last, words:st.words };
    });
    if (!best) return null;
    var word = null, wordN = -1, wordLast = -1;
    Object.keys(best.words).forEach(function(w){
      var ws = best.words[w];
      if (ws.n > wordN || (ws.n === wordN && ws.last > wordLast)){
        word = w; wordN = ws.n; wordLast = ws.last;
      }
    });
    return { key:best.key, word:word };
  }
  /* one small flat thing of the theme, colour only and
     no main outline, like the kind particles. The base
     colour is fixed by the winning word; the index only
     lightens it a little from one thing to the next, and
     a sad stretch greys it like everything else */
  function fallThemeShape(theme, rand, i, mood){
    var palettes = {
      train:["#5b8fc9","#e08a5a","#7fb069","#c96f8a","#8a7fc9"],
      car:["#d96a5a","#5b8fc9","#e0b45a","#7fb069","#c9c2b8"],
      mountain:["#7d9db5","#6f9a8a","#8a9bb5","#7a8fb0"],
      anime:["#4a4e7a","#6a5a8a","#3f5a7a","#7a4a5e"],
      ramen:["#c96f5a","#5a7fc9","#7fb069","#e0a35a"],
      cafe:["#3f7a5a","#5a8a6a","#8a6a4a","#6a9a7a"]
    };
    var cols = palettes[theme.key];
    var col = mixHex(cols[hashStr(theme.word) % cols.length],
                     "#ffffff", (i % 3) * .1);
    if (mood <= -.3) col = mixHex(col, "#9aa4ae", .45);
    var dark = mixHex(col, "#2e3440", .4), pale = "#eaf2f8";
    if (theme.key === "train")
      return '<rect x="-8" y="-12.5" width="16" height="4" rx="2" ' +
          'fill="' + dark + '" opacity=".55"/>' +
        '<rect x="-20" y="-9" width="40" height="16" rx="6" fill="' +
          col + '"/>' +
        '<rect x="-16" y="-6" width="32" height="6" rx="3" fill="' +
          pale + '" opacity=".92"/>' +
        '<rect x="-6" y="-6" width="2.4" height="6" fill="' + col + '"/>' +
        '<rect x="4" y="-6" width="2.4" height="6" fill="' + col + '"/>' +
        '<rect x="-18" y="3" width="36" height="3" rx="1.5" ' +
          'fill="#ffffff" opacity=".75"/>' +
        '<circle cx="-11" cy="9" r="3.4" fill="' + dark + '"/>' +
        '<circle cx="11" cy="9" r="3.4" fill="' + dark + '"/>';
    if (theme.key === "car")
      return '<path d="M-20 6 C-20 0 -14 -2 -8 -3 L-4 -10 ' +
          'C-3 -12.5 8 -12.5 11 -9 L15 -3 C19 -2 21 1 20 6Z" ' +
          'fill="' + col + '"/>' +
        '<path d="M-5 -4 L-2 -9.5 L3 -9.5 L3 -4Z" fill="' + pale + '"/>' +
        '<path d="M5 -4 L5 -9.5 L9.5 -9.5 L13 -4Z" fill="' + pale + '"/>' +
        '<ellipse cx="17.5" cy="1" rx="2.4" ry="1.6" fill="#ffe9a8"/>' +
        '<circle cx="-11" cy="7" r="4" fill="' + dark + '"/>' +
        '<circle cx="12" cy="7" r="4" fill="' + dark + '"/>' +
        '<circle cx="-11" cy="7" r="1.6" fill="#f4f1e8"/>' +
        '<circle cx="12" cy="7" r="1.6" fill="#f4f1e8"/>';
    if (theme.key === "mountain")
      return '<path d="M-23 12 C-15 1 -6 -1 3 12Z" fill="#a8c3a2" ' +
          'opacity=".8"/>' +
        '<path d="M-16 12 L0 -16 L16 12Z" fill="' + col + '"/>' +
        '<path d="M0 -16 L16 12 L0 12Z" fill="' + dark +
          '" opacity=".22"/>' +
        '<path d="M-5.5 -6.5 L0 -16 L5.5 -6.5 C3 -8.5 1.5 -5 0 -7 ' +
          'C-1.5 -5 -3 -8.5 -5.5 -6.5Z" fill="#ffffff"/>';
    if (theme.key === "anime"){
      var holes = "";
      [-12, -4, 4, 12].forEach(function(cy){
        holes += '<circle cx="-10.5" cy="' + cy + '" r="1.3" ' +
            'fill="#ffffff" opacity=".85"/>' +
          '<circle cx="10.5" cy="' + cy + '" r="1.3" ' +
            'fill="#ffffff" opacity=".85"/>';
      });
      return '<rect x="-13" y="-17" width="26" height="34" rx="4" ' +
          'fill="' + col + '"/>' +
        '<rect x="-8" y="-13" width="16" height="10" rx="2" ' +
          'fill="#f6e3ae"/>' +
        '<rect x="-8" y="0" width="16" height="10" rx="2" ' +
          'fill="#bfe0ea"/>' + holes;
    }
    if (theme.key === "ramen")
      return '<ellipse cx="-7" cy="-15" rx="3" ry="4.5" ' +
          'fill="#ffffff" opacity=".45"/>' +
        '<ellipse cx="1" cy="-17" rx="3.4" ry="5" ' +
          'fill="#ffffff" opacity=".4"/>' +
        '<rect x="3" y="-21" width="3" height="18" rx="1.5" ' +
          'fill="#a9744f" transform="rotate(24 4.5 -12)"/>' +
        '<rect x="8" y="-21" width="3" height="18" rx="1.5" ' +
          'fill="#bd8659" transform="rotate(24 9.5 -12)"/>' +
        '<path d="M-19 -4 L19 -4 C17 7 10 13 0 13 ' +
          'C-10 13 -17 7 -19 -4Z" fill="' + col + '"/>' +
        '<ellipse cx="0" cy="4.5" rx="12.5" ry="2.2" ' +
          'fill="#ffffff" opacity=".35"/>' +
        '<ellipse cx="0" cy="-4" rx="19" ry="5.5" fill="#f2c879"/>' +
        '<circle cx="-9" cy="-5" r="3.6" fill="#ffffff"/>' +
        '<circle cx="-9" cy="-5" r="1.7" fill="#f0a8bc"/>' +
        '<ellipse cx="8" cy="-4.5" rx="4" ry="2.6" fill="#ffffff"/>' +
        '<circle cx="8" cy="-4.5" r="1.4" fill="#f0a83c"/>' +
        '<circle cx="-1" cy="-6" r="1.1" fill="#7fb069"/>' +
        '<circle cx="2.5" cy="-3" r="1.1" fill="#7fb069"/>' +
        '<rect x="-7" y="13" width="14" height="3" rx="1.5" ' +
          'fill="' + dark + '" opacity=".55"/>';
    /* cafe: a plain paper cup, coloured sleeve, no logo */
    return '<rect x="4" y="-21" width="3.4" height="14" rx="1.7" ' +
        'fill="#c96f8a" transform="rotate(14 5.7 -14)"/>' +
      '<path d="M-10 -8 L10 -8 L7.5 15 C7.3 17.5 -7.3 17.5 -7.5 15Z" ' +
        'fill="#fbf8f1"/>' +
      '<path d="M-9.2 -1 L9.2 -1 L8.4 8 L-8.4 8Z" fill="' + col + '"/>' +
      '<circle cx="0" cy="3.5" r="2.6" fill="#ffffff" opacity=".85"/>' +
      '<rect x="-11" y="-13" width="22" height="5" rx="2.5" ' +
        'fill="#e8e2d4"/>';
  }
  var fallCache = null;
  function fallKind(){
    if (!memos.length) return "other";
    var counts = {}, texts = memos.map(function(m){
      addRoomKindShares(counts, m);
      return normalizeMemoText(m.text);
    });
    var seed = memos.slice(0, 16).map(function(m){
      return m.text;
    }).join("\n");
    var best = "other", bestScore = -1;
    ["nature","food","movement","making","feelings","other"]
      .forEach(function(k){
      var score = (counts[k] || 0) / memos.length * 6 +
        (hashStr(seed + "|fall|" + k) % 1000) / 1000 * .8;
      var hints = FALL_HINTS[k], hintMemos = 0;
      texts.forEach(function(tx){
        for (var i = 0; i < hints.length; i++)
          if (tx.indexOf(hints[i]) >= 0){ hintMemos++; break; }
      });
      score += Math.min(11, hintMemos * 2.2);
      if (score > bestScore){ bestScore = score; best = k; }
    });
    return best;
  }
  function fallShape(kind, rand, i, mood){
    if (kind === "nature"){
      /* happy: petals mostly, a leaf now and then;
         sad: leaves only, in duller greens */
      var leaf = mood <= -.3 || (mood >= .3 ? i % 8 === 1 : i % 4 === 1);
      if (leaf)
        return '<path d="M0 -13 C9 -5 9 7 0 14 C-9 7 -9 -5 0 -13Z" fill="' +
          pick(rand, mood <= -.3 ? ["#6f8f7d","#7d9a86","#5f7f6e"]
                                 : ["#86ad94","#9dbfa6","#7da38f"]) + '"/>' +
          '<path d="M0 -13 C4.5 -6 4.5 6 0 14 C1.2 6 1.2 -6 0 -13Z" ' +
          'fill="#ffffff" opacity=".28"/>';
      return '<path d="M0 -12 C8 -8 10 3 0 13 C-10 3 -8 -8 0 -12Z" fill="' +
        pick(rand, ["#f0a8bc","#f6c3d0","#e894ac","#f9dbe2"]) + '"/>' +
        '<path d="M0 -12 C5 -7 6 3 0 13 C2.5 4 2.5 -6 0 -12Z" ' +
        'fill="#ffffff" opacity=".38"/>';
    }
    if (kind === "food"){
      /* a pin-bokeh light: a warm white disc gone soft at
         the edge, with the faint rim a blurred light keeps */
      var br = 13 + rand() * 7;
      if (mood <= -.3)
        /* dimmed: the same blurred light, blue-grey and faint */
        return '<circle r="' + f1(br) + '" fill="url(#bokehGradSad)"/>' +
          '<circle r="' + f1(br * .62) + '" fill="#c3d2de" opacity=".28"/>' +
          '<circle r="' + f1(br * .3) + '" fill="#dfe8f0" opacity=".4"/>';
      var bright = mood >= .3;
      return '<circle r="' + f1(br) + '" fill="url(#bokehGrad)"/>' +
        '<circle r="' + f1(br * .62) + '" fill="#fff3d0" opacity="' +
        (bright ? ".5" : ".38") + '"/>' +
        '<circle r="' + f1(br * .3) + '" fill="#fffdf4" opacity="' +
        (bright ? ".9" : ".68") + '"/>';
    }
    if (kind === "movement")
      /* a paper plane, nose to the right; the far wing in
         pale grey-blue so the white paper still reads
         against the pale wall, and the glide below mirrors
         it for planes that start on the right */
      return '<path d="M20 0 L-8 2 L-14 14Z" fill="#b7cfdf"/>' +
        '<path d="M20 0 L-18 -13 L-8 2Z" fill="#ffffff"/>' +
        '<path d="M20 0 L-8 2 L-2 8Z" fill="#e6eff5"/>';
    if (kind === "feelings"){
      /* no outline on any of these: the shape is the fill,
         and the detail inside is paler or deeper faces of
         colour laid over it, never a drawn line */
      if (mood >= .55)
        /* only a very happy stretch earns these: round,
           wider than tall, pale pink hearts instead of
           sparkles — a soft fill and a paler patch of
           light, no rim */
        return '<path d="M0 11.5 C-4.5 6.5 -16.5 2.5 -16.5 -5.5 ' +
          'C-16.5 -13 -9.5 -16.5 -4.8 -13.2 C-2.2 -11.4 0 -9.2 0 -7.6 ' +
          'C0 -9.2 2.2 -11.4 4.8 -13.2 C9.5 -16.5 16.5 -13 16.5 -5.5 ' +
          'C16.5 2.5 4.5 6.5 0 11.5Z" fill="#f4a9bf" fill-opacity=".5"/>' +
          '<ellipse cx="-7" cy="-7.5" rx="4.6" ry="3" fill="#ffffff" ' +
          'opacity=".45" transform="rotate(-24 -7 -7.5)"/>';
      /* plain sparkles: a four-pointed star grain of
         yellowish light over a soft round glow that
         dissolves at the edge, with a pale core — faces
         of colour only, no rim. A happy stretch gets
         them bright gold and more of them; an ordinary
         one gets them paler and a sad one dimmer and
         duller, and fewer (see the count rule in
         fallingParticles). Colour and size come from the
         index, not rand, so the pool keeps its places */
      var gc = mood >= .3
        ? { grad:"feelSparkGrad",
            cols:["#ffd34d","#ffce54","#ffe08a","#ffc93c"],
            op:".95", core:"#fff8dd", coreOp:".95" }
        : mood <= -.3
        ? { grad:"feelSparkGradDim",
            cols:["#b8a888","#a89f8c","#c0b498"],
            op:".55", core:"#e8dfc8", coreOp:".55" }
        : { grad:"feelSparkGrad",
            cols:["#f0d98c","#eed9a0","#e8d194"],
            op:".82", core:"#fff6d8", coreOp:".85" };
      var col = gc.cols[i % gc.cols.length];
      if (i % 4 === 3)
        /* a small round grain of light among the stars */
        return '<circle r="11" fill="url(#' + gc.grad + ')"/>' +
          '<circle r="3.4" fill="' + col + '" fill-opacity="' +
          gc.op + '"/>' +
          '<circle r="1.5" fill="' + gc.core + '" fill-opacity="' +
          gc.coreOp + '"/>';
      var sr = [14, 11.5, 16][i % 3], sw = sr * .16;
      return '<circle r="' + f1(sr * 1.35) + '" fill="url(#' +
          gc.grad + ')"/>' +
        '<path d="M0 ' + f1(-sr) + ' C' + f1(sw) + ' ' + f1(-sw) +
          ' ' + f1(sw) + ' ' + f1(-sw) + ' ' + f1(sr) + ' 0 C' +
          f1(sw) + ' ' + f1(sw) + ' ' + f1(sw) + ' ' + f1(sw) +
          ' 0 ' + f1(sr) + ' C' + f1(-sw) + ' ' + f1(sw) + ' ' +
          f1(-sw) + ' ' + f1(sw) + ' ' + f1(-sr) + ' 0 C' +
          f1(-sw) + ' ' + f1(-sw) + ' ' + f1(-sw) + ' ' +
          f1(-sw) + ' 0 ' + f1(-sr) + 'Z" fill="' + col +
          '" fill-opacity="' + gc.op + '"/>' +
        '<circle r="2.4" fill="' + gc.core + '" fill-opacity="' +
          gc.coreOp + '"/>';
    }
    if (kind === "making"){
      /* vivid when happy, dull grey-beige when sad */
      var spark = mood >= .3 ? ["#ffd34d","#ff9ec4","#7fd4e8","#b49ae8","#ffffff"]
                : mood <= -.3 ? ["#b8b0a0","#a8a8a4","#989aa2","#c2bcb0"]
                : ["#f0d98c","#f6e3ae","#d8cdea","#ffffff"];
      if (i % 4 === 3)
        return '<circle r="3" fill="' + pick(rand, spark) + '"/>';
      return '<path d="M0 -11 L2.8 -2.8 L11 0 L2.8 2.8 L0 11 L-2.8 2.8 ' +
        'L-11 0 L-2.8 -2.8Z" fill="' + pick(rand, spark) + '"/>' +
        '<circle r="1.8" fill="#ffffff"/>';
    }
    var r = 7 + rand() * 7;
    /* a soap bubble as colour only: a translucent tinted
       disc with soft highlights, no rim line */
    var tint = "#ffffff", tintOp = ".22", hiOp = ".85";
    if (mood >= .3){
      /* rainbow tints when happy, by index not rand so
         crossing into happy does not reshuffle the pool */
      tint = ["#f2a7bb","#f6c177","#f0d98c",
              "#9fd3a8","#8fc3e8","#b49ae8"][i % 6];
      tintOp = ".3";
    } else if (mood <= -.3){
      tint = "#9aa4ae"; tintOp = ".26"; hiOp = ".5";
    }
    return '<circle r="' + f1(r) + '" fill="' + tint +
      '" fill-opacity="' + tintOp + '"/>' +
      '<ellipse cx="' + f1(-r * .34) + '" cy="' + f1(-r * .4) +
      '" rx="' + f1(r * .3) + '" ry="' + f1(r * .18) +
      '" fill="#ffffff" opacity="' + hiOp + '" transform="rotate(-32 ' +
      f1(-r * .34) + ' ' + f1(-r * .4) + ')"/>' +
      '<circle cx="' + f1(r * .38) + '" cy="' + f1(r * .42) + '" r="' +
      f1(r * .13) + '" fill="#ffffff" opacity="' +
      (mood <= -.3 ? ".3" : ".55") + '"/>';
  }
  function fallingParticles(){
    var mood = roomMoodValence(), total = memos.length;
    var key = total + "|" + (total ? memos[0].text : "") + "|" +
      (total ? memos[total - 1].date + "|" + memos[total - 1].text : "") +
      "|" + mood.toFixed(2);
    if (fallCache && fallCache.key === key) return fallCache.html;
    var theme = fallTheme();
    var kind = theme ? null : fallKind(),
        p = theme ? FALL_THEME_PARAMS[theme.key]
                  : FALL_PARAMS[kind];
    /* happy: more of them, a little quicker; sad: fewer,
       and much slower — the air itself goes quiet */
    var base = (7 + Math.min(9, total / 14)) * p.many;
    var amount = mood >= 0 ? 1 + .75 * mood : 1 + .62 * mood;
    var count = Math.max(3, Math.min(theme ? 16 : 26,
                                     Math.round(base * amount)));
    /* the feelings sparkles are only a few on an ordinary
       or sad stretch; a happy stretch fills the air with
       bright yellow ones and the pale hearts of a very
       happy stretch keep the usual amount rule */
    if (kind === "feelings" && mood < .3)
      count = Math.max(3, Math.round(count * .55));
    var pace = mood < 0 ? 1 + .95 * (-mood) : 1 - .28 * mood;
    var seed = total ? memos.slice(0, 16).map(function(m){
      return m.text;
    }).join("\n") : "innerroom";
    var rand = rng(hashStr(seed + "|falling|" +
      (theme ? "theme|" + theme.key : kind)));
    var rising = p.dy < 0, h = "";
    for (var i = 0; i < 30; i++){
      var x = 85 + rand() * 720;
      var y = rising ? 190 + rand() * 540 : 15 + rand() * 660;
      var scale = theme ? .82 + rand() * .34
                : kind === "food" ? .65 + rand() * 1.25
                : kind === "movement" ? 1.18 + rand() * .45
                : kind === "nature" || kind === "feelings"
                  ? 1.02 + rand() * .45
                : .78 + rand() * .5;
      /* a plane starts near level, nose tipped a little
         down its glide; everything else tumbles freely */
      var flow = theme ? p.flow : kind === "movement";
      var rot0 = theme ? (flow ? 0 : (rand() - .5) * 14)
               : kind === "movement" ? 10 + (rand() - .5) * 16
                                     : (rand() - .5) * 70;
      var flip = flow && x > 470 ? -1 : 1;
      var shape = theme ? fallThemeShape(theme, rand, i, mood)
                        : fallShape(kind, rand, i, mood);
      var dur = p.dur * (.8 + rand() * .45) * pace;
      var delay = -rand() * dur;
      var dx = flow ? flip * ((theme ? 120 : 105) + rand() * 70)
                    : (rand() - .5) * 2 * p.dx;
      var dy = theme && flow ? (rand() - .5) * 16
             : kind === "movement" ? 36 + rand() * 36
                                   : p.dy * (.75 + rand() * .5);
      var rot = theme && flow ? 0 : (rand() - .5) * 2 * p.rot;
      var op = p.op * (.74 + rand() * .26);
      if (i >= count) continue;
      h += '<g transform="translate(' + f1(x) + ' ' + f1(y) + ') rotate(' +
        f1(rot0) + ') scale(' + f1(flip * scale * 100) / 100 + ' ' +
        f1(scale * 100) / 100 + ')" opacity="' +
        op.toFixed(2) + '"><g class="' +
        (p.twinkle ? "fall-twinkle" : "fall-particle") +
        '" style="animation-duration:' + dur.toFixed(1) +
        's;animation-delay:' + delay.toFixed(1) +
        's;--fall-x:' + f1(dx) + 'px;--fall-y:' + f1(dy) +
        'px;--fall-rot:' + f1(rot) + 'deg">' + shape + '</g></g>';
    }
    fallCache = { key:key, html:h };
    return h;
  }

