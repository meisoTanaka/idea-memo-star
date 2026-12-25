"use strict";
/* 追加の小物と色違い */
  /* ---- extra titles: feelings / food / travel ----
     The titles appended after the first 177 of
     feelings, food and movement (100 each, then the
     ramen, cafe and railway variants). Each is drawn as the
     concrete thing itself (a model, a dish, a travel good),
     fill only, no outline, no shadow, in the same pale
     palette; grey/black stay lifted by softenItemColors. */
  var EXTRA_TITLES = {};
  ["feelings","food","movement"].forEach(function(k){
    TITLES[k].slice(177).forEach(function(t){ EXTRA_TITLES[t] = k; });
  });
  function xGlass(col, straw, foam){
    var s = aP("-13,-42 13,-42 10,0 -10,0","#dcefe8") +
      aP("-12,-35 12,-35 10,-2 -10,-2",col) +
      aC(-5,-27,3,A_WHITE) + aC(5,-18,2.6,A_WHITE);
    if (foam) s += aC(-7,-43,6,A_WHITE) + aC(4,-45,7,A_WHITE) + aC(11,-42,5,A_WHITE);
    if (straw) s += aL("M6 -38 L15 -56",A_ROSE,4.4);
    return s;
  }
  function xMug(col, foamCol, steamIt){
    var s = aL("M13 -24 Q26 -22 24 -13 Q22 -4 13 -6",col,4.6) +
      aD("M-14 -30 L14 -30 L12 -3 Q0 1 -12 -3Z",col) +
      aE(0,-30,14,4.2,foamCol) + aHeart(0,-17,.85,A_WHITE);
    if (steamIt) s += steam(-5,-38) + steam(6,-38);
    return s;
  }
  function xPerson(x, col, skin){
    return '<g transform="translate(' + x + ' 0)">' +
      aD("M-9 -4 L-7 -28 Q0 -33 7 -28 L9 -4Z",col) +
      aC(0,-38,8.6,skin || A_PEACH) + eye(-3,-39) + eye(3,-39) + smile(0,-35) +
      aC(-6,-35,2.4,A_ROSE) + aC(6,-35,2.4,A_ROSE) + '</g>';
  }
  function xFolded(col, pattern){
    var s = aR(-23,-26,46,24,8,col) + aR(-23,-26,46,9,4.5,A_WHITE) +
      aL("M-23 -10 L23 -10",A_WHITE,3.2);
    if (pattern === "patch") s += aR(-19,-24,11,9,2,A_ROSE) + aR(-6,-24,11,9,2,A_SKY) +
      aR(7,-24,11,9,2,A_YELLOW) + aR(-13,-13,11,9,2,A_MINT) + aR(1,-13,11,9,2,A_LILAC);
    else if (pattern === "knit") s += aL("M-16 -22 l5 5 l5 -5 l5 5 l5 -5 l5 5 M-16 -12 l5 5 l5 -5 l5 5 l5 -5 l5 5",A_WHITE,2.6);
    else if (pattern === "quilt") s += aL("M-18 -24 L-6 -4 M-6 -24 L6 -4 M6 -24 L18 -4 M18 -24 L6 -4 M6 -24 L-6 -4 M-6 -24 L-18 -4",A_WHITE,2.2);
    else if (pattern === "stripe") s += aL("M-20 -20 L20 -20 M-20 -15 L20 -15",A_WHITE,3);
    else s += aStar(0,-15,6,A_YELLOW);
    return s;
  }
  /* ---- ramen and cafe variants ----
     The bowls differ by broth, bowl colour and shape
     and toppings, so とんこつ / みそ / しょうゆ /
     しお / まぜそば and friends each look like
     themselves; the cafe things are plain green cups,
     tumblers, mugs and whipped cold drinks, with no
     trademark artwork. Fill only, no outline, in the
     same pale palette as the rest. */
  function xChashu(x,y){
    return aE(x,y,7,5,A_ROSE) + aE(x,y,4.2,2.9,"#f2c4a7") +
      aL("M"+(x-2.4)+" "+y+" q2.4 -2.4 4.8 0","#d98a8a",1.8);
  }
  function xNaruto(x,y){
    return aC(x,y,4.6,A_WHITE) +
      aL("M"+x+" "+y+" q3 -3 4.6 -.6 q-.8 3.8 -4.6 3.2",A_ROSE,2);
  }
  function xEggHalf(x,y){
    return aE(x,y,6,4.6,A_WHITE) + aC(x,y,2.8,"#e8a56b");
  }
  function xNegi(x,y){
    return aL("M"+x+" "+y+" l-3 -7 M"+(x+4)+" "+y+" l1 -8 M"+
      (x+8)+" "+y+" l4 -6",A_LEAF,2.8);
  }
  function xRamen(broth, bowlCol, top, shape){
    var noodles =
      aL("M-14 -26 q5 -5 10 0 q5 5 10 0 q5 -5 10 0","#f6e3a1",3.2);
    if (shape === "flat")
      return aE(0,-22,25,7,broth) + noodles + top +
        aD("M-27 -22 L27 -22 Q24 -6 0 -4 Q-24 -6 -27 -22Z",bowlCol) +
        aL("M-23 -14 Q0 -9 23 -14",A_WHITE,3) +
        aL("M13 -28 L27 -44 M18 -26 L30 -40",A_WOOD2,3);
    var s = bowlFood(broth, noodles + top, bowlCol);
    if (shape === "big")
      s = '<g transform="translate(0 5) scale(1.13)">' + s + '</g>';
    return s + aL("M12 -30 L26 -48 M17 -28 L30 -44",A_WOOD2,3) +
      steam(-8,-38);
  }
  function ramenVariantTitle(t){
    if (t === "とんこつラーメン") return xRamen(A_CREAM,"#7d8f99",
      xChashu(-11,-28) +
      aL("M-2 -31 q4 -4 8 0 M0 -27 q4 -4 8 0",A_RED,2.6) +
      aL("M11 -32 l3 6 M15 -31 l2 6","#8a97a3",3) + xNegi(1,-29));
    if (t === "みそラーメン") return xRamen("#e0a96b",A_BLUE,
      aC(-12,-29,2.8,A_YELLOW) + aC(-6,-31,2.8,A_YELLOW) +
      aC(0,-29,2.6,A_YELLOW) + aR(7,-34,9,7,2,"#f6e3a1") +
      aL("M-16 -26 q5 -4 10 0 M2 -26 q5 -4 10 0",A_WHITE,2.6));
    if (t === "しょうゆラーメン") return xRamen("#c98a5f","#e6f3f7",
      xChashu(-11,-28) + xNaruto(11,-29) +
      aC(-2,-30,3.4,A_DGREEN) + aC(3,-28,3,A_LEAF) +
      aR(-5,-34,4,9,2,"#d9a86b"));
    if (t === "しおラーメン") return xRamen("#f2ecd8",A_SKY,
      aE(-10,-28,7,4.6,A_WHITE) + aE(-3,-30,6,4,"#f2e8dc") +
      aC(11,-29,4.4,A_YELLOW) + aC(11,-29,2.4,A_CREAM) +
      aL("M-16 -26 q5 -4 10 0 M4 -26 q5 -4 10 0",A_WHITE,2.4));
    if (t === "まぜそば") return xRamen("#f0d9ae",A_POT,
      aC(0,-27,5,"#e8a56b") + aC(-12,-27,4,"#b08256") +
      aC(12,-26,3.6,"#b08256") +
      aC(-6,-30,1.8,"#a8895f") + aC(7,-30,1.8,"#a8895f") +
      xNegi(-5,-28), "flat");
    if (t === "家系ラーメン") return xRamen("#b08256","#7d8f99",
      aR(-20,-46,9,20,2,"#5f7a68") + aR(-10,-44,9,18,2,"#6d8a76") +
      xChashu(3,-28) + aC(-13,-27,3.6,A_DGREEN) +
      aC(13,-28,3.4,A_WHITE));
    if (t === "二郎系ラーメン") return xRamen("#d9a86b","#e6f3f7",
      aD("M-18 -26 Q-11 -45 0 -45 Q12 -45 18 -26Z",A_WHITE) +
      aC(-8,-38,2.6,A_LEAF) + aC(2,-42,2.6,A_MINT) +
      aC(9,-36,2.4,A_LEAF) + xChashu(11,-29) +
      aC(-13,-30,2.2,"#f6e3a1") + aC(-4,-33,2.2,"#f6e3a1"), "big");
    if (t === "背脂ラーメン") return xRamen("#e0b184",A_RED,
      xChashu(-11,-28) + xNegi(5,-29) +
      aC(-4,-31,2.2,A_WHITE) + aC(2,-28,2.4,A_WHITE) +
      aC(9,-31,2.2,A_WHITE) + aC(-8,-26,2,A_WHITE) +
      aC(14,-27,2,A_WHITE));
    if (t === "チャーシュー麺") return xRamen("#c98a5f",A_TEAL,
      xChashu(-13,-28) + xChashu(-2,-30) + xChashu(10,-28));
    if (t === "味玉ラーメン") return xRamen("#e8b96b",A_BLUE,
      xEggHalf(-8,-29) + xEggHalf(7,-30) + xNegi(-17,-27));
    if (t === "辛味噌ラーメン") return xRamen("#d98a6b",A_RED,
      aD("M-14 -34 Q-4 -38 -2 -30 Q-8 -26 -14 -29Z",A_RED) +
      aL("M-13 -34 q-2 -5 3 -7",A_DGREEN,2.6) +
      aC(4,-30,2.8,A_YELLOW) + aC(10,-28,2.6,A_YELLOW) +
      xNegi(0,-27));
    if (t === "カレーラーメン") return xRamen("#d9a75f",A_POT,
      xChashu(9,-28) + aC(-13,-28,2.6,A_RED) + aC(-8,-31,2.4,A_RED) +
      aC(-4,-27,2.4,"#d98a8a") + xNegi(-1,-29));
    if (t === "魚介つけ麺" || t === "辛つけ麺"){
      var dip = t === "辛つけ麺" ? "#d97a5f" : "#b08256";
      return '<g transform="translate(-7 0)">' +
        bowlFood("#f6e3a1",
          aL("M-14 -27 q5 -6 10 0 q5 6 10 0 q5 -6 10 0","#e8c96b",4.4) +
          xChashu(-10,-29) + aC(11,-29,4.4,A_LEAF) +
          aC(11,-29,2.4,A_MINT) +
          (t === "辛つけ麺" ? aC(0,-31,2.6,A_RED) + aC(5,-28,2.2,A_RED)
                            : xNegi(-3,-29)),
          A_BLUE) + '</g>' +
        aD("M13 -21 L29 -21 L26 -4 Q21 -1 16 -4Z","#8a97a3") +
        aE(21,-21,8,3,dip) +
        aL("M4 -30 L18 -47 M9 -28 L23 -43",A_WOOD2,3);
    }
    if (t === "台湾まぜそば") return xRamen("#f0d9ae","#7d8f99",
      aC(0,-27,5,"#e8a56b") + aC(-13,-27,4.2,"#b08256") +
      aC(13,-26,3.8,"#b08256") +
      aL("M-9 -31 l3 6 M-4 -32 l2 6 M7 -31 l3 5",A_DGREEN,2.8) +
      aR(-18,-30,5,4,1.4,"#5f7a68") + aR(15,-31,5,4,1.4,"#5f7a68"),
      "flat");
    if (t === "中華そば") return xRamen("#d9a86b",A_TEAL,
      xChashu(-11,-28) + xNaruto(11,-29) +
      aR(-3,-34,4,9,2,"#d9a86b") + aR(2,-33,4,8,2,"#c9a877") +
      xNegi(-8,-26));
    if (t === "鶏白湯ラーメン") return xRamen(A_CREAM,"#f2d7de",
      aE(-10,-28,7,4.6,A_WHITE) + aE(-2,-30,6.4,4.2,"#f2e8dc") +
      aL("M6 -31 q5 -4 10 0 M7 -27 q5 -4 9 0",A_LILAC,2.6) +
      xNegi(3,-29));
    if (t === "塩バターラーメン") return xRamen("#f2e3c2",A_YELLOW,
      aR(-5,-36,11,8,2.4,"#f6e3a1") +
      aL("M-5 -29 q5 4 11 0","#e8c96b",2.6) +
      aC(-13,-28,2.8,A_YELLOW) + aC(12,-28,2.8,A_YELLOW) +
      xNegi(6,-27));
    if (t === "ネギラーメン") return xRamen("#c98a5f",A_BLUE,
      aD("M-17 -26 Q-9 -42 0 -42 Q11 -42 17 -26Z",A_MINT) +
      aL("M-12 -34 l4 6 M-3 -38 l3 7 M6 -36 l4 6",A_LEAF,2.8) +
      xChashu(12,-28));
    if (t === "ワンタンメン") return xRamen("#e8c49a",A_ROSE,
      aD("M-17 -27 Q-12 -37 -6 -28 Q-11 -24 -17 -27Z","#f2e3c2") +
      aD("M-5 -29 Q1 -39 7 -30 Q1 -25 -5 -29Z","#f6ecd6") +
      aD("M7 -27 Q12 -36 17 -28 Q12 -24 7 -27Z","#f2e3c2") +
      xNegi(-4,-26));
    if (t === "酸辣湯麺") return xRamen("#d98a6b",A_POT,
      aL("M-14 -30 q6 -5 12 0 q6 5 12 0",A_YELLOW,3) +
      aL("M-11 -33 l3 6 M12 -33 l2 6","#8a97a3",3) +
      aC(-5,-27,2,A_RED) + aC(6,-26,2,A_RED) + xNegi(0,-29));
    if (t === "汁なし担々麺") return xRamen("#e0a96b",A_RED,
      aC(-11,-27,4.2,"#b08256") + aC(11,-26,3.8,"#b08256") +
      aE(-3,-30,4.4,3,"#f2e3c2",-18) + aE(5,-29,4.4,3,"#f2e3c2",16) +
      aC(-16,-26,3.2,A_DGREEN) + aC(0,-26,2,A_RED) +
      aC(7,-31,1.8,"#8a6a4a"), "flat");
    if (t === "辛麺") return xRamen("#d97a5f",A_RED,
      aL("M-15 -33 l5 7 M-8 -35 l4 8 M9 -34 l4 7",A_DGREEN,3.2) +
      aL("M-12 -28 q6 -5 12 0 q6 5 12 0",A_YELLOW,3) +
      aC(-4,-31,3.4,"#b08256") + aC(5,-30,3,"#b08256"));
    if (t === "黒マー油ラーメン") return xRamen(A_CREAM,"#7d8f99",
      xChashu(-12,-28) +
      aL("M-6 -31 q7 -6 14 0 q6 5 11 1","#6b7a85",3.8) +
      aC(2,-27,2,"#8a97a3") + aC(11,-28,2,"#8a97a3") +
      xNegi(-2,-26));
    if (t === "屋台ラーメン")
      return aR(-27,-58,54,17,3,A_TEAL) +
        aL("M-18 -58 L-18 -41 M-6 -58 L-6 -41 M6 -58 L6 -41 M18 -58 L18 -41",
           A_WHITE,2.6) + aC(24,-50,6,A_YELLOW) +
        '<g transform="translate(-3 7) scale(.92)">' +
        xRamen("#e8b96b",A_RED, xEggHalf(9,-29) + xChashu(-10,-28) +
          xNaruto(0,-30)) + '</g>';
    if (t === "替え玉の小皿")
      return aE(0,-6,24,7,A_WHITE) + aE(0,-7,18,5.4,"#e6f3f7") +
        aD("M-15 -10 Q-8 -27 0 -27 Q10 -27 15 -10Z","#f6e3a1") +
        aL("M-11 -16 q5 -5 10 0 q5 5 10 0 M-8 -22 q4 -4 9 0","#e8c96b",3) +
        aL("M8 -30 L24 -48 M13 -28 L28 -44",A_WOOD2,3) +
        aL("M10 -29 q-2 8 1 14 M15 -27 q-1 7 2 12","#f6e3a1",2.8);
    if (t === "メンマ盛り")
      return '<g transform="translate(0 2) scale(.92)">' +
        bowlFood("#d9a86b",
          aR(-14,-35,5,11,2.4,"#c9a877") + aR(-7,-37,5,12,2.4,"#d9a86b") +
          aR(0,-36,5,11,2.4,"#c9a877") + aR(7,-34,5,10,2.4,"#d9a86b") +
          xNegi(-4,-28), A_TEAL) + '</g>' + steam(-6,-42);
    if (t === "ラーメンセット")
      return '<g transform="translate(-11 2) scale(.86)">' +
        xRamen("#e8b96b",A_RED, xEggHalf(9,-29) + xChashu(-10,-28)) +
        '</g>' + aE(21,-6,13,4.6,A_WHITE) +
        aD("M11 -9 Q15 -18 20 -10 Q15 -6 11 -9Z","#e8c49a") +
        aD("M20 -9 Q25 -18 30 -10 Q25 -6 20 -9Z","#f0d9ae") +
        aL("M13 -13 q3 -3 6 0 M22 -13 q3 -3 6 0","#c9a877",2.2);
    if (t === "ラーメン屋の暖簾")
      return aL("M-26 -2 L-26 -56 M26 -2 L26 -56",A_WOOD2,4.4) +
        aL("M-29 -56 L29 -56",A_WOOD2,4) +
        aR(-24,-54,15,30,2.4,A_TEAL) + aR(-7,-54,15,30,2.4,"#8fc1b5") +
        aR(10,-54,15,30,2.4,A_TEAL) +
        aC(0,-40,5.4,A_WHITE) + aC(0,-40,3.2,A_TEAL) +
        aC(-26,-62,5.4,A_YELLOW) + aC(26,-62,5.4,A_YELLOW) +
        aL("M-26 -57 L-26 -56 M26 -57 L26 -56",A_GREY,2.4);
    return null;
  }
  function xPaperCup(band, motif){
    return aR(-13,-53,26,7,3,A_GREY) +
      aD("M-14 -46 L14 -46 L11 -2 Q0 1 -11 -2Z",A_WHITE) +
      aD("M-13 -35 L13 -35 L12 -16 L-12 -16Z",band) + (motif || "");
  }
  function xTumbler(col, lid, motif){
    return aR(-12,-51,24,8,3.4,lid) +
      aD("M-13 -43 L13 -43 L11 -2 Q0 1 -11 -2Z",col) +
      aL("M-12 -37 L12 -37",A_WHITE,3) + (motif || "");
  }
  function xColdDrink(col, drizzle, extra){
    return aL("M7 -40 L16 -59",A_DGREEN,4.4) +
      aP("-13,-40 13,-40 10,0 -10,0","#dcefe8") +
      aP("-12,-34 12,-34 10,-2 -10,-2",col) +
      aC(-7,-42,6.4,A_WHITE) + aC(3,-46,7.4,A_WHITE) +
      aC(11,-41,5.4,A_WHITE) +
      aL("M-9 -45 q5 5 10 0 q5 -5 10 0",drizzle,2.8) + (extra || "");
  }
  function xCafeMug(col, surface, extra){
    return aL("M13 -24 Q26 -22 24 -13 Q22 -4 13 -6",col,4.6) +
      aD("M-14 -30 L14 -30 L12 -3 Q0 1 -12 -3Z",col) +
      aE(0,-30,14,4.2,surface) + (extra || "") +
      steam(-5,-39) + steam(6,-39);
  }
  function xIcedGlass(topCol, botCol, extra){
    return aL("M6 -38 L15 -57",A_DGREEN,4.4) +
      aP("-13,-42 13,-42 10,0 -10,0","#dcefe8") +
      aP("-12,-36 12,-36 11,-20 -11,-20",topCol) +
      aP("-11,-20 11,-20 10,-2 -10,-2",botCol) +
      aR(-8,-32,8,8,2,A_WHITE) + aR(2,-24,8,8,2,"#f2e8dc") +
      (extra || "");
  }
  function cafeVariantTitle(t){
    if (t === "緑の紙カップ") return xPaperCup(A_DGREEN,
      aC(0,-25,5.4,A_WHITE) + aC(0,-25,3.2,A_DGREEN));
    if (t === "緑のタンブラー") return xTumbler(A_DGREEN,"#5f8f6e",
      aC(0,-24,5.6,A_WHITE) + aC(0,-24,3.4,A_DGREEN) +
      aL("M-11 -10 L11 -10",A_WHITE,3));
    if (t === "ホイップの冷たいドリンク")
      return xColdDrink("#e8c49a","#c98a5f");
    if (t === "抹茶の冷たいドリンク")
      return xColdDrink("#9cc4a4",A_DGREEN,
        leafAt(-11,-43,7,3.4,-26,A_DGREEN));
    if (t === "いちごの冷たいドリンク")
      return xColdDrink(A_PINK,A_RED,
        aC(-12,-41,5,A_RED) + leafAt(-9,-47,6,3,-24,A_DGREEN));
    if (t === "キャラメルラテ")
      return xIcedGlass("#c98a5f","#f2e3c2",
        aL("M-11 -39 q6 5 11 0 q6 -5 11 0","#c98a5f",3));
    if (t === "アイスラテ") return xIcedGlass("#b08256",A_CREAM);
    if (t === "ソイラテ") return xCafeMug("#e8c49a",A_CREAM,
      aHeart(0,-16,.85,"#c98a5f"));
    if (t === "抹茶ラテ") return xCafeMug(A_MINT,"#a9c8ae",
      aHeart(0,-16,.85,A_WHITE));
    if (t === "チャイラテ") return xCafeMug("#e0b184","#f0d0a0",
      aL("M8 -33 L17 -49",A_BROWN,3.6) + aC(-6,-17,2.4,A_ORANGE) +
      aC(3,-13,2.2,A_BROWN));
    if (t === "ほうじ茶ラテ") return xCafeMug("#c9a877","#e8c49a",
      aHeart(0,-16,.85,A_WHITE));
    if (t === "カフェモカ") return xCafeMug("#b08256","#8a6a4a",
      aC(-6,-34,5.4,A_WHITE) + aC(4,-36,6,A_WHITE) +
      aL("M-9 -37 q5 4 10 0 q4 -4 8 0","#8a6a4a",2.6));
    if (t === "ホワイトモカ") return xCafeMug(A_CREAM,"#f2e3c2",
      aC(-6,-34,5.4,A_WHITE) + aC(4,-36,6,A_WHITE) +
      aL("M-9 -37 q5 4 10 0 q4 -4 8 0","#e0b96b",2.6));
    if (t === "アメリカーノ") return xCafeMug(A_GREY,"#7a5c42",
      aL("M-9 -16 L9 -16",A_WHITE,3));
    if (t === "ドリップコーヒー")
      return aP("-12,-24 12,-24 7,-4 -7,-4","#dcefe8") +
        aP("-10,-16 10,-16 7,-5 -7,-5","#b08256") +
        aD("M-16 -46 L16 -46 L5 -26 L-5 -26Z",A_POT) +
        aE(0,-46,16,4.6,"#8a6a4a") + aL("M0 -25 L0 -17","#b08256",3) +
        aL("M16 -42 Q26 -40 24 -32",A_POT,4);
    if (t === "エスプレッソカップ")
      return aE(0,-4,20,5,A_WHITE) + aE(0,-5,14,3.6,"#e6f3f7") +
        aL("M10 -18 Q20 -17 18 -11 Q16 -6 10 -8",A_WHITE,4) +
        aD("M-11 -24 L11 -24 L9 -7 Q0 -4 -9 -7Z",A_WHITE) +
        aE(0,-24,11,3.6,"#c98a5f") + aC(0,-24,4.4,"#e0b96b") +
        aL("M12 -6 L24 -10",A_GREY,3) + steam(0,-32);
    if (t === "ラテアートのマグカップ")
      return xCafeMug(A_ROSE,"#c98a5f", aHeart(0,-31,.55,A_WHITE));
    if (t === "緑のマグカップ") return xCafeMug(A_DGREEN,"#7a5c42",
      aC(0,-16,5.4,A_WHITE) + aC(0,-16,3.2,A_DGREEN));
    if (t === "桜色のタンブラー") return xTumbler(A_PINK,"#e3a7b8",
      petals(-5,-26,5.4,A_WHITE,A_ROSE,5) +
      petals(6,-18,3.8,"#f2d7de",A_ROSE,5));
    if (t === "透明なタンブラー")
      return aL("M6 -44 L15 -62",A_DGREEN,4.4) +
        aR(-12,-51,24,8,3.4,A_GREY) +
        aD("M-13 -43 L13 -43 L11 -2 Q0 1 -11 -2Z","#dcefe8") +
        aD("M-11 -34 L11 -34 L10 -4 Q0 -1 -10 -4Z","#c98a5f") +
        aR(-7,-29,7,7,2,A_WHITE) + aR(2,-19,7,7,2,"#f2e8dc");
    if (t === "ステンレスタンブラー")
      return xTumbler(A_GREY,"#8a97a3",
        aL("M-6 -40 L-5 -6",A_WHITE,3.4) +
        aL("M-11 -14 L11 -14","#8a97a3",3.4));
    if (t === "スリーブ付きカップ")
      return aR(-13,-53,26,7,3,A_GREY) +
        aD("M-14 -46 L14 -46 L11 -2 Q0 1 -11 -2Z",A_WHITE) +
        aD("M-13 -33 L13 -33 L12 -15 L-12 -15Z","#c9a877") +
        aHeart(0,-24,.8,A_WHITE);
    if (t === "湯呑み")
      return aD("M-13 -34 L13 -34 L10 -3 Q0 1 -10 -3Z",A_BLUE) +
        aE(0,-34,13,4,A_LEAF) +
        aL("M-12 -24 L12 -24 M-11 -15 L11 -15",A_WHITE,2.8) +
        aC(-6,-19.5,1.8,A_WHITE) + aC(0,-19.5,1.8,A_WHITE) +
        aC(6,-19.5,1.8,A_WHITE) + steam(-4,-42) + steam(5,-42);
    if (t === "湯のみ")
      return aD("M-13 -34 L13 -34 L10 -3 Q0 1 -10 -3Z",A_ROSE) +
        aE(0,-34,13,4,"#c98a5f") + aC(0,-19,5,A_WHITE) +
        aC(0,-19,2.8,A_ROSE) + steam(-4,-42) + steam(5,-42);
    if (t === "マシュマロココア")
      return xCafeMug("#b08256","#8a6a4a",
        aR(-11,-40,9,8,3,A_WHITE) + aR(-2,-42,9,8,3,"#fdf8ec") +
        aR(6,-39,8,7,3,A_WHITE));
    if (t === "カフェのトレー")
      return aR(-28,-10,56,9,4,A_WOOD) + aL("M-28 -6 L28 -6",A_WOOD2,3) +
        '<g transform="translate(-14 -8) scale(.72)">' +
        xPaperCup(A_DGREEN, aC(0,-25,5.4,A_WHITE)) + '</g>' +
        aD("M8 -10 L26 -10 L23 -24 L11 -24Z","#e8c49a") +
        aC(12,-26,5.4,"#c98a5f") + aC(18,-28,6,"#b08256") +
        aC(24,-25,5,"#c98a5f") + aC(17,-24,2.2,A_RED);
    return null;
  }
  function extraFoodTitle(t,c){
    var rv = ramenVariantTitle(t); if (rv) return rv;
    var cv = cafeVariantTitle(t); if (cv) return cv;
    /* drinks */
    if (/甘酒/.test(t)) return xMug(A_CREAM,A_WHITE,true) + aC(0,-31,3,A_YELLOW);
    if (/豆乳ラテ|カフェラテ|カプチーノ/.test(t))
      return xMug(c,A_CREAM,true) + aHeart(0,-30,.7,"#c98a5f") +
        (/カプチーノ/.test(t) ? aC(-6,-34,5,A_WHITE)+aC(5,-35,5.6,A_WHITE) : "");
    if (/エスプレッソ/.test(t)) return aE(0,-3,19,5,A_WHITE) +
      aD("M-11 -24 L11 -24 L9 -5 Q0 -2 -9 -5Z",A_WHITE) + aE(0,-24,11,3.6,"#b08256") + steam(0,-32);
    if (/アイスコーヒー/.test(t)) return xGlass("#c98a5f",true,false) + aR(-8,-30,8,8,2,A_WHITE) + aR(2,-20,8,8,2,"#f2e8dc");
    if (/アイスティー|ミルクティー|チャイ/.test(t)){
      if (/アイス/.test(t)) return xGlass("#e0a96b",true,false) + aC(11,-38,6,A_YELLOW) + aC(11,-38,3.2,A_CREAM);
      return xMug(c,/チャイ/.test(t)?"#e8c49a":"#f0d0a0",true) +
        (/チャイ/.test(t) ? aL("M8 -34 L16 -48",A_BROWN,3.4)+aC(-6,-31,2.6,A_ORANGE) : "");
    }
    if (/ジンジャーエール|コーラ|サイダー|クリームソーダ|メロンソーダ/.test(t)){
      var soda = /コーラ/.test(t) ? "#b08256" : /メロン|クリーム/.test(t) ? A_MINT :
                 /ジンジャー/.test(t) ? "#f0d98c" : "#cfe8ef";
      var s = xGlass(soda,true,/クリーム/.test(t));
      if (/クリーム/.test(t)) s += aC(0,-52,4.4,A_RED);
      if (/ジンジャー/.test(t)) s += aE(-13,-12,6.4,4.6,"#e8c49a",-20);
      return s;
    }
    if (/いちごミルク/.test(t)) return xGlass(A_PINK,true,true) + aC(-13,-40,5,A_RED) + leafAt(-10,-46,6,3,-24,A_DGREEN);
    if (/ジュース|青汁/.test(t)){
      var juice = /バナナ/.test(t) ? "#f6e3a1" : /みかん/.test(t) ? A_ORANGE :
                  /りんご/.test(t) ? "#f0d98c" : /ぶどう/.test(t) ? A_LILAC :
                  /桃/.test(t) ? A_PEACH : /トマト/.test(t) ? A_RED :
                  /野菜/.test(t) ? A_ORANGE : A_LEAF;
      var js = xGlass(juice,true,false);
      if (/バナナ/.test(t)) js += aD("M-16 -34 Q-22 -22 -16 -12 Q-12 -22 -9 -30Z",A_YELLOW);
      else if (/みかん/.test(t)) js += aC(13,-38,6,A_ORANGE) + leafAt(16,-45,6,3,24);
      else if (/りんご/.test(t)) js += aC(13,-38,6,A_RED) + leafAt(16,-45,6,3,24);
      else if (/ぶどう/.test(t)) js += aC(11,-40,4.4,A_PURPLE) + aC(16,-34,4.4,A_LILAC);
      else if (/桃/.test(t)) js += aC(13,-38,6.4,A_PEACH) + leafAt(16,-45,6,3,24);
      else if (/トマト/.test(t)) js += aC(13,-38,6,A_RED) + aP("8,-44 13,-48 18,-44 13,-42",A_DGREEN);
      else if (/野菜/.test(t)) js += aP("10,-44 17,-44 13,-32",A_ORANGE) + leafAt(13,-48,7,3.4,-16);
      else js += leafAt(-9,-43,8,4,-30,A_DGREEN) + leafAt(9,-44,8,4,28,A_LEAF);
      return js;
    }
    /* soups and porridge */
    if (/スープ|酸辣湯/.test(t)){
      var soup = /コーン/.test(t) ? "#f6e3a1" : /かぼちゃ/.test(t) ? A_ORANGE :
                 /じゃがいも/.test(t) ? A_CREAM : /玉ねぎ/.test(t) ? "#e8c49a" : "#e0b184";
      var bits = /コーン/.test(t) ? aC(-8,-28,3,A_YELLOW)+aC(4,-30,3,A_YELLOW)+aC(11,-26,2.6,A_DGREEN) :
                 /かぼちゃ/.test(t) ? aC(0,-29,3.4,A_WHITE)+leafAt(8,-31,6,3,24,A_DGREEN) :
                 /じゃがいも/.test(t) ? aR(-10,-31,8,6,2,"#f0d9ae")+aC(7,-28,2.8,A_DGREEN) :
                 /玉ねぎ/.test(t) ? aL("M-10 -29 q5 -4 10 0 q5 4 10 0","#c98a5f",3)+aR(-6,-34,12,5,2.4,"#f0d0a0") :
                 aL("M-12 -28 q6 -5 12 0 q6 5 12 0",A_RED,3)+aC(-4,-31,2.8,A_WHITE)+aC(8,-27,2.6,A_DGREEN);
      return bowlFood(soup,bits,c) + steam(-6,-36) + steam(7,-36);
    }
    if (/豚汁|けんちん汁|かす汁/.test(t)){
      var miso = /かす/.test(t) ? A_CREAM : "#e0b184";
      return bowlFood(miso, aR(-11,-30,8,6,2,A_ORANGE)+aR(3,-31,8,6,2,A_WHITE)+
        aL("M-4 -27 q5 -4 10 0",A_DGREEN,3)+
        (/豚汁/.test(t) ? aE(11,-27,5,3.4,A_ROSE,-16) : aC(-13,-26,3,A_WOOD2)), A_POT) +
        steam(-6,-36) + steam(7,-36);
    }
    if (/雑炊|おかゆ|七草がゆ/.test(t))
      return bowlFood(A_WHITE, aC(-8,-28,3.4,A_WHITE)+aC(5,-30,3.8,A_WHITE)+
        (/七草/.test(t) ? leafAt(-4,-32,7,3.4,-24,A_DGREEN)+leafAt(7,-33,7,3.4,24,A_LEAF)
         : /雑炊/.test(t) ? aC(0,-27,3.2,A_YELLOW)+aL("M-11 -31 q5 -4 10 0",A_DGREEN,3)
         : aC(0,-28,3,A_ROSE)), A_TEAL) + steam(-5,-36) + steam(6,-36);
    if (/ぜんざい|おしるこ/.test(t))
      return bowlFood("#c98b8b", aC(-9,-28,3.4,"#a97c7c")+aC(2,-30,3.6,"#a97c7c")+aC(11,-27,3.2,"#a97c7c")+
        (/ぜんざい/.test(t) ? aR(-6,-36,13,9,4,A_WHITE)+aL("M-6 -32 Q0 -36 7 -32","#e8c49a",2.6) : ""), A_POT) +
        steam(-6,-38) + steam(8,-38);
    /* noodles */
    if (/うどん|そば|冷麺|担々麺|ラーメン|つけ麺|油そば/.test(t)){
      if (/つけ麺/.test(t))
        return bowlFood("#f2e3c2", aL("M-14 -27 q5 -5 10 0 q5 5 10 0 q5 -5 10 0",A_CREAM,3.4), A_BLUE) +
          aD("M14 -20 L28 -20 L25 -4 Q21 -1 17 -4Z",A_POT) + aE(21,-20,7,2.8,"#c98a5f") +
          aL("M8 -28 L20 -44 M13 -26 L25 -40",A_WOOD2,2.8);
      var broth = /味噌ラーメン/.test(t) ? "#e0a96b" : /醤油ラーメン/.test(t) ? "#c98a5f" :
                  /塩ラーメン/.test(t) ? "#f2e3c2" : /豚骨/.test(t) ? A_CREAM :
                  /担々麺/.test(t) ? "#e09a5f" : /冷麺/.test(t) ? "#e8e0c8" :
                  /油そば/.test(t) ? "#f0d9ae" : /味噌煮込み/.test(t) ? "#c98a5f" :
                  /そば/.test(t) ? "#e8d9b8" : "#f2e3c2";
      var top = "";
      if (/きつね/.test(t)) top = aD("M-16 -32 L2 -34 L4 -24 L-13 -23Z","#e0a96b");
      else if (/天ぷらそば/.test(t)) top = aL("M6 -30 L16 -46",A_PEACH,7) + aC(-9,-28,4.4,A_LEAF);
      else if (/焼きうどん/.test(t)) top = aC(-10,-29,3.6,A_ROSE)+aL("M0 -32 L9 -26",A_DGREEN,3.4)+aC(12,-28,3.2,A_ORANGE);
      else if (/冷麺/.test(t)) top = aE(8,-29,6,4.6,A_WHITE)+aC(8,-29,2.8,A_YELLOW)+aR(-14,-31,9,5,2,A_MINT)+aC(-3,-27,3.4,A_RED);
      else if (/担々麺/.test(t)) top = aC(-8,-29,4.6,"#c98a5f")+aC(5,-31,4.2,"#b08256")+aL("M-13 -25 q6 -4 12 0",A_RED,3)+aC(12,-27,2.8,A_DGREEN);
      else if (/ラーメン|油そば/.test(t)) top = aE(10,-28,6,4.6,A_WHITE)+aC(10,-28,2.8,A_YELLOW)+
        aC(-11,-28,4.6,A_ROSE)+aL("M-4 -30 L-2 -38 M2 -30 L5 -38",A_LEAF,3)+
        (/豚骨/.test(t) ? aL("M-15 -33 q6 -4 12 0",A_PEACH,3.4) : /味噌/.test(t) ? aC(-2,-26,3,A_YELLOW) : "");
      else if (/味噌煮込み/.test(t)) top = aE(6,-29,6,4.6,A_WHITE)+aC(6,-29,2.8,A_YELLOW)+aC(-10,-28,3.6,A_ORANGE);
      var bowl = bowlFood(broth, aL("M-14 -26 q5 -5 10 0 q5 5 10 0 q5 -5 10 0",
        /そば/.test(t) ? "#c9b48a" : A_CREAM, 3.2) + top,
        /ラーメン|担々/.test(t) ? A_RED : /味噌煮込み/.test(t) ? A_POT : A_BLUE);
      if (/冷麺/.test(t)) return bowl;
      return bowl + aL("M12 -30 L26 -48 M17 -28 L30 -44",A_WOOD2,3) +
        (/焼きうどん|油そば/.test(t) ? "" : steam(-8,-38));
    }
    /* pasta and gratin */
    if (/ナポリタン|ミートソース|カルボナーラ|ペペロンチーノ|ボンゴレ/.test(t)){
      var sauce = /ナポリタン/.test(t) ? A_RED : /ミートソース/.test(t) ? "#c98a5f" :
                  /カルボナーラ/.test(t) ? A_CREAM : /ボンゴレ/.test(t) ? "#f2e3c2" : "#f0d98c";
      var bits2 = /ナポリタン/.test(t) ? aC(-10,-25,3.6,A_ROSE)+aL("M2 -28 L11 -22",A_DGREEN,3.4)+aC(13,-25,3,A_ORANGE) :
                  /ミートソース/.test(t) ? aC(-9,-25,4,"#b08256")+aC(6,-27,4.4,"#c98a5f")+leafAt(13,-27,6,3,24,A_DGREEN) :
                  /カルボナーラ/.test(t) ? aR(-12,-27,9,6,2.4,A_ROSE)+aE(8,-27,6,4.6,A_WHITE)+aC(8,-27,2.8,A_YELLOW) :
                  /ボンゴレ/.test(t) ? aD("M-15 -24 Q-8 -32 -2 -25 Q-8 -20 -15 -24Z",A_SAND)+aD("M4 -27 Q11 -34 16 -27 Q10 -22 4 -27Z",A_PEACH)+leafAt(0,-30,6,3,-18,A_DGREEN) :
                  aC(-8,-26,3,A_RED)+aL("M3 -29 L12 -23",A_DGREEN,3.2)+aC(13,-26,2.6,A_WHITE);
      return plateFood(sauce, aL("M-16 -20 q6 -8 12 -2 q6 6 12 0 q5 -5 10 -1 M-14 -13 q6 -7 12 -1 q6 6 12 0",
        "#e8c96b",3.6) + bits2) + aL("M15 -22 L28 -38",A_GREY,3);
    }
    if (/マカロニグラタン/.test(t))
      return aD("M-24 -22 L24 -22 L18 -4 L-18 -4Z",A_WHITE) + aE(0,-23,23,7,"#f0d98c") +
        aL("M-14 -25 q4 -4 8 0 M-2 -27 q4 -4 8 0 M9 -25 q4 -4 8 0","#e8b96b",3.4) +
        aC(-7,-22,2.6,A_ROSE) + aC(8,-23,2.6,A_DGREEN) + steam(0,-34);
    /* curry, hayashi, stew */
    if (/カレー|ハヤシライス/.test(t)){
      var curry = /グリーン/.test(t) ? "#7aa883" : /キーマ/.test(t) ? "#b08256" :
                  /ハヤシ/.test(t) ? "#b57a7a" : "#c98a5f";
      var cb = /チキン/.test(t) ? aE(10,-19,6,4.6,A_PEACH,-18)+aC(-2,-16,3,A_DGREEN) :
               /ビーフ/.test(t) ? aR(6,-23,9,7,2.6,"#b08256")+aC(15,-15,3,A_ORANGE) :
               /キーマ/.test(t) ? aC(7,-20,3.2,"#b08256")+aC(13,-16,3,"#b08256")+aE(11,-25,5,3.6,A_WHITE)+aC(11,-25,2.4,A_YELLOW) :
               /グリーン/.test(t) ? aL("M5 -22 L13 -16",A_DGREEN,3.6)+aC(14,-21,3.4,A_RED)+aC(8,-15,3,A_WHITE) :
               /スープカレー/.test(t) ? aR(5,-24,8,10,3,A_ORANGE)+aL("M13 -24 L17 -34",A_DGREEN,3.4)+aE(15,-15,5,4,A_YELLOW) :
               /カツ/.test(t) ? aE(10,-18,10,6,"#e0b184",-14)+aL("M5 -23 L7 -13 M11 -24 L12 -14","#c98a5f",2.8) :
               aR(6,-22,9,7,2.6,A_ROSE)+aC(15,-15,3,A_ORANGE);
      if (/スープカレー/.test(t))
        return bowlFood(curry, cb, c) + aE(-24,-8,11,5,A_WHITE) + aC(-24,-13,5,A_WHITE);
      return plateFood("#f6ecd6", aE(-10,-16,12,7.6,"#fdf8ec") +
        aE(9,-17,13,8.4,curry) + cb +
        aC(-13,-19,3.4,A_WHITE) + aC(-6,-22,3,A_WHITE));
    }
    if (/シチュー/.test(t)){
      var stew = /ビーフ/.test(t) ? "#c98a5f" : A_CREAM;
      return bowlFood(stew, aR(-12,-31,9,7,2.6,/ビーフ/.test(t)?"#b08256":A_WHITE)+
        aC(4,-29,4,A_ORANGE)+aC(12,-27,3.4,A_DGREEN)+aR(-3,-26,7,5,2,"#f0d9ae"), c) +
        steam(-6,-37) + steam(7,-37);
    }
    /* rice bowls */
    if (/炊き込みご飯|混ぜご飯|お茶漬け|卵かけご飯|丼|うな重/.test(t)){
      if (/うな重/.test(t))
        return aR(-24,-26,48,24,5,A_POT) + aR(-20,-30,40,9,4,A_WHITE) +
          aD("M-18 -29 Q-6 -36 6 -30 Q16 -36 19 -29 Q8 -24 -4 -27 Q-14 -24 -18 -29Z","#c98a5f") +
          aL("M-12 -30 L-10 -26 M0 -31 L1 -27 M11 -30 L12 -26","#a97c50",2.6);
      var rice = /炊き込み/.test(t) ? "#f0d9ae" : /お茶漬け/.test(t) ? "#dce8d8" : A_WHITE;
      var rb = /炊き込み/.test(t) ? aC(-9,-29,3.4,A_ORANGE)+aC(3,-31,3.6,"#c9a877")+aC(12,-28,3,A_DGREEN)+aE(-2,-26,5,3.4,"#e8c49a",-16) :
               /混ぜご飯/.test(t) ? aC(-10,-29,3.2,A_DGREEN)+aC(0,-31,3.4,A_ORANGE)+aC(10,-28,3.2,A_YELLOW)+aC(-3,-26,2.8,A_ROSE) :
               /お茶漬け/.test(t) ? aC(0,-29,4.6,A_ROSE)+aL("M-13 -27 q6 -4 12 0",A_DGREEN,3.4)+aR(8,-33,8,6,2,A_GREY) :
               /卵かけ/.test(t) ? aE(0,-29,9,5.4,A_CREAM)+aC(0,-30,4.6,A_YELLOW)+aL("M-13 -26 L13 -26",A_BROWN,2.4) :
               /親子丼/.test(t) ? aE(-6,-29,9,5.4,"#f6e3a1",-12)+aE(8,-28,8,5,"#f0d98c",14)+aC(-8,-31,3.4,A_PEACH)+aL("M2 -33 L10 -27",A_DGREEN,3.2) :
               /牛丼/.test(t) ? aE(-8,-29,9,5,"#c98a5f",-14)+aE(7,-28,9,5,"#b08256",12)+aL("M-13 -25 q7 -4 14 0",A_PEACH,3.4)+aC(13,-31,3.4,A_ROSE) :
               /豚丼/.test(t) ? aE(-8,-29,9,5,A_ROSE,-14)+aE(7,-28,9,5,"#e3a7b8",12)+aL("M-4 -33 L6 -27",A_DGREEN,3.2) :
               /天丼/.test(t) ? aL("M-6 -28 L-14 -44",A_PEACH,8)+aL("M6 -28 L10 -46",A_PEACH,8)+aC(-13,-30,4.4,A_LEAF)+aC(14,-29,4,A_ORANGE) :
               /かつ丼/.test(t) ? aE(0,-28,15,7,"#e0b184")+aL("M-9 -33 L-7 -24 M0 -34 L1 -23 M9 -33 L10 -24","#c98a5f",2.8)+aE(-13,-30,6,4,"#f6e3a1",-16) :
               aD("M-16 -28 Q-8 -36 0 -29 Q-8 -24 -16 -28Z",A_ROSE)+aD("M1 -30 Q10 -37 17 -30 Q9 -25 1 -30Z",A_RED)+aC(-4,-32,3.2,A_YELLOW)+aC(11,-26,2.8,A_DGREEN);
      return bowlFood(rice, rb, /丼/.test(t) ? A_POT : A_BLUE) + steam(-7,-38) + steam(8,-38);
    }
    /* grilled fish */
    if (/塩焼き|開き|ぶりの照り焼き|さばの味噌煮/.test(t)){
      var fishCol = /鮭/.test(t) ? A_ROSE : /さんま/.test(t) ? A_BLUE : /あじ/.test(t) ? A_GREY :
                    /ぶり/.test(t) ? "#e8c49a" : A_BLUE;
      var s2 = aE(0,-6,27,8,A_WHITE) + fishShape(-2,-16,/さんま/.test(t)?1.45:1.25,fishCol,A_GREY);
      if (/塩焼き/.test(t)) s2 += aC(18,-10,4.6,A_YELLOW) + aL("M-12 -20 L-9 -13 M-3 -22 L0 -14",A_BROWN,2.6);
      else if (/開き/.test(t)) s2 += aL("M-14 -22 L10 -12",A_WHITE,3) + aC(17,-9,4,A_YELLOW);
      else if (/照り焼き/.test(t)) s2 += aL("M-14 -21 Q0 -27 13 -20","#c98a5f",4.6) + leafAt(18,-12,7,3.6,24,A_DGREEN);
      else s2 += aE(2,-13,17,6,"#e0b184") + aL("M-10 -16 q6 -4 12 0",A_DGREEN,3);
      return s2;
    }
    /* egg dishes */
    if (/茶碗蒸し/.test(t))
      return bowlFood("#f6e3a1", aC(-7,-29,3.4,A_PEACH)+aC(5,-30,3.2,A_DGREEN)+aC(11,-27,2.8,A_ROSE), A_POT) +
        aE(18,-8,10,5,A_POT) + steam(-5,-37);
    if (/だし巻き卵/.test(t))
      return plateFood(A_YELLOW, aR(-19,-25,13,14,4,"#f0d98c")+aR(-5,-27,13,16,4,A_YELLOW)+aR(9,-25,13,14,4,"#f6e3a1")+
        aL("M-16 -18 Q-13 -21 -10 -18 M-2 -20 Q1 -23 4 -20 M12 -18 Q15 -21 18 -18","#e8b96b",2.4)+
        aE(-19,-27,7,4,A_WHITE,-18));
    if (/ベーコンエッグ/.test(t))
      return plateFood(A_WHITE, aD("M-20 -16 Q-14 -24 -4 -21 Q4 -25 10 -18 Q16 -12 8 -9 Q-6 -6 -16 -10 Q-22 -12 -20 -16Z",A_WHITE)+
        aC(-4,-17,6,A_YELLOW)+aD("M8 -22 Q16 -26 21 -20 L19 -13 Q12 -16 8 -15Z",A_ROSE)+
        aL("M10 -19 Q15 -21 19 -17",A_WHITE,2.6));
    /* tofu */
    if (/冷ややっこ|湯豆腐|揚げ出し豆腐|高野豆腐/.test(t)){
      if (/湯豆腐/.test(t))
        return aD("M-23 -24 L23 -24 L18 -4 L-18 -4Z",A_GREY) + aE(0,-24,22,6,"#dcefe8") +
          aR(-15,-32,13,10,3,A_WHITE) + aR(3,-33,13,11,3,A_WHITE) + aL("M-8 -34 L-4 -40 M8 -35 L12 -41",A_DGREEN,3) +
          steam(-9,-42) + steam(9,-42);
      var tofuCol = /揚げ出し/.test(t) ? "#e8c49a" : /高野/.test(t) ? "#f0d9ae" : A_WHITE;
      return bowlFood(/揚げ出し/.test(t) ? "#e0b184" : "#f2ecd8",
        aR(-14,-34,13,11,3,tofuCol)+aR(2,-35,13,12,3,tofuCol)+
        aC(-7,-36,2.8,A_DGREEN)+aC(9,-37,2.6,A_DGREEN)+
        (/冷ややっこ/.test(t) ? aC(0,-27,3,A_BROWN) : aL("M-12 -26 q6 -4 12 0",A_DGREEN,3)), A_TEAL);
    }
    /* simmered and side dishes */
    if (/肉じゃが|筑前煮|ひじき|切り干し|きんぴら|おひたし|ミートボール|ロールキャベツ|チキン南蛮|鶏の照り焼き|生姜焼き|しぐれ煮|天ぷら盛り合わせ|かき揚げ/.test(t)){
      if (/天ぷら盛り合わせ|かき揚げ/.test(t)){
        if (/かき揚げ/.test(t))
          return plateFood("#f0d0a0", aE(0,-17,18,10,"#f0d0a0")+
            aL("M-14 -22 q6 -6 12 -1 M-4 -26 q6 -5 12 0 M-12 -14 q7 -5 14 0","#e0a96b",3.6)+
            aC(-7,-20,3,A_ORANGE)+aC(7,-18,3,A_DGREEN)+aC(0,-24,2.8,A_PEACH));
        return plateFood(A_WHITE, aL("M-8 -20 L-17 -42",A_PEACH,8)+aL("M4 -21 L4 -46",A_PEACH,8)+
          aC(-13,-27,6,A_LEAF)+aC(13,-28,6.4,A_ORANGE)+aE(14,-18,8,5.4,"#f0d0a0",-18)+aC(-16,-16,4,A_YELLOW));
      }
      if (/ロールキャベツ/.test(t))
        return bowlFood("#f2e3c2", aE(-9,-27,10,7,A_MINT,-14)+aE(10,-28,10,7,A_LEAF,14)+
          aL("M-15 -30 Q-9 -24 -3 -30 M4 -31 Q10 -25 16 -31",A_WHITE,2.8)+aC(0,-24,3,A_ORANGE), c) + steam(0,-38);
      if (/ミートボール/.test(t))
        return plateFood("#c98a5f", aC(-12,-19,7.6,"#b08256")+aC(1,-23,8,"#c98a5f")+aC(13,-18,7.4,"#b08256")+
          aC(-4,-15,3,A_DGREEN)+aC(8,-26,2.8,A_DGREEN));
      if (/チキン南蛮/.test(t))
        return plateFood("#e0b184", aE(-8,-18,12,8,"#e0b184",-12)+aE(10,-17,11,7.6,"#e8c49a",14)+
          aE(0,-24,13,6,A_CREAM)+aC(-6,-25,2.6,A_YELLOW)+aC(6,-24,2.6,A_DGREEN)+aE(-18,-22,8,5,A_MINT,-20));
      if (/照り焼き|生姜焼き|しぐれ煮/.test(t)){
        var meat = /鶏/.test(t) ? "#e8c49a" : /豚|生姜/.test(t) ? A_ROSE : "#b08256";
        return plateFood(meat, aE(-9,-18,12,8,meat,-12)+aE(10,-17,11,7.6,meat,14)+
          aL("M-17 -22 Q0 -28 17 -21","#c98a5f",4.4)+
          (/生姜/.test(t) ? aE(0,-25,8,4.4,"#f0d9ae") : leafAt(17,-24,7,3.6,24,A_DGREEN))+
          aE(-19,-23,8,5,A_MINT,-20));
      }
      var side = /肉じゃが/.test(t) ? aR(-13,-31,10,8,3,"#f0d9ae")+aC(5,-29,4.6,A_ORANGE)+aE(12,-26,6,4.4,"#b08256",-16)+aC(-2,-25,3,A_DGREEN) :
                 /筑前煮/.test(t) ? aC(-11,-28,4.6,A_ORANGE)+aR(-3,-32,9,7,2.6,"#e8c49a")+aC(10,-27,4.2,A_DGREEN)+aE(2,-24,6,4,A_PEACH,-14) :
                 /ひじき/.test(t) ? aL("M-13 -28 q6 -5 12 0 q6 5 12 0 M-11 -23 q6 -4 12 0 q5 4 10 0",A_GREY,3.6)+aR(-4,-32,8,6,2,A_ORANGE)+aC(10,-29,3,A_YELLOW) :
                 /切り干し/.test(t) ? aL("M-14 -29 q7 -5 14 0 q7 5 14 0 M-12 -23 q7 -4 13 0 q6 4 11 0","#f0d9ae",3.8)+aC(-6,-31,3,A_ORANGE)+aC(8,-27,2.8,A_DGREEN) :
                 /きんぴら/.test(t) ? aL("M-15 -30 L12 -24 M-13 -24 L14 -29 M-10 -33 L10 -20","#e0a96b",4)+aC(0,-28,2.6,A_DGREEN)+aC(-8,-26,2.4,A_WHITE) :
                 leafAt(-10,-31,10,5.6,-28,A_DGREEN)+leafAt(8,-32,10,5.6,26,A_LEAF)+aL("M-13 -25 q7 -4 14 0 q6 4 12 0",A_BROWN,3);
      return bowlFood(/おひたし/.test(t) ? "#dce8d8" : "#e8c49a", side, A_TEAL) +
        (/おひたし/.test(t) ? "" : steam(-6,-38)+steam(7,-38));
    }
    return null;
  }
  function extraFeelingsTitle(t,c){
    if (/ぬいぐるみ|抱きぐるみ/.test(t)){
      if (/抱きぐるみ/.test(t))
        return '<g transform="translate(0 4) scale(1.12)">' + plushShape("テディベア",c) + '</g>' +
          aHeart(0,-52,1.1,A_ROSE);
      var animal = /うさぎ/.test(t) ? "うさぎの置物" : /猫/.test(t) ? "猫の置物" :
                   /犬/.test(t) ? "犬の置物" : /ペンギン/.test(t) ? "ペンギンの置物" :
                   /羊/.test(t) ? "ひつじの置物" : /パンダ/.test(t) ? "パンダの置物" : "すずめの置物";
      if (/パンダ/.test(t))
        return aC(-13,-42,7.6,A_GREY) + aC(13,-42,7.6,A_GREY) +
          aE(0,-17,16,15,A_WHITE) + aE(0,-14,9.6,10,A_CREAM) + aC(0,-36,13,A_WHITE) +
          aE(-5,-38,3.6,4.6,A_GREY,20) + aE(5,-38,3.6,4.6,A_GREY,-20) +
          eye(-5,-38) + eye(5,-38) + aC(0,-32,2.4,A_GREY) + smile(0,-29) +
          aE(-17,-22,6,10,A_GREY,28) + aE(17,-22,6,10,A_GREY,-28) +
          aE(-11,-3,8,5,A_GREY) + aE(11,-3,8,5,A_GREY) + aHeart(17,-52,.9,A_ROSE);
      return animalTitle(animal,c) + aHeart(17,-42,.9,A_ROSE) +
        aL("M-16 -6 Q0 -1 16 -6",A_WHITE,3.4);
    }
    if (/寄り添う|眠る|あくび/.test(t)){
      var pet = /犬/.test(t) ? "犬の置物" : "猫の置物";
      if (/寄り添う/.test(t))
        return '<g transform="translate(-15 0) scale(.78)">' + animalTitle(pet,c) + '</g>' +
          '<g transform="translate(15 0) scale(-.78 .78)">' + animalTitle(pet,A_SKY) + '</g>' +
          aHeart(0,-44,1,A_ROSE);
      if (/眠る/.test(t))
        return aE(0,-6,26,7,c) + '<g transform="translate(0 -4) scale(1 .74)">' +
          animalTitle(pet,c) + '</g>' +
          aD("M17 -52 A11 11 0 1 0 17 -32 A8.6 8.6 0 1 1 17 -52Z",A_YELLOW) +
          aStar(-19,-46,5,A_YELLOW);
      return animalTitle(pet,c) + aE(26,-26,6,7.6,"#c98b8b") + aE(26,-23,3.6,3.4,A_ROSE) +
        aL("M-20 -44 q-4 6 0 12",A_SKY,3);
    }
    if (/人形/.test(t)){
      if (/手つなぎ/.test(t))
        return xPerson(-14,A_BLUE) + xPerson(14,A_ROSE) +
          aL("M-6 -24 Q0 -19 6 -24",A_PEACH,4.4) + aHeart(0,-52,1.1,A_ROSE);
      if (/肩寄せ/.test(t))
        return '<g transform="rotate(7 -12 0)">' + xPerson(-12,A_TEAL) + '</g>' +
          '<g transform="rotate(-7 12 0)">' + xPerson(12,A_PEACH) + '</g>' + aHeart(0,-54,1,A_ROSE);
      if (/背中合わせ/.test(t))
        return '<g transform="translate(-11 0) scale(-1 1)">' + xPerson(0,A_LILAC) + '</g>' +
          xPerson(11,A_MINT) + aL("M0 -44 L0 -10",A_WHITE,3);
      if (/おんぶ/.test(t))
        return xPerson(-4,A_BLUE) + '<g transform="translate(13 -26) scale(.66)">' +
          xPerson(0,A_YELLOW) + '</g>' + aL("M4 -30 Q12 -26 16 -18",A_PEACH,4);
      return xPerson(-6,A_ROSE) + '<g transform="translate(12 -14) scale(.6)">' +
        xPerson(0,A_SKY) + '</g>' + aL("M1 -24 Q8 -20 13 -24",A_PEACH,4.4);
    }
    if (/糸電話/.test(t))
      return aP("-28,-34 -12,-28 -12,-14 -28,-8",A_ROSE) + aP("28,-34 12,-28 12,-14 28,-8",A_SKY) +
        aE(-28,-21,3.4,13,"#e3a7b8") + aE(28,-21,3.4,13,A_BLUE) +
        aL("M-12 -21 Q0 -12 12 -21",A_GREY,2.4) + aHeart(0,-38,.9,A_ROSE);
    if (/トランシーバー/.test(t))
      return aL("M10 -44 L18 -62",A_GREY,4) + aC(19,-63,3.4,A_RED) +
        aR(-13,-46,26,44,8,c) + aR(-8,-40,16,12,4,"#cfe8ef") +
        aL("M-8 -20 L8 -20 M-8 -14 L8 -14",A_WHITE,3.4) + aC(0,-7,3.6,A_YELLOW) +
        aL("M16 -52 q7 5 0 12 M21 -57 q10 9 0 20",A_GOLD,2.8);
    if (/伝書鳩/.test(t))
      return basePlinth(A_WOOD) + bird({body:A_GREY,beak:"point",wing:A_BLUE,belly:A_WHITE}) +
        aR(17,-38,13,9,2.4,A_WHITE) + aHeart(23,-34,.55,A_ROSE);
    if (/メッセージボトル|願い事ボトル/.test(t))
      return aR(-6,-54,12,8,3,A_WOOD2) +
        aD("M-6 -47 L6 -47 L13 -36 L13 -4 Q13 0 8 0 L-8 0 Q-13 0 -13 -4 L-13 -36Z","#dcefe8") +
        (/願い事/.test(t) ? aStar(0,-24,10,A_YELLOW)+aStar(-6,-12,5,A_PINK)+aStar(7,-13,4.4,A_SKY)
                         : aR(-8,-34,16,26,4,A_CREAM)+aL("M-5 -27 L5 -27 M-5 -20 L3 -20",A_GREY,2.4)+aHeart(0,-13,.8,A_ROSE));
    if (/写真額/.test(t)) return photoFrameShape(/家族/.test(t) ? "家族写真" : "集合写真", c);
    if (/ペアマグカップ/.test(t))
      return '<g transform="translate(-14 0) scale(.86)">' + xMug(A_ROSE,A_CREAM,false) + '</g>' +
        '<g transform="translate(15 0) scale(-.86 .86)">' + xMug(A_SKY,A_CREAM,false) + '</g>' +
        aHeart(0,-42,1,A_ROSE);
    if (/ペアグラス/.test(t))
      return '<g transform="translate(-13 2) scale(.88)">' + xGlass(A_ROSE,false,false) + '</g>' +
        '<g transform="translate(14 2) scale(.88)">' + xGlass(A_SKY,false,false) + '</g>' +
        aHeart(0,-48,1,A_ROSE);
    if (/おそろいのキーホルダー/.test(t))
      return '<circle cx="-13" cy="-44" r="8" fill="none" stroke="'+A_GREY+'" stroke-width="3.4"/>' +
        '<circle cx="14" cy="-44" r="8" fill="none" stroke="'+A_GREY+'" stroke-width="3.4"/>' +
        aL("M-13 -36 L-13 -29 M14 -36 L14 -29",A_GREY,3) +
        aHeart(-13,-18,1.5,A_ROSE) + aHeart(14,-18,1.5,A_SKY);
    if (/おそろいのミサンガ/.test(t))
      return '<circle cx="-13" cy="-24" r="16" fill="none" stroke="'+A_ROSE+'" stroke-width="6"/>' +
        '<circle cx="14" cy="-24" r="16" fill="none" stroke="'+A_SKY+'" stroke-width="6"/>' +
        aL("M-27 -32 Q-13 -24 1 -32 M0 -32 Q14 -24 28 -32",A_WHITE,2.6) +
        aC(-13,-7,3.6,A_YELLOW) + aC(14,-7,3.6,A_YELLOW);
    if (/こたつ布団/.test(t))
      return xFolded(A_ROSE,"stripe") + aR(-26,-8,52,7,3.4,A_WOOD) + aC(-11,-13,4.4,A_PEACH) + aC(11,-13,4.4,A_PEACH);
    if (t === "こたつ")
      return aD("M-26 -22 L26 -22 L20 -2 L-20 -2Z",A_ROSE) + aR(-28,-30,56,9,4,A_WOOD) +
        aL("M-20 -14 Q0 -8 20 -14",A_WHITE,3.4) + aC(-10,-36,5,A_PEACH) + aC(11,-36,5,A_PEACH) +
        steam(0,-44);
    if (/火鉢/.test(t))
      return aD("M-22 -26 L22 -26 L16 -4 L-16 -4Z",A_WOOD2) + aE(0,-26,22,6,A_GREY) +
        aC(-8,-28,4.6,"#c98b8b") + aC(3,-30,5,A_ORANGE) + aC(11,-27,4,"#e0a96b") +
        aL("M-14 -4 L-16 1 M14 -4 L16 1",A_BROWN,4) + steam(0,-40);
    if (/囲炉裏の模型/.test(t))
      return basePlinth(A_WOOD) + aR(-24,-20,48,15,4,A_SAND) + aR(-14,-24,28,10,4,A_GREY) +
        aD("M0 -38 Q8 -28 4 -21 Q1 -18 0 -21 Q-2 -18 -5 -22 Q-8 -30 0 -38Z",A_ORANGE) +
        aL("M-18 -44 L18 -44 M0 -44 L0 -34",A_BROWN,3.4) + aC(0,-31,4,A_GREY);
    if (/薪ストーブの模型/.test(t))
      return basePlinth(A_SAND) + aR(-17,-40,34,34,8,A_GREY) + aR(-12,-35,24,20,6,"#f6d9c9") +
        aD("M0 -33 Q8 -24 4 -17 Q1 -14 0 -17 Q-2 -14 -5 -18 Q-8 -26 0 -33Z",A_ORANGE) +
        aL("M8 -40 L14 -54",A_GREY,5) + aR(18,-14,13,9,3,A_WOOD2) + aC(21,-10,3,A_SAND) + aC(27,-10,3,A_SAND);
    if (/オイルヒーター|パネルヒーター/.test(t)){
      var fins = "", i;
      for (i=0;i<5;i++) fins += aR(-19+i*8.4,-42,6.4,36,3.2,/パネル/.test(t)?A_WHITE:c);
      return fins + aL("M-20 -30 L20 -30",A_WHITE,3) +
        aC(14,-36,3.2,A_ORANGE) + aL("M-14 -6 L-16 1 M14 -6 L16 1",A_GREY,4) +
        steam(-8,-50) + steam(8,-50);
    }
    if (/アロマディフューザー/.test(t))
      return aD("M-16 -4 Q-18 -30 -6 -40 L6 -40 Q18 -30 16 -4Z",c) + aE(0,-40,7,3.4,A_WHITE) +
        aC(0,-18,4.4,A_WHITE) + aL("M-4 -44 q-5 -7 0 -13 M5 -44 q5 -7 0 -13","#c3d6df",2.8) +
        leafAt(14,-12,7,3.6,26,A_LEAF);
    if (/アロマストーン/.test(t))
      return aE(0,-6,22,6,A_WOOD) + aE(-11,-14,10,7,A_GREY,-14) + aE(9,-16,11,8,"#c9d4da",12) +
        aE(0,-25,8,6,A_WHITE) + aC(-3,-27,2.4,A_LILAC) + leafAt(16,-24,7,3.6,28,A_LEAF);
    if (/精油瓶/.test(t))
      return aR(-6,-52,12,10,3,A_BROWN) + aD("M-6 -43 L6 -43 L11 -34 L11 -4 Q11 0 6 0 L-6 0 Q-11 0 -11 -4 L-11 -34Z",A_LILAC) +
        aR(-11,-28,22,15,3,A_WHITE) + leafAt(0,-21,7,4,-28,A_LEAF) +
        '<g transform="translate(17 0) scale(.72)">' + bottleShape(A_MINT,"leaf") + '</g>';
    if (t === "お香")
      return aE(0,-6,20,6,A_WOOD) + aL("M-4 -8 L-12 -44 M2 -8 L2 -48 M8 -8 L16 -42",A_BROWN,3.2) +
        aC(-12,-45,2.8,A_ORANGE) + aC(2,-49,2.8,A_ORANGE) + aC(16,-43,2.8,A_ORANGE) +
        aL("M0 -54 q6 -6 1 -12",A_GREY,2.4);
    if (/ろうそく立て|キャンドルホルダー/.test(t))
      return (/ホルダー/.test(t) ? aD("M-15 -30 L15 -30 L12 -4 L-12 -4Z","#f6e3c8")+aE(0,-30,15,4.6,A_GOLD)
                                : aE(0,-4,19,5.4,A_GOLD)+aL("M0 -6 L0 -14",A_GOLD,5)) +
        aR(-8,-34,16,22,5,c) + aL("M-8 -27 Q-3 -22 2 -27 Q6 -31 8 -27",A_WHITE,3.4) +
        aD("M0 -48 Q7 -40 0 -34 Q-7 -40 0 -48Z",A_YELLOW);
    if (/間接照明|ナイトライト|常夜灯|読書灯|ブックライト/.test(t)){
      if (/ブックライト/.test(t))
        return aD("M-22 -8 Q-11 -14 0 -9 Q11 -14 22 -8 L22 -34 Q11 -40 0 -35 Q-11 -40 -22 -34Z",A_WHITE) +
          aL("M0 -35 L0 -9",A_GREY,2.6) + aL("M-16 -28 L-5 -30 M5 -30 L16 -28",A_GREY,2.4) +
          aL("M14 -36 Q20 -48 12 -52",A_GREY,3.4) + aC(10,-52,5,A_YELLOW) + aStar(10,-52,8,"#f6ecc0");
      if (/読書灯/.test(t))
        return aE(0,-4,17,5,A_WOOD) + aL("M-8 -6 L-8 -38 Q-8 -48 4 -48",A_GREY,4.4) +
          aP("-2,-56 18,-48 8,-38",A_YELLOW) + aC(7,-46,4.4,A_WHITE) +
          aR(8,-18,17,14,3,A_ROSE) + aL("M12 -13 L21 -13",A_WHITE,2.6);
      if (/常夜灯/.test(t))
        return aR(-13,-42,26,38,9,"#fdf3d8") + aD("M7 -36 A10 10 0 1 0 7 -17 A8 8 0 1 1 7 -36Z",A_YELLOW) +
          aStar(-7,-32,4.4,A_GOLD) + aR(-8,-8,16,5,2.5,A_GREY);
      if (/ナイトライト/.test(t))
        return aStar(0,-28,22,A_YELLOW) + eye(-4,-29) + eye(4,-29) + smile(0,-24) +
          aR(-12,-6,24,5,2.5,A_WOOD);
      return aE(0,-4,18,5,A_WOOD) + aL("M0 -6 L0 -30",A_WOOD2,5) +
        aD("M-19 -30 A19 17 0 0 1 19 -30Z","#fdf3d8") + aE(0,-30,19,4.6,A_YELLOW) +
        aL("M-24 -40 q-5 6 0 12 M24 -40 q5 6 0 12","#f6e3a1",3);
    }
    if (/マッサージャー|肩もみ器|首もみ器|ツボ押し棒/.test(t)){
      if (/ツボ押し/.test(t))
        return '<g transform="rotate(24)">' + aR(-5,-48,10,40,5,A_WOOD) +
          aC(0,-52,8,A_WOOD2) + aL("M-5 -30 L5 -30",A_WHITE,3) + '</g>' + aStar(17,-44,6,A_YELLOW);
      if (/フット/.test(t))
        return aD("M-24 -8 Q-24 -28 -8 -30 L16 -28 Q25 -26 24 -12 L24 -6 L-24 -6Z",c) +
          aE(-10,-24,9,5,A_WHITE,-14) + aE(11,-24,9,5,A_WHITE,14) +
          aC(-10,-25,3,A_ROSE) + aC(11,-25,3,A_ROSE) + aR(-24,-8,48,6,3,A_GREY);
      if (/肩もみ|首もみ/.test(t))
        return aD("M-22 -6 Q-26 -38 -8 -44 Q0 -47 8 -44 Q26 -38 22 -6 L13 -6 Q15 -30 0 -32 Q-15 -30 -13 -6Z",c) +
          aC(-16,-24,6,A_WHITE) + aC(16,-24,6,A_WHITE) + aC(-16,-24,2.8,A_ROSE) + aC(16,-24,2.8,A_ROSE) +
          aL("M22 -12 Q30 -8 28 2",A_GREY,3);
      if (/頭皮/.test(t))
        return aD("M-19 -28 A19 18 0 0 1 19 -28Z",c) + aL("M-15 -28 L-15 -14 M-5 -28 L-5 -11 M5 -28 L5 -11 M15 -28 L15 -14",A_GREY,4) +
          aC(-15,-12,3.4,A_ROSE) + aC(-5,-9,3.4,A_ROSE) + aC(5,-9,3.4,A_ROSE) + aC(15,-12,3.4,A_ROSE) +
          aR(-7,-52,14,8,4,A_WHITE);
      return aR(-11,-42,22,38,10,c) + aC(-6,-36,5,A_WHITE) + aC(6,-36,5,A_WHITE) +
        aC(-6,-36,2.4,A_ROSE) + aC(6,-36,2.4,A_ROSE) + aL("M-11 -20 L11 -20",A_WHITE,3.4) +
        aE(0,-10,7,4.4,A_PEACH);
    }
    if (/ストレッチポール|フォームローラー|バランスボール/.test(t)){
      if (/バランスボール/.test(t))
        return aC(0,-24,23,c) + aL("M-20 -36 Q0 -26 20 -36 M-22 -22 Q0 -13 22 -22",A_WHITE,3.4) +
          aC(-8,-38,4.4,A_WHITE);
      var roll = /ストレッチ/.test(t) ? A_TEAL : A_LILAC;
      return '<g transform="rotate(-14)">' + aR(-27,-30,54,24,12,roll) +
        aE(-27,-18,6,12,A_WHITE) + aE(27,-18,6,12,A_WHITE) +
        aL("M-14 -30 L-14 -6 M0 -30 L0 -6 M14 -30 L14 -6",A_WHITE,3.2) + '</g>';
    }
    if (/安楽椅子|ゆりかご椅子|足置き台|シャワーチェア/.test(t)){
      if (/足置き台/.test(t))
        return aR(-23,-24,46,18,9,c) + aL("M-16 -6 L-18 1 M16 -6 L18 1",A_WOOD2,4.6) +
          aC(0,-15,4,A_WHITE) + aE(-11,-27,8,4.4,A_PEACH,-14) + aE(11,-27,8,4.4,A_PEACH,14);
      if (/シャワーチェア/.test(t))
        return chairShape(A_SKY,"bath") + aL("M-14 -48 q3 6 0 11 M0 -50 q3 6 0 11 M14 -48 q3 6 0 11",A_SKY,3);
      if (/ゆりかご/.test(t))
        return aL("M-26 -4 Q0 6 26 -4",A_WOOD2,4.6) +
          aD("M-24 -42 Q-24 -12 0 -10 Q24 -12 24 -42 Q12 -34 0 -36 Q-12 -34 -24 -42Z",c) +
          aC(0,-30,7,A_WHITE) + aHeart(0,-22,.9,A_WHITE) +
          aL("M-24 -42 L-28 -52 M24 -42 L28 -52",A_WOOD2,3.6);
      return aD("M-24 -6 L-18 -42 Q-16 -52 -6 -52 L10 -50 Q19 -48 18 -38 L20 -24 L27 -20 L25 -6Z",c) +
        aR(-22,-22,38,12,6,A_WHITE) + aR(-26,-30,10,20,5,c) + aR(16,-30,10,20,5,c) +
        aL("M-16 -6 L-18 1 M18 -6 L20 1",A_WOOD2,4.4);
    }
    if (/枕|ピロー|クッション/.test(t)){
      if (/ネックピロー/.test(t))
        return aD("M-20 -8 Q-24 -38 -8 -44 Q0 -47 8 -44 Q24 -38 20 -8 L11 -8 Q13 -30 0 -32 Q-13 -30 -11 -8Z",c) +
          aC(-16,-24,3.4,A_WHITE) + aC(16,-24,3.4,A_WHITE);
      if (/円座/.test(t))
        return aE(0,-14,25,12,c) + aE(0,-16,12,6,A_WHITE) + aE(0,-17,7,3.6,"#f2e8ee");
      if (/冷却ジェル枕/.test(t))
        return aR(-24,-30,48,26,11,A_SKY) + aR(-18,-25,36,16,8,"#cfe8ef") +
          snowflakeShape(A_WHITE).replace(/-28/g,"-17");
      if (/バスピロー|入浴用クッション/.test(t))
        return aD("M-24 -16 L24 -16 L19 -2 L-19 -2Z","#cfe8ef") + aE(0,-16,24,6,A_WHITE) +
          aR(-17,-36,34,19,9,c) + aC(-8,-27,3,A_WHITE) + aC(8,-27,3,A_WHITE) +
          aC(-19,-24,4,"#e6f3f7") + aC(20,-26,4.6,"#dcefe8");
      if (/腰当て|背もたれ/.test(t))
        return aR(-19,-44,38,42,13,c) + aR(-13,-38,26,30,9,A_WHITE) +
          (/腰当て/.test(t) ? aE(0,-24,11,7,A_ROSE) : aL("M-10 -34 L10 -34 M-10 -24 L10 -24",c,3.4)) +
          aL("M-19 -12 L-27 -6 M19 -12 L27 -6",A_GREY,3.4);
      return aR(-25,-32,50,29,13,c) + aR(-19,-27,38,19,9,A_WHITE) +
        aC(-19,-27,3.4,c) + aC(19,-27,3.4,c) + aC(-19,-8,3.4,c) + aC(19,-8,3.4,c) +
        aStar(0,-17,6,A_YELLOW);
    }
    if (/布団|敷きパッド|マット|ブランケット|タオルケット|ガーゼケット|キルト|着る毛布|ひざ掛け/.test(t)){
      if (/昼寝用マット|ごろ寝マット/.test(t))
        return aP("-28,-4 0,-15 28,-4 0,6",c) + aP("-20,-5 0,-12 20,-5 0,3",A_WHITE) +
          aR(-24,-22,17,12,6,A_WHITE) + aStar(10,-9,5,A_YELLOW) +
          (/ごろ寝/.test(t) ? aC(16,-16,5,A_PEACH)+aD("M8 -12 Q16 -18 24 -12Z",A_SKY) : "");
      if (/着る毛布/.test(t))
        return garmentShape("coat",c) + aL("M-13 -38 L13 -38 M-14 -24 L14 -24",A_WHITE,3.6) +
          aHeart(0,-31,.9,A_WHITE);
      if (/袖付きひざ掛け/.test(t))
        return aR(-20,-36,40,34,9,c) + aR(-29,-34,11,24,5.4,c) + aR(18,-34,11,24,5.4,c) +
          aL("M-20 -24 L20 -24",A_WHITE,3.4) + aStar(0,-15,6,A_YELLOW);
      var pat = /パッチワーク/.test(t) ? "patch" : /編み物/.test(t) ? "knit" :
                /キルト/.test(t) ? "quilt" : /タオルケット|ガーゼケット|敷きパッド/.test(t) ? "stripe" : "";
      var col2 = /羽毛布団/.test(t) ? A_WHITE : /重みのある/.test(t) ? A_LILAC : c;
      var s3 = xFolded(col2,pat);
      if (/羽毛布団/.test(t)) s3 += aE(-10,-32,8,4.6,A_WHITE,-20) + aE(9,-34,8,4.6,"#f2f8f6",18) +
        aL("M-16 -28 Q0 -34 16 -28",A_SKY,2.6);
      if (/重みのある/.test(t)) s3 += aL("M-18 -4 L18 -4",A_GREY,4) + aC(-12,-8,3,A_WHITE) + aC(12,-8,3,A_WHITE);
      if (/フリース/.test(t)) s3 += aC(-14,-30,5,c) + aC(0,-33,5.6,c) + aC(14,-30,5,c);
      return s3;
    }
    if (/温熱パッド|蒸気アイマスク|イヤーマフ|レッグウォーマー|腹巻き|ルームソックス|スリッパ|ルームシューズ|パジャマ|寝間着|ガウン|バスローブ|電気あんか|カイロ|ホットタオル|蒸しタオル器|足湯バケツ/.test(t)){
      if (/蒸気アイマスク/.test(t))
        return aL("M-24 -34 Q0 -44 24 -34",A_GREY,3.4) +
          aD("M-22 -36 Q-11 -44 0 -36 Q11 -44 22 -36 Q20 -20 9 -19 Q0 -24 -9 -19 Q-20 -20 -22 -36Z",A_LILAC) +
          aL("M-14 -28 q4 4 8 0 M6 -28 q4 4 8 0",A_WHITE,2.8) + steam(-10,-48) + steam(10,-48);
      if (/イヤーマフ/.test(t))
        return aL("M-17 -22 Q-17 -50 0 -52 Q17 -50 17 -22",c,6) +
          aE(-18,-18,9,13,c) + aE(18,-18,9,13,c) + aE(-18,-18,5,8,A_WHITE) + aE(18,-18,5,8,A_WHITE) +
          aStar(-18,-18,4,A_YELLOW) + aStar(18,-18,4,A_YELLOW);
      if (/レッグウォーマー/.test(t))
        return aR(-21,-44,16,42,7,c) + aR(5,-44,16,42,7,c) +
          aL("M-21 -34 L-5 -34 M5 -34 L21 -34 M-21 -20 L-5 -20 M5 -20 L21 -20",A_WHITE,3.4) +
          aE(-13,-4,9,4.4,A_PEACH) + aE(13,-4,9,4.4,A_PEACH);
      if (/腹巻き/.test(t))
        return aD("M-19 -44 L19 -44 L16 -6 Q0 0 -16 -6Z",c) +
          aL("M-18 -34 L18 -34 M-17 -22 L17 -22 M-16 -12 L16 -12",A_WHITE,3.6) + aHeart(0,-27,1,A_WHITE);
      if (/ルームソックス/.test(t))
        return aD("M-19 -46 L-5 -46 L-5 -16 Q6 -13 6 -6 Q6 0 -2 0 L-19 0Z",c) +
          aD("M9 -46 L23 -46 L23 -16 Q32 -13 31 -6 Q30 0 23 0 L9 0Z",A_SKY) +
          aL("M-19 -38 L-5 -38 M9 -38 L23 -38",A_WHITE,4) + aStar(-12,-24,5,A_YELLOW) + aStar(16,-24,5,A_YELLOW);
      if (/スリッパ|ルームシューズ/.test(t)){
        function slip(x,flip,col){ return '<g transform="translate('+x+' 0) scale('+flip+' 1)">' +
          aE(2,-7,17,8,col) + aD("M-13 -9 Q-10 -24 4 -24 Q15 -23 16 -12 Q4 -7 -13 -9Z",A_WHITE) +
          (/ルームシューズ/.test(t) ? aC(2,-20,4.4,A_ROSE) : aL("M-8 -18 Q2 -22 11 -17",col,3)) + '</g>'; }
        return slip(-14,1,c) + slip(15,-1,/ルームシューズ/.test(t)?A_SKY:c);
      }
      if (/パジャマ|寝間着/.test(t))
        return garmentShape("sweater",/寝間着/.test(t)?A_MINT:A_SKY) +
          aStar(-7,-34,5,A_YELLOW) + aD("M10 -40 A7 7 0 1 0 10 -27 A5.6 5.6 0 1 1 10 -40Z",A_YELLOW) +
          aR(-13,-12,26,7,3.4,A_WHITE);
      if (/ガウン|バスローブ/.test(t))
        return garmentShape("coat",/バスローブ/.test(t)?A_WHITE:c) +
          aL("M-9 -50 L0 -34 L9 -50",A_WHITE,5) + aR(-14,-20,28,6,3,A_ROSE) +
          (/バスローブ/.test(t) ? aC(-17,-8,4,"#dcefe8")+aC(17,-12,4.6,"#e6f3f7") : aStar(0,-38,5,A_YELLOW));
      if (/電気あんか/.test(t))
        return aR(-20,-28,40,26,11,c) + aL("M-20 -18 L20 -18",A_WHITE,3.4) +
          aHeart(0,-12,1,A_WHITE) + aL("M14 -4 Q24 0 22 6",A_GREY,3) + steam(-9,-36) + steam(9,-36);
      if (/カイロ/.test(t))
        return aR(-16,-38,32,36,10,/充電式/.test(t)?A_TEAL:A_ORANGE) +
          aL("M-16 -28 L16 -28",A_WHITE,3.4) +
          (/充電式/.test(t) ? aP("2,-24 -5,-12 1,-12 -2,-4 7,-15 1,-15",A_YELLOW)
                           : aHeart(0,-16,1.2,A_WHITE)) + steam(0,-46);
      if (/ホットタオル/.test(t))
        return aE(0,-8,24,7,A_WOOD) + aR(-19,-28,38,19,9,A_WHITE) +
          aL("M-19 -19 L19 -19",A_SKY,3.6) + steam(-9,-36) + steam(8,-36);
      if (/蒸しタオル器/.test(t))
        return aR(-19,-36,38,34,9,c) + aR(-13,-30,26,15,6,"#dcefe8") +
          aR(-10,-27,20,9,4.4,A_WHITE) + aC(11,-10,3.6,A_ORANGE) + steam(-7,-44) + steam(8,-44);
      if (/足湯バケツ/.test(t))
        return aD("M-23 -28 L23 -28 L18 -2 L-18 -2Z",A_TEAL) + aE(0,-28,23,6,"#cfe8ef") +
          aE(-8,-33,6.4,4.4,A_PEACH,-18) + aE(8,-33,6.4,4.4,A_PEACH,18) +
          aL("M-23 -28 Q0 -44 23 -28",A_GREY,3) + steam(-14,-40) + steam(14,-40);
      /* 温熱パッド */
      return aR(-22,-36,44,33,10,A_ROSE) + aL("M-22 -25 L22 -25 M-22 -15 L22 -15",A_WHITE,3.2) +
        aHeart(0,-20,1.1,A_WHITE) + aL("M15 -5 Q25 -1 23 6",A_GREY,3) + steam(-9,-44) + steam(9,-44);
    }
    return null;
  }
  /* ---- railway variants ----
     Shinkansen, limited expresses, commuter trains in
     their stripe colours, trams, steam and freight,
     sleepers, subways and the rest, each in its own
     colours so a station or line name hashing into
     this family lands on a recognisable train. Fill
     only, no outline, same pale palette. */
  function xRailWheels(){
    return wheels(-17,17,-8,6.4) + aL("M-30 -2 L30 -2",A_GREY,3) +
      aL("M-22 -5 L-22 1 M-8 -5 L-8 1 M7 -5 L7 1 M21 -5 L21 1",
         A_WOOD2,3);
  }
  function xRailCar(body, stripe, opts){
    opts = opts || {};
    var win = opts.lit ? "#f6e3a1" : "#cfe8ef", s = "";
    if (opts.panto)
      s += aL("M-8 -40 L0 -50 L8 -40 M-12 -50 L12 -50",A_GREY,2.8);
    s += aR(-28,-40,56,28,8,body);
    s += aR(-23,-35,10,11,3,win) + aR(-9,-35,10,11,3,win) +
         aR(5,-35,10,11,3,win) + aR(18,-35,7,11,3,win);
    if (opts.doors)
      s += aL("M-14 -36 L-14 -14 M12 -36 L12 -14",A_WHITE,2.6);
    s += aL("M-28 -18 L28 -18",stripe,5);
    if (opts.headlight) s += aC(24,-27,3.4,A_YELLOW);
    return s + xRailWheels();
  }
  function xShinkansen(stripe, body){
    return aD("M-30 -36 L8 -36 Q26 -34 31 -22 L31 -13 L-30 -13Z",
              body || A_WHITE) +
      aL("M-30 -21 L30 -19",stripe,5) +
      aR(-24,-33,8,5.4,2.6,"#cfe8ef") + aR(-12,-33,8,5.4,2.6,"#cfe8ef") +
      aR(0,-33,8,5.4,2.6,"#cfe8ef") +
      aD("M14 -33 Q24 -31 27 -24 L14 -24Z","#cfe8ef") + xRailWheels();
  }
  function xLoco(body, stripe, extra){
    return aL("M-6 -42 L2 -52 L10 -42 M-10 -52 L14 -52",A_GREY,2.8) +
      aR(-28,-42,56,30,7,body) +
      aR(16,-37,9,10,3,"#cfe8ef") + aR(-23,-37,8,10,3,"#cfe8ef") +
      aL("M-28 -19 L28 -19",stripe,5) +
      aL("M-12 -36 L-12 -24 M-4 -36 L-4 -24 M4 -36 L4 -24",A_WHITE,2.6) +
      aC(25,-27,3.4,A_YELLOW) + (extra || "") + xRailWheels();
  }
  function railVariantTitle(t){
    if (t === "青い新幹線") return xShinkansen(A_BLUE);
    if (t === "緑の新幹線") return xShinkansen(A_DGREEN);
    if (t === "赤い新幹線") return xShinkansen(A_RED);
    if (t === "黄色い新幹線") return xShinkansen(A_GREY,"#f0d98c");
    if (t === "特急電車")
      return xRailCar(A_WHITE,A_ROSE,{headlight:true}) +
        aStar(-18,-46,5,A_YELLOW);
    if (t === "青い特急電車")
      return xRailCar(A_WHITE,A_BLUE,{headlight:true});
    if (t === "通勤電車")
      return xRailCar("#d7dee2",A_BLUE,{doors:true,panto:true});
    if (t === "緑の通勤電車")
      return xRailCar("#d7dee2",A_DGREEN,{doors:true,panto:true});
    if (t === "オレンジの通勤電車")
      return xRailCar("#d7dee2",A_ORANGE,{doors:true,panto:true});
    if (t === "水色の通勤電車")
      return xRailCar("#d7dee2",A_SKY,{doors:true,panto:true});
    if (t === "赤い通勤電車")
      return xRailCar("#d7dee2",A_RED,{doors:true,panto:true});
    if (t === "黄色い通勤電車")
      return xRailCar("#d7dee2","#e8c96b",{doors:true,panto:true});
    if (t === "緑の路面電車")
      return '<g transform="translate(0 2) scale(.94)">' +
        xRailCar(A_DGREEN,A_WHITE,{panto:true,headlight:true}) +
        '</g>' + aC(0,-50,3.4,A_GOLD);
    if (t === "レトロな路面電車")
      return aL("M-8 -44 L0 -54 L8 -44 M-12 -54 L12 -54",A_GREY,2.8) +
        aR(-27,-44,54,32,10,A_CREAM) + aR(-27,-44,54,9,4.5,A_POT) +
        aC(-17,-29,5.4,"#cfe8ef") + aC(-4,-29,5.4,"#cfe8ef") +
        aC(9,-29,5.4,"#cfe8ef") + aC(21,-29,4.4,A_YELLOW) +
        aL("M-27 -18 L27 -18",A_POT,5) + xRailWheels();
    if (t === "蒸気機関車")
      return aR(-28,-34,36,20,7,"#7d8f99") +
        aR(9,-45,18,31,5,"#6b7a85") + aR(13,-40,10,10,3,"#cfe8ef") +
        aP("-27,-34 -18,-34 -20,-49 -25,-49","#6b7a85") +
        aC(-8,-37,5,A_GOLD) + aP("-28,-14 -35,-6 -28,-6",A_RED) +
        aC(-19,-8,6,A_GREY) + aC(-19,-8,2.6,A_WHITE) +
        aC(1,-9,8.4,A_RED) + aC(1,-9,3.4,A_WHITE) +
        aC(18,-8,6,A_GREY) + aC(18,-8,2.6,A_WHITE) +
        aC(-23,-58,6,A_WHITE) + aC(-14,-64,7.4,"#f2f8f6") +
        aC(-3,-68,5.6,A_WHITE) + aL("M-30 -1 L30 -1",A_GREY,3);
    if (t === "貨物列車")
      return aR(-29,-38,20,26,4,A_ORANGE) + aR(-7,-38,20,26,4,A_TEAL) +
        aL("M-24 -38 L-24 -12 M-14 -38 L-14 -12 M-2 -38 L-2 -12 M8 -38 L8 -12",
           A_WHITE,2.8) +
        aR(15,-40,14,28,4,A_BLUE) + aR(18,-36,8,9,2.6,"#cfe8ef") +
        aL("M15 -19 L29 -19",A_WHITE,4) + xRailWheels();
    if (t === "青い貨物機関車") return xLoco(A_BLUE,A_WHITE);
    if (t === "寝台列車")
      return xRailCar("#8aa8c4",A_YELLOW,{lit:true}) +
        aD("M20 -56 A7 7 0 1 0 20 -42 A5.6 5.6 0 1 1 20 -56Z",A_YELLOW) +
        aStar(-20,-52,4,A_YELLOW);
    if (t === "気動車")
      return xRailCar(A_CREAM,A_RED,{headlight:true}) +
        aC(-24,-48,4.4,"#e6f3f7") + aC(-17,-54,5.4,A_WHITE);
    if (t === "ワンマン列車")
      return '<g transform="translate(0 4) scale(.82)">' +
        xRailCar(A_TEAL,A_WHITE,{headlight:true}) + '</g>' +
        aR(-9,-52,18,10,3,A_WHITE) + aC(0,-47,3,A_TEAL);
    if (t === "赤い地下鉄" || t === "緑の地下鉄"){
      var stripe = t === "赤い地下鉄" ? A_RED : A_DGREEN;
      return aD("M-31 -2 L-31 -34 A31 26 0 0 1 31 -34 L31 -2 L24 -2 L24 -32 A24 20 0 0 0 -24 -32 L-24 -2Z",
                "#c3d2da") +
        '<g transform="translate(0 3) scale(.88)">' +
        xRailCar("#d7dee2",stripe,{doors:true}) + '</g>' +
        aC(0,-54,6,A_WHITE) + aC(0,-54,4,stripe);
    }
    if (t === "空色のモノレール") return trainShape("モノレール",A_SKY);
    if (t === "観光列車")
      return xRailCar(A_WOOD,A_POT,{lit:true}) +
        aC(-18,-29,3.4,A_PEACH) + aC(-4,-29,3.4,A_PEACH) +
        aC(10,-29,3.4,A_PEACH) +
        aP("-4,-52 12,-47 -4,-42",A_ROSE) +
        aL("M-4 -52 L-4 -40",A_GREY,3);
    if (t === "トロッコ列車")
      return aP("-30,-38 -16,-58 -4,-38",A_MINT) +
        aP("2,-38 16,-56 29,-38",A_LEAF) +
        aR(-27,-28,54,17,5,A_DGREEN) +
        aL("M-27 -19 L27 -19 M-13 -28 L-13 -11 M1 -28 L1 -11 M15 -28 L15 -11",
           A_WHITE,3) +
        aC(-14,-35,5.6,A_PEACH) + aC(9,-35,5.6,A_PEACH) +
        aD("M-20 -29 Q-14 -36 -8 -29Z",A_TEAL) +
        aD("M3 -29 Q9 -36 15 -29Z",A_ROSE) + xRailWheels();
    if (t === "山のケーブルカー")
      return aP("-32,-2 -12,-52 8,-2",A_MINT) +
        aP("-2,-2 16,-44 32,-2",A_LEAF) +
        aC(-24,-14,6,A_DGREEN) + aC(24,-12,5.4,A_DGREEN) +
        trainShape("ケーブルカー",A_RED);
    if (t === "リニアモーターカー")
      return aD("M-30 -34 L6 -34 Q26 -32 31 -22 L31 -16 L-30 -16Z",A_WHITE) +
        aL("M-30 -23 L30 -21",A_BLUE,4.6) +
        aR(-23,-31,8,5,2.4,"#cfe8ef") + aR(-11,-31,8,5,2.4,"#cfe8ef") +
        aR(1,-31,8,5,2.4,"#cfe8ef") +
        aR(-30,-12,61,7,3,A_GREY) + aL("M-30 -8.5 L31 -8.5",A_WHITE,2.6) +
        aL("M-34 -28 L-26 -28 M-36 -20 L-27 -20",A_SKY,3);
    if (t === "夜行列車")
      return xRailCar("#7d94b8",A_LILAC,{lit:true}) +
        aStar(-22,-54,4.4,A_YELLOW) + aStar(-6,-60,3.6,A_WHITE) +
        aStar(12,-55,4,A_YELLOW) +
        aD("M24 -62 A6 6 0 1 0 24 -50 A4.8 4.8 0 1 1 24 -62Z",A_YELLOW);
    if (t === "快速電車")
      return xRailCar("#d7dee2",A_ORANGE,{doors:true,panto:true}) +
        aL("M-28 -24 L28 -24",A_DGREEN,3.4);
    if (t === "各駅停車")
      return '<g transform="translate(-4 0) scale(.92)">' +
        xRailCar("#d7dee2","#e8c96b",{doors:true}) + '</g>' +
        aL("M26 -2 L26 -38",A_GREY,4) + aR(17,-50,18,13,3.4,A_WHITE) +
        aL("M17 -43.5 L35 -43.5",A_TEAL,4) + aC(22,-43.5,2.8,A_TEAL);
    if (t === "電気機関車") return xLoco(A_NAVY,A_YELLOW);
    if (t === "ディーゼル機関車")
      return aR(-28,-42,56,30,7,A_RED) +
        aR(16,-37,9,10,3,"#cfe8ef") + aR(-23,-37,8,10,3,"#cfe8ef") +
        aL("M-28 -19 L28 -19",A_WHITE,5) +
        aL("M-12 -36 L-12 -24 M-4 -36 L-4 -24 M4 -36 L4 -24",A_WHITE,2.6) +
        aC(25,-27,3.4,A_YELLOW) + aR(-16,-48,8,7,2.6,"#8a97a3") +
        aC(-14,-55,4.6,"#e6f3f7") + aC(-7,-60,5.6,A_WHITE) +
        xRailWheels();
    /* the colour variants appended for station and line
       names (see STATION_TRAIN_FIRST_INDEX): the colour
       word picks the stripe or body, the rest of the
       title picks the kind of train */
    var railColors = [
      ["青い", A_BLUE], ["緑の", A_DGREEN], ["赤い", A_RED],
      ["黄色い", "#e8c96b"], ["紫の", "#a99bc4"],
      ["桃色の", A_PINK], ["水色の", A_SKY],
      ["オレンジの", A_ORANGE], ["黄緑の", "#aec98a"],
      ["茶色の", A_POT], ["紺色の", A_NAVY],
      ["空色の", "#bcd9e8"]
    ];
    var railColor = null, railType = t;
    for (var ci = 0; ci < railColors.length; ci++){
      if (t.indexOf(railColors[ci][0]) === 0){
        railColor = railColors[ci][1];
        railType = t.slice(railColors[ci][0].length);
        break;
      }
    }
    if (!railColor) return null;
    if (railType === "新幹線") return xShinkansen(railColor);
    if (railType === "特急電車")
      return xRailCar(A_WHITE, railColor, {headlight:true});
    if (railType === "通勤電車" || railType === "快速電車")
      return xRailCar("#d7dee2", railColor,
                      {doors:true, panto:true}) +
        (railType === "快速電車"
          ? aL("M-28 -24 L28 -24", A_WHITE, 3.4) : "");
    if (railType === "地下鉄")
      return aD("M-31 -2 L-31 -34 A31 26 0 0 1 31 -34 L31 -2 L24 -2 L24 -32 A24 20 0 0 0 -24 -32 L-24 -2Z",
                "#c3d2da") +
        '<g transform="translate(0 3) scale(.88)">' +
        xRailCar("#d7dee2", railColor, {doors:true}) + '</g>' +
        aC(0,-54,6,A_WHITE) + aC(0,-54,4,railColor);
    if (railType === "路面電車")
      return '<g transform="translate(0 2) scale(.94)">' +
        xRailCar(railColor, A_WHITE,
                 {panto:true, headlight:true}) +
        '</g>' + aC(0,-50,3.4,A_GOLD);
    if (railType === "気動車")
      return xRailCar(A_CREAM, railColor, {headlight:true}) +
        aC(-24,-48,4.4,"#e6f3f7") + aC(-17,-54,5.4,A_WHITE);
    if (railType === "ワンマン列車")
      return '<g transform="translate(0 4) scale(.82)">' +
        xRailCar(railColor, A_WHITE, {headlight:true}) +
        '</g>' + aR(-9,-52,18,10,3,A_WHITE) +
        aC(0,-47,3,railColor);
    if (railType === "観光列車")
      return xRailCar(A_WOOD, railColor, {lit:true}) +
        aC(-18,-29,3.4,A_PEACH) + aC(-4,-29,3.4,A_PEACH) +
        aC(10,-29,3.4,A_PEACH) +
        aP("-4,-52 12,-47 -4,-42", railColor) +
        aL("M-4 -52 L-4 -40", A_GREY, 3);
    if (railType === "夜行列車")
      return xRailCar("#7d94b8", railColor, {lit:true}) +
        aStar(-22,-54,4.4,A_YELLOW) +
        aStar(-6,-60,3.6,A_WHITE) +
        aStar(12,-55,4,A_YELLOW) +
        aD("M24 -62 A6 6 0 1 0 24 -50 A4.8 4.8 0 1 1 24 -62Z",
           A_YELLOW);
    if (railType === "寝台列車")
      return xRailCar("#8aa8c4", railColor, {lit:true}) +
        aD("M20 -56 A7 7 0 1 0 20 -42 A5.6 5.6 0 1 1 20 -56Z",
           A_YELLOW) + aStar(-20,-52,4,A_YELLOW);
    if (railType === "貨物機関車")
      return xLoco(railColor, A_WHITE);
    if (railType === "電気機関車")
      return xLoco(railColor, A_YELLOW);
    if (railType === "ディーゼル機関車")
      return xLoco(railColor, A_WHITE) +
        aR(-16,-48,8,7,2.6,"#8a97a3") +
        aC(-14,-55,4.6,"#e6f3f7") + aC(-7,-60,5.6,A_WHITE);
    if (railType === "蒸気機関車")
      return aR(-28,-34,36,20,7,railColor) +
        aR(9,-45,18,31,5,railColor) +
        aR(13,-40,10,10,3,"#cfe8ef") +
        aP("-27,-34 -18,-34 -20,-49 -25,-49", "#6b7a85") +
        aC(-8,-37,5,A_GOLD) +
        aP("-28,-14 -35,-6 -28,-6", A_RED) +
        aC(-19,-8,6,A_GREY) + aC(-19,-8,2.6,A_WHITE) +
        aC(1,-9,8.4,A_RED) + aC(1,-9,3.4,A_WHITE) +
        aC(18,-8,6,A_GREY) + aC(18,-8,2.6,A_WHITE) +
        aC(-23,-58,6,A_WHITE) + aC(-14,-64,7.4,"#f2f8f6") +
        aC(-3,-68,5.6,A_WHITE) +
        aL("M-30 -1 L30 -1", A_GREY, 3);
    if (railType === "トロッコ列車")
      return aP("-30,-38 -16,-58 -4,-38", A_MINT) +
        aP("2,-38 16,-56 29,-38", A_LEAF) +
        aR(-27,-28,54,17,5,railColor) +
        aL("M-27 -19 L27 -19 M-13 -28 L-13 -11 M1 -28 L1 -11 M15 -28 L15 -11",
           A_WHITE, 3) +
        aC(-14,-35,5.6,A_PEACH) + aC(9,-35,5.6,A_PEACH) +
        aD("M-20 -29 Q-14 -36 -8 -29Z", A_TEAL) +
        aD("M3 -29 Q9 -36 15 -29Z", A_ROSE) + xRailWheels();
    return null;
  }
  function extraMovementTitle(t,c){
    var rv = railVariantTitle(t); if (rv) return rv;
    if (/模型|置物/.test(t) && /列車|機関車|ローカル線|トロッコ/.test(t)){
      if (/蒸気機関車/.test(t))
        return aR(-27,-34,34,20,6,A_GREY) + aR(8,-44,18,30,5,c) + aR(12,-39,10,10,3,"#cfe8ef") +
          aP("-27,-34 -18,-34 -20,-48 -25,-48",A_GREY) + aC(-8,-36,5,A_GOLD) +
          aP("-27,-14 -34,-6 -27,-6",A_RED) + wheels(-16,15,-7,8) + aC(0,-8,5,A_RED) +
          aC(-22,-56,6,A_WHITE) + aC(-13,-62,7.4,"#f2f8f6") + aC(-2,-66,5.6,A_WHITE) +
          aL("M-30 -1 L30 -1",A_GREY,3);
      if (/トロッコ/.test(t))
        return aR(-26,-26,52,16,5,A_WOOD) + aL("M-26 -18 L26 -18 M-14 -26 L-14 -10 M0 -26 L0 -10 M14 -26 L14 -10",A_WOOD2,3.4) +
          aC(-13,-33,6,A_PEACH) + aC(9,-33,6,A_PEACH) + aD("M-19 -27 Q-13 -34 -7 -27Z",A_TEAL) +
          aD("M3 -27 Q9 -34 15 -27Z",A_ROSE) + wheels(-16,16,-6,6) + aL("M-30 -1 L30 -1",A_GREY,3);
      var train = trainShape("電車", /特急/.test(t) ? A_ROSE : /貨物/.test(t) ? A_TEAL : c);
      if (/寝台/.test(t)) train += aD("M19 -38 A6 6 0 1 0 19 -27 A4.8 4.8 0 1 1 19 -38Z",A_YELLOW) +
        aL("M-20 -27 L24 -27",A_WHITE,2.6);
      else if (/貨物/.test(t)) train = aR(-28,-38,24,26,4,A_ORANGE) + aR(-2,-38,24,26,4,A_TEAL) +
        aL("M-22 -38 L-22 -12 M-12 -38 L-12 -12 M4 -38 L4 -12 M14 -38 L14 -12",A_WHITE,3) +
        wheels(-16,12,-7,6.4) + aL("M-30 -1 L28 -1",A_GREY,3);
      else if (/特急/.test(t)) train += aL("M-28 -24 L28 -24",A_WHITE,4.4) + aStar(0,-45,6,A_YELLOW);
      else if (/ローカル/.test(t)) train += aC(-24,-42,8,A_LEAF) + aL("M-24 -35 L-24 -24",A_BROWN,3.6) +
        aC(24,-40,6.4,A_MINT);
      return train;
    }
    if (/バスの模型/.test(t)){
      if (/二階建て/.test(t))
        return aR(-26,-54,52,44,9,A_RED) + aR(-20,-49,10,10,3,"#cfe8ef") + aR(-6,-49,10,10,3,"#cfe8ef") +
          aR(8,-49,10,10,3,"#cfe8ef") + aR(-20,-33,10,11,3,"#cfe8ef") + aR(-6,-33,10,11,3,"#cfe8ef") +
          aR(8,-33,10,11,3,"#cfe8ef") + aL("M-26 -38 L26 -38",A_WHITE,3.4) + wheels(-16,17,-7,7.4);
      if (/連節/.test(t))
        return aR(-29,-38,27,30,7,c) + aR(4,-38,25,30,7,A_TEAL) + aR(-3,-36,8,26,3,A_GREY) +
          aR(-24,-34,9,11,3,"#cfe8ef") + aR(-12,-34,8,11,3,"#cfe8ef") +
          aR(8,-34,9,11,3,"#cfe8ef") + aR(19,-34,7,11,3,"#cfe8ef") +
          aL("M-29 -17 L-2 -17 M4 -17 L29 -17",A_WHITE,3.2) + wheels(-18,16,-7,7);
      var bus = carShape("バス", /観光/.test(t) ? A_YELLOW : c);
      if (/観光/.test(t)) bus += aP("-4,-52 12,-47 -4,-42",A_ROSE) + aL("M-4 -52 L-4 -38",A_GREY,3) +
        aC(-16,-24,3.4,A_WHITE);
      else bus += aL("M-28 -3 L28 -3 M-20 2 L-8 2 M4 2 L16 2",A_GREY,3) + aStar(0,-47,6,A_YELLOW);
      return bus;
    }
    if (/トレーラーの模型|郵便車|ミキサー車|ダンプカー|フォークリフト/.test(t)){
      if (/フォークリフト/.test(t))
        return aR(-24,-26,30,18,6,A_YELLOW) + aR(-18,-44,18,20,4,"#cfe8ef") +
          aL("M8 -44 L8 -6 M17 -44 L17 -6",A_GREY,4) + aL("M8 -8 L30 -8",A_GREY,4.4) +
          aR(13,-24,17,15,3,A_WOOD) + aL("M13 -17 L30 -17",A_WOOD2,3) + wheels(-16,0,-6,6.4);
      if (/ミキサー車/.test(t))
        return aD("M14 -28 L23 -28 Q28 -27 28 -18 L28 -8 L14 -8Z",c) + aR(17,-25,8,8,2.4,"#cfe8ef") +
          aE(-10,-27,19,14,A_WHITE,-16) + aL("M-24 -34 Q-10 -24 4 -32 M-22 -20 Q-8 -12 6 -19",A_TEAL,4) +
          aP("-27,-20 -34,-12 -26,-10",A_GREY) + wheels(-16,18,-7,7);
      if (/ダンプカー/.test(t))
        return aD("M14 -28 L23 -28 Q28 -27 28 -18 L28 -8 L14 -8Z",A_YELLOW) + aR(17,-25,8,8,2.4,"#cfe8ef") +
          aP("-28,-40 12,-34 10,-14 -24,-16",A_TEAL) + aE(-12,-40,10,5,A_SAND,-8) + aC(2,-38,4.6,A_GREY) +
          wheels(-16,18,-7,7);
      if (/郵便車/.test(t))
        return carShape("トラック",A_RED) + aR(-22,-36,22,15,3,A_WHITE) +
          aP("-22,-36 -11,-27 0,-36",A_RED) + aHeart(-11,-29,.6,A_ROSE);
      return aR(-26,-38,44,28,10,A_WHITE) + aR(-20,-33,13,11,3,"#cfe8ef") + aR(0,-33,11,20,3,c) +
        aL("M-26 -20 L18 -20",c,3.4) + aL("M18 -14 L30 -8",A_GREY,3.6) +
        aC(-8,-6,6.4,A_GREY) + aC(-8,-6,3,A_WHITE) + aL("M-20 -10 L-22 -2",A_GREY,3.4);
    }
    if (/フェリー|客船|貨物船|漁船|屋形船|ゴンドラ/.test(t)){
      var hull = aD("M-28 -16 L28 -16 L19 -3 L-19 -3Z",c) +
        aL("M-24 1 q6 -4 12 0 q6 4 12 0 q6 -4 12 0",A_SKY,3.2);
      if (/フェリー/.test(t))
        return aR(-22,-34,42,18,5,A_WHITE) + aR(-17,-31,9,8,2.6,"#cfe8ef") + aR(-4,-31,9,8,2.6,"#cfe8ef") +
          aR(9,-31,9,8,2.6,"#cfe8ef") + aR(14,-44,8,12,3,A_RED) +
          '<g transform="translate(-8 -2) scale(.5)">' + carShape("自動車",A_ROSE) + '</g>' + hull;
      if (/客船/.test(t))
        return aR(-23,-32,44,16,5,A_WHITE) + aR(-18,-43,34,12,5,A_WHITE) +
          aC(-14,-37,3,"#cfe8ef") + aC(-4,-37,3,"#cfe8ef") + aC(6,-37,3,"#cfe8ef") +
          aC(-15,-24,3,"#cfe8ef") + aC(-5,-24,3,"#cfe8ef") + aC(5,-24,3,"#cfe8ef") + aC(15,-24,3,"#cfe8ef") +
          aR(8,-54,8,12,3,A_NAVY) + aL("M8 -50 L16 -50",A_WHITE,3) + hull;
      if (/貨物船/.test(t))
        return aR(-24,-36,16,19,3,A_ORANGE) + aR(-6,-36,16,19,3,A_TEAL) + aR(12,-30,13,13,3,A_WHITE) +
          aR(15,-27,7,7,2,"#cfe8ef") + aL("M-20 -36 L-20 -17 M-2 -36 L-2 -17",A_WHITE,3) + hull;
      if (/漁船/.test(t))
        return aR(-6,-32,18,16,4,A_WHITE) + aR(-2,-29,9,8,2.6,"#cfe8ef") +
          aL("M-14 -16 L-14 -44 M-14 -44 L8 -30",A_WOOD2,3.6) +
          aL("M-22 -30 L-8 -30 M-20 -24 L-10 -24 M-21 -30 L-19 -20 M-15 -30 L-14 -20",A_GREY,2) +
          fishShape(-19,-14,.6,A_SKY,A_BLUE) + hull;
      if (/屋形船/.test(t))
        return aR(-21,-30,42,14,4,A_CREAM) + aP("-25,-30 25,-30 16,-40 -16,-40",A_POT) +
          aR(-16,-27,9,9,2.6,"#f6e3a1") + aR(-3,-27,9,9,2.6,"#f6e3a1") + aR(10,-27,8,9,2.6,"#f6e3a1") +
          aC(24,-34,4.6,A_YELLOW) + hull;
      return aD("M-30 -14 Q0 -4 30 -14 L26 -22 Q18 -13 0 -12 Q-18 -13 -26 -22Z",A_GREY) +
        aP("-30,-14 -34,-26 -26,-22",A_GOLD) + aP("30,-14 34,-26 26,-22",A_GOLD) +
        aR(-9,-22,18,8,4,A_RED) + xPerson(10,A_NAVY) +
        aL("M14 -26 L26 -8",A_WOOD2,3.4) + aL("M-24 1 q6 -4 12 0 q6 4 12 0 q6 -4 12 0",A_SKY,3);
    }
    if (/プロペラ機|ジェット機|グライダー|ドローン|パラグライダー|熱気球/.test(t)){
      if (/ドローン/.test(t)){
        var dr = aR(-11,-32,22,13,6,c) + aC(0,-25,4.6,"#cfe8ef") +
          aL("M-9 -30 L-22 -40 M9 -30 L22 -40 M-9 -22 L-20 -14 M9 -22 L20 -14",A_GREY,3.6);
        [[-24,-43],[24,-43],[-22,-12],[22,-12]].forEach(function(p){
          dr += aE(p[0],p[1],11,3.4,A_GREY) + aC(p[0],p[1],3,A_WHITE); });
        return dr + aC(-6,-19,2.6,A_RED) + aC(6,-19,2.6,A_LEAF);
      }
      if (/パラグライダー/.test(t))
        return aD("M-30 -44 Q0 -62 30 -44 Q16 -50 0 -49 Q-16 -50 -30 -44Z",A_ROSE) +
          aL("M-24 -46 L-5 -24 M24 -46 L5 -24 M-10 -50 L-3 -24 M10 -50 L3 -24",A_GREY,2.2) +
          xPerson(0,A_TEAL) + aL("M-18 -6 q6 -4 12 0 q6 4 12 0",A_SKY,3);
      if (/熱気球/.test(t)) return airShape("気球",c);
      if (/グライダー/.test(t))
        return aD("M-16 -22 Q-14 -32 -2 -33 L18 -32 Q29 -31 30 -25 Q29 -19 17 -18 L-6 -18 Q-15 -18 -16 -22Z",A_WHITE) +
          aP("-6,-20 10,-20 22,-4 6,-4",c) + aP("-28,-34 8,-30 4,-24 -24,-26",A_SKY) +
          aP("-14,-31 -22,-44 -12,-42 -8,-32",c) + aC(14,-27,3.4,"#cfe8ef") +
          aL("M-20 -8 q7 -4 14 0 M6 -6 q7 -4 14 0",A_SKY,3);
      var plane = airShape("飛行機",c);
      if (/プロペラ/.test(t))
        return plane + aE(31,-27,3.4,15,A_GREY) + aC(31,-27,3.6,A_RED) +
          aL("M-24 -40 L-14 -34",A_WOOD2,3.4);
      return plane + aR(-2,-14,14,7,3.4,A_GREY) + aL("M-28 -16 q8 -5 16 0",A_WHITE,3.4);
    }
    if (/サービスエリア|道の駅|ガソリンスタンド|ドライブイン|料金所|パーキングエリア|展望台|港の模型|空港の模型|管制塔|格納庫|駅舎|ホームの模型/.test(t)){
      var base = basePlinth(A_SAND);
      if (/ガソリンスタンド/.test(t))
        return base + aR(-27,-44,54,8,4,A_RED) + aL("M-20 -36 L-20 -6 M20 -36 L20 -6",A_GREY,4.6) +
          aR(-13,-26,13,20,4,A_WHITE) + aR(-10,-23,7,8,2.4,"#cfe8ef") + aC(-6.5,-11,3,A_RED) +
          aR(7,-26,13,20,4,A_WHITE) + aR(10,-23,7,8,2.4,"#cfe8ef") + aC(13.5,-11,3,A_TEAL);
      if (/料金所/.test(t))
        return base + aR(-28,-40,56,7,3.4,A_TEAL) + aL("M-22 -33 L-22 -6 M0 -33 L0 -6 M22 -33 L22 -6",A_GREY,4.4) +
          aR(-18,-24,13,18,3,A_WHITE) + aR(5,-24,13,18,3,A_WHITE) +
          aR(-15,-21,7,7,2,"#cfe8ef") + aR(8,-21,7,7,2,"#cfe8ef") +
          aL("M-5 -14 L16 -20",A_RED,4.4) + aC(0,-36,3.4,A_YELLOW);
      if (/展望台/.test(t))
        return base + aP("-9,-6 9,-6 5,-36 -5,-36",A_GREY) +
          aE(0,-40,20,7,c) + aR(-17,-50,34,11,5,"#cfe8ef") + aP("-20,-50 20,-50 0,-60",A_POT) +
          aC(-8,-45,3,A_WHITE) + aC(8,-45,3,A_WHITE) + aC(-18,-14,7,A_LEAF) + aC(18,-12,6,A_MINT);
      if (/港の模型/.test(t) && !/空港/.test(t))
        return aL("M-28 -2 q7 -5 14 0 q7 5 14 0 q7 -5 14 0 q7 5 14 0",A_SKY,3.6) +
          aR(-28,-12,56,8,3,A_WOOD) + aL("M-18 -12 L-18 -48 M-18 -48 L14 -48 M-18 -36 L2 -48",A_GOLD,4.6) +
          aL("M8 -48 L8 -34",A_GREY,2.6) + aR(1,-34,14,11,3,A_TEAL) +
          '<g transform="translate(14 4) scale(.62)">' + boatShape("ボート",A_BLUE) + '</g>';
      if (/空港の模型/.test(t))
        return base + aR(-27,-26,38,20,5,"#e3d3b8") + aR(-27,-30,38,6,3,A_POT) + aL("M-27 -18 L11 -18",A_SKY,5) +
          aL("M17 -6 L17 -44",A_GREY,5) + aR(9,-54,16,12,4,"#cfe8ef") + aP("7,-54 27,-54 17,-61",A_POT) +
          '<g transform="translate(-6 -34) scale(.58)">' + airShape("飛行機",A_BLUE) + '</g>';
      if (/管制塔/.test(t))
        return base + aP("-8,-6 8,-6 5,-38 -5,-38",A_WHITE) + aL("M-6 -22 L6 -22",A_SKY,4) +
          aR(-14,-52,28,15,5,"#cfe8ef") + aL("M-14 -45 L14 -45",A_WHITE,3) +
          aP("-16,-52 16,-52 0,-61",A_POT) + aC(0,-58,2.8,A_RED);
      if (/格納庫/.test(t))
        return base + aD("M-27 -6 L-27 -30 A27 24 0 0 1 27 -30 L27 -6Z",A_GREY) +
          aD("M-19 -6 L-19 -27 A19 17 0 0 1 19 -27 L19 -6Z","#e6f3f7") +
          '<g transform="translate(0 2) scale(.66)">' + airShape("飛行機",A_ROSE) + '</g>';
      if (/ホームの模型/.test(t))
        return base + aR(-28,-18,56,10,3,A_GREY) + aL("M-28 -8 L28 -8",A_YELLOW,3.4) +
          aR(-24,-44,48,7,3.4,A_TEAL) + aL("M-18 -37 L-18 -18 M18 -37 L18 -18",A_GREY,4) +
          aR(-10,-27,20,5,2.5,A_WOOD) + aR(-14,-40,28,8,3,A_WHITE) + aC(0,-36,2.8,A_TEAL) +
          aL("M-28 -2 L28 -2",A_GREY,3);
      if (/パーキングエリア/.test(t))
        return base + aP("-28,-6 28,-6 20,-24 -20,-24",A_GREY) +
          aL("M-14 -8 L-10 -22 M0 -8 L0 -22 M14 -8 L10 -22",A_WHITE,2.8) +
          aL("M20 -24 L20 -50",A_GREY,4) + aR(11,-60,18,18,4,A_BLUE) +
          aL("M17 -55 L17 -47 M17 -55 Q24 -55 23 -51 Q22 -47 17 -47",A_WHITE,3) +
          '<g transform="translate(-10 -6) scale(.55)">' + carShape("自動車",A_ROSE) + '</g>';
      var shop = base + aR(-23,-34,46,28,5,A_CREAM) + aP("-27,-34 27,-34 17,-46 -17,-46",A_POT) +
        aR(-6,-23,12,17,5,A_BROWN) + aR(-19,-29,9,10,2.6,"#cfe8ef") + aR(11,-29,9,10,2.6,"#cfe8ef");
      if (/サービスエリア/.test(t))
        return shop + aR(-11,-44,22,8,3.6,A_TEAL) + aC(0,-40,2.8,A_WHITE) +
          '<g transform="translate(18 4) scale(.52)">' + carShape("自動車",A_YELLOW) + '</g>';
      if (/道の駅/.test(t))
        return shop + aC(-24,-30,9,A_LEAF) + aL("M-24 -22 L-24 -8",A_BROWN,4) +
          aR(13,-44,15,10,3,A_WOOD) + aP("17,-41 23,-39 17,-37",A_WHITE);
      if (/ドライブイン/.test(t))
        return shop + aL("M20 -34 L20 -54",A_GREY,4) + aC(20,-58,8,A_YELLOW) + aStar(20,-58,5,A_ORANGE) +
          '<g transform="translate(-17 4) scale(.5)">' + carShape("自動車",A_TEAL) + '</g>';
      /* 駅舎 */
      return shop + aR(-12,-45,24,9,4,A_WHITE) + aC(0,-40.5,3.2,A_TEAL) +
        aL("M-28 -2 L28 -2",A_GREY,3) + aL("M-20 -5 L-20 1 M0 -5 L0 1 M20 -5 L20 1",A_WOOD2,3);
    }
    if (/駅名標|駅名看板|行き先表示板|車止め|つり革|座席の模型|寝台の模型|食堂車|車掌帽|駅員帽|汽笛|オルゴール/.test(t)){
      if (/車止め/.test(t))
        return basePlinth(A_SAND) + aL("M-18 -6 L-6 -30 M18 -6 L6 -30",A_GREY,6) +
          aR(-17,-38,34,10,4,A_RED) + aL("M-17 -33 L17 -33",A_WHITE,3.4) +
          aL("M-24 -2 L24 -2",A_GREY,3.4);
      if (/つり革/.test(t))
        return aL("M-26 -54 L26 -54",A_GREY,5) + aL("M0 -54 L0 -40",A_GREY,4.4) +
          '<circle cx="0" cy="-26" r="15" fill="none" stroke="'+c+'" stroke-width="7"/>' +
          aC(-18,-54,3.4,A_YELLOW) + aC(18,-54,3.4,A_YELLOW);
      if (/座席の模型/.test(t))
        return aR(-20,-48,17,34,7,c) + aR(3,-48,17,34,7,A_TEAL) +
          aR(-20,-22,17,10,5,A_WHITE) + aR(3,-22,17,10,5,A_WHITE) +
          aR(-22,-14,44,9,4,c) + aL("M-16 -5 L-16 1 M16 -5 L16 1",A_GREY,4.4);
      if (/寝台の模型/.test(t))
        return aL("M-22 -54 L-22 0 M22 -54 L22 0",A_WOOD2,4.6) +
          aR(-24,-32,48,8,4,A_WHITE) + aR(-24,-10,48,8,4,A_WHITE) +
          aR(-22,-40,16,9,4,A_SKY) + aR(-22,-18,16,9,4,A_ROSE) +
          aD("M-6 -40 L22 -40 L22 -32 L-6 -32Z",A_SKY) + aD("M-6 -18 L22 -18 L22 -10 L-6 -10Z",A_ROSE) +
          aL("M14 -24 L14 -12 M18 -24 L18 -12 M14 -18 L18 -18",A_WOOD2,3);
      if (/食堂車/.test(t))
        return trainShape("電車",A_CREAM) + aR(-14,-36,28,13,4,"#f6e3a1") +
          aE(0,-27,8,3.4,A_WHITE) + aC(-4,-30,2.6,A_RED) + aC(5,-30,2.6,A_DGREEN) +
          aC(-20,-30,3.4,A_PEACH) + aC(20,-30,3.4,A_PEACH);
      if (/車掌帽|駅員帽/.test(t))
        return aD("M-19 -18 A19 17 0 0 1 19 -18Z",/車掌/.test(t)?A_NAVY:c) +
          aD("M6 -20 Q28 -22 30 -13 Q18 -8 6 -13Z",A_GREY) +
          aL("M-18 -24 Q0 -18 18 -24",A_GOLD,4.4) + aC(0,-34,4.6,A_GOLD) + aStar(0,-34,3,A_WHITE) +
          (/車掌/.test(t) ? aR(14,-10,13,9,3,A_WHITE)+aL("M17 -6 L24 -6",A_GREY,2.4) : "");
      if (/汽笛/.test(t))
        return aL("M-24 -14 L6 -20",A_GOLD,7) + aP("6,-30 24,-36 24,-8 6,-13",A_GOLD) +
          aE(24,-22,4,14,"#e8c96b") + aR(-28,-20,8,13,3.6,A_WOOD2) +
          aL("M28 -34 q7 6 0 13 M33 -40 q10 10 0 22",A_SKY,3);
      if (/オルゴール/.test(t))
        return aR(-22,-26,44,24,6,A_WOOD) + aD("M-22 -26 L22 -26 L15 -40 L-15 -40Z",A_WOOD2) +
          aC(0,-34,5,A_GOLD) + aL("M22 -16 L30 -16 L30 -8",A_GREY,3.6) + aC(30,-6,3.4,A_GOLD) +
          aL("M-12 -46 L-12 -56 M8 -48 L8 -58",A_GREY,2.6) +
          aC(-15,-45,4,A_ROSE) + aC(5,-47,4,A_SKY) + aStar(-2,-54,5,A_YELLOW) +
          (/発車メロディー/.test(t) ? '<g transform="translate(0 -38) scale(.5)">' + trainShape("電車",A_TEAL) + '</g>' : "");
      if (/行き先表示板/.test(t))
        return aR(-27,-46,54,34,6,A_GREY) + aR(-22,-41,44,24,4,"#fdf3d8") +
          aL("M-16 -33 L10 -33 M-16 -25 L16 -25",A_TEAL,4.4) + aP("12,-37 20,-33 12,-29",A_ROSE) +
          aL("M-14 -12 L-14 -2 M14 -12 L14 -2",A_GREY,4);
      /* 駅名標 / 駅名看板 */
      return aL("M-16 -4 L-16 -34 M16 -4 L16 -34",A_GREY,4.6) +
        aR(-28,-52,56,20,6,A_WHITE) + aL("M-28 -42 L28 -42",A_TEAL,5) +
        aC(-19,-42,4.4,A_TEAL) + aL("M-10 -42 L14 -42",A_GREY,3.6) +
        aP("16,-46 24,-42 16,-38",A_ROSE) +
        (/看板/.test(t) ? aC(0,-58,5,A_YELLOW) : "");
    }
    if (/路線図|バス路線図|高速道路地図|観光地図|島の地図額|星図ポスター|地球儀型貯金箱/.test(t)){
      if (/地球儀型貯金箱/.test(t))
        return aC(0,-30,20,A_SKY) + aE(-9,-36,8,6,A_LEAF,-20) + aE(10,-26,9,7,A_MINT,16) +
          aE(0,-16,7,5,A_LEAF,10) +
          '<ellipse cx="0" cy="-30" rx="9" ry="20" fill="none" stroke="#ffffff" stroke-width="2.2"/>' +
          aL("M-19 -36 Q0 -30 19 -36 M-19 -24 Q0 -18 19 -24",A_WHITE,2.2) +
          aR(-7,-53,14,5,2.5,A_GOLD) + aC(6,-58,5,A_GOLD) +
          aL("M-16 -18 Q-20 -4 -8 -2 M16 -18 Q20 -4 8 -2 M-14 -2 L14 -2",A_WOOD2,4);
      if (/島の地図額/.test(t))
        return aR(-21,-50,42,44,5,A_WOOD) + aR(-16,-45,32,34,3,"#cfe8ef") +
          aD("M-8 -22 Q-12 -34 -2 -38 Q10 -40 11 -30 Q12 -20 2 -17 Q-6 -15 -8 -22Z",A_LEAF) +
          aC(2,-29,3.4,A_RED) + aL("M-13 -16 q5 -4 10 0 q5 4 10 0",A_SKY,2.8) +
          aP("-8,-8 8,-8 13,0 -13,0",A_WOOD2);
      if (/星図ポスター/.test(t)){
        var stars = aR(-20,-54,40,50,4,A_NAVY);
        [[-12,-44],[2,-48],[12,-40],[-6,-32],[8,-28],[-13,-20],[4,-16],[13,-12]].forEach(function(p,i){
          stars += aStar(p[0],p[1],i%3?3.4:5,A_YELLOW); });
        return stars + aL("M-12 -44 L2 -48 L12 -40 L8 -28 L4 -16",A_WHITE,1.8) +
          aD("M13 -50 A7 7 0 1 0 13 -37 A5.6 5.6 0 1 1 13 -50Z",A_YELLOW);
      }
      var poster = aR(-21,-54,42,50,4,A_WHITE);
      if (/バス路線図/.test(t))
        return poster + aL("M-14 -14 Q-14 -34 0 -34 Q14 -34 14 -46",A_TEAL,3.6) +
          aC(-14,-14,4,A_WHITE) + aC(0,-34,4,A_WHITE) + aC(14,-46,4,A_ROSE) +
          '<g transform="translate(0 -8) scale(.55)">' + carShape("バス",A_YELLOW) + '</g>';
      if (/高速道路地図/.test(t))
        return poster + aL("M-16 -10 L16 -46 M-16 -46 L16 -10",A_GREY,7) +
          aL("M-16 -10 L16 -46 M-16 -46 L16 -10",A_WHITE,2) +
          aC(0,-28,6,A_WHITE) + aC(-13,-14,3.6,A_TEAL) + aC(13,-42,3.6,A_ROSE);
      if (/観光地図/.test(t))
        return poster + aE(-9,-36,9,7,A_MINT,-18) + aE(10,-22,10,8,A_LEAF,14) +
          aL("M-14 -14 Q-4 -26 4 -24 Q12 -22 14 -34",A_ROSE,3) +
          aD("M8 -46 Q16 -46 16 -38 Q16 -31 8 -25 Q0 -31 0 -38 Q0 -46 8 -46Z",A_RED) + aC(8,-38,3.4,A_WHITE);
      return poster + aL("M-15 -14 L-15 -34 L2 -34 L2 -46 M-15 -24 L14 -24 L14 -40",A_TEAL,3.4) +
        aL("M-15 -14 L14 -14",A_ROSE,3.4) +
        aC(-15,-14,4,A_WHITE) + aC(-15,-34,4,A_WHITE) + aC(2,-46,4,A_ROSE) +
        aC(14,-24,4,A_WHITE) + aC(14,-40,4,A_YELLOW) + aC(14,-14,4,A_WHITE);
    }
    if (/駅弁の模型/.test(t))
      return aR(-25,-28,50,26,6,A_WOOD) + aR(-27,-36,54,10,5,A_WHITE) +
        aC(-13,-31,5,A_ROSE) + aC(0,-31,5.4,A_YELLOW) + aC(13,-31,5,A_LEAF) +
        aL("M-25 -15 L25 -15",A_WOOD2,3.4) + aR(-8,-12,16,7,3,A_TEAL);
    if (/切符入れ|定期入れ/.test(t))
      return aR(-21,-34,42,32,7,c) + aR(-15,-42,30,17,4,A_WHITE) +
        aL("M-10 -36 L8 -36 M-10 -30 L4 -30",A_GREY,2.8) + aC(11,-33,3.4,A_TEAL) +
        aL("M-21 -18 L21 -18",A_WHITE,3.4) +
        (/定期/.test(t) ? aStar(0,-11,5.4,A_YELLOW) : aP("-6,-14 8,-14 1,-7",A_WHITE));
    if (/旅行用ポーチ|化粧ポーチ|救急ポーチ/.test(t)){
      var pouch = bagShape("ポーチ", /救急/.test(t) ? A_WHITE : c);
      if (/救急/.test(t)) pouch += aL("M0 -22 L0 -8 M-7 -15 L7 -15",A_RED,5);
      else if (/化粧/.test(t)) pouch += aR(12,-42,7,16,3,A_ROSE) + aR(13,-48,5,8,2.4,A_GOLD) +
        aC(-14,-34,5,A_PEACH);
      else pouch += aStar(0,-14,6,A_YELLOW);
      return pouch;
    }
    if (/パッキングキューブ/.test(t))
      return aR(-24,-30,30,28,7,A_TEAL) + aR(-2,-40,27,38,7,A_ROSE) +
        aL("M-24 -20 L6 -20 M-2 -29 L25 -29",A_WHITE,3.4) +
        aR(-17,-14,12,7,3,A_WHITE) + aR(5,-20,12,7,3,A_WHITE);
    if (/圧縮袋/.test(t))
      return aR(-24,-38,48,36,9,"#dcefe8") + aR(-18,-32,15,24,6,A_ROSE) +
        aR(-1,-32,16,24,6,A_SKY) + aL("M-24 -38 L24 -38",A_TEAL,5) +
        aC(17,-13,4.4,A_WHITE) + aL("M-14 -20 L-6 -20 M3 -20 L11 -20",A_WHITE,3);
    if (/旅行用枕/.test(t))
      return aD("M-20 -8 Q-24 -38 -8 -44 Q0 -47 8 -44 Q24 -38 20 -8 L11 -8 Q13 -30 0 -32 Q-13 -30 -11 -8Z",c) +
        aStar(-16,-24,4.6,A_YELLOW) + aStar(16,-24,4.6,A_YELLOW);
    if (/耳栓/.test(t))
      return aD("M-16 -12 Q-20 -34 -10 -40 Q-1 -42 0 -30 L-2 -12Z",A_YELLOW) +
        aD("M16 -12 Q20 -34 10 -40 Q1 -42 0 -30 L2 -12Z",A_SKY) +
        aL("M-16 -24 Q-9 -20 -3 -24 M16 -24 Q9 -20 3 -24",A_WHITE,3) +
        aR(-18,-12,36,10,5,A_WHITE);
    if (/旅行用スリッパ/.test(t)){
      function tslip(x,flip){ return '<g transform="translate('+x+' 0) scale('+flip+' 1)">' +
        aE(2,-6,17,7,A_WHITE) + aD("M-12 -8 Q-8 -20 5 -20 Q15 -19 16 -11 Q3 -6 -12 -8Z",c) +
        aL("M-6 -16 Q3 -19 11 -14",A_WHITE,3) + '</g>'; }
      return tslip(-14,1) + tslip(15,-1) + aR(-24,-30,20,12,5,A_SKY);
    }
    if (/折りたたみバッグ|ボストンバッグ|キャリーバッグ|ウエストポーチ|サコッシュ|マネーベルト|パスポートケース/.test(t)){
      if (/キャリーバッグ/.test(t)) return gearTitle("スーツケース",c);
      if (/ボストンバッグ/.test(t))
        return aL("M-12 -34 Q-12 -50 0 -50 Q12 -50 12 -34",A_BROWN,4.4) +
          aR(-26,-36,52,32,14,c) + aL("M-12 -36 L-12 -5 M12 -36 L12 -5",A_WHITE,4) +
          aR(-7,-24,14,9,3.4,A_GOLD);
      if (/ウエストポーチ|マネーベルト/.test(t))
        return aR(-28,-36,56,10,5,A_BROWN) +
          aR(-18,-38,36,30,11,/マネー/.test(t)?A_GREY:c) +
          aL("M-15 -26 L15 -26",A_WHITE,3.4) +
          (/マネー/.test(t) ? aC(0,-16,5.4,A_GOLD)+aL("M-3 -16 L3 -16",A_WHITE,2.4) : aHeart(0,-16,1,A_WHITE));
      if (/サコッシュ/.test(t))
        return aL("M-18 -54 L14 -30",A_BROWN,4.4) + aR(-19,-34,38,30,8,c) +
          aD("M-19 -34 L19 -34 L15 -20 L-15 -20Z",A_WHITE) + aC(0,-26,3.6,A_GOLD);
      if (/パスポートケース/.test(t))
        return aR(-17,-46,34,46,6,A_ROSE) + aR(-11,-40,22,30,4,A_NAVY) +
          aC(0,-30,7,A_GOLD) + aL("M-7 -30 L7 -30 M0 -37 L0 -23",A_WHITE,2.2) +
          aR(-8,-16,16,5,2.5,A_WHITE);
      return bagShape("エコバッグ",c) + aR(-14,-24,12,10,3,A_SKY);
    }
    if (/旅行ガイドブック/.test(t))
      return bookShape("地図帳",c) + aD("M8 -52 Q15 -52 15 -45 Q15 -39 8 -34 Q1 -39 1 -45 Q1 -52 8 -52Z",A_RED) +
        aC(8,-45,3,A_WHITE);
    if (/ご当地キーホルダー/.test(t))
      return keysShape("キーホルダー") + aC(14,-14,8,A_YELLOW) + aStar(14,-14,5,A_ORANGE);
    if (/ご当地マグネット/.test(t))
      return aR(-20,-50,40,48,6,A_WHITE) + aL("M-20 -38 L20 -38",A_GREY,3) +
        aC(-9,-28,7,A_ROSE) + aStar(-9,-28,4.4,A_WHITE) +
        aD("M11 -36 Q18 -36 18 -29 Q18 -23 11 -18 Q4 -23 4 -29 Q4 -36 11 -36Z",A_TEAL) + aC(11,-29,3,A_WHITE) +
        aE(0,-11,9,6,A_YELLOW,-14);
    if (/ご当地タオル|温泉タオル/.test(t))
      return aR(-21,-44,42,40,7,/温泉/.test(t)?A_WHITE:c) +
        aL("M-21 -34 L21 -34 M-21 -14 L21 -14",/温泉/.test(t)?A_TEAL:A_WHITE,4) +
        (/温泉/.test(t) ? aC(0,-24,7,A_TEAL)+steam(-5,-40)+steam(6,-40)
                       : aStar(0,-24,8,A_YELLOW)+aC(-13,-24,3.4,A_WHITE)+aC(13,-24,3.4,A_WHITE));
    if (/旅館の浴衣/.test(t))
      return garmentShape("coat",A_TEAL) + aL("M-9 -50 L0 -32 L9 -50",A_WHITE,5) +
        aR(-14,-20,28,7,3,A_ROSE) + petals(-6,-40,4.6,A_PINK,A_YELLOW,5) + petals(6,-11,4.2,A_WHITE,A_YELLOW,5);
    if (/下駄|草履|雪駄|足袋/.test(t)){
      if (/足袋/.test(t))
        return aD("M-20 -34 L-8 -34 L-8 -14 Q2 -11 1 -5 Q0 0 -7 0 L-20 0Z",A_WHITE) +
          aD("M8 -34 L20 -34 L20 -14 Q29 -11 28 -5 Q27 0 20 0 L8 0Z",A_WHITE) +
          aL("M-14 -34 L-14 -16 M14 -34 L14 -16",A_GREY,2.6) +
          aL("M-20 -26 L-8 -26 M8 -26 L20 -26",A_SKY,3.4);
      function geta(x,flip){ return '<g transform="translate('+x+' 0) scale('+flip+' 1)">' +
        aR(-15,-14,30,7,3.4,/草履/.test(t)?A_SAND:A_WOOD) +
        (/下駄/.test(t) ? aR(-12,-7,6,7,2,A_WOOD2)+aR(6,-7,6,7,2,A_WOOD2) : "") +
        aL("M-8 -14 L2 -26 L12 -14",/雪駄/.test(t)?A_TEAL:A_ROSE,4.4) + aC(2,-26,3.4,A_GOLD) + '</g>'; }
      return geta(-15,1) + geta(16,-1);
    }
    if (/旅行用歯ブラシセット|旅行用シャンプーセット/.test(t)){
      if (/歯ブラシ/.test(t))
        return aD("M-14 -30 L14 -30 L11 -2 L-11 -2Z",A_SKY) + aE(0,-30,14,4.4,"#cfe8ef") +
          aL("M-7 -32 L-13 -54 M5 -32 L9 -56",A_ROSE,4.4) +
          aR(-18,-60,10,9,3,A_WHITE) + aR(5,-62,10,9,3,A_WHITE) +
          aL("M-16 -57 L-10 -57 M7 -59 L13 -59",A_SKY,2.6) + aHeart(0,-16,.9,A_WHITE);
      return bottleShape(A_SKY,"drop") +
        '<g transform="translate(18 0) scale(.8)">' + bottleShape(A_ROSE,"heart") + '</g>' +
        '<g transform="translate(-18 0) scale(.8)">' + bottleShape(A_MINT,"leaf") + '</g>';
    }
    if (/薬ケース/.test(t))
      return aR(-22,-32,44,28,9,A_WHITE) + aL("M-22 -22 L22 -22 M-7 -32 L-7 -5 M8 -32 L8 -5",A_GREY,3) +
        aE(-14,-14,5.4,3.6,A_ROSE,-24) + aE(0,-14,5.4,3.6,A_SKY,24) + aE(15,-14,5.4,3.6,A_YELLOW,-24) +
        aL("M0 -29 L0 -25",A_RED,3.4);
    if (/旅行用帽子/.test(t)) return hatShape("登山用帽子",c) + aL("M-14 -16 Q-18 -4 -12 2 M14 -16 Q18 -4 12 2",A_BROWN,2.8);
    if (/日焼け止めボトル|虫よけスプレー/.test(t)){
      var spray = /虫よけ/.test(t);
      return aR(-6,-54,12,10,3,A_GREY) + aL("M6 -50 L16 -50",A_GREY,4.4) +
        aD("M-10 -44 L10 -44 L12 -4 Q12 0 7 0 L-7 0 Q-12 0 -12 -4Z",spray?A_MINT:A_YELLOW) +
        aR(-12,-32,24,17,3,A_WHITE) +
        (spray ? '<g transform="translate(0 -8) scale(.55)">' + insect("butterfly",A_TEAL,A_PINK) + '</g>' 
               : aC(0,-24,5.4,A_ORANGE)+aL("M-8 -24 L-11 -24 M8 -24 L11 -24 M0 -32 L0 -35",A_ORANGE,2.6)) +
        aL("M18 -54 q6 -3 10 1 M18 -47 q6 0 9 4",A_SKY,2.8);
    }
    if (/携帯扇風機/.test(t))
      return aR(-5,-24,10,24,5,c) + aC(0,-38,17,"#dcefe8") +
        '<circle cx="0" cy="-38" r="17" fill="none" stroke="'+A_GREY+'" stroke-width="3.4"/>' +
        aE(-7,-44,8,4.6,A_BLUE,-32) + aE(8,-44,8,4.6,A_BLUE,32) + aE(0,-29,8,4.6,A_BLUE) +
        aC(0,-38,4.4,A_WHITE) + aL("M18 -48 q6 5 0 11 M23 -53 q9 9 0 20",A_SKY,2.8);
    if (/携帯充電器/.test(t))
      return aR(-15,-46,30,44,8,c) + aP("2,-38 -6,-24 0,-24 -3,-14 7,-27 1,-27",A_YELLOW) +
        aC(-7,-8,2.8,A_WHITE) + aC(0,-8,2.8,A_WHITE) + aC(7,-8,2.8,A_WHITE) +
        aL("M15 -34 Q27 -30 24 -18",A_GREY,3.4) + aR(20,-20,9,12,3,A_WHITE);
    if (/変換プラグ/.test(t))
      return aR(-14,-36,28,30,8,c) + aL("M-7 -36 L-7 -52 M7 -36 L7 -52",A_GREY,5) +
        aC(-7,-54,3.6,A_GREY) + aC(7,-54,3.6,A_GREY) +
        aC(-6,-22,3.4,A_WHITE) + aC(6,-22,3.4,A_WHITE) + aL("M0 -14 L0 -8",A_WHITE,3.4) +
        aC(0,-22,12,"none");
    if (/旅行用アイロン/.test(t))
      return aD("M-24 -6 L24 -6 Q26 -18 12 -24 L-14 -24 Q-24 -22 -24 -6Z",A_SKY) +
        aL("M-14 -24 Q-12 -38 2 -38 L14 -36",A_GREY,5) + aC(14,-20,3.4,A_RED) +
        aL("M-24 -2 L24 -2",A_GREY,3.6) + steam(-12,-44) + steam(4,-46);
    if (/折りたたみハンガー/.test(t))
      return aL("M0 -44 Q0 -56 9 -54 Q16 -52 12 -45",A_GREY,3.6) +
        aL("M0 -44 L-26 -24 M0 -44 L26 -24 M-26 -24 L26 -24",c,4.6) +
        aL("M-13 -34 L-13 -24 M13 -34 L13 -24",A_WHITE,3) +
        garmentShape("tshirt",A_ROSE).replace(/-5[0-9]/g,"-24");
    if (/洗濯ロープ/.test(t))
      return aL("M-28 -48 Q0 -38 28 -48",A_GREY,3) +
        aD("M-22 -45 L-8 -43 L-9 -24 Q-15 -20 -21 -24Z",A_SKY) +
        aD("M-4 -42 L10 -42 L11 -22 Q3 -18 -3 -22Z",A_ROSE) +
        aR(14,-45,12,17,3,A_YELLOW) +
        aR(-17,-49,5,8,2,A_WOOD) + aR(1,-46,5,8,2,A_WOOD) + aR(18,-49,5,8,2,A_WOOD);
    return null;
  }
  function extraTitle(t,c,kind){
    if (kind === "food") return extraFoodTitle(t,c);
    if (kind === "feelings") return extraFeelingsTitle(t,c);
    if (kind === "movement") return extraMovementTitle(t,c);
    return null;
  }
  function drawTitle(t,c,kind){
    var byKind={nature:natureTitle,food:foodTitle,movement:movementTitle,
                feelings:feelingsTitle,making:makingTitle,other:otherTitle};
    if(kind&&EXTRA_TITLES[t]===kind){ var extra=extraTitle(t,c,kind); if(extra) return extra; }
    if(kind&&byKind[kind]){ var own=byKind[kind](t,c); if(own) return own; }
    return natureTitle(t,c)||foodTitle(t,c)||movementTitle(t,c)||
           feelingsTitle(t,c)||makingTitle(t,c)||otherTitle(t,c);
  }
  function drawItem(name, rand, c, meta){
    var parts = String(name).split("-");
    if (parts[0] !== "t" || !TITLES[parts[1]]) return "";
    var title = TITLES[parts[1]][parseInt(parts[2], 10) || 0];
    if (!title) return "";
    var inner = drawTitle(title, c, parts[1]) || giftShape(title, c);
    if (meta && meta.wall){
      /* wall places hang the thing below its spot on two
         strings, like a mobile, so it reads as wall decor */
      return aC(0, 2, 3.4, c) + aL("M0 3 L-14 22 M0 3 L14 22", A_BROWN, 2.2) +
        '<g transform="translate(0 60)">' + inner + '</g>';
    }
    return inner;
  }

