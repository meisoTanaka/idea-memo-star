"use strict";
/* 基本の家具 */
  /* ---------- the basic furniture follows the dominant kind ----------
     The skeleton features say what the memos are about; the
     furniture itself says whose room this is. When one kind
     clearly dominates — a large share of the memos, a clear
     margin over the next kind, and enough memos for the
     share to mean something — the sofa, shelf, bed, desk,
     rug and low table all change their shape, colour and
     material together, in that kind's family:
       nature   round sofa, wooden cat-leg shelf, arched bed, round rug
       food     bench sofa, dish cabinet, checked rug
       movement sleek sofa, locker shelf, route rug
       feelings big fluffy sofa, white cat-leg shelf, round soft rug
       making   work sofa, tool shelf, graph-paper rug
       other    cardboard sofa, cardboard shelf, packing rug
     A mixed room stays close to the default furniture: the
     colours only lean a little toward the leading kind, and
     the shapes switch only once the dominance is clear.
     Every variant keeps the default piece's place and rough
     footprint (the shelf boards, desk top, mattress and
     table top stay at their heights), so earned items and
     dragged positions are never disturbed. Fill only, no
     outlines, like the rest of the room. */
  function clamp01(v){ return Math.max(0, Math.min(1, v)); }
  function furnitureFamily(){
    var counts = {}, total = memos.length;
    if (!total) return { kind:null, s:0, shape:false, alpha:0 };
    memos.forEach(function(m){
      addRoomKindShares(counts, m);
    });
    var order = KIND_ORDER.slice().sort(function(a, b){
      var diff = (counts[b] || 0) - (counts[a] || 0);
      if (Math.abs(diff) > 1e-12) return diff;
      return KIND_ORDER.indexOf(a) - KIND_ORDER.indexOf(b);
    });
    var top = order[0];
    var share = (counts[top] || 0) / total;
    var second = (counts[order[1]] || 0) / total;
    var shareFactor = clamp01((share - .30) / .20);
    var marginFactor = clamp01(((share - second) - .04) / .16);
    var countFactor = clamp01((total - 8) / 24);
    var s = countFactor * (.65 * shareFactor + .35 * marginFactor);
    return { kind:top, s:s, shape:s >= .42,
             alpha:clamp01((s - .08) / .75) * .92,
             share:share, total:total };
  }

  /* ---------- furniture taste: each piece has its own style ----------
     On top of the dominant kind's family, every piece picks a
     taste variant of its own — the shelf square, classic,
     pipe-frame, low or tall; the desk antique, rugged
     or simple; the low table wood, glass, tray-top or round; the
     sofa European, modern, fluffy or a bench; the bed and rug
     likewise — so two people with the same dominant kind still
     furnish differently, and a screenshot says "this is me".
     The choice is deterministic from the posts themselves: a
     hash of the earliest memos gives each variant a personal
     preference (stable for the same person once a dozen or so
     memos have settled it, different for different posts), the
     kind mix leans it a little, and words that name a taste —
     アンティーク, ガラス, タイル, 猫足, ヨーロピアン and the
     like — pull their variant up when they keep appearing.
     One passing mention never refurnishes the room; a habit of
     writing about glass does. Every variant keeps the piece's
     place and footprint and the heights items rest on, so
     earned items and dragged positions never move. */
  var FURNITURE_STYLES = {
    shelf:["square","catleg","pipe","low","tall"],
    desk:["antique","rugged","simple"],
    low:["wood","glass","tile","round"],
    sofa:["european","modern","fluffy","bench"],
    bed:["wood","iron","upholstered","platform","antique"],
    rug:["border","round","stripe","check","shag"]
  };
  var STYLE_HINTS = {
    shelf:{
      square:["正方形","キューブ","カラーボックス","収納ボックス","無印良品"],
      catleg:["猫足","アンティーク","クラシック","ヨーロピアン","ロココ","antique"],
      pipe:["パイプ","スチール","メタルラック","ワイヤーラック","インダストリアル","steel","metal"],
      low:["ローボード","低い棚","背の低い","低めの棚"],
      tall:["本棚","書棚","背の高い","高い棚","蔵書","ライブラリー","本が多"]
    },
    desk:{
      antique:["アンティーク","古家具","ヴィンテージ","クラシック","猫足","antique","vintage"],
      rugged:["武骨","無骨","一枚板","作業台","ワークベンチ","男前","インダストリアル","丈夫な机"],
      simple:["シンプルな机","ミニマル","北欧","白い机","すっきり","simple","minimal"]
    },
    low:{
      wood:["木のテーブル","天然木","木製テーブル","ウッドテーブル"],
      glass:["ガラス","glass","透明なテーブル","クリアテーブル"],
      tile:["タイル","tile","モザイク","モロッコ"],
      round:["丸いテーブル","丸テーブル","円形テーブル","ちゃぶ台","ラウンドテーブル"]
    },
    sofa:{
      european:["ヨーロピアン","チェスターフィールド","アンティーク","猫足","ロココ","クラシック","european"],
      modern:["モダン","ミニマル","北欧","直線的","スタイリッシュ","modern"],
      fluffy:["ふかふか","もこもこ","ふわふわ","ぬいぐるみ","ソファで寝","クッションに埋"],
      bench:["ベンチ","木のソファ","硬いソファ","背もたれの低い","bench"]
    },
    bed:{
      wood:["木製ベッド","無垢","北欧"],
      iron:["パイプベッド","アイアン","鉄のベッド"],
      upholstered:["ファブリックベッド","布張り","ふかふかなベッド"],
      platform:["ローベッド","すのこ","低いベッド","フロアベッド"],
      antique:["アンティーク","天蓋","猫足","クラシック"]
    },
    rug:{
      border:["ペルシャ","キリム","オリエンタル","絨毯"],
      round:["丸いラグ","円形ラグ","ラウンドラグ"],
      stripe:["ストライプ","ボーダーラグ"],
      check:["チェック柄","ギンガム"],
      shag:["シャギー","ふかふか","もこもこ","毛足"]
    }
  };
  /* the kind mix leans each piece's taste a little, on top of
     the personal hash preference */
  var STYLE_KIND_BIAS = {
    shelf:{ nature:"catleg", food:"square", movement:"pipe",
            feelings:"catleg", making:"pipe", other:"square" },
    desk:{ nature:"antique", food:"antique", movement:"simple",
           feelings:"antique", making:"rugged", other:"simple" },
    low:{ nature:"wood", food:"tile", movement:"glass",
          feelings:"round", making:"tile", other:"wood" },
    sofa:{ nature:"fluffy", food:"bench", movement:"modern",
           feelings:"fluffy", making:"modern", other:"bench" },
    bed:{ nature:"wood", food:"wood", movement:"iron",
          feelings:"upholstered", making:"platform", other:"platform" },
    rug:{ nature:"round", food:"check", movement:"stripe",
          feelings:"shag", making:"stripe", other:"border" }
  };
  var styleCache = null;
  function furnitureStyle(piece){
    if (!memos.length) return null;
    var key = memos.length + "|" + memos[0].text + "|" +
              memos[memos.length - 1].date + "|" +
              memos[memos.length - 1].text;
    if (!styleCache || styleCache.key !== key){
      /* the earliest memos settle the personal preference, so
         later posts do not refurnish the room every day */
      var seed = memos.slice(0, 16).map(function(m){
        return m.text;
      }).join("\n");
      var counts = {}, texts = memos.map(function(m){
        addRoomKindShares(counts, m);
        return m.text.toLowerCase();
      });
      var map = {};
      Object.keys(FURNITURE_STYLES).forEach(function(p){
        var best = null, bestScore = -1;
        FURNITURE_STYLES[p].forEach(function(v){
          var score = (hashStr(seed + "|" + p + "|" + v) % 1000) / 1000 * 5;
          KIND_ORDER.forEach(function(k){
            if (STYLE_KIND_BIAS[p][k] === v)
              score += (counts[k] || 0) / memos.length * 3.5;
          });
          var hints = STYLE_HINTS[p][v] || [], hintScore = 0;
          texts.forEach(function(tx){
            for (var i = 0; i < hints.length; i++)
              if (tx.indexOf(hints[i]) >= 0){ hintScore += 4; break; }
          });
          score += Math.min(16, hintScore);
          if (score > bestScore){ bestScore = score; best = v; }
        });
        map[p] = best;
      });
      styleCache = { key:key, map:map };
    }
    return styleCache.map[piece];
  }
  var FURNITURE = {
    nature:   { sofaHue:138, sofaSat:.34, wood:"#a97c50", board:"#e0bd8d",
                accent:"#6f9e7c", soft:"#dcead2", pattern:"#7aa883" },
    food:     { sofaHue:18, sofaSat:.48, wood:"#b57f6d", board:"#f6e3c8",
                accent:"#cf8b8b", soft:"#fdf3d8", pattern:"#d98a7a" },
    movement: { sofaHue:205, sofaSat:.42, wood:"#8ea2ab", board:"#d7e8f2",
                accent:"#5f8fb4", soft:"#eef6fb", pattern:"#93b8c9" },
    feelings: { sofaHue:338, sofaSat:.42, wood:"#e2aab6", board:"#f8e2e6",
                accent:"#e8a7b8", soft:"#fdf0f3", pattern:"#dcb3c2" },
    making:   { sofaHue:262, sofaSat:.30, wood:"#8a7a68", board:"#e6d7bc",
                accent:"#b3a6c6", soft:"#f1ecf8", pattern:"#a99bc0" },
    other:    { sofaHue:36, sofaSat:.38, wood:"#c3a075", board:"#e6cda2",
                accent:"#aebbb2", soft:"#f6ecd6", pattern:"#b5906a" }
  };
  function famSpec(fam){ return fam.kind ? FURNITURE[fam.kind] : null; }
  function famMix(base, target, fam){
    return fam.kind ? mixHex(base, target, fam.alpha) : base;
  }
  /* the sofa's genre colour, built like the theme sofa: one
     hue, faces differing only in lightness, muted a little
     when the recent words run sad and livelier when happy,
     then blended over the theme sofa by the dominance; the
     mood's lightness step is applied to the whole
     furniture layer in building() (see shiftSvgLightness) */
  function famSofaColors(fam){
    var base = roomTheme().sofa, spec = famSpec(fam);
    if (!spec) return base;
    var mood = roomMoodValence();
    var t = Math.min(1, Math.abs(mood)), sat = spec.sofaSat;
    if (mood < 0) sat *= 1 - .50 * t;
    else if (mood > 0) sat = Math.min(.80, sat * (1 + .48 * t));
    var light = { top:.78, front:.66, side:.58, ctop:.84, cfront:.72,
                  cside:.64, btop:.74, bside:.54, seam:.50 };
    var out = {};
    Object.keys(base).forEach(function(k){
      var target = hslToHex(spec.sofaHue, sat,
                            Math.max(.42, Math.min(.92, light[k])));
      out[k] = mixHex(base[k], target, fam.alpha);
    });
    return out;
  }
  /* the sofa's silhouette per family; the seat top stays at
     h50 and the outer footprint never changes, so items on
     or near the sofa keep their places. sunlight() reads
     the same geometry, so the light follows the new shape */
  function sofaGeom(fam){
    var base = { backH:84, armH:64, armW:.14, backV:1.18 };
    var geom = {
      nature:   { backH:76, armH:58, armW:.16, backV:1.18 },
      food:     { backH:62, armH:44, armW:.10, backV:1.14 },
      movement: { backH:70, armH:52, armW:.09, backV:1.16 },
      feelings: { backH:94, armH:72, armW:.19, backV:1.20 },
      making:   { backH:80, armH:60, armW:.13, backV:1.18 },
      other:    { backH:84, armH:64, armW:.15, backV:1.18 }
    };
    var g = fam.shape ? (geom[fam.kind] || base) : base;
    g = { backH:g.backH, armH:g.armH, armW:g.armW, backV:g.backV };
    /* the sofa's taste reshapes the silhouette on top of the
       family's: European high and wide-armed, modern low and
       straight, fluffy tallest, a bench low with thin arms.
       sunlight() and floorPool() read this same geometry, so
       the lit patches and the shadow follow the new shape */
    var style = furnitureStyle("sofa");
    if (style === "european"){
      g.backH = Math.max(g.backH, 88); g.armH = Math.max(g.armH, 68);
      g.armW = Math.max(g.armW, .17); g.backV = Math.max(g.backV, 1.18);
    } else if (style === "modern"){
      g.backH = Math.min(g.backH, 68); g.armH = Math.min(g.armH, 54);
      g.armW = Math.min(g.armW, .09); g.backV = Math.min(g.backV, 1.15);
    } else if (style === "fluffy"){
      g.backH = Math.max(g.backH, 94); g.armH = Math.max(g.armH, 72);
      g.armW = Math.max(g.armW, .19); g.backV = Math.max(g.backV, 1.20);
    } else if (style === "bench"){
      g.backH = Math.min(g.backH, 62); g.armH = Math.min(g.armH, 46);
      g.armW = Math.min(g.armW, .10); g.backV = Math.min(g.backV, 1.14);
    }
    return g;
  }
  /* an ellipse lying in the iso floor plane, for round rugs
     and oval table tops inside the default footprint */
  function isoEllipse(cu, cv, ru, rv, h, fill, extra){
    var list = [];
    for (var i = 0; i < 28; i++){
      var a = i / 28 * Math.PI * 2;
      list.push(P(cu + ru * Math.cos(a), cv + rv * Math.sin(a), h));
    }
    return polyP(list, fill, extra);
  }
  function lerpPt(a, b, t){
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  }

  /* bed with white sheets along the left wall; メイスター sits on it.
     The headboard and the throw take the dominant kind's
     shape and pattern; the mattress never moves */
  function bed(tint){
    var fam = furnitureFamily(), spec = famSpec(fam);
    var shape = fam.shape ? fam.kind : null;
    var wood = spec ? famMix("#d9bd8f", spec.wood, fam) : "#d9bd8f";
    var wood2 = spec ? famMix("#eed9b4", spec.board, fam) : "#eed9b4";
    var accent = spec ? famMix(tint, spec.accent, fam) : tint;
    var soft = spec ? famMix("#ffffff", spec.soft, fam) : "#ffffff";
    var pattern = spec ? famMix("#c9b48c", spec.pattern, fam) : "#c9b48c";
    var style = furnitureStyle("bed");
    var h = "";
    var A = P(.10,.12,38), B = P(.62,.12,38), Cc = P(.62,1.02,38), D = P(.10,1.02,38);
    function topPt(t, dy){ var p = lerpPt(A, B, t); return [p[0], p[1] - dy]; }
    if (style === "platform"){
      /* a low platform base spreading a little beyond the
         mattress, drawn first so the mattress sits on it */
      h += polyP([P(.04,1.08,10),P(.68,1.08,10),P(.68,1.08,0),P(.04,1.08,0)], wood);
      h += polyP([P(.68,.06,10),P(.68,1.08,10),P(.68,1.08,0),P(.68,.06,0)],
                 spec ? famMix("#cbb086", spec.wood, fam) : "#cbb086");
      h += polyP([P(.04,.06,10),P(.68,.06,10),P(.68,1.08,10),P(.04,1.08,10)], wood2);
    }
    if (style === "iron"){
      /* a pipe-iron headboard: two rails on spindles */
      h += polyP([A, B, topPt(1, 62), topPt(0, 62)], soft, ' opacity=".55"');
      [62, 44].forEach(function(dy){
        var p1 = topPt(0, dy), p2 = topPt(1, dy);
        h += line(f1(p1[0]), f1(p1[1]), f1(p2[0]), f1(p2[1]), accent, 6);
      });
      [0, .17, .34, .5, .66, .83, 1].forEach(function(t){
        var p1 = topPt(t, 62), p2 = topPt(t, 0);
        h += line(f1(p1[0]), f1(p1[1]), f1(p2[0]), f1(p2[1]), accent, 5);
        var bp = topPt(t, 66);
        if (t === 0 || t === 1) h += aC(f1(bp[0]), f1(bp[1]), 7, accent);
      });
    } else if (style === "upholstered"){
      /* a tall button-tufted fabric headboard */
      h += polyP([A, B, topPt(1, 72), topPt(0, 72)], accent);
      for (var bi = 0; bi <= 6; bi++){
        var bp2 = topPt(bi / 6, 72);
        h += aC(f1(bp2[0]), f1(bp2[1]), 15, accent);
      }
      [.16, .36, .56, .76].forEach(function(t, i){
        [22, 42, 60].forEach(function(dy, j){
          var p = topPt(t + (j % 2) * .07, dy);
          h += aC(f1(p[0]), f1(p[1]), 4, soft);
        });
      });
      h += polyP([topPt(.05, 4), topPt(.95, 4), topPt(.95, 14), topPt(.05, 14)], soft);
    } else if (style === "antique"){
      /* a tall curved wooden headboard with finial posts */
      var amid = topPt(.5, 102);
      h += aD("M" + f1(A[0]) + " " + f1(A[1]) + " L" + f1(topPt(0, 56)[0]) +
              " " + f1(topPt(0, 56)[1]) + " Q" + f1(amid[0]) + " " + f1(amid[1]) +
              " " + f1(topPt(1, 56)[0]) + " " + f1(topPt(1, 56)[1]) +
              " L" + f1(B[0]) + " " + f1(B[1]) + "Z", wood);
      var amid2 = topPt(.5, 84);
      h += aD("M" + f1(A[0] + 16) + " " + f1(A[1] - 4) + " L" +
              f1(topPt(.09, 52)[0]) + " " + f1(topPt(.09, 52)[1]) + " Q" +
              f1(amid2[0]) + " " + f1(amid2[1]) + " " + f1(topPt(.91, 52)[0]) +
              " " + f1(topPt(.91, 52)[1]) + " L" + f1(B[0] - 16) + " " +
              f1(B[1] - 4) + "Z", soft);
      [0, 1].forEach(function(t){
        var p1 = topPt(t, 78), p2 = topPt(t, 0);
        h += line(f1(p1[0]), f1(p1[1]), f1(p2[0]), f1(p2[1]), wood, 11) +
             aC(f1(p1[0]), f1(p1[1] - 6), 9, wood);
      });
    } else if (style === "platform"){
      /* a low headboard, barely above the pillow */
      h += polyP([A,B,topPt(1,26),topPt(0,26)], wood);
      h += polyP([topPt(0,26),topPt(1,26),topPt(1,32),topPt(0,32)], wood2);
    } else if (shape === "nature"){
      /* an arched wooden headboard */
      var mid = topPt(.5, 88);
      h += aD("M" + f1(A[0]) + " " + f1(A[1]) + " L" + f1(topPt(0, 40)[0]) +
              " " + f1(topPt(0, 40)[1]) + " Q" + f1(mid[0]) + " " + f1(mid[1]) +
              " " + f1(topPt(1, 40)[0]) + " " + f1(topPt(1, 40)[1]) +
              " L" + f1(B[0]) + " " + f1(B[1]) + "Z", wood);
      var mid2 = topPt(.5, 72);
      h += aD("M" + f1(A[0] + 14) + " " + f1(A[1] - 4) + " L" +
              f1(topPt(.08, 38)[0]) + " " + f1(topPt(.08, 38)[1]) + " Q" +
              f1(mid2[0]) + " " + f1(mid2[1]) + " " + f1(topPt(.92, 38)[0]) +
              " " + f1(topPt(.92, 38)[1]) + " L" + f1(B[0] - 14) + " " +
              f1(B[1] - 4) + "Z", soft);
    } else if (shape === "food"){
      /* a slatted headboard, like a dining bench back */
      h += polyP([A, B, topPt(1, 58), topPt(0, 58)], soft);
      [.08, .28, .5, .72, .92].forEach(function(t){
        var p1 = topPt(t, 58), p2 = topPt(t, 0);
        h += line(f1(p1[0]), f1(p1[1]), f1(p2[0]), f1(p2[1]), wood, 10);
      });
      var r1 = topPt(0, 58), r2 = topPt(1, 58), r3 = topPt(0, 30), r4 = topPt(1, 30);
      h += line(f1(r1[0]), f1(r1[1]), f1(r2[0]), f1(r2[1]), wood, 12) +
           line(f1(r3[0]), f1(r3[1]), f1(r4[0]), f1(r4[1]), wood, 7);
    } else if (shape === "movement"){
      /* a low metal rail headboard */
      h += polyP([A, B, topPt(1, 34), topPt(0, 34)], soft);
      [34, 18].forEach(function(dy){
        var p1 = topPt(0, dy), p2 = topPt(1, dy);
        h += line(f1(p1[0]), f1(p1[1]), f1(p2[0]), f1(p2[1]), accent, 6);
      });
      [0, .25, .5, .75, 1].forEach(function(t){
        var p1 = topPt(t, 34), p2 = topPt(t, 0);
        h += line(f1(p1[0]), f1(p1[1]), f1(p2[0]), f1(p2[1]), accent, 5);
      });
    } else if (shape === "feelings"){
      /* a tall scalloped fabric headboard */
      h += polyP([A, B, topPt(1, 62), topPt(0, 62)], accent);
      for (var i = 0; i <= 8; i++){
        var p = topPt(i / 8, 62);
        h += aC(f1(p[0]), f1(p[1]), 17, accent);
      }
      h += polyP([topPt(.06, 4), topPt(.94, 4), topPt(.94, 48), topPt(.06, 48)], soft);
    } else if (shape === "making"){
      /* a pegboard headboard */
      h += polyP([A, B, topPt(1, 58), topPt(0, 58)], wood2);
      [.12, .3, .48, .66, .84].forEach(function(t){
        [14, 30, 46].forEach(function(dy){
          var p = topPt(t, dy);
          h += aC(f1(p[0]), f1(p[1]), 3, pattern);
        });
      });
      var q1 = topPt(0, 58), q2 = topPt(1, 58);
      h += line(f1(q1[0]), f1(q1[1]), f1(q2[0]), f1(q2[1]), wood, 9);
    } else if (shape === "other"){
      /* a cardboard headboard, tape across it */
      h += polyP([A, B, topPt(1, 52), topPt(0, 52)], wood2);
      var t1 = topPt(.12, 52), t2 = topPt(.88, 0);
      h += line(f1(t1[0]), f1(t1[1]), f1(t2[0]), f1(t2[1]),
                "#fdf8ec", 14, ' opacity=".65"');
      h += polyP([topPt(.38, 34), topPt(.62, 34), topPt(.62, 14), topPt(.38, 14)],
                 "#fdf8ec", ' opacity=".85"');
    } else {
      h += polyP([A,B,[B[0],B[1]-54],[A[0],A[1]-54]], wood);
      h += polyP([[A[0],A[1]-54],[B[0],B[1]-54],[B[0],B[1]-60],[A[0],A[1]-60]], wood2);
    }
    h += polyP([D,Cc,[Cc[0],Cc[1]+34],[D[0],D[1]+34]], "#e8eef2");         /* mattress front */
    h += polyP([B,Cc,[Cc[0],Cc[1]+34],[B[0],B[1]+34]], "#dfe8ee");         /* mattress side */
    h += polyP([[D[0],D[1]+22],[Cc[0],Cc[1]+22],[Cc[0],Cc[1]+34],[D[0],D[1]+34]], wood);
    h += polyP([[B[0],B[1]+22],[Cc[0],Cc[1]+22],[Cc[0],Cc[1]+34],[B[0],B[1]+34]],
               spec ? famMix("#cbb086", spec.wood, fam) : "#cbb086");
    h += polyP([A,B,Cc,D], "#ffffff");                                      /* white sheets */
    var s1 = P(.12,.55,39), s2 = P(.60,.55,39), s3 = P(.12,.68,39), s4 = P(.60,.68,39);
    h += line(s1[0],s1[1],s2[0],s2[1],"#e4efec",3.4) + line(s3[0],s3[1],s4[0],s4[1],"#eef5f2",3.4);
    /* the throw at the foot, in the family's colour and pattern */
    h += polyP([P(.12,.78,40),P(.60,.78,40),P(.60,1.0,40),P(.12,1.0,40)],
               accent, ' opacity="' + (shape ? .8 : .45) + '"');
    if (shape === "food" || shape === "making"){
      var cols = shape === "food" ? 6 : 4, rows = shape === "food" ? 3 : 2;
      var cellCols = [soft, accent, pattern, "#f2d492"];
      for (var ci = 0; ci < cols; ci++) for (var cj = 0; cj < rows; cj++){
        if (shape === "food" && (ci + cj) % 2) continue;
        var u0 = .12 + ci * .48 / cols, u1 = .12 + (ci + 1) * .48 / cols;
        var v0 = .78 + cj * .22 / rows, v1 = .78 + (cj + 1) * .22 / rows;
        h += polyP([P(u0,v0,41),P(u1,v0,41),P(u1,v1,41),P(u0,v1,41)],
                   shape === "food" ? "#ffffff" : cellCols[(ci + cj * 2) % 4],
                   ' opacity="' + (shape === "food" ? .55 : .7) + '"');
      }
    } else if (shape === "movement"){
      [.84, .90, .96].forEach(function(v){
        var p1 = P(.12, v, 41), p2 = P(.60, v, 41);
        h += line(f1(p1[0]), f1(p1[1]), f1(p2[0]), f1(p2[1]),
                  "#ffffff", 5, ' opacity=".8"');
      });
    } else if (shape === "nature" || shape === "feelings"){
      [.2, .32, .44, .54].forEach(function(u, i){
        [.84, .94].forEach(function(v, j){
          var p = P(u, v, 41);
          h += shape === "nature"
            ? aE(f1(p[0]), f1(p[1]), 13, 6, pattern, -35 + (i + j) * 18)
            : aC(f1(p[0]), f1(p[1]), 6, (i + j) % 2 ? "#ffffff" : soft);
        });
      });
    } else if (shape === "other"){
      var d1 = P(.12,.78,41), d2 = P(.60,1.0,41), d3 = P(.60,.78,41), d4 = P(.12,1.0,41);
      h += line(f1(d1[0]), f1(d1[1]), f1(d2[0]), f1(d2[1]), "#fdf8ec", 10, ' opacity=".6"') +
           line(f1(d3[0]), f1(d3[1]), f1(d4[0]), f1(d4[1]), "#fdf8ec", 10, ' opacity=".6"');
    }
    h += polyP([P(.16,.16,45),P(.56,.16,45),P(.56,.36,45),P(.16,.36,45)], soft,
               ' stroke="#dfe9e6" stroke-width="2"');                       /* pillow */
    h += polyP([P(.20,.20,46),P(.52,.20,46),P(.52,.32,46),P(.20,.32,46)],
               spec ? famMix("#f2f8f6", spec.soft, fam) : "#f2f8f6");
    return h;
  }

  /* long empty shelf unit along the left wall, in front of the
     single left window (window ends at v=.98, shelf starts at
     v=1.40) and clear of the bed (bed ends at v=1.02). Three
     wide open rows, nothing on them: flat boards with a clear
     front edge, so earned items can be placed on any row,
     four across. The dominant kind changes the shelf's
     material and construction — wooden, dish cabinet, locker,
     fabric, tool shelf or cardboard — and its taste variant
     changes the silhouette: square cubbies, a classic shelf
     with a flat cornice slab and straight posts, an open pipe
     frame, a low board whose top row sits on top of it, or a
     tall bookcase with an extra tier. No bowed posts, arched
     aprons or curved cornices in any variant. The boards items rest
     on stay at their heights and the rows stay open */
  function shelfUnit(tint){
    var fam = furnitureFamily(), spec = famSpec(fam);
    var shape = fam.shape ? fam.kind : null;
    var back = spec ? famMix("#f6ecd6", spec.soft, fam) : "#f6ecd6";
    var inner = spec ? famMix("#e7d3ab", spec.board, fam) : "#e7d3ab";
    var board = spec ? famMix("#f2dcb2", spec.board, fam) : "#f2dcb2";
    var edge = spec ? famMix("#d9b98c", spec.wood, fam) : "#d9b98c";
    var frame = edge;
    var side = spec ? famMix("#cda87a", spec.wood, fam) : "#cda87a";
    var cap = spec ? famMix("#ecd3a8", spec.board, fam) : "#ecd3a8";
    var accent = spec ? famMix("#c9b48c", spec.accent, fam) : "#c9b48c";
    var pattern = spec ? famMix("#c9b48c", spec.pattern, fam) : "#c9b48c";
    var style = furnitureStyle("shelf");
    /* the feelings shelf is a white cat-leg shelf and the
       nature shelf a wooden cat-leg shelf, as their basic
       design: when either kind clearly dominates, the
       taste hash does not refurnish it into a pipe frame,
       a low board or a tall bookcase, and the material is
       plainly white paint or plainly wood rather than a
       partial blend toward pink or green. Every other
       kind keeps its shelf exactly as before */
    var catlegBase = shape === "feelings" || shape === "nature";
    if (catlegBase) style = "catleg";
    if (shape === "feelings"){
      back = "#fff7f8"; inner = "#f4e3e7"; board = "#ffffff";
      edge = "#e3c9d1"; frame = "#f8eef0"; side = "#ecd9de";
      cap = "#ffffff"; accent = "#e8a7b8"; pattern = "#dcb3c2";
    } else if (shape === "nature"){
      back = "#e9d2a4"; inner = "#c99a63"; board = "#e0bd8d";
      edge = "#a97c50"; frame = "#b98a5a"; side = "#9a6f45";
      cap = "#e6c795"; accent = "#6f9e7c"; pattern = "#7aa883";
    }
    /* a pointed leaf in screen space, for the nature shelf's
       back pattern and its potted plants — a plain ellipse
       reads as an unexplained green oval */
    function leafShape(cx, cy, len, wid, ang, fill){
      var rad = ang * Math.PI / 180;
      var dx = Math.sin(rad), dy = -Math.cos(rad);
      var px = Math.cos(rad), py = Math.sin(rad);
      var bx = cx - dx * len / 2, by = cy - dy * len / 2;
      var tx = cx + dx * len / 2, ty = cy + dy * len / 2;
      return aD("M" + f1(bx) + " " + f1(by) +
        " Q" + f1(cx + px * wid) + " " + f1(cy + py * wid) +
        " " + f1(tx) + " " + f1(ty) +
        " Q" + f1(cx - px * wid) + " " + f1(cy - py * wid) +
        " " + f1(bx) + " " + f1(by) + "Z", fill);
    }
    var v0 = 1.40, v1 = 1.94, ub = .04, uf = .34;
    /* low ends just above the top board, so that row reads as
       sitting on top of a low board; tall gains a whole extra
       tier above the usual cap. The boards at 8/60/112 never
       move, so shelf items keep their places either way */
    var top = style === "low" ? 112 : style === "tall" ? 214 : 164;
    var capH = top + 10;
    var h = "";
    /* back panel and inner back end, kept pale so the empty
       rows read as open space. A pipe frame has no back
       panel and no side panels at all — boards and pipe
       uprights only — so nothing that needs a panel to sit
       on (back pattern, board shadows, locker vents,
       shipping labels, cap decoration) is drawn for it */
    if (style !== "pipe"){
    h += polyP([P(ub,v0,8),P(ub,v1,8),P(ub,v1,top),P(ub,v0,top)], back);
    h += polyP([P(uf,v0,0),P(ub,v0,0),P(ub,v0,capH),P(uf,v0,capH)], inner);
    /* the back panel's material pattern, pale enough that
       items placed on the rows stay clear of it. The making
       shelf's back stays plain: no dot grid */
    if (shape === "food"){
      for (var i = 0; i < 6; i++) for (var j = 0; j < 6; j++){
        if ((i + j) % 2) continue;
        var vv0 = v0 + i * .09, vv1 = vv0 + .09;
        var hh0 = 8 + j * 26, hh1 = hh0 + 26;
        h += polyP([P(ub,vv0,hh0),P(ub,vv1,hh0),P(ub,vv1,hh1),P(ub,vv0,hh1)],
                   accent, ' opacity=".16"');
      }
      /* plates resting against the back of the top row */
      if (top > 140) [1.52, 1.67, 1.82].forEach(function(v){
        var p = P(ub, v, 140);
        h += aC(f1(p[0]), f1(p[1]), 17, "#fdf8ec") +
             aC(f1(p[0]), f1(p[1]), 10, accent);
      });
    } else if (shape === "feelings"){
      for (var k = 0; k < 9; k++){
        if (k % 2) continue;
        var fv0 = v0 + k * .06, fv1 = fv0 + .06;
        h += polyP([P(ub,fv0,8),P(ub,fv1,8),P(ub,fv1,top),P(ub,fv0,top)],
                   accent, ' opacity=".22"');
      }
    } else if (shape === "nature"){
      [[1.5, 140], [1.66, 92], [1.82, 138], [1.58, 40], [1.86, 44]]
        .filter(function(q){ return q[1] < top - 6; })
        .forEach(function(q, i){
        var p = P(ub, q[0], q[1]);
        h += leafShape(p[0], p[1], 36, 9, -50 + i * 24, pattern);
      });
    } else if (shape === "other"){
      var x1 = P(ub, 1.44, top - 8), x2 = P(ub, 1.90, 16);
      var x3 = P(ub, 1.90, top - 8), x4 = P(ub, 1.44, 16);
      h += line(f1(x1[0]), f1(x1[1]), f1(x2[0]), f1(x2[1]), "#fdf8ec", 13, ' opacity=".5"') +
           line(f1(x3[0]), f1(x3[1]), f1(x4[0]), f1(x4[1]), "#fdf8ec", 13, ' opacity=".5"');
    } else if (shape === "movement"){
      [44, 96, 148].filter(function(hh){ return hh < top - 6; })
        .forEach(function(hh){
        var p1 = P(ub, v0 + .04, hh), p2 = P(ub, v1 - .04, hh);
        h += line(f1(p1[0]), f1(p1[1]), f1(p2[0]), f1(p2[1]),
                  accent, 4, ' opacity=".45"');
      });
    }
    /* soft shadow each board casts on the back panel */
    (style === "tall" ? [60,112,164,top] : [60,112,top]).forEach(function(bh){
      h += polyP([P(ub,v0,bh-11),P(ub,v1,bh-11),P(ub,v1,bh),P(ub,v0,bh)],
                 "#8a6f4d", ' opacity=".10"');
    });
    }
    /* the flat boards themselves: pale top surface you can put
       things on, with a slightly deeper front edge */
    var boardHs = style === "tall" ? [8,60,112,164] : [8,60,112];
    var edgeT = style === "pipe" ? 4 : 7;
    boardHs.forEach(function(bh){
      h += polyP([P(ub,v0,bh),P(ub,v1,bh),P(uf,v1,bh),P(uf,v0,bh)], board);
      h += polyP([P(uf,v0,bh-edgeT),P(uf,v1,bh-edgeT),
                  P(uf,v1,bh),P(uf,v0,bh)],
                 style === "pipe" ? accent : edge);
      if (shape === "feelings" && !catlegBase && bh > 8){
        /* a straight fabric band hanging from each board's
           front edge, attached to it in every style */
        h += polyP([P(uf,v0,bh-edgeT-5),P(uf,v1,bh-edgeT-5),
                    P(uf,v1,bh-edgeT),P(uf,v0,bh-edgeT)], edge,
                   ' opacity=".55"');
      } else if (shape === "making"){
        /* coloured bin labels on the board fronts, no taller
           than the front edge they sit on */
        [1.48, 1.63, 1.78].forEach(function(v, i){
          h += polyP([P(uf,v,bh),P(uf,v+.09,bh),
                      P(uf,v+.09,bh-edgeT),P(uf,v,bh-edgeT)],
                     [accent, "#f2d492", pattern][i % 3]);
        });
      }
    });
    /* vertical divisions: cabinet mullions, locker doors,
       wooden posts or a cardboard seam */
    var dividers = style === "pipe" || style === "low" ? []
      : style === "square" || style === "tall" ? [1.58, 1.76]
      : ({ nature:[1.58, 1.76], food:[1.58, 1.76],
           movement:[1.58, 1.76], making:[1.67], other:[1.67] }[shape] || []);
    dividers.forEach(function(v){
      h += polyP([P(uf,v,8),P(uf,v+.028,8),P(uf,v+.028,top),P(uf,v,top)],
                 shape === "other" ? "#fdf8ec" : frame,
                 shape === "other" ? ' opacity=".7"' : "");
    });
    if (shape === "movement" && style !== "pipe"){
      /* locker handles on the front frame and vents on the
         side panel; a pipe frame has neither to hang them on */
      if (top > 120) [1.50, 1.68, 1.86].forEach(function(v){
        var p1 = P(uf + .012, v, 104), p2 = P(uf + .012, v, 78);
        h += line(f1(p1[0]), f1(p1[1]), f1(p2[0]), f1(p2[1]), accent, 5);
      });
      [132, 120, 108].filter(function(hh){ return hh < top - 6; })
        .forEach(function(hh){
        var p1 = P(.10, v1 + .04, hh), p2 = P(.28, v1 + .04, hh);
        h += line(f1(p1[0]), f1(p1[1]), f1(p2[0]), f1(p2[1]),
                  accent, 4, ' opacity=".6"');
      });
    } else if (shape === "other" && style !== "pipe"){
      /* shipping labels on the front frame */
      h += polyP([P(uf,1.46,96),P(uf,1.56,96),P(uf,1.56,72),P(uf,1.46,72)],
                 "#fdf8ec", ' opacity=".9"') +
           (top > 160
             ? polyP([P(uf,1.74,150),P(uf,1.84,150),P(uf,1.84,128),P(uf,1.74,128)],
                     "#fdf8ec", ' opacity=".9"') : "");
    }
    if (style === "pipe"){
      /* an open pipe frame: an upright at each of the four
         corners, rails along the front and both ends at
         every board so each board visibly rests on the
         frame, a closed rectangle of rails at the top, a
         cross brace on the near end, and no solid panels
         anywhere — no back, no sides */
      var pipeC = accent;
      [[uf,v0],[uf,v1],[ub,v1],[ub,v0]].forEach(function(q){
        var a = P(q[0], q[1], capH), b = P(q[0], q[1], 0);
        h += line(f1(a[0]), f1(a[1]), f1(b[0]), f1(b[1]), pipeC, 7);
        h += aC(f1(b[0]), f1(b[1]), 6, pipeC);
      });
      boardHs.concat([top]).forEach(function(bh){
        var a = P(uf, v0, bh), b = P(uf, v1, bh);
        h += line(f1(a[0]), f1(a[1]), f1(b[0]), f1(b[1]), pipeC, 6);
        [v0, v1].forEach(function(v){
          var c = P(uf, v, bh), d = P(ub, v, bh);
          h += line(f1(c[0]), f1(c[1]), f1(d[0]), f1(d[1]), pipeC, 6);
        });
      });
      var t1 = P(uf, v0, capH), t2 = P(uf, v1, capH);
      var t3 = P(ub, v1, capH), t4 = P(ub, v0, capH);
      h += line(f1(t1[0]), f1(t1[1]), f1(t2[0]), f1(t2[1]), pipeC, 7) +
           line(f1(t2[0]), f1(t2[1]), f1(t3[0]), f1(t3[1]), pipeC, 7) +
           line(f1(t3[0]), f1(t3[1]), f1(t4[0]), f1(t4[1]), pipeC, 7) +
           line(f1(t4[0]), f1(t4[1]), f1(t1[0]), f1(t1[1]), pipeC, 7);
      var x1 = P(uf, v1, 10), x2 = P(ub, v1, top - 6);
      var x3 = P(ub, v1, 10), x4 = P(uf, v1, top - 6);
      h += line(f1(x1[0]), f1(x1[1]), f1(x2[0]), f1(x2[1]), pipeC, 5) +
           line(f1(x3[0]), f1(x3[1]), f1(x4[0]), f1(x4[1]), pipeC, 5);
    } else {
      h += polyP([P(uf,v0-.04,0),P(uf,v0,0),P(uf,v0,top),P(uf,v0-.04,top)], frame);
      h += polyP([P(uf,v1,0),P(uf,v1+.04,0),P(uf,v1+.04,top),P(uf,v1,top)], frame);
      h += polyP([P(uf,v0-.04,0),P(uf,v1+.04,0),P(uf,v1+.04,8),P(uf,v0-.04,8)], frame);
      h += polyP([P(uf,v0-.04,top),P(uf,v1+.04,top),P(uf,v1+.04,capH),P(uf,v0-.04,capH)], frame);
      h += polyP([P(uf,v1+.04,0),P(ub,v1+.04,0),P(ub,v1+.04,capH),P(uf,v1+.04,capH)], side);
      h += polyP([P(uf,v0-.04,capH),P(uf,v1+.04,capH),P(ub,v1+.04,capH),P(ub,v0-.04,capH)], cap);
      if (style === "catleg"){
        /* a cat-leg shelf, kept straight: a flat cornice slab
           overhanging a little, straight front posts, and
           small straight feet — each foot a plain tapered
           member standing a little proud of the front face
           with a small flat pad at the floor, the near one
           wrapping the corner onto the side face. A quiet
           shadowed recess between the feet lifts the body
           off the floor so the legs read as legs. No bowed
           posts, no ball finials, no curved cornice, no
           mystery curve anywhere */
        h += polyP([P(uf + .03,v0-.06,capH),P(uf + .03,v1+.06,capH),
                    P(ub,v1+.06,capH),P(ub,v0-.06,capH)], cap);
        h += polyP([P(uf + .03,v0-.06,capH-8),P(uf + .03,v1+.06,capH-8),
                    P(uf + .03,v1+.06,capH),P(uf + .03,v0-.06,capH)], edge);
        /* shadowed recess under the bottom board, between
           the feet */
        h += polyP([P(uf + .012,v0+.015,0),P(uf + .012,v1-.015,0),
                    P(uf + .012,v1-.015,15),P(uf + .012,v0+.015,15)],
                   "#6b543c", ' opacity=".28"');
        h += polyP([P(uf,v1+.045,0),P(ub,v1+.045,0),
                    P(ub,v1+.045,15),P(uf,v1+.045,15)],
                   "#6b543c", ' opacity=".20"');
        /* the two front feet: straight tapered members with
           a small pad foot, in the shelf's own material —
           white paint for feelings, wood for nature */
        [v0 - .01, v1 + .01].forEach(function(v){
          h += polyP([P(uf + .045,v-.032,24),P(uf + .045,v+.032,24),
                      P(uf + .045,v+.024,6),P(uf + .045,v-.024,6)], frame);
          h += polyP([P(uf + .05,v-.04,6),P(uf + .05,v+.04,6),
                      P(uf + .05,v+.04,0),P(uf + .05,v-.04,0)], edge);
        });
        /* the near foot's side face, same straight member
           and pad seen from the end of the shelf */
        h += polyP([P(uf - .01,v1+.05,24),P(uf + .045,v1+.05,24),
                    P(uf + .04,v1+.05,6),P(uf,v1+.05,6)], side);
        h += polyP([P(uf - .02,v1+.055,6),P(uf + .05,v1+.055,6),
                    P(uf + .05,v1+.055,0),P(uf - .02,v1+.055,0)], edge);
      } else if (style === "low"){
        /* a wide slab overhanging the front, reading as the
           top of a low board */
        h += polyP([P(uf + .07,v0-.05,capH),P(uf + .07,v1+.05,capH),
                    P(ub,v1+.05,capH),P(ub,v0-.05,capH)], cap);
        h += polyP([P(uf + .07,v0-.05,capH-9),P(uf + .07,v1+.05,capH-9),
                    P(uf + .07,v1+.05,capH),P(uf + .07,v0-.05,capH)], edge);
      } else if (style === "tall"){
        /* a crown moulding on the tall bookcase */
        h += polyP([P(uf + .03,v0-.06,capH),P(uf + .03,v1+.06,capH),
                    P(ub,v1+.06,capH),P(ub,v0-.06,capH)], cap);
        h += polyP([P(uf + .03,v0-.06,capH-8),P(uf + .03,v1+.06,capH-8),
                    P(uf + .03,v1+.06,capH),P(uf + .03,v0-.06,capH)], edge);
      }
    }
    /* cap decoration only where there is a cap slab to rest
       on; a pipe frame's top is open rails, nothing floats */
    if (shape === "nature" && style !== "pipe"){
      /* three small potted plants standing on the cap slab —
         a terracotta pot with a rim and soil, stems, and
         pointed leaves, so they read as plants at a glance
         (flat green ovals lying on the cap did not) */
      [1.50, 1.67, 1.84].forEach(function(v, i){
        var p = P(.19, v, capH), x = p[0], y = p[1];
        var tall = [34, 42, 36][i];
        var pot = ["#c98a6b", "#b97a5e", "#cf9678"][i];
        var rim = ["#b97a5e", "#a96c52", "#bf8567"][i];
        /* stems and leaves first, pot over their bases */
        [-52, -26, 0, 26, 52].forEach(function(ang, j){
          var rad = ang * Math.PI / 180;
          var len = tall - Math.abs(ang) * .22;
          var cx = x + Math.sin(rad) * len * .62;
          var cy = y - 18 - Math.cos(rad) * len * .62;
          h += aL("M" + f1(x) + " " + f1(y - 17) +
                  " L" + f1(cx) + " " + f1(cy), "#6f9e7c", 3);
          h += leafShape(cx, cy, len * .78, 6.5, ang,
                         j % 2 ? "#93bd97" : pattern);
        });
        if (i === 1) h += aC(f1(x), f1(y - 18 - tall), 5, "#f2d492");
        h += aD("M" + f1(x - 13) + " " + f1(y - 15) +
                " L" + f1(x + 13) + " " + f1(y - 15) +
                " L" + f1(x + 9) + " " + f1(y) +
                " L" + f1(x - 9) + " " + f1(y) + "Z", pot);
        h += aR(f1(x - 15), f1(y - 20), 30, 6, 3, rim);
        h += aE(f1(x), f1(y - 20), 12, 3.4, "#8a6f4d");
      });
    } else if (shape === "feelings" && !catlegBase && style !== "pipe"){
      /* a straight fabric band across the cap front */
      h += polyP([P(uf,v0,capH-8),P(uf,v1,capH-8),
                  P(uf,v1,capH),P(uf,v0,capH)], edge,
                 ' opacity=".55"');
    } else if (shape === "other" && style !== "pipe"){
      var tp1 = P(.19, v0, capH + 1), tp2 = P(.19, v1, capH + 1);
      h += line(f1(tp1[0]), f1(tp1[1]), f1(tp2[0]), f1(tp2[1]),
                "#fdf8ec", 11, ' opacity=".65"');
    }
    return h;
  }

  /* desk with legs and a drawer unit under the right window,
     and a chair tucked in front. The dominant kind changes
     the desk's material and the chair's back — dining, metal,
     soft, workbench stool or cardboard — and its taste
     variant rebuilds it antique (straight tapered legs, a
     straight apron, a ladder chair back), rugged (thick
     slab, chunky legs and stretchers) or simple (thin
     straight legs, flat drawer), while the top stays flat
     at its height and place in every variant */
  function deskUnit(tint){
    var fam = furnitureFamily(), spec = famSpec(fam);
    var shape = fam.shape ? fam.kind : null;
    var legC = spec ? famMix("#c9a877", spec.wood, fam) : "#c9a877";
    var drawerSide = spec ? famMix("#d8ba8e", spec.wood, fam) : "#d8ba8e";
    var drawerFront = spec ? famMix("#e6cda2", spec.board, fam) : "#e6cda2";
    var edgeSide = spec ? famMix("#d3af7d", spec.wood, fam) : "#d3af7d";
    var edgeFront = spec ? famMix("#dcbd8f", spec.board, fam) : "#dcbd8f";
    var topC = spec ? famMix("#f0d9ae", spec.board, fam) : "#f0d9ae";
    var accent = spec ? famMix("#c9a877", spec.accent, fam) : "#c9a877";
    var soft = spec ? famMix("#ffffff", spec.soft, fam) : "#ffffff";
    var pattern = spec ? famMix("#c9a877", spec.pattern, fam) : "#c9a877";
    var style = furnitureStyle("desk");
    var h = "";
    var legW = style === "rugged" ? 17 : style === "simple" ? 6
      : shape === "movement" ? 6 : shape === "nature" || shape === "making" ? 11 : 9;
    function leg(u,v,top){
      var a = P(u,v,top), b = P(u,v,0);
      /* straight legs in every variant, antique included */
      return line(f1(a[0]),f1(a[1]),f1(b[0]),f1(b[1]),
                  shape === "movement" ? accent : legC,
                  style === "antique" ? 11 : legW);
    }
    h += leg(1.42,.10,54) + leg(1.86,.10,54) + leg(1.42,.38,54) + leg(1.86,.38,54);
    if (style === "rugged"){
      /* stretchers between the chunky legs */
      [[1.42,.38,1.86,.38],[1.86,.10,1.86,.38]].forEach(function(q){
        var a = P(q[0], q[1], 14), b = P(q[2], q[3], 14);
        h += line(f1(a[0]), f1(a[1]), f1(b[0]), f1(b[1]), legC, 11);
      });
    }
    h += polyP([P(1.88,.40,52),P(1.88,.10,52),P(1.88,.10,16),P(1.88,.40,16)], drawerSide);
    h += polyP([P(1.60,.40,52),P(1.88,.40,52),P(1.88,.40,16),P(1.60,.40,16)], drawerFront);
    if (shape === "movement"){
      /* a locker door instead of drawers */
      [44, 38, 32].forEach(function(kh){
        var p1 = P(1.66,.40,kh), p2 = P(1.82,.40,kh);
        h += line(f1(p1[0]), f1(p1[1]), f1(p2[0]), f1(p2[1]), accent, 4);
      });
      var hp1 = P(1.84,.40,28), hp2 = P(1.84,.40,18);
      h += line(f1(hp1[0]), f1(hp1[1]), f1(hp2[0]), f1(hp2[1]), accent, 5);
    } else if (shape === "other"){
      h += polyP([P(1.66,.40,44),P(1.82,.40,44),P(1.82,.40,26),P(1.66,.40,26)],
                 "#fdf8ec", ' opacity=".9"');
    } else if (shape === "food"){
      /* a cabinet door with a round knob */
      h += polyP([P(1.64,.40,48),P(1.84,.40,48),P(1.84,.40,20),P(1.64,.40,20)], soft);
      var kp = P(1.80,.40,34);
      h += aC(f1(kp[0]), f1(kp[1]), 4.5, accent);
    } else {
      var d1 = P(1.60,.40,34), d2 = P(1.88,.40,34);
      h += line(f1(d1[0]),f1(d1[1]),f1(d2[0]),f1(d2[1]),legC,3);
      if (shape === "making"){
        var d3 = P(1.60,.40,25), d4 = P(1.88,.40,25);
        var d5 = P(1.60,.40,43), d6 = P(1.88,.40,43);
        h += line(f1(d3[0]), f1(d3[1]), f1(d4[0]), f1(d4[1]), legC, 3) +
             line(f1(d5[0]), f1(d5[1]), f1(d6[0]), f1(d6[1]), legC, 3);
      }
      [43,25].forEach(function(kh){
        var k = P(1.74,.40,kh);
        h += '<circle cx="' + f1(k[0]) + '" cy="' + f1(k[1]) + '" r="3.4" fill="' +
             (shape ? accent : "#b5906a") + '"/>';
      });
      if (shape === "feelings"){
        var hk = P(1.74,.40,34);
        h += aC(f1(hk[0] - 4), f1(hk[1] - 3), 5, accent) +
             aC(f1(hk[0] + 4), f1(hk[1] - 3), 5, accent) +
             aD("M" + f1(hk[0] - 8) + " " + f1(hk[1] - 1) + " L" + f1(hk[0] + 8) +
                " " + f1(hk[1] - 1) + " L" + f1(hk[0]) + " " + f1(hk[1] + 9) + "Z", accent);
      }
    }
    if (style === "simple"){
      /* one flat drawer face, a slim pull, nothing else */
      h += polyP([P(1.62,.405,50),P(1.86,.405,50),P(1.86,.405,18),P(1.62,.405,18)], soft);
      var sp1 = P(1.70,.41,44), sp2 = P(1.78,.41,44);
      h += line(f1(sp1[0]), f1(sp1[1]), f1(sp2[0]), f1(sp2[1]), accent, 4);
    } else if (style === "antique"){
      /* a framed drawer panel with a drop knob */
      h += polyP([P(1.63,.405,49),P(1.85,.405,49),P(1.85,.405,19),P(1.63,.405,19)], soft);
      h += polyP([P(1.67,.41,45),P(1.81,.41,45),P(1.81,.41,23),P(1.67,.41,23)], drawerFront);
      var ak = P(1.74,.415,38);
      h += aC(f1(ak[0]), f1(ak[1]), 5, accent) +
           aC(f1(ak[0]), f1(ak[1] + 9), 4, accent);
    } else if (style === "rugged"){
      /* plank lines across the drawer front */
      [28, 40].forEach(function(kh){
        var a = P(1.60,.405,kh), b = P(1.88,.405,kh);
        h += line(f1(a[0]), f1(a[1]), f1(b[0]), f1(b[1]), legC, 4);
      });
    }
    var edgeLow = style === "rugged" ? 40 : style === "simple" ? 56
      : shape === "making" ? 44 : 52;
    h += polyP([P(1.92,.44,edgeLow),P(1.92,.04,edgeLow),P(1.92,.04,62),P(1.92,.44,62)], edgeSide);
    h += polyP([P(1.36,.44,edgeLow),P(1.92,.44,edgeLow),P(1.92,.44,62),P(1.36,.44,62)], edgeFront);
    h += polyP([P(1.36,.04,62),P(1.92,.04,62),P(1.92,.44,62),P(1.36,.44,62)], topC);
    if (shape === "food"){
      /* one flat cloth over the front of the top, a single
         plain colour surface with a paler inset */
      h += polyP([P(1.36,.28,63),P(1.92,.28,63),P(1.92,.44,63),P(1.36,.44,63)],
                 accent, ' opacity=".45"');
      h += polyP([P(1.42,.31,63),P(1.86,.31,63),P(1.86,.41,63),P(1.42,.41,63)],
                 soft, ' opacity=".55"');
    } else if (shape === "movement"){
      h += polyP([P(1.36,.04,63),P(1.92,.04,63),P(1.92,.44,63),P(1.36,.44,63)],
                 accent, ' opacity=".28"');
    } else if (shape === "making"){
      /* a low pegboard rail along the back of the workbench */
      h += polyP([P(1.38,.045,62),P(1.90,.045,62),P(1.90,.045,92),P(1.38,.045,92)], soft);
      for (var pu = 1.44; pu < 1.90; pu += .07)
        [70, 82].forEach(function(ph){
          var pp = P(pu, .045, ph);
          h += aC(f1(pp[0]), f1(pp[1]), 2.6, pattern);
        });
      var rp1 = P(1.38,.045,92), rp2 = P(1.90,.045,92);
      h += line(f1(rp1[0]), f1(rp1[1]), f1(rp2[0]), f1(rp2[1]), legC, 7);
    } else if (shape === "feelings"){
      /* a straight fabric band along the front edge */
      h += polyP([P(1.36,.44,50),P(1.92,.44,50),
                  P(1.92,.44,56),P(1.36,.44,56)], accent,
                 ' opacity=".55"');
    } else if (shape === "other"){
      /* one flat tape strip across the top */
      h += polyP([P(1.60,.04,63),P(1.68,.04,63),
                  P(1.68,.44,63),P(1.60,.44,63)], "#fdf8ec",
                 ' opacity=".6"');
    }
    /* nature keeps the plain flat top: no wavy live edge */
    if (style === "antique"){
      /* a straight apron band under the front edge; the top
         itself stays one flat colour surface, rugged too */
      h += polyP([P(1.38,.45,45),P(1.90,.45,45),
                  P(1.90,.45,52),P(1.38,.45,52)], legC);
    }
    function chairLeg(u,v){
      var a = P(u,v,28), b = P(u,v,0);
      return line(f1(a[0]),f1(a[1]),f1(b[0]),f1(b[1]),
                  shape === "movement" ? accent : legC,
                  style === "rugged" ? 12 : style === "simple" ? 5
                    : style === "antique" ? 8 : 7);
    }
    h += chairLeg(1.57,.57) + chairLeg(1.76,.57) + chairLeg(1.57,.73) + chairLeg(1.76,.73);
    if (shape === "movement"){
      /* folding-chair cross braces */
      var c1 = P(1.57,.73,26), c2 = P(1.76,.73,2);
      var c3 = P(1.76,.73,26), c4 = P(1.57,.73,2);
      h += line(f1(c1[0]), f1(c1[1]), f1(c2[0]), f1(c2[1]), accent, 4) +
           line(f1(c3[0]), f1(c3[1]), f1(c4[0]), f1(c4[1]), accent, 4);
    }
    /* the seat, cushioned in the family's colour */
    var seatSide = spec ? famMix("#d3af7d", spec.wood, fam) : "#d3af7d";
    var seatFront = spec ? famMix("#dcbd8f", spec.board, fam) : "#dcbd8f";
    var seatTop = shape ? accent : "#f0d9ae";
    if (shape === "making"){
      /* a round work stool instead of a chair */
      var sc = P(1.665,.65,33);
      h += aE(f1(sc[0]), f1(sc[1] + 7), 38, 19, seatSide, 24) +
           aE(f1(sc[0]), f1(sc[1]), 38, 19, seatTop, 24);
      return h;
    }
    h += polyP([P(1.79,.76,24),P(1.79,.54,24),P(1.79,.54,32),P(1.79,.76,32)], seatSide);
    h += polyP([P(1.54,.76,24),P(1.79,.76,24),P(1.79,.76,32),P(1.54,.76,32)], seatFront);
    h += polyP([P(1.54,.54,32),P(1.79,.54,32),P(1.79,.76,32),P(1.54,.76,32)],
               shape ? seatTop : "#f0d9ae");
    /* the chair back: a plain board, slats, a lattice or a
       flat cushion panel in every family and taste — never
       an oval or round panel, with or without a centre dot,
       which read as an eye. Straight posts and flat colour
       surfaces only */
    function backPost(u){
      var a = P(u,.76,80), b = P(u,.76,24);
      return line(f1(a[0]),f1(a[1]),f1(b[0]),f1(b[1]),
                  shape === "movement" ? accent : legC, 7);
    }
    function backPanel(u0,u1,h0,h1,fill,extra){
      return polyP([P(u0,.76,h0),P(u1,.76,h0),
                    P(u1,.76,h1),P(u0,.76,h1)], fill, extra);
    }
    if (style === "antique"){
      /* a ladder back: two straight rails, the top one with
         a flat inset panel */
      h += backPost(1.56) + backPost(1.77);
      h += backPanel(1.54,1.79,68,80,drawerFront);
      h += backPanel(1.585,1.745,71,77,soft);
      h += backPanel(1.54,1.79,50,58,seatFront);
    } else if (style === "simple" && !shape){
      h += backPost(1.56) + backPost(1.77);
      h += backPanel(1.54,1.79,70,78,drawerFront);
    } else if (shape === "nature"){
      /* a slatted wooden back: top and mid rails with three
         straight vertical slats between them */
      h += backPost(1.56) + backPost(1.77);
      h += backPanel(1.54,1.79,70,80,legC);
      h += backPanel(1.54,1.79,44,50,legC);
      [1.595,1.645,1.695].forEach(function(u){
        h += backPanel(u,u+.028,50,70,accent);
      });
    } else if (shape === "food"){
      /* one flat cushion panel with a paler inset */
      h += backPost(1.56) + backPost(1.77);
      h += backPanel(1.545,1.785,46,79,accent);
      h += backPanel(1.575,1.755,52,73,soft);
    } else if (shape === "feelings"){
      /* two stacked flat cushion panels with a plain gap */
      h += backPost(1.56) + backPost(1.77);
      h += backPanel(1.545,1.785,64,79,accent);
      h += backPanel(1.575,1.755,67,76,soft);
      h += backPanel(1.545,1.785,46,61,accent);
      h += backPanel(1.575,1.755,49,58,soft);
    } else if (shape === "other"){
      /* a flat cardboard panel with one tape strip */
      h += backPanel(1.54,1.79,44,80,seatFront);
      h += backPanel(1.645,1.685,44,80,"#fdf8ec",' opacity=".6"');
    } else {
      h += backPost(1.56) + backPost(1.77);
      if (shape === "movement"){
        /* a folding-chair lattice */
        var x1 = P(1.56,.76,78), x2 = P(1.77,.76,46);
        var x3 = P(1.77,.76,78), x4 = P(1.56,.76,46);
        h += line(f1(x1[0]), f1(x1[1]), f1(x2[0]), f1(x2[1]), accent, 5) +
             line(f1(x3[0]), f1(x3[1]), f1(x4[0]), f1(x4[1]), accent, 5);
        h += backPanel(1.54,1.79,74,80,accent);
      } else {
        h += backPanel(1.54,1.79,68,80,drawerFront);
        h += backPanel(1.54,1.79,48,57,seatFront);
      }
    }
    return h;
  }

  /* wide rug under the foreground sofa and low table, there
     from the start. The dominant kind changes its colours and
     its taste variant the pattern — a bordered carpet, round,
     striped, checked or shaggy with a scalloped edge — inside
     the same footprint */
  function rug(tint){
    var fam = furnitureFamily(), spec = famSpec(fam);
    var shape = fam.shape ? fam.kind : null;
    var accent = spec ? famMix(tint, spec.accent, fam) : tint;
    var soft = spec ? famMix("#ffffff", spec.soft, fam) : "#ffffff";
    var pattern = spec ? famMix(tint, spec.pattern, fam) : tint;
    var board = spec ? famMix("#ecd9b4", spec.board, fam) : "#ecd9b4";
    var style = furnitureStyle("rug");
    if (style === "round"){
      var hr = isoEllipse(1.68, 2.0, .54, .54, 2, accent, ' opacity=".55"');
      hr += isoEllipse(1.68, 2.0, .44, .44, 3, soft, ' opacity=".85"');
      hr += isoEllipse(1.68, 2.0, .32, .32, 3, pattern, ' opacity=".45"');
      for (var ri = 0; ri < 12; ri++){
        var ra = ri / 12 * Math.PI * 2;
        var rp = P(1.68 + .49 * Math.cos(ra), 2.0 + .49 * Math.sin(ra), 3);
        hr += aC(f1(rp[0]), f1(rp[1]), 6, ri % 2 ? "#ffffff" : accent);
      }
      return hr;
    }
    if (style){
      var hs = polyP([P(1.14,1.46,2),P(2.22,1.46,2),P(2.22,2.54,2),P(1.14,2.54,2)],
                     soft, ' opacity=".9"');
      if (style === "border"){
        /* a carpet border with diamond motifs */
        hs += polyP([P(1.22,1.54,3),P(2.14,1.54,3),P(2.14,2.46,3),P(1.22,2.46,3)],
                    accent, ' opacity=".5"');
        hs += polyP([P(1.34,1.66,3),P(2.02,1.66,3),P(2.02,2.34,3),P(1.34,2.34,3)],
                    soft, ' opacity=".9"');
        [[1.68,1.86],[1.48,2.0],[1.88,2.0],[1.68,2.14]].forEach(function(q){
          var c = P(q[0], q[1], 4);
          hs += aD("M" + f1(c[0]) + " " + f1(c[1] - 16) + " L" + f1(c[0] + 26) +
                   " " + f1(c[1]) + " L" + f1(c[0]) + " " + f1(c[1] + 16) +
                   " L" + f1(c[0] - 26) + " " + f1(c[1]) + "Z", pattern);
        });
      } else if (style === "stripe"){
        for (var si = 0; si < 6; si++){
          var su0 = 1.14 + si * .18;
          hs += polyP([P(su0,1.46,3),P(su0+.09,1.46,3),P(su0+.09,2.54,3),P(su0,2.54,3)],
                      si % 2 ? pattern : accent, ' opacity=".55"');
        }
      } else if (style === "check"){
        for (var ci2 = 0; ci2 < 6; ci2++) for (var cj2 = 0; cj2 < 6; cj2++){
          if ((ci2 + cj2) % 2) continue;
          var cu0 = 1.14 + ci2 * .18, cv0 = 1.46 + cj2 * .18;
          hs += polyP([P(cu0,cv0,3),P(cu0+.18,cv0,3),P(cu0+.18,cv0+.18,3),P(cu0,cv0+.18,3)],
                      accent, ' opacity=".55"');
        }
      } else if (style === "shag"){
        hs += polyP([P(1.24,1.56,3),P(2.12,1.56,3),P(2.12,2.44,3),P(1.24,2.44,3)],
                    accent, ' opacity=".4"');
        /* a scalloped fluffy edge all the way round */
        for (var ei = 0; ei <= 10; ei++){
          [1.46, 2.54].forEach(function(v){
            var ep = P(1.14 + ei * .108, v, 3);
            hs += aC(f1(ep[0]), f1(ep[1]), 13, soft);
          });
          [1.14, 2.22].forEach(function(u){
            var ep2 = P(u, 1.46 + ei * .108, 3);
            hs += aC(f1(ep2[0]), f1(ep2[1]), 13, soft);
          });
        }
        for (var di = 0; di < 14; di++){
          var dp = P(1.3 + (di % 5) * .19, 1.66 + Math.floor(di / 5) * .3, 4);
          hs += aC(f1(dp[0]), f1(dp[1]), 7, "#ffffff");
        }
      }
      return hs;
    }
    if (!shape){
      var h = polyP([P(1.14,1.46,2),P(2.22,1.46,2),P(2.22,2.54,2),P(1.14,2.54,2)],
                    accent, ' opacity=".30"');
      h += polyP([P(1.24,1.56,3),P(2.12,1.56,3),P(2.12,2.44,3),P(1.24,2.44,3)],
                 "#ffffff", ' opacity=".32"');
      return h;
    }
    if (shape === "nature" || shape === "feelings"){
      /* a round rug, concentric rings */
      var h2 = isoEllipse(1.68, 2.0, .54, .54, 2, accent, ' opacity=".55"');
      h2 += isoEllipse(1.68, 2.0, .44, .44, 3, soft, ' opacity=".8"');
      h2 += isoEllipse(1.68, 2.0, .33, .33, 3, pattern, ' opacity=".45"');
      for (var i = 0; i < 12; i++){
        var a = i / 12 * Math.PI * 2;
        var p = P(1.68 + .49 * Math.cos(a), 2.0 + .49 * Math.sin(a), 3);
        h2 += shape === "nature"
          ? aE(f1(p[0]), f1(p[1]), 13, 6, pattern, i * 30)
          : aC(f1(p[0]), f1(p[1]), 6, i % 2 ? "#ffffff" : accent);
      }
      return h2;
    }
    var base = polyP([P(1.14,1.46,2),P(2.22,1.46,2),P(2.22,2.54,2),P(1.14,2.54,2)],
                     shape === "other" ? board : soft, ' opacity=".85"');
    if (shape === "food"){
      for (var ci = 0; ci < 6; ci++) for (var cj = 0; cj < 6; cj++){
        if ((ci + cj) % 2) continue;
        var u0 = 1.14 + ci * .18, v0 = 1.46 + cj * .18;
        base += polyP([P(u0,v0,3),P(u0+.18,v0,3),P(u0+.18,v0+.18,3),P(u0,v0+.18,3)],
                      accent, ' opacity=".55"');
      }
    } else if (shape === "movement"){
      base += polyP([P(1.24,1.56,3),P(2.12,1.56,3),P(2.12,2.44,3),P(1.24,2.44,3)],
                    "#ffffff", ' opacity=".55"');
      var route = [[1.28,2.34],[1.48,2.12],[1.62,2.24],[1.84,1.92],[2.04,2.04]];
      var d = route.map(function(q, i){
        var p = P(q[0], q[1], 4);
        return (i ? "L" : "M") + f1(p[0]) + " " + f1(p[1]);
      }).join(" ");
      base += '<path d="' + d + '" fill="none" stroke="' + accent +
              '" stroke-width="7" stroke-linecap="round" stroke-dasharray="0.1 13"/>';
      route.forEach(function(q){
        var p = P(q[0], q[1], 4);
        base += aC(f1(p[0]), f1(p[1]), 9, accent) + aC(f1(p[0]), f1(p[1]), 4, "#ffffff");
      });
    } else if (shape === "making"){
      for (var gu = 1.26; gu < 2.22; gu += .12){
        var p1 = P(gu, 1.46, 3), p2 = P(gu, 2.54, 3);
        base += line(f1(p1[0]), f1(p1[1]), f1(p2[0]), f1(p2[1]),
                     pattern, 2.5, ' opacity=".55"');
      }
      for (var gv = 1.58; gv < 2.54; gv += .12){
        var q1 = P(1.14, gv, 3), q2 = P(2.22, gv, 3);
        base += line(f1(q1[0]), f1(q1[1]), f1(q2[0]), f1(q2[1]),
                     pattern, 2.5, ' opacity=".55"');
      }
    } else if (shape === "other"){
      base += polyP([P(1.62,1.46,3),P(1.74,1.46,3),P(1.74,2.54,3),P(1.62,2.54,3)],
                    "#fdf8ec", ' opacity=".65"') +
              polyP([P(1.14,1.94,3),P(2.22,1.94,3),P(2.22,2.06,3),P(1.14,2.06,3)],
                    "#fdf8ec", ' opacity=".65"') +
              polyP([P(1.86,2.18,3),P(2.06,2.18,3),P(2.06,2.36,3),P(1.86,2.36,3)],
                    "#fdf8ec", ' opacity=".9"');
    }
    return base;
  }

  /* two-seat sofa in the foreground, built as solid boxes on
     one isometric frame: length along u (.72-1.48), depth
     along v (1.04-1.42), then shifted toward the viewer and
     scaled up. The dominant kind colours it in its family and
     its taste variant rebuilds the silhouette — European
     high and wide-armed, modern straight and low, fluffy
     tall, or a wooden bench — inside the same footprint,
     with the seat top always at h50. The back and arms keep
     a plain straight box silhouette in every variant: flat
     cushion panels, no rolls, scallops, scrolls or buttons */
  function sofa(tint){
    var fam = furnitureFamily(), spec = famSpec(fam);
    var shape = fam.shape ? fam.kind : null;
    var sf = famSofaColors(fam), geom = sofaGeom(fam);
    var TOP = sf.top, FRONT = sf.front, SIDE = sf.side;
    var CTOP = sf.ctop, CFRONT = sf.cfront, CSIDE = sf.cside;
    var BTOP = sf.btop, BSIDE = sf.bside;
    var accent = spec ? famMix("#c9a877", spec.accent, fam) : "#c9a877";
    var wood = spec ? famMix("#b5906a", spec.wood, fam) : "#b5906a";
    var soft = spec ? famMix("#ffffff", spec.soft, fam) : "#ffffff";
    var pattern = spec ? famMix("#c9a877", spec.pattern, fam) : "#c9a877";
    var style = furnitureStyle("sofa");
    var benchBack = style === "bench" || (!style && shape === "food");
    var backH = geom.backH, armH = geom.armH, armW = geom.armW, backV = geom.backV;
    var armL = .72 + armW, armR = 1.48 - armW;
    function box(u0,u1,v0,v1,h0,h1,top,front,side){
      return polyP([P(u1,v0,h1),P(u1,v1,h1),P(u1,v1,h0),P(u1,v0,h0)], side) +
             polyP([P(u0,v1,h1),P(u1,v1,h1),P(u1,v1,h0),P(u0,v1,h0)], front) +
             polyP([P(u0,v0,h1),P(u1,v0,h1),P(u1,v1,h1),P(u0,v1,h1)], top);
    }
    var h = '<g transform="translate(0 139.6) translate(424 600) scale(1.24) translate(-424 -600)">';
    /* legs: a metal sled for modern, turned legs for
       European, wooden blocks otherwise */
    if (style === "modern" || (!style && shape === "movement")){
      var s1 = P(.74,1.44,6), s2 = P(1.46,1.44,6);
      var s3 = P(1.48,1.06,6), s4 = P(1.48,1.44,6);
      h += line(f1(s1[0]), f1(s1[1]), f1(s2[0]), f1(s2[1]), accent, 7) +
           line(f1(s3[0]), f1(s3[1]), f1(s4[0]), f1(s4[1]), accent, 7);
      [[.74,1.36],[1.40,1.36],[1.42,1.06]].forEach(function(p){
        var a = P(p[0], p[1], 12), b = P(p[0], p[1], 4);
        h += line(f1(a[0]), f1(a[1]), f1(b[0]), f1(b[1]), accent, 6);
      });
    } else if (style === "european"){
      [[.76,1.38],[1.40,1.38],[1.42,1.06]].forEach(function(p){
        var a = P(p[0], p[1], 12), b = P(p[0], p[1], 2);
        h += line(f1(a[0]), f1(a[1]), f1(b[0]), f1(b[1]), wood, 9) +
             aC(f1(b[0]), f1(b[1]), 6, wood);
      });
    } else {
      [[.74,1.36],[1.40,1.36],[1.42,1.06]].forEach(function(p){
        h += box(p[0],p[0]+.06,p[1],p[1]+.06,0,10,wood,wood,wood);
      });
    }
    if (style === "fluffy"){
      /* a soft skirt hiding the legs, pleated along the front */
      h += polyP([P(.72,1.42,16),P(1.48,1.42,16),P(1.48,1.42,0),P(.72,1.42,0)], FRONT);
      h += polyP([P(1.48,1.04,16),P(1.48,1.42,16),P(1.48,1.42,0),P(1.48,1.04,0)], SIDE);
    }
    h += box(.72,1.48,1.04,1.42,10,36,FRONT,FRONT,SIDE);        /* solid base to the legs */
    if (benchBack){
      /* a bench back: top rail and slats, gaps between them */
      h += polyP([P(1.48,1.04,backH),P(1.48,backV,backH),
                  P(1.48,backV,10),P(1.48,1.04,10)], BSIDE);
      h += box(.72,1.48,1.04,backV,backH-9,backH,BTOP,CFRONT,BSIDE);
      [.76, .92, 1.08, 1.24, 1.40].forEach(function(u){
        h += box(u,u+.07,1.05,backV,36,backH-9,BTOP,CFRONT,BSIDE);
      });
      var m1 = P(.72,backV,46), m2 = P(1.48,backV,46);
      h += line(f1(m1[0]), f1(m1[1]), f1(m2[0]), f1(m2[1]), wood, 6);
    } else {
      /* backrest, full width, drawn face by face: the front
         face only spans between the armrests (plus the strips
         above them), because a full-width front face would
         poke out below the right armrest as a pale triangle */
      h += polyP([P(1.48,1.04,backH),P(1.48,backV,backH),
                  P(1.48,backV,10),P(1.48,1.04,10)], BSIDE);
      h += polyP([P(armL,backV,backH),P(armR,backV,backH),
                  P(armR,backV,36),P(armL,backV,36)], CFRONT);
      h += polyP([P(.72,backV,backH),P(armL,backV,backH),
                  P(armL,backV,armH),P(.72,backV,armH)], CFRONT);
      h += polyP([P(armR,backV,backH),P(1.48,backV,backH),
                  P(1.48,backV,armH),P(armR,backV,armH)], CFRONT);
      h += polyP([P(.72,1.04,backH),P(1.48,1.04,backH),
                  P(1.48,backV,backH),P(.72,backV,backH)], BTOP);
    }
    if (benchBack){
      /* low wooden bench arms: a rail on two posts */
      [[.72, armL], [armR, 1.48]].forEach(function(r){
        h += box(r[0],r[1],1.18,1.42,armH-7,armH,wood,wood,wood);
        h += box(r[0]+.01,r[1]-.01,1.20,1.27,36,armH-7,wood,wood,wood);
        h += box(r[0]+.01,r[1]-.01,1.34,1.41,36,armH-7,wood,wood,wood);
      });
    } else {
      /* armrests start at seat-deck height: below that the base
         already fills the space, and an arm face drawn lower
         would paint over the base front */
      h += box(.72,armL,backV,1.42,36,armH,TOP,FRONT,SIDE);
    }
    h += box(armL,armR,backV,1.42,36,50,CTOP,CFRONT,CSIDE);     /* seat slab, flush everywhere */
    if (!benchBack)
      h += box(armR,1.48,backV,1.42,36,armH,TOP,FRONT,SIDE);
    /* flat cushion panels in every non-bench variant: two
       back cushions and two seat cushions, straight edges
       with a plain gap between them, colour surfaces only.
       No rolls along the back or arm tops, no scalloped
       crest, no arm scrolls, no button tufting, no round
       seat ellipses — those bulges broke the silhouette */
    if (!benchBack){
      [[armL + .03, 1.085], [1.115, armR - .03]].forEach(function(r){
        h += polyP([P(r[0],backV,53),P(r[1],backV,53),
                    P(r[1],backV,backH-5),P(r[0],backV,backH-5)], TOP);
        h += polyP([P(r[0],backV+.03,51),P(r[1],backV+.03,51),
                    P(r[1],1.39,51),P(r[0],1.39,51)], TOP);
      });
    }
    if (shape === "movement" && !benchBack){
      /* sporty bands across the back and seat, flat strips
         of colour rather than drawn lines */
      [58, 65].forEach(function(hh){
        if (hh > backH - 10) return;
        h += polyP([P(armL+.02,backV,hh),P(armR-.02,backV,hh),
                    P(armR-.02,backV,hh+4),P(armL+.02,backV,hh+4)],
                   accent, ' opacity=".75"');
      });
      h += polyP([P(armL,1.28,51),P(armR,1.28,51),
                  P(armR,1.32,51),P(armL,1.32,51)],
                 accent, ' opacity=".6"');
    } else if (shape === "making"){
      /* storage drawers in the base front, a tool pocket on
         the side */
      [[.82, 1.02], [1.18, 1.38]].forEach(function(r){
        h += polyP([P(r[0],1.42,30),P(r[1],1.42,30),
                    P(r[1],1.42,14),P(r[0],1.42,14)], soft, ' opacity=".85"');
        var k = P((r[0] + r[1]) / 2, 1.42, 22);
        h += aC(f1(k[0]), f1(k[1]), 4, accent);
      });
      h += polyP([P(1.48,1.22,34),P(1.48,1.38,34),
                  P(1.48,1.38,16),P(1.48,1.22,16)], pattern);
      [1.26, 1.31, 1.36].forEach(function(v){
        h += polyP([P(1.48,v,30),P(1.48,v+.018,30),
                    P(1.48,v+.018,40),P(1.48,v,40)], accent);
      });
    } else if (shape === "other"){
      /* packing tape down the front and a shipping label */
      h += polyP([P(1.085,1.42,10),P(1.115,1.42,10),
                  P(1.115,1.42,50),P(1.085,1.42,50)],
                 "#fdf8ec", ' opacity=".7"');
      h += polyP([P(1.22,1.42,29),P(1.37,1.42,29),
                  P(1.37,1.42,15),P(1.22,1.42,15)], "#fdf8ec", ' opacity=".9"');
    } else if (shape === "nature" && style !== "european" && style !== "fluffy"){
      [.84, 1.02, 1.20, 1.36].forEach(function(u, i){
        var p = P(u,1.42,23);
        h += aE(f1(p[0]), f1(p[1]), 15, 7, pattern, -30 + i * 20);
      });
    }
    /* no centre seam lines: the gap between the flat
       cushion panels is the division, in colour alone */
    return h + '</g>';
  }

  /* low table in front of the sofa, there from the start;
     shifted toward the viewer with the sofa and scaled up to
     match. Its top takes earned items, so the top stays at
     h26 inside the same footprint whatever its taste variant
     — plain wood, a glass sheet on metal legs, a tray top
     with a flat inset, or a round top on a pedestal. The
     top surface is one flat colour plane in every variant:
     no plank lines, no tile grid, no checker, no graph
     paper, nothing jagged drawn across it */
  function lowTable(){
    var fam = furnitureFamily(), spec = famSpec(fam);
    var shape = fam.shape ? fam.kind : null;
    var style = furnitureStyle("low") || "wood";
    var legC = spec ? famMix("#c9a877", spec.wood, fam) : "#c9a877";
    var edgeSide = spec ? famMix("#d3af7d", spec.wood, fam) : "#d3af7d";
    var edgeFront = spec ? famMix("#dcbd8f", spec.board, fam) : "#dcbd8f";
    var topC = spec ? famMix("#f0d9ae", spec.board, fam) : "#f0d9ae";
    var accent = spec ? famMix("#c9a877", spec.accent, fam) : "#c9a877";
    var soft = spec ? famMix("#ffffff", spec.soft, fam) : "#ffffff";
    var pattern = spec ? famMix("#c9a877", spec.pattern, fam) : "#c9a877";
    var h = '<g transform="translate(0 139.6) translate(338 656) scale(1.24) translate(-338 -656)">';
    if (style === "round"){
      /* splayed legs and a round foot under the oval top */
      [[.94,1.60],[1.26,1.60],[1.10,1.76]].forEach(function(q){
        var a = P(1.10,1.66,18), b = P(q[0],q[1],2);
        h += line(f1(a[0]), f1(a[1]), f1(b[0]), f1(b[1]), legC, 9);
      });
      h += isoEllipse(1.10, 1.66, .17, .10, 3, edgeSide);
      h += isoEllipse(1.10, 1.66, .24, .14, 18, edgeSide);
      h += isoEllipse(1.10, 1.66, .24, .14, 26, topC);
      h += isoEllipse(1.10, 1.66, .185, .105, 27, soft, ' opacity=".65"');
      if (shape === "nature" || shape === "feelings"){
        [[1.0, 1.62], [1.12, 1.70], [1.20, 1.60]].forEach(function(q, i){
          var p = P(q[0], q[1], 28);
          h += shape === "nature"
            ? aE(f1(p[0]), f1(p[1]), 14, 7, pattern, -30 + i * 28)
            : aC(f1(p[0]), f1(p[1]), 6, accent);
        });
      }
      return h + '</g>';
    }
    var legW = style === "glass" ? 5 : style === "tile" ? 10 : 8;
    [[.90,1.56],[1.30,1.56],[.90,1.76],[1.30,1.76]].forEach(function(q){
      var a = P(q[0],q[1],20), b = P(q[0],q[1],0);
      h += line(f1(a[0]), f1(a[1]), f1(b[0]), f1(b[1]),
                style === "glass" ? accent : legC, legW);
    });
    /* the lower shelf: solid for wood and tile, a faint glass
       sheet for glass */
    h += polyP([P(.90,1.56,7),P(1.30,1.56,7),P(1.30,1.76,7),P(.90,1.76,7)],
               style === "glass" ? "#dff2f7"
                 : (spec ? famMix("#e6cda2", spec.board, fam) : "#e6cda2"),
               style === "glass" ? ' opacity=".4"' : "");
    if (style === "glass"){
      /* a translucent sheet in a slim metal frame, a white
         highlight running across it; the legs show through */
      h += polyP([P(.86,1.52,26),P(1.34,1.52,26),P(1.34,1.80,26),P(.86,1.80,26)],
                 "#dff2f7", ' opacity=".48"');
      /* one flat translucent light patch lying on the glass */
      h += polyP([P(.94,1.80,27),P(1.07,1.80,27),
                  P(1.31,1.52,27),P(1.18,1.52,27)],
                 "#ffffff", ' opacity=".35"');
      var f1p = P(.86,1.80,26), f2p = P(1.34,1.80,26);
      var f3p = P(1.34,1.52,26);
      h += line(f1(f1p[0]), f1(f1p[1]), f1(f2p[0]), f1(f2p[1]), accent, 6) +
           line(f1(f2p[0]), f1(f2p[1]), f1(f3p[0]), f1(f3p[1]), accent, 6);
      return h + '</g>';
    }
    h += polyP([P(1.34,1.80,18),P(1.34,1.52,18),P(1.34,1.52,26),P(1.34,1.80,26)], edgeSide);
    h += polyP([P(.86,1.80,18),P(1.34,1.80,18),P(1.34,1.80,26),P(.86,1.80,26)], edgeFront);
    h += polyP([P(.86,1.52,26),P(1.34,1.52,26),P(1.34,1.80,26),P(.86,1.80,26)], topC);
    if (style === "tile"){
      /* a tray top: one flat inset panel in the family's
         colours, no tile grid and no grout lines */
      h += polyP([P(.90,1.56,27),P(1.30,1.56,27),
                  P(1.30,1.76,27),P(.90,1.76,27)],
                 accent, ' opacity=".55"');
      h += polyP([P(.94,1.60,27),P(1.26,1.60,27),
                  P(1.26,1.72,27),P(.94,1.72,27)],
                 soft, ' opacity=".9"');
    } else if (shape === "making"){
      /* one plain flat work mat on the top, no graph grid */
      h += polyP([P(.92,1.56,27),P(1.28,1.56,27),
                  P(1.28,1.76,27),P(.92,1.76,27)], soft);
      h += polyP([P(.96,1.60,27),P(1.24,1.60,27),
                  P(1.24,1.72,27),P(.96,1.72,27)],
                 pattern, ' opacity=".35"');
    } else if (shape === "other"){
      h += polyP([P(1.04,1.52,27),P(1.16,1.52,27),
                  P(1.16,1.80,27),P(1.04,1.80,27)],
                 "#fdf8ec", ' opacity=".6"');
    }
    /* plain wood keeps the single flat top surface */
    return h + '</g>';
  }


  /* permanent houseplant well into the right foreground,
     part of the initial furniture (not draggable, never
     earned or cleared), drawn large and low so it sits in
     front of the desk corner. Every year from Dec 1 to
     Dec 25 (device-local date) the same pot holds a
     Christmas tree instead, and from Dec 26 to Jan 7 a
     kadomatsu stands in its place; outside those dates
     it is the houseplant again. Fill only — no outline, no vein or
     branch lines, no ground shadow — and the pot is small:
     the foliage is drawn after it and droops over its rim,
     so the pot never sits on top of the leaves. The tree
     is abstract: three soft scalloped tiers, a scattering
     of plain round ornaments and one flat star. Floor
     spots keep clear of x>640 here. */
  function isChristmasTree(now){
    now = now || new Date();
    return now.getMonth() === 11 && now.getDate() <= 25;
  }
  function isKadomatsu(now){
    now = now || new Date();
    return (now.getMonth() === 11 && now.getDate() >= 26) ||
      (now.getMonth() === 0 && now.getDate() <= 7);
  }
  function cornerPlant(){
    /* local coords: origin at the centre of the small pot's
       base, foliage rising to about y=-300; scaled up and
       set low in the right foreground */
    var h = '<g aria-hidden="true" transform="translate(742 858) scale(1.18)">';
    if (isKadomatsu()){
      /* kadomatsu in the same spot and footprint: three
         bamboo stalks with diagonal cuts rising from a
         straw-wrapped base, scalloped pine clusters behind
         and at the front corners, plum branches with pale
         blossoms, and a cluster of red nandina berries.
         Flat colour shapes only — no outline, no lines. */
      function pine(cx, cy, rx, ry, c){
        var s = aE(cx, cy, rx, ry, c);
        [[-.78,.18,.34],[-.45,-.55,.36],[0,-.72,.38],[.45,-.55,.36],
         [.78,.18,.34],[-.35,.55,.34],[.35,.55,.34]].forEach(function(b){
          s += aC(f1(cx + b[0] * rx), f1(cy + b[1] * ry), f1(b[2] * rx), c);
        });
        return s;
      }
      function plum(x, y, r){
        var s = "";
        for (var i = 0; i < 5; i++){
          var a = -Math.PI / 2 + i * 2 * Math.PI / 5;
          s += aC(f1(x + Math.cos(a) * r * .62), f1(y + Math.sin(a) * r * .62),
                  f1(r * .58), i % 2 ? "#e8a7b8" : "#f0bcc9");
        }
        return s + aC(x, y, f1(r * .34), "#f2d492");
      }
      function bamboo(x, w, top, c, node){
        var s = '<path d="M' + (x - w / 2) + ' -96 L' + (x - w / 2) + ' ' + (top + 14) +
          ' L' + (x + w / 2) + ' ' + top + ' L' + (x + w / 2) + ' -96Z" fill="' + c + '"/>' +
          '<rect x="' + (x - w / 2 + 3) + '" y="' + (top + 20) + '" width="5" height="' +
          (-116 - top) + '" fill="#ffffff" fill-opacity=".15"/>';
        for (var y = top + 54; y < -122; y += 54)
          s += aR(x - w / 2, y, w, 5, 2.5, node);
        /* the pale diagonal cut face, hollow in the middle */
        s += '<polygon points="' + (x - w / 2) + ',' + (top + 14) + ' ' + (x + w / 2) + ',' + top +
          ' ' + (x + w / 2) + ',' + (top + 9) + ' ' + (x - w / 2) + ',' + (top + 23) +
          '" fill="#e9eecb"/>' +
          '<polygon points="' + (x - w / 4) + ',' + (top + 12.5) + ' ' + (x + w / 4) + ',' + (top + 5.5) +
          ' ' + (x + w / 4) + ',' + (top + 10) + ' ' + (x - w / 4) + ',' + (top + 17) +
          '" fill="#c9d69e"/>';
        return s;
      }
      /* pine behind everything */
      h += pine(-42, -168, 36, 30, "#5f8a6b") + pine(42, -158, 36, 30, "#67936f") +
        pine(0, -200, 36, 27, "#5f8a6b") + pine(0, -146, 38, 29, "#67936f") +
        pine(-50, -124, 30, 22, "#67936f") + pine(50, -124, 30, 22, "#5f8a6b");
      /* plum branches, blossoms and buds */
      h += '<path d="M16 -98 C30 -140 44 -178 60 -212 L66 -208 C52 -172 38 -136 28 -96Z" fill="#96754f"/>' +
        '<path d="M-14 -98 C-28 -128 -40 -152 -54 -172 L-49 -177 C-36 -154 -24 -128 -6 -100Z" fill="#96754f"/>' +
        plum(63, -215, 9) + plum(52, -186, 7.5) + plum(45, -152, 6.5) +
        plum(-57, -178, 8) + plum(-43, -150, 6.5) +
        aC(56, -200, 4, "#e8a7b8") + aC(-50, -163, 3.6, "#e8a7b8") +
        aC(30, -134, 3.6, "#f0bcc9");
      /* the three bamboo stalks, centre tallest */
      h += bamboo(-27, 19, -232, "#93ad67", "#7d9a5c") +
        bamboo(27, 19, -248, "#9db56e", "#86a361") +
        bamboo(0, 22, -276, "#a9bd7a", "#8fae6a");
      /* straw-wrapped base over the stalk bottoms: soft
         vertical straw tones, a mossy top, rope bands and
         a rope knot at the front */
      h += '<path d="M-50 -104 L50 -104 L43 -4 Q0 4 -43 -4Z" fill="#dec08a"/>' +
        '<polygon points="-36,-102 -27,-102 -30,-6 -38,-6" fill="#d3af72" fill-opacity=".55"/>' +
        '<polygon points="-12,-102 -4,-102 -5,-4 -12,-4" fill="#e8cd9c" fill-opacity=".6"/>' +
        '<polygon points="12,-102 20,-102 22,-5 14,-4" fill="#d3af72" fill-opacity=".55"/>' +
        '<polygon points="32,-102 40,-102 38,-6 31,-5" fill="#e8cd9c" fill-opacity=".6"/>' +
        aE(0, -104, 50, 8, "#cbb078") + aE(0, -104, 41, 6, "#71855e") +
        '<path d="M-48 -84 L48 -84 L47 -75 L-47 -75Z" fill="#b99a5f"/>' +
        '<path d="M-45 -34 L45 -34 L44 -25 L-44 -25Z" fill="#b99a5f"/>' +
        aE(-11, -54, 12, 5.5, "#b99a5f", 28) + aE(11, -54, 12, 5.5, "#b99a5f", -28) +
        '<polygon points="-5,-50 0,-50 -3,-37 -8,-39" fill="#b99a5f"/>' +
        '<polygon points="5,-50 0,-50 3,-37 8,-39" fill="#b99a5f"/>' +
        aC(0, -54, 6, "#a98a52");
      /* front pine over the top corners of the straw, and
         nandina berries hanging at the front left */
      h += pine(-46, -108, 27, 18, "#67936f") + pine(46, -108, 27, 18, "#5f8a6b") +
        aC(-33, -86, 5, "#c96f6f") + aC(-25, -80, 4.6, "#cf8b8b") +
        aC(-38, -76, 4.6, "#c96f6f") + aC(-30, -70, 4.2, "#cf8b8b") +
        aC(-36, -64, 3.8, "#c96f6f");
    } else {
    /* the small pot first — plain body and rim, no band line,
       no shading — so the foliage drawn later covers its top */
    h += '<path d="M-25 -32 L25 -32 L19 -2 Q0 3 -19 -2Z" fill="#c98f7a"/>' +
      '<rect x="-29" y="-42" width="58" height="11" rx="5.5" fill="#b57f6d"/>' +
      '<ellipse cx="0" cy="-40" rx="23" ry="4.4" fill="#8a6a52"/>';
    if (isChristmasTree()){
      /* a short trunk out of the soil, behind the branches */
      h += '<rect x="-7" y="-62" width="14" height="26" rx="5" fill="#96754f"/>';
      /* three soft tiers, bottom first; each lower edge is a
         row of scallops drooping over the tier below, the
         lowest over the pot rim. No stroke, no branch lines. */
      [[88, -152, -58, "#6f9e7c"], [68, -208, -114, "#7fae8c"],
       [46, -258, -170, "#8ab596"]].forEach(function(t){
        var half = t[0], top = t[1], bot = t[2], step = 2 * half / 5;
        var d = "M0 " + top +
          " Q" + f1(half * .62) + " " + f1((top + bot) / 2) + " " + half + " " + bot;
        for (var i = 1; i <= 5; i++){
          var x = half - i * step;
          d += " Q" + f1(x + step / 2) + " " + (bot + 15) + " " + f1(x) + " " + bot;
        }
        d += " Q" + f1(-half * .62) + " " + f1((top + bot) / 2) + " 0 " + top + "Z";
        h += '<path d="' + d + '" fill="' + t[3] + '"/>';
      });
      /* plain round ornaments only — no strings, caps,
         highlights, garlands, bows or candy canes */
      [[-34, -96, 8, "#cf8b8b"], [30, -88, 7.5, "#f2d492"],
       [-58, -72, 7.5, "#e8a7b8"], [56, -70, 7, "#cf8b8b"], [2, -76, 7, "#fdf3d8"],
       [-28, -142, 7.5, "#f2d492"], [30, -134, 8, "#cf8b8b"],
       [-48, -120, 7, "#e8a7b8"], [48, -116, 6.5, "#fdf3d8"],
       [24, -188, 7, "#e8a7b8"], [-26, -180, 6.5, "#f2d492"],
       [0, -222, 6.5, "#cf8b8b"], [-14, -206, 6, "#fdf3d8"]
      ].forEach(function(b){ h += aC(b[0], b[1], b[2], b[3]); });
      /* one flat star on top */
      h += aStar(0, -282, 20, "#eec25e");
    } else {
      /* houseplant: plain pointed leaves, no veins; the stems
         are soft filled shapes mostly hidden behind the
         leaves, and the front leaves droop over the rim */
      function leaf(x, y, rx, ry, rot, c){
        return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ')">' +
          '<path d="M' + (-rx) + ' 0 Q0 ' + (-2 * ry) + ' ' + rx + ' 0 Q0 ' + (2 * ry) +
          ' ' + (-rx) + ' 0Z" fill="' + c + '"/></g>';
      }
      h += aE(-26, -96, 5, 52, "#7a9a6d", 26) + aE(26, -96, 5, 52, "#7a9a6d", -26) +
        aE(-15, -122, 5, 66, "#7a9a6d", 14) + aE(15, -122, 5, 66, "#7a9a6d", -14) +
        aE(0, -132, 5, 78, "#7a9a6d") +
        leaf(-54, -150, 46, 21, -42, "#7aa883") + leaf(54, -150, 46, 21, 42, "#8ab596") +
        leaf(-36, -198, 42, 19, -58, "#8ab596") + leaf(36, -198, 42, 19, 58, "#7aa883") +
        leaf(0, -226, 44, 24, -90, "#93b79b") +
        leaf(-60, -104, 40, 18, -26, "#93b79b") + leaf(60, -104, 40, 18, 26, "#7aa883") +
        /* front leaves last, drooping over the small pot's rim */
        leaf(-40, -56, 38, 16, -18, "#7aa883") + leaf(40, -56, 38, 16, 18, "#8ab596") +
        leaf(0, -64, 32, 15, 0, "#93b79b");
    }
    }
    return h + '</g>';
  }

