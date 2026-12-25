"use strict";
/* 床 */
  /* ---------- the floor is part of whose room this is ----------
     Six materials, plainly different at a glance: marble,
     a round woven rug with a leaf border laid in the
     middle of the wood floor, dark brown wood, the pale
     wood the room starts with, grey tile carpet laid
     staggered, and a square pink-and-white European rug
     also laid in the middle of the wood floor. No
     herringbone: a floor drawn with lines was disliked,
     so nature gets a rug of its own — round and braided
     with leaves round the edge, sitting well with the
     green sofa — not the feelings rug in green. The choice is deterministic from the
     posts, the way the furniture taste is: a hash of the
     earliest memos gives each material a personal
     preference, the dominant kind leans it (nature toward
     the round leaf rug, food toward marble,
     movement toward tile carpet, feelings toward the
     pink patterned carpet, making toward dark wood,
     other toward pale wood — one kind, one floor, so
     different lives get different floors), and words
     that name a floor — 大理石, 緑の絨毯, ウォールナット,
     タイルカーペット, 絨毯 — pull theirs
     up when they keep appearing. The pattern is one SVG
     tile in floor (u, v) coordinates, projected onto the
     iso plane by patternTransform, so it runs past every
     screen edge. Its colours are mixed from the theme
     floor, which already carries the kinds' lean and the
     mood's strong lightness step, and each material's own
     literal colours take the same mood step (see
     FLOOR_MOOD_PROFILE), so a sad room's marble and a
     happy room's marble differ the way the walls do.
     With no memos, and for the first few, it is the plain
     pale wood floor; the material settles in over the
     first dozen or so memos instead of flipping on one. */
  var FLOOR_STYLES = ["marble","greencarpet","darkwood",
                      "palewood","tilecarpet","patterncarpet"];
  var FLOOR_KIND_BIAS = { nature:"greencarpet", food:"marble",
                          movement:"tilecarpet",
                          feelings:"patterncarpet",
                          making:"darkwood", other:"palewood" };
  var FLOOR_HINTS = {
    marble:["大理石","マーブル","石の床","ストーンフロア","marble"],
    greencarpet:["緑の絨毯","緑のカーペット","クリーム色のカーペット",
                 "ベージュのカーペット","green carpet","cream carpet"],
    darkwood:["濃い茶色","ダークブラウン","ウォールナット","walnut",
              "焦げ茶","ダークウッド","濃い木の床"],
    palewood:["フローリング","木の床","無垢材","板張り","白木",
              "ナチュラルウッド","明るい木の床","wood floor"],
    tilecarpet:["タイルカーペット","カーペットタイル","tile carpet",
                "carpet tile","オフィスの床"],
    patterncarpet:["模様のあるカーペット","柄カーペット","ペルシャ絨毯",
                   "キリム","絨毯","じゅうたん","patterned carpet"]
  };
  var floorCache = null;
  function floorStyle(){
    if (!memos.length || memos.length < 5)
      return { style:"palewood", tone:0, alpha:0 };
    var key = memos.length + "|" + memos[0].text + "|" +
              memos[memos.length - 1].date + "|" +
              memos[memos.length - 1].text;
    if (!floorCache || floorCache.key !== key){
      var seed = memos.slice(0, 16).map(function(m){
        return m.text;
      }).join("\n");
      var counts = {}, texts = memos.map(function(m){
        addRoomKindShares(counts, m);
        return m.text.toLowerCase();
      });
      var best = "palewood", bestScore = -1;
      FLOOR_STYLES.forEach(function(v){
        /* greencarpet hashes under the retired herringbone
           name, so a room that had the herringbone floor
           keeps the same winning score and simply gets the
           round leaf rug instead of a new material */
        var hashName = v === "greencarpet" ? "herringbone" : v;
        var score = (hashStr(seed + "|floor|" + hashName) % 1000) / 1000 * 5;
        KIND_ORDER.forEach(function(k){
          if (FLOOR_KIND_BIAS[k] === v)
            score += (counts[k] || 0) / memos.length * 4.5;
        });
        var hints = FLOOR_HINTS[v], hintScore = 0;
        texts.forEach(function(tx){
          for (var i = 0; i < hints.length; i++)
            if (tx.indexOf(hints[i]) >= 0){ hintScore += 4; break; }
        });
        score += Math.min(16, hintScore);
        if (score > bestScore){ bestScore = score; best = v; }
      });
      floorCache = { key:key, style:best,
                     tone:hashStr(seed + "|floorTone") % 4,
                     alpha:clamp01((memos.length - 3) / 10) };
    }
    return floorCache;
  }
  /* one flat floor, running past every edge of the frame:
     the floor plane (u,v >= 0) is the wedge below the two
     skirting rays from the back corner (450,400), filled
     with the material's tile. No plate edge, no floor
     thickness — the floor meets the screen edges. */
  function floorOnly(){
    var th = roomTheme(), fs = floorStyle(), a = fs.alpha;
    var mood = roomMoodValence();
    var base = th.floor, line1 = th.plank, line2 = th.plank2;
    var tile = "", tw = 1.44, thh = .36;
    /* a material's own colour, taking the mood's step */
    function mc(hex){ return adjustValenceColor(hex, mood,
                                                FLOOR_MOOD_PROFILE); }
    function tr(x, y, w, h, fill, op){
      return '<rect x="' + x + '" y="' + y + '" width="' + w +
        '" height="' + h + '" fill="' + fill + '"' +
        (op == null ? "" : ' opacity="' + op + '"') + '/>';
    }
    function tl(d, stroke, w, op){
      return '<path d="' + d + '" stroke="' + stroke +
        '" stroke-width="' + w + '" fill="none" opacity="' + op +
        '" stroke-linecap="round"/>';
    }
    if (fs.style === "marble"){
      /* big cool-white slabs, grey veins wandering across
         them, thin grout between — stone, not wood */
      base = mixHex(base, mc("#f2f5f6"), .82 * a);
      var vein = mixHex(base, mc("#8ea6b5"), .75 * a + .1);
      var vein2 = mixHex(base, mc("#b9c9d2"), .7 * a + .1);
      tw = thh = 1.44;
      tile = tr(0, 0, tw, thh, base) +
        '<ellipse cx=".38" cy=".5" rx=".42" ry=".3" fill="#ffffff" opacity="' +
          (.25 * a).toFixed(2) + '"/>' +
        '<ellipse cx="1.1" cy="1.15" rx=".36" ry=".26" fill="' + vein2 +
          '" opacity="' + (.3 * a).toFixed(2) + '"/>' +
        tl("M-.05 .3 C.3 .42 .45 .2 .8 .34 C1.05 .44 1.2 .3 1.5 .38",
           vein, .022, .8) +
        tl("M.2 1.5 C.35 1.15 .6 1.05 .72 .78 C.82 .55 1.05 .5 1.3 .28",
           vein, .018, .75) +
        tl("M-.05 1.05 C.25 .95 .4 1.12 .68 1.02 C.95 .93 1.15 1.08 1.5 .98",
           vein2, .012, .8) +
        tl("M.8 .34 C.88 .5 .8 .62 .92 .78 M.72 .78 C.6 .88 .62 1 .5 1.12",
           vein2, .009, .8) +
        tl("M0 0H1.44M0 .72H1.44M0 0V1.44M.72 0V1.44",
           mixHex(base, mc("#a7b6bd"), .6), .014, .65);
    } else if (fs.style === "darkwood"){
      /* deep walnut boards: dark brown, darker joints,
         paler grain streaks running along each board */
      base = mixHex(base, mc("#6e4a33"), .88 * a);
      var dLine = mixHex(base, mc("#402a1c"), .8);
      var dGrain = mixHex(base, mc("#9a7250"), .55);
      var dAlt = mixHex(base, mc("#7d563c"), .5 * a);
      tile = tr(0, 0, tw, .18, base) + tr(0, .18, tw, .18, dAlt) +
        tl("M0 0H1.44M0 .18H1.44", dLine, .018, .85) +
        tl("M.72 0V.18M.36 .18V.36M1.08 .18V.36", dLine, .015, .8) +
        tl("M0 .06H.72M.72 .12H1.44M0 .3H.36M.36 .24H1.08M1.08 .3H1.44",
           dGrain, .011, .65) +
        tl("M0 .1H.5M.9 .05H1.44M0 .26H.3M.5 .32H1.2",
           dLine, .008, .45);
    } else if (fs.style === "tilecarpet"){
      /* grey carpet tiles laid staggered, brick-fashion:
         one quiet grey (a shade apart tile to tile, never
         a checker), thin faint white seams, no speckle.
         Tiles .48 by .24; alternate rows shift by half a
         tile, so the repeat is three tiles by four rows. */
      var tcGrey = mixHex(base, mc(["#a3a9ac","#9aa2a6","#adb3b5",
                                     "#939ca1"][fs.tone]), .88 * a);
      var tcGrey2 = mixHex(tcGrey, mc("#c2c7c9"), .28);
      tw = 1.44; thh = .96;
      tile = tr(0, 0, tw, thh, tcGrey);
      var tcSeams = "";
      for (var row = 0; row < 4; row++){
        var ry = row * .24, off = row % 2 ? .24 : 0;
        for (var col = -1; col < 4; col++){
          var rx = col * .48 + off;
          if ((row + col) % 2)
            tile += tr(rx.toFixed(3), ry.toFixed(3), .48, .24, tcGrey2);
          tcSeams += "M" + rx.toFixed(3) + " " + ry.toFixed(3) +
                     "V" + (ry + .24).toFixed(3);
        }
        tcSeams += "M0 " + ry.toFixed(3) + "H1.44";
      }
      tile += tl(tcSeams, mixHex(base, mc("#ffffff"), .9 * a), .01, .55);
    } else if (fs.style === "patterncarpet" ||
               fs.style === "greencarpet"){
      /* feelings and nature: not carpet wall to wall — one
         rug laid in the middle of the room, covering most
         of the floor with the pale wood floor left showing
         round its edges, but a different design for each,
         not one rug in two colourways. Feelings is a square
         pink-and-white European rug (u, v from .14 to 3.04):
         a border band with small ivory diamonds, an ivory
         inner border, a pale field with a quiet central
         medallion and scattered small motifs, short fringe
         on the two front edges. Nature is a round woven
         rug: concentric cream, beige and sage bands like a
         braided jute mat, a ring of pointed leaves round
         its edge and a small leaf wreath at the centre, no
         fringe and no diamonds. All flat colour surfaces,
         no drawn lines either way. The rug fades in over
         the wood as the material settles, like the other
         floors. */
      function pc(hex){ return mixHex(base, mc(hex), .92 * a); }
      var green = fs.style === "greencarpet";
      var band = pc(green ? "#7fae8c" : "#dd93ad"),
          bandDeep = pc(green ? "#5f8f6e" : "#cf7d9c"),
          ivory = pc(green ? "#fffaf0" : "#fff9f1"),
          field = pc(green ? "#f7eed3" : "#fbe9ee"),
          softMotif = pc(green ? "#c4dcb8" : "#f0bccd");
      function rugRect(inset, fill){
        var lo = .14 + inset, hi = 3.04 - inset;
        return polyP([P(lo,lo,1),P(hi,lo,1),P(hi,hi,1),P(lo,hi,1)], fill);
      }
      function rugDia(cu, cv, r, fill, op){
        return polyP([P(cu-r,cv,2),P(cu,cv-r,2),P(cu+r,cv,2),P(cu,cv+r,2)],
                     fill, op == null ? "" : ' opacity="' + op + '"');
      }
      var carpet = "";
      if (green){
        /* nature: a round woven rug in the middle of the
           wood floor, concentric braided bands in cream,
           beige and sage, a ring of pointed leaves round
           the edge band and a leaf wreath at the centre —
           a different shape and pattern from the feelings
           rug, not its green colourway */
        var cc = 1.59;
        function floorLeaf(cu, cv, ang, len, wid, fill, op){
          var du = Math.cos(ang), dv = Math.sin(ang);
          var list = [], s, w;
          for (var li = 0; li <= 6; li++){
            s = -1 + li / 3;
            w = wid / 2 * Math.pow(Math.sin(Math.PI * (li / 6)), .8);
            list.push(P(cu + du * s * len / 2 - dv * w,
                        cv + dv * s * len / 2 + du * w, 2));
          }
          for (var lj = 5; lj >= 1; lj--){
            s = -1 + lj / 3;
            w = wid / 2 * Math.pow(Math.sin(Math.PI * (lj / 6)), .8);
            list.push(P(cu + du * s * len / 2 + dv * w,
                        cv + dv * s * len / 2 - du * w, 2));
          }
          return polyP(list, fill,
                       op == null ? "" : ' opacity="' + op + '"');
        }
        /* the braided bands, outside in: deep green edge,
           ivory, the sage band the leaves sit on, ivory,
           then quiet woven rings to the centre */
        carpet += isoEllipse(cc, cc, 1.40, 1.40, 1, bandDeep);
        carpet += isoEllipse(cc, cc, 1.345, 1.345, 1, ivory);
        carpet += isoEllipse(cc, cc, 1.27, 1.27, 1, pc("#b9d2ac"));
        carpet += isoEllipse(cc, cc, 1.09, 1.09, 1, ivory);
        var ringCols = [field, pc("#e9dcba"), pc("#dfe8cf"),
                        pc("#f1e5c8")];
        for (var ri2 = 0; ri2 < 12; ri2++){
          var rr = 1.02 - ri2 * .082;
          if (rr < .10) break;
          carpet += isoEllipse(cc, cc, rr, rr, 1,
                               ringCols[ri2 % ringCols.length]);
        }
        /* pointed leaves all round the sage edge band,
           tips pointing outward */
        for (var li2 = 0; li2 < 20; li2++){
          var la = li2 / 20 * Math.PI * 2;
          carpet += floorLeaf(cc + 1.18 * Math.cos(la),
                              cc + 1.18 * Math.sin(la),
                              la, .155, .058,
                              li2 % 2 ? pc("#93bd97") : bandDeep, .95);
        }
        /* a few small leaves scattered on the woven field */
        for (var si2 = 0; si2 < 8; si2++){
          var sa = si2 / 8 * Math.PI * 2 + .4;
          carpet += floorLeaf(cc + .70 * Math.cos(sa),
                              cc + .70 * Math.sin(sa),
                              sa + Math.PI / 2, .12, .045,
                              pc("#a8c8a0"), .8);
        }
        /* the centre: a small leaf wreath round one flower */
        for (var wi = 0; wi < 8; wi++){
          var wa = wi / 8 * Math.PI * 2;
          carpet += floorLeaf(cc + .20 * Math.cos(wa),
                              cc + .20 * Math.sin(wa),
                              wa, .14, .052,
                              wi % 2 ? pc("#93bd97") : band, .95);
        }
        carpet += isoEllipse(cc, cc, .075, .075, 2, ivory);
        carpet += isoEllipse(cc, cc, .038, .038, 2, pc("#eec25e"));
      } else {
      carpet = rugRect(0, bandDeep) + rugRect(.07, ivory) +
        rugRect(.12, band) + rugRect(.24, ivory) + rugRect(.29, field);
      /* ivory diamonds running round the border band */
      for (var bi = 0; bi <= 9; bi++){
        var bt = .32 + bi * .282;
        carpet += rugDia(bt, .32, .042, ivory, .95) +
                  rugDia(bt, 2.86, .042, ivory, .95);
        if (bi > 0 && bi < 9)
          carpet += rugDia(.32, bt, .042, ivory, .95) +
                    rugDia(2.86, bt, .042, ivory, .95);
      }
      /* small motifs scattered over the field */
      [.78, 1.17, 1.55, 1.93, 2.32].forEach(function(mu){
        [.78, 1.17, 1.55, 1.93, 2.32].forEach(function(mv){
          if (mu === 1.55 && mv === 1.55) return;
          carpet += rugDia(mu, mv, .05, softMotif, .75);
          var dot = P(mu, mv, 2);
          carpet += '<circle cx="' + f1(dot[0]) + '" cy="' + f1(dot[1]) +
            '" r="2.6" fill="' + band + '" opacity=".7"/>';
        });
      });
      /* the central medallion, kept quiet */
      carpet += rugDia(1.55, 1.55, .58, softMotif, .6) +
        rugDia(1.55, 1.55, .46, ivory, .95) +
        rugDia(1.55, 1.55, .35, band, .8) +
        rugDia(1.55, 1.55, .23, ivory, .95) +
        rugDia(1.55, 1.55, .12, bandDeep, .9);
      var mcDot = P(1.55, 1.55, 2);
      carpet += '<circle cx="' + f1(mcDot[0]) + '" cy="' + f1(mcDot[1]) +
        '" r="4" fill="' + ivory + '"/>';
      /* short fringe on the two front edges */
      for (var fi = 0; fi <= 25; fi++){
        var ft = .24 + fi * .112;
        var f1a = P(3.04, ft, 1), f1b = P(3.11, ft, 1);
        var f2a = P(ft, 3.04, 1), f2b = P(ft, 3.11, 1);
        carpet += line(f1(f1a[0]), f1(f1a[1]), f1(f1b[0]), f1(f1b[1]),
                       ivory, 3, ' opacity=".75"') +
                  line(f1(f2a[0]), f1(f2a[1]), f1(f2b[0]), f1(f2b[1]),
                       ivory, 3, ' opacity=".75"');
      }
      }
      /* the pale wood floor underneath, round the rug */
      line1 = sameHue(line1, base);
      line2 = sameHue(line2, base);
      tile = tr(0, 0, tw, thh, base) +
        tl("M0 0H1.44M0 .18H1.44", line1, .014, .55) +
        tl("M.72 0V.18M.36 .18V.36M1.08 .18V.36", line1, .012, .5) +
        tl("M0 .06H.72M.72 .12H1.44M0 .3H.36M.36 .24H1.08M1.08 .3H1.44",
           line2, .008, .4);
      var rugWedge = "-1600,1343 450,400 2600,1389 2600,2600 -1600,2600";
      return poly(rugWedge, th.floor) +
        '<defs><pattern id="floorPat" width="' + tw + '" height="' + thh +
        '" patternUnits="userSpaceOnUse" ' +
        'patternTransform="matrix(200 92 -200 92 450 400)">' + tile +
        '</pattern></defs>' +
        poly(rugWedge, "url(#floorPat)") +
        '<g opacity="' + (.3 + .7 * a).toFixed(2) + '">' + carpet + '</g>';
    } else {
      /* palewood: the floor the room has always had —
         light boards in the theme's own colour */
      line1 = sameHue(line1, base);
      line2 = sameHue(line2, base);
      tile = tr(0, 0, tw, thh, base) +
        tl("M0 0H1.44M0 .18H1.44", line1, .014, .55) +
        tl("M.72 0V.18M.36 .18V.36M1.08 .18V.36", line1, .012, .5) +
        tl("M0 .06H.72M.72 .12H1.44M0 .3H.36M.36 .24H1.08M1.08 .3H1.44",
           line2, .008, .4);
    }
    var wedge = "-1600,1343 450,400 2600,1389 2600,2600 -1600,2600";
    return poly(wedge, th.floor) +
      '<defs><pattern id="floorPat" width="' + tw + '" height="' + thh +
      '" patternUnits="userSpaceOnUse" ' +
      'patternTransform="matrix(200 92 -200 92 450 400)">' + tile +
      '</pattern></defs>' +
      poly(wedge, "url(#floorPat)",
           ' opacity="' + (.3 + .7 * a).toFixed(2) + '"');
  }

