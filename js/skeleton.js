"use strict";
/* 部屋の骨格と天井の照明 */
  /* ---------- the room's skeleton: kinds grow architecture ----------
     The small items say what the memos were about; the
     skeleton says whose room this is. Every memo kind owns
     one architectural feature, placed where it interferes
     least with the draggable items — on the walls, around
     the windows, on the floor and in the corners:
       (window) a planter under the FIX window whose
                decoration follows the leading kind — ivy
                for nature, herbs and berries for food,
                a train running on a track along the
                top of the window for movement, flowers
                for feelings, a paper garland with
                origami for making, succulents and a
                cactus for other — and is earned and
                grown by that leading kind's own count,
                so any kind can earn it, not nature alone
                (see skeletonWindowWall)
       food     a kitchen shelf with jars and hanging pans
                on the left wall
       movement a map and travel poster on the right wall,
                an entry mat with shoes and a signpost
       feelings thicker curtains, cushions and a throw on
                the sofa, a patterned rug and a pouf
       making   a pegboard with tools and pinned paper, and
                a work table extending the desk
       other    stacked storage boxes in the front corner
     A feature's strength comes from that kind's cumulative
     count alone — never its share of all the memos. Sad
     and happy are opposites that come and go, so the mood
     (lightness and window light) and the basic furniture's
     family and taste may change with what is written
     lately; but liking nature, or cooking, or making
     things is something that accumulates, so these added
     features only ever grow: writing a hundred food memos
     after twenty nature memos grows the kitchen shelf in
     beside the rest, and the window decoration — the one
     feature whose form follows the leading kind instead
     of coexisting — switches from ivy to herbs and
     berries at the food count's greater strength, never
     shrinking or disappearing, because the leading
     kind's cumulative count can only rise as memos are
     added. Several kinds therefore coexist at the
     strengths each has earned — nature and cooking, say,
     both fully present in one room. Features are built in
     three stages that fade in as the count grows; nothing
     shrinks or moves, and the existing furniture, the
     items and their dragged places are untouched. The
     strengths are derived from the memos themselves, so
     clearing the room is the one reset. Fill
     only, no outlines and no shadows, like the rest of the
     room; the mood colours and the window light wash over
     the skeleton exactly as they wash over the furniture. */
  function skeletonStrengths(){
    var counts = {}, out = {};
    KIND_ORDER.forEach(function(k){ out[k] = 0; });
    if (!memos.length) return out;
    memos.forEach(function(m){
      addRoomKindShares(counts, m);
    });
    KIND_ORDER.forEach(function(k){
      /* cumulative count only, on a square-root curve so
         early memos count for more than later ones: the
         first two of a kind leave no trace, around 3 its
         main silhouette fades in as a hint, around 6 the
         second stage begins, around 15 the third (the
         work table, the signpost, the pouf), by about 25
         the feature is strong and from the mid-30s it is
         complete. A kind that is 18 of a 40-memo import
         reads about as strongly as it did under the old
         share-based rule, while a second kind with 10
         memos now shows plainly beside it instead of
         being diluted — and neither can ever fade when
         other kinds are written about afterwards, because
         a cumulative count never goes down. */
      out[k] = Math.min(1,
        Math.sqrt(Math.max(0, (counts[k] || 0) - 2) / 42));
    });
    return out;
  }
  /* stage 0 is the feature's main silhouette, fading in
     from nothing; stages 1 and 2 are its growth */
  function sk(s, stage, inner){
    var start = [0, .3, .55][stage], width = [.7, .35, .3][stage];
    var op = Math.max(0, Math.min(1, (s - start) / width));
    return op <= .01 ? "" :
      '<g opacity="' + op.toFixed(3) + '">' + inner + '</g>';
  }
  /* a flat rectangle lying on a wall, in wall coordinates */
  function wallQuad(side, a0, a1, t0, t1, fill, extra){
    return polyP([wallPt(side,a0,t0), wallPt(side,a1,t0),
                  wallPt(side,a1,t1), wallPt(side,a0,t1)], fill, extra);
  }
  function skLeaf(x, y, len, wid, rot, fill){
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ')">' +
      '<path d="M' + (-len/2) + ' 0 Q0 ' + (-wid) + ' ' + (len/2) +
      ' 0 Q0 ' + wid + ' ' + (-len/2) + ' 0Z" fill="' + fill + '"/></g>';
  }
  /* a lidded jar standing on its base point */
  function skJar(x, y, w, h, body, lid){
    return aR(f1(x - w/2), f1(y - h), w, h, Math.min(7, w * .28), body) +
           aR(f1(x - w/2 - 2), f1(y - h - 7), w + 4, 8, 3.5, lid);
  }
  /* an iso box on the floor between two heights, the same
     construction as the sofa's boxes */
  function skBox(u0, u1, v0, v1, h0, h1, top, front, side){
    return polyP([P(u1,v0,h1),P(u1,v1,h1),P(u1,v1,h0),P(u1,v0,h0)], side) +
           polyP([P(u0,v1,h1),P(u1,v1,h1),P(u1,v1,h0),P(u0,v1,h0)], front) +
           polyP([P(u0,v0,h1),P(u1,v0,h1),P(u1,v1,h1),P(u0,v1,h1)], top);
  }

  function skeletonWindowWall(str){
    /* The window planter and its decoration are earned and
       grown by the leading kind's own cumulative memo
       count — each kind's decoration appears and grows on
       that kind's count, so food, movement, feelings,
       making and other memos earn it just as nature memos
       do (it is not nature's feature alone) — and once
       earned it never goes away. What decorates the
       window follows the room's current state instead of
       staying fixed at the form it was earned in: the
       leading kind of memo (the same top kind
       furnitureFamily reports, tie-broken the same way)
       decides the form, so it changes as the genre balance
       shifts, each kind in its own idiom:
         nature   ivy creeping over the frame, down both
                  sides and along the planter's front
         food     herb sprigs with small berries
         movement a small train running slowly on a
                  track along the top of the window
         feelings flowers blooming along the vine
         making   a paper garland strung across the window
                  and the planter, origami hanging on strings
         other    succulent rosettes, a cactus, and strands
                  of pearl succulents hanging down
       The planter and the stages keep their places; the
       strength is the leading kind's own (str[kind], the
       same curve every skeleton feature uses), so a room
       led by food shows the herbs at the strength its
       food memos earned. The leading count is the largest
       cumulative count, so it can only rise as memos are
       added: when the lead changes hands the decoration
       switches form at a strength no weaker than before,
       and once earned it never disappears. Fill only, no
       outlines, like the rest of the room. */
    var fam = furnitureFamily();
    var kind = fam.kind || "nature";
    var s = (str && str[kind]) || 0;
    var greens = ["#7aa883", "#8ab596", "#93b79b", "#6f9e7c"];
    var vineGreens = {
      nature:greens,
      food:["#7fae6d", "#93bd7c", "#a4c68a", "#739e63"],
      movement:["#7aa79b", "#8ab5a6", "#93bcae", "#6f9c8f"],
      feelings:["#93b79b", "#a8c3a4", "#b5c9a8", "#87ac90"],
      making:["#6f9e7c", "#7aa883", "#83ad8b", "#64936f"],
      other:["#8aa899", "#97b3a2", "#a3bba9", "#7f9c8c"]
    }[kind];
    var paper = ["#f2c4d4", "#a9c9d8", "#f2d38a",
                 "#a8c8ae", "#c9b8dd", "#f6b48a"];
    var paperDark = ["#e8a7b8", "#93b8c9", "#eec25e",
                     "#93b79b", "#b8a3d1", "#eda87e"];
    function flower(x, y, r, petal, center){
      var out = "";
      for (var i = 0; i < 5; i++){
        var a = -Math.PI / 2 + i * Math.PI * 2 / 5;
        out += aC(f1(x + Math.cos(a) * r * .62),
                  f1(y + Math.sin(a) * r * .62), f1(r * .58), petal);
      }
      return out + aC(x, y, f1(r * .42), center);
    }
    function bud(x, y, rot, fill){
      return aL("M" + x + " " + (y + 14) + " Q" + (x + 2) + " " +
                (y + 6) + " " + x + " " + y, "#87ac90", 2.4) +
             aE(x, y - 4, 5, 8.5, fill, rot);
    }
    function rosette(x, y, r, cols){
      var out = "";
      for (var i = 0; i < 8; i++){
        var a = i * Math.PI / 4;
        out += aE(f1(x + Math.cos(a) * r * .55),
                  f1(y + Math.sin(a) * r * .38),
                  f1(r * .44), f1(r * .24), cols[i % cols.length],
                  Math.round(a * 180 / Math.PI));
      }
      return out + aC(x, y, f1(r * .34), cols[1]);
    }
    /* a lobed ivy leaf, tip up, turned by rot */
    function ivyLeaf(x, y, size, rot, fill){
      var v = size;
      return '<g transform="translate(' + x + ' ' + y + ') rotate(' +
        rot + ')"><path d="M0 ' + f1(v * .62) +
        ' C' + f1(-v * .78) + ' ' + f1(v * .28) + ' ' + f1(-v * .98) +
        ' ' + f1(-v * .30) + ' ' + f1(-v * .46) + ' ' + f1(-v * .40) +
        ' C' + f1(-v * .52) + ' ' + f1(-v * .86) + ' ' + f1(-v * .16) +
        ' ' + f1(-v * .74) + ' 0 ' + f1(-v) +
        ' C' + f1(v * .16) + ' ' + f1(-v * .74) + ' ' + f1(v * .52) +
        ' ' + f1(-v * .86) + ' ' + f1(v * .46) + ' ' + f1(-v * .40) +
        ' C' + f1(v * .98) + ' ' + f1(-v * .30) + ' ' + f1(v * .78) +
        ' ' + f1(v * .28) + ' 0 ' + f1(v * .62) +
        'Z" fill="' + fill + '"/></g>';
    }
    /* a cluster of small berries on a short stem */
    function berries(x, y, cols){
      return aL("M" + x + " " + (y - 13) + " Q" + (x + 2) + " " +
                (y - 6) + " " + x + " " + y, "#739e63", 2.4) +
             aC(x, y, 4.6, cols[0]) + aC(x - 7, y + 4, 3.9, cols[1]) +
             aC(x + 7, y + 4, 3.9, cols[0]) + aC(x - 3, y + 10, 3.7, cols[1]) +
             aC(x + 4, y + 11, 3.5, cols[0]) +
             aC(x - 1.6, y - 1.6, 1.3, "#fdf3ec") +
             aC(x + 5.6, y + 2.6, 1.1, "#fdf3ec");
    }
    /* one herb sprig: a stem with small leaflets */
    function herbSprig(x, y, lean, fill){
      return aL("M" + x + " " + y + " Q" + f1(x + lean * .4) + " " +
                (y - 24) + " " + (x + lean) + " " + (y - 46),
                "#739e63", 2.6) +
             skLeaf(x - 9, y - 15, 25, 7.5, -148, fill) +
             skLeaf(x + 9, y - 20, 25, 7.5, -32, fill) +
             skLeaf(x - 8, y - 29, 23, 7, -142, fill) +
             skLeaf(x + 9, y - 34, 23, 7, -38, fill) +
             skLeaf(x + lean, y - 50, 27, 8, -90 + lean * 2, fill);
    }
    /* the movement train: small trains in flat colour, no
       outlines — body, roof and stripe per car, cream
       windows, slate wheels with cream hubs. Drawn centred
       on (0, 0), the body's middle, front to the right,
       wheels reaching to about y 22 */
    var trainCols = [["#6fa8a0", "#4f857c", "#f2d38a"],
                     ["#e08a6d", "#c96f52", "#fdf3d8"],
                     ["#eec25e", "#d9a83e", "#6fa8a0"],
                     ["#93b8c9", "#7399ad", "#f2c4d4"],
                     ["#e8a7b8", "#d18a9e", "#a8c8ae"]];
    function trainCar(i){
      var c = trainCols[i % trainCols.length];
      return aR(-30, -19, 60, 8, 4, c[1]) +
             aR(-28, -13, 56, 26, 6, c[0]) +
             aR(-28, 6, 56, 5, 2.5, c[2]) +
             aR(-21, -8, 11, 11, 3, "#fdf6e8") +
             aR(-5.5, -8, 11, 11, 3, "#fdf6e8") +
             aR(10, -8, 11, 11, 3, "#fdf6e8") +
             aC(-17, 16, 6, "#5a6a72") + aC(17, 16, 6, "#5a6a72") +
             aC(-17, 16, 2.2, "#fdf6e8") + aC(17, 16, 2.2, "#fdf6e8");
    }
    function trainLoco(i){
      var c = trainCols[i % trainCols.length];
      return aR(-30, -26, 20, 39, 5, c[1]) +
             aR(-33, -29, 26, 7, 3.5, "#5a6a72") +
             aR(-26, -21, 12, 12, 3, "#fdf6e8") +
             aR(-12, -14, 38, 24, 9, c[0]) +
             aR(-12, 4, 38, 5, 2.5, c[2]) +
             aR(15, -26, 9, 14, 3, "#5a6a72") +
             aR(13, -29, 13, 6, 3, "#5a6a72") +
             aC(1, -15, 6, c[2]) +
             aC(27, -2, 4.5, "#fdf3d8") +
             aC(-20, 16, 7, "#5a6a72") + aC(3, 17, 5.5, "#5a6a72") +
             aC(19, 17, 5.5, "#5a6a72") +
             aC(-20, 16, 2.6, "#fdf6e8") + aC(3, 17, 2, "#fdf6e8") +
             aC(19, 17, 2, "#fdf6e8");
    }
    /* a length of track from (x0, y0) to (x1, y1): a pale
       wooden bed, sleepers across it and two slate rails,
       all flat colour with no outlines */
    function trackLine(x0, y0, x1, y1){
      var dx = x1 - x0, dy = y1 - y0,
          len = Math.sqrt(dx * dx + dy * dy),
          ux = dx / len, uy = dy / len,
          nx = -uy, ny = ux, out = "", d, px, py;
      out += aL("M" + x0 + " " + y0 + " L" + x1 + " " + y1,
                "#e0c9a3", 14);
      for (d = 9; d < len - 4; d += 17){
        px = x0 + ux * d; py = y0 + uy * d;
        out += aL("M" + f1(px - nx * 8.5) + " " + f1(py - ny * 8.5) +
                  " L" + f1(px + nx * 8.5) + " " + f1(py + ny * 8.5),
                  "#b57f6d", 4.5);
      }
      [-4.5, 4.5].forEach(function(off){
        out += aL("M" + f1(x0 + nx * off) + " " + f1(y0 + ny * off) +
                  " L" + f1(x1 + nx * off) + " " + f1(y1 + ny * off),
                  "#7a8a92", 2.6);
      });
      return out;
    }
    /* a train running on its track: the consist (cars and
       locomotive at local offsets, front to the right) is
       centred at (cx, cy), turned to the track's slope by
       rot and scaled by sc, and glides slowly back and
       forth along the slope — runX/runY is half the travel,
       dur/delay keep the several trains out of step. No
       string and no sway; the still position is centred */
    function runningTrain(cx, cy, sc, rot, runX, runY,
                          dur, delay, consist){
      var inner = "";
      consist.forEach(function(c, i){
        if (i){
          var mid = (consist[i - 1][0] + c[0]) / 2;
          inner += aR(f1(mid - 6), 7, 12, 4.5, 2.2, "#5a6a72");
        }
        inner += '<g transform="translate(' + c[0] + ' 0)">' +
                 (c[2] ? trainLoco(c[1]) : trainCar(c[1])) + '</g>';
      });
      return '<g class="train-run" style="--run-x:' + runX +
        'px;--run-y:' + runY + 'px;animation-duration:' + dur +
        's;animation-delay:' + delay + 's">' +
        '<g transform="translate(' + cx + ' ' + cy + ') rotate(' +
        rot + ') scale(' + sc + ')">' + inner + '</g></g>';
    }
    /* a small dwarf signal standing beside the track at
       (x, railY): a short post and a slate head with red
       and green lights, flat colour, nothing hanging */
    function trackSignal(x, railY){
      return aR(x - 7, railY - 3, 14, 5, 2.5, "#b57f6d") +
             aR(x - 2, railY - 12, 4, 10, 2, "#5a6a72") +
             aR(x - 7.5, railY - 34, 15, 24, 6, "#5a6a72") +
             aC(x, railY - 27, 3.6, "#d96a5a") +
             aC(x, railY - 16, 3.6, "#8ab596");
    }
    /* an origami crane in flat paper colours */
    function crane(x, y, sc, i, flip){
      var c = paper[i % 6], d = paperDark[i % 6];
      return '<g transform="translate(' + x + ' ' + y + ') scale(' +
        f1(flip * sc) + ' ' + sc + ')">' +
        aP("-2,-3 -15,-25 9,-6", d) +
        aP("-19,2 -32,-13 -11,-3", d) +
        aP("13,-2 26,-19 31,-16 20,1", c) +
        aP("26,-19 35,-15 27,-12", d) +
        aP("-19,2 0,-5 21,0 2,8", c) +
        aP("0,-4 7,-29 17,-3", paper[(i + 2) % 6]) + '</g>';
    }
    function paperBall(x, y, r, i){
      return aC(x, y, r, paper[i % 6]) +
        aP(x + "," + (y - r) + " " + f1(x + r * .72) + "," + y + " " +
           x + "," + (y + r) + " " + f1(x - r * .72) + "," + y,
           paper[(i + 2) % 6]) +
        aP(x + "," + (y - r) + " " + f1(x + r * .72) + "," + y + " " +
           x + "," + y, paperDark[i % 6]) +
        aP(x + "," + (y + r) + " " + f1(x - r * .72) + "," + y + " " +
           x + "," + y, paperDark[(i + 1) % 6]);
    }
    function paperStar(x, y, r, i){
      return aStar(x, y, r, paper[i % 6]) +
             aStar(x, y, f1(r * .52), paperDark[(i + 2) % 6]);
    }
    /* a piece of origami hanging on a string from (x, topY) */
    function hanging(x, topY, len, piece){
      return aL("M" + x + " " + topY + " L" + x + " " + (topY + len),
                "#b8a88f", 1.8) + piece;
    }
    /* one triangular paper flag on a garland string */
    function flag(x, y, w, h, rot, i){
      return '<g transform="translate(' + x + ' ' + y + ') rotate(' +
        rot + ')">' + aP(f1(-w / 2) + ",0 " + f1(w / 2) + ",0 0," + h,
                         paper[i % 6]) +
        aP("0,0 " + f1(w / 2) + ",0 0," + h, paperDark[i % 6]) + '</g>';
    }
    /* a hanging strand of pearl succulents */
    function pearls(x, y, n){
      var out = aL("M" + x + " " + y + " Q" + (x + 5) + " " +
                   (y + n * 5) + " " + (x + 2) + " " + (y + n * 10),
                   "#7f9c8c", 2);
      for (var i = 0; i < n; i++)
        out += aC(f1(x + Math.sin(i * 1.2) * 3.4), y + 7 + i * 10,
                  f1(4.6 - i * .35), i % 2 ? "#a8c8ae" : "#8fb8a4");
      return out;
    }
    /* one cluster standing on the planter rim at (x, y);
       drawn before the planter so its base tucks behind
       the rim — for making, origami hanging above it */
    function cluster(x, y, i){
      if (kind === "food"){
        if (i % 2) /* herb sprigs with small red berries */
          return herbSprig(x - 15, y, -7, "#93bd7c") +
                 herbSprig(x + 2, y, 3, "#7fae6d") +
                 herbSprig(x + 17, y, 9, "#a4c68a") +
                 berries(x - 9, y - 34, ["#d96a5a", "#c95a4c"]) +
                 berries(x + 13, y - 42, ["#d96a5a", "#e07a63"]) +
                 aC(x + 1, y - 56, 3.6, "#fdf3d8");
        /* a leafy herb mound with orange and purple berries */
        return aC(x - 14, y - 16, 16, "#7fae6d") +
               aC(x + 14, y - 18, 17, "#93bd7c") +
               aC(x, y - 29, 18, "#86b573") +
               skLeaf(x - 20, y - 26, 40, 10, -128, "#739e63") +
               skLeaf(x + 20, y - 28, 40, 10, -52, "#739e63") +
               berries(x - 12, y - 30, ["#eda87e", "#e08a5a"]) +
               berries(x + 11, y - 38, ["#8a7bb8", "#7565a8"]) +
               berries(x + 2, y - 18, ["#d96a5a", "#c95a4c"]);
      }
      if (kind === "movement"){
        /* no planter clusters: the train runs on the track
           along the top of the window instead, drawn once
           with the planter below */
        return "";
      }
      if (kind === "feelings"){
        var petals = i % 2 ? ["#fdf3ec", "#f2c4d4"] : ["#f2c4d4", "#fdf3ec"];
        return aC(x - 14, y - 16, 16, "#a8c3a4") +
               aC(x + 14, y - 18, 17, "#93b79b") +
               aC(x, y - 28, 18, "#b5c9a8") +
               skLeaf(x - 19, y - 24, 42, 11, -126, "#87ac90") +
               skLeaf(x + 19, y - 26, 42, 11, -54, "#87ac90") +
               flower(x - 13, y - 33, 11, petals[0], "#f2d38a") +
               flower(x + 13, y - 39, 12, petals[1], "#eec25e") +
               flower(x + 1, y - 18, 9.5, "#e8a7b8", "#fdf3d8") +
               flower(x - 2, y - 46, 8.5, petals[0], "#eec25e") +
               bud(x + 22, y - 30, 18, "#f2c4d4") +
               bud(x - 23, y - 24, -18, "#e8a7b8");
      }
      if (kind === "making"){
        /* origami hanging on strings above the planter:
           a crane, a paper star and a folded ball in turn */
        var ly = y - 54 - (i % 2) * 9, ry = y - 42 + (i % 2) * 7;
        var left = i % 3 === 0 ? crane(x - 15, ly, .85, i, 1)
                 : i % 3 === 1 ? paperStar(x - 15, ly, 15, i)
                 : paperBall(x - 15, ly, 13, i);
        var right = i % 3 === 0 ? paperBall(x + 16, ry, 12, i + 2)
                  : i % 3 === 1 ? crane(x + 16, ry, .8, i + 3, -1)
                  : paperStar(x + 16, ry, 14, i + 1);
        return hanging(x - 15, y - 98, ly - 14 - (y - 98), left) +
               hanging(x + 16, y - 92, ry - 14 - (y - 92), right);
      }
      if (kind === "other"){
        if (i % 2) /* a small cactus with one flower */
          return aR(x - 20, y - 40, 11, 24, 5.5, "#7fae94") +
                 aR(x - 20, y - 24, 22, 10, 5, "#7fae94") +
                 aR(x + 10, y - 46, 11, 26, 5.5, "#86b59a") +
                 aR(x - 2, y - 28, 23, 10, 5, "#86b59a") +
                 aR(x - 10, y - 58, 20, 58, 10, "#74a487") +
                 aR(x - 4, y - 56, 5, 52, 2.5, "#86b59a") +
                 aC(x - 5, y - 40, 1.8, "#fdf3d8") +
                 aC(x + 4, y - 30, 1.8, "#fdf3d8") +
                 aC(x - 2, y - 20, 1.8, "#fdf3d8") +
                 flower(x, y - 62, 7, "#f2c4d4", "#f2d38a");
        /* succulent rosettes */
        return rosette(x - 13, y - 14, 24,
                       ["#8fb8a4", "#a8c8ae", "#7aa88f"]) +
               rosette(x + 15, y - 20, 27,
                       ["#97bda9", "#b2d0b6", "#86b096"]) +
               rosette(x + 1, y - 34, 19,
                       ["#a8c8ae", "#c2d8bc", "#93b79b"]);
      }
      /* nature: ivy creeping up and sideways from the rim */
      return aC(x, y - 13, 17, greens[(i + 2) % 4]) +
             aL("M" + (x - 3) + " " + y + " Q" + (x - 30) + " " +
                (y - 14) + " " + (x - 33) + " " + (y - 42),
                "#5d8a68", 3) +
             aL("M" + (x + 3) + " " + y + " Q" + (x + 28) + " " +
                (y - 12) + " " + (x + 31) + " " + (y - 38),
                "#5d8a68", 3) +
             aL("M" + x + " " + y + " Q" + (x - 4) + " " + (y - 26) +
                " " + x + " " + (y - 48), "#64936f", 3) +
             ivyLeaf(x - 31, y - 38, 17, -42, greens[i % 4]) +
             ivyLeaf(x - 19, y - 18, 15, -74, greens[(i + 1) % 4]) +
             ivyLeaf(x, y - 50, 19, -6, greens[(i + 2) % 4]) +
             ivyLeaf(x - 7, y - 30, 14, -28, greens[(i + 3) % 4]) +
             ivyLeaf(x + 16, y - 24, 16, 44, greens[(i + 1) % 4]) +
             ivyLeaf(x + 30, y - 36, 17, 34, greens[i % 4]) +
             ivyLeaf(x + 8, y - 12, 13, 68, greens[(i + 2) % 4]);
    }
    var h = "";
    /* a long planter under the FIX window, clusters first
       so their bases tuck behind its rim */
    var plants = "";
    [[532,134],[578,155],[624,176],[668,197],[702,212]].forEach(function(p, i){
      plants += cluster(p[0], p[1], i);
    });
    var mainTrain = kind === "movement"
      ? trackLine(506, 12, 714, 108) +
        runningTrain(610, 52, .66, 24.7, 26, 12, 16, -5,
                     [[-62, 1, false], [2, 3, false],
                      [66, 0, true]])
      : "";
    h += sk(s, 0, plants + mainTrain +
      polyP([[504,130],[716,222],[716,256],[504,164]], "#c98f7a") +
      polyP([[498,122],[722,214],[722,230],[498,138]], "#b57f6d"));
    /* over the top of the frame and along the planter's
       front, in the leading kind's own idiom */
    var top = "", front = "";
    var frontPts = [[542,163],[582,184],[622,202],[661,217],[690,227]];
    if (kind === "making"){
      /* a paper garland sagging across the window, origami
         hanging at both ends, and a second garland draped
         along the planter's front */
      top = aL("M502 2 Q610 58 716 90", "#b8a88f", 2.2);
      [[524,13,17],[556,29,15],[588,43,14],[620,56,13],
       [652,69,12],[684,80,11]].forEach(function(p, i){
        top += flag(p[0], p[1], 27, 25, p[2], i);
      });
      top += hanging(506, 4, 44, crane(508, 62, .9, 1, 1)) +
             hanging(714, 90, 40, paperStar(714, 146, 15, 3)) +
             hanging(610, 46, 30, paperBall(610, 90, 12, 4));
      front = aL("M512 146 Q612 206 710 232", "#b8a88f", 2);
      frontPts.forEach(function(p, i){
        front += flag(p[0], p[1], 23, 19, 16 - i * 2, i + 2);
      });
    } else if (kind === "other"){
      /* pearl succulents hanging from the frame and over
         the planter's front, rosettes at the corners */
      top = pearls(524, -2, 5) + pearls(556, 16, 5) + pearls(606, 34, 6) +
            pearls(652, 52, 5) + pearls(712, 88, 6) +
            pearls(502, 6, 5);
      frontPts.forEach(function(p){
        front += pearls(p[0], p[1] - 6, 3);
      });
    } else if (kind === "movement"){
      /* a dwarf signal standing at each end of the track
         along the top of the window, and a second length
         of track along the planter's front */
      top = trackSignal(516, 17) + trackSignal(706, 104);
      front = trackLine(512, 153, 712, 245);
    } else if (kind === "food"){
      /* a herb vine over the frame, berries along it and
         along the planter's front */
      top = aL("M502 -6 Q610 34 716 84", "#739e63", 3.4);
      [[522,0],[562,17],[602,33],[644,49],[684,67],[712,83]].forEach(function(p, i){
        top += skLeaf(p[0], p[1], 40, 9, i % 2 ? -118 : -42,
                      vineGreens[i % 4]) +
               skLeaf(p[0] + 8, p[1] + 6, 34, 8, i % 2 ? -30 : -132,
                      vineGreens[(i + 1) % 4]);
      });
      top += berries(548, 16, ["#d96a5a", "#c95a4c"]) +
             berries(628, 48, ["#eda87e", "#e08a5a"]) +
             berries(700, 80, ["#8a7bb8", "#7565a8"]) +
             aL("M712 92 Q728 150 720 214", "#739e63", 3.2) +
             herbSprig(722, 196, 6, "#93bd7c") +
             berries(718, 140, ["#d96a5a", "#e07a63"]) +
             aL("M506 2 Q490 58 498 118", "#739e63", 3.2) +
             berries(494, 66, ["#eda87e", "#e08a5a"]) +
             skLeaf(492, 40, 38, 9, -140, vineGreens[1]);
      front = aL("M512 148 Q612 208 710 234", "#739e63", 2.8);
      frontPts.forEach(function(p, i){
        front += i % 2
          ? berries(p[0], p[1] + 2,
                    i % 4 === 1 ? ["#d96a5a", "#c95a4c"]
                                : ["#8a7bb8", "#7565a8"])
          : skLeaf(p[0], p[1] + 4, 34, 8, -150 + i * 22,
                   vineGreens[i % 4]);
      });
    } else if (kind === "feelings"){
      /* a vine over the frame with flowers blooming along
         it, down both sides and over the planter's front */
      top = aL("M502 -6 Q610 34 716 84", vineGreens[3], 3.4);
      [[522,0],[562,17],[602,33],[644,49],[684,67],[712,83]].forEach(function(p, i){
        top += skLeaf(p[0], p[1], 44, 11, i % 2 ? -118 : -42,
                      vineGreens[i % 4]);
      });
      top += flower(544, 10, 12, "#f2c4d4", "#f2d38a") +
             flower(612, 38, 13, "#fdf3ec", "#eec25e") +
             flower(678, 66, 12, "#e8a7b8", "#fdf3d8") +
             bud(578, 22, -16, "#f2c4d4") + bud(646, 52, 16, "#e8a7b8") +
             aL("M712 92 Q728 150 720 214", vineGreens[3], 3.2) +
             flower(724, 132, 11, "#f2c4d4", "#eec25e") +
             flower(716, 180, 10, "#fdf3ec", "#f2d38a") +
             bud(726, 206, 20, "#e8a7b8") +
             aL("M506 2 Q490 58 498 118", vineGreens[3], 3.2) +
             flower(492, 52, 11, "#fdf3ec", "#eec25e") +
             bud(500, 92, -18, "#f2c4d4");
      front = aL("M512 148 Q612 208 710 234", vineGreens[3], 2.8);
      frontPts.forEach(function(p, i){
        front += i % 2
          ? bud(p[0], p[1] + 2, i % 4 === 1 ? -14 : 14, "#f2c4d4")
          : flower(p[0], p[1] + 4, 10.5,
                   i % 4 === 0 ? "#f2c4d4" : "#fdf3ec", "#f2d38a");
      });
    } else {
      /* nature: ivy creeping over the top of the frame,
         strands hanging at both ends with curling
         tendrils, and a trail along the planter's front */
      top = aL("M502 -6 Q610 34 716 84", "#5d8a68", 3.8);
      [[522,-2,-46],[562,13,-18],[602,29,14],[644,45,-34],
       [684,61,22],[712,77,48]].forEach(function(p, i){
        top += ivyLeaf(p[0], p[1], 20, p[2], greens[i % 4]);
      });
      top += aL("M712 92 Q728 150 720 214", "#5d8a68", 3.4) +
             ivyLeaf(726, 128, 16, 138, greens[1]) +
             ivyLeaf(716, 168, 15, 188, greens[2]) +
             ivyLeaf(724, 202, 14, 152, greens[0]) +
             aL("M720 214 q15 3 12 14 q-2 9 -11 6 q-7 -2 -4 -9",
                "#64936f", 2.4) +
             aL("M506 2 Q490 58 498 118", "#5d8a68", 3.4) +
             ivyLeaf(490, 44, 15, -138, greens[3]) +
             ivyLeaf(502, 84, 14, 166, greens[1]) +
             aL("M498 118 q-13 5 -9 15 q3 8 11 4 q6 -3 3 -9",
                "#64936f", 2.4);
      front = aL("M512 148 Q612 208 710 234", "#5d8a68", 3);
      frontPts.forEach(function(p, i){
        front += ivyLeaf(p[0], p[1] + 5, 14, 168 + (i % 3) * 16,
                         greens[i % 4]);
      });
      front += aL("M710 234 q14 6 9 16 q-4 8 -12 3", "#64936f", 2.4);
    }
    h += sk(s, 1, top + front);
    /* growth at the planter's end in the same idiom, and
       the same decoration reaching the left window */
    var extra = "";
    if (kind === "food")
      extra = herbSprig(700, 216, -8, "#7fae6d") +
              herbSprig(722, 222, 8, "#93bd7c") +
              berries(712, 182, ["#d96a5a", "#c95a4c"]) +
              berries(690, 196, ["#eda87e", "#e08a5a"]);
    else if (kind === "movement")
      /* a second, smaller train running on the track
         along the planter's front, out of step with the
         one at the top of the window */
      extra = runningTrain(616, 192, .58, 24.7, 22, 10, 19, -11,
                           [[-33, 2, false], [33, 4, true]]);
    else if (kind === "feelings")
      extra = skLeaf(714, 196, 88, 22, -68, "#87ac90") +
              skLeaf(688, 182, 78, 20, -106, "#93b79b") +
              flower(706, 184, 13, "#f2c4d4", "#f2d38a") +
              flower(728, 204, 11, "#fdf3ec", "#eec25e") +
              flower(688, 164, 10, "#e8a7b8", "#fdf3d8") +
              bud(720, 224, 18, "#f2c4d4");
    else if (kind === "making")
      extra = hanging(736, 84, 50, crane(738, 150, .95, 2, -1));
    else if (kind === "other")
      extra = rosette(706, 198, 30, ["#8fb8a4", "#a8c8ae", "#7aa88f"]) +
              rosette(730, 214, 22, ["#97bda9", "#b2d0b6", "#86b096"]) +
              pearls(726, 196, 4) +
              flower(706, 192, 7, "#f2c4d4", "#f2d38a");
    else
      extra = aL("M700 210 Q728 216 732 240", "#5d8a68", 3.2) +
              ivyLeaf(712, 196, 18, 62, greens[1]) +
              ivyLeaf(728, 218, 16, 132, greens[2]) +
              ivyLeaf(718, 242, 14, 176, greens[0]) +
              aL("M732 240 q12 8 5 17 q-5 7 -12 1", "#64936f", 2.4);
    if (kind === "making"){
      /* a small garland over the left window, a paper star
         hanging at its end */
      extra += aL("M342 194 Q300 222 258 238", "#b8a88f", 2);
      [[320,206],[292,220],[268,232]].forEach(function(p, i){
        extra += flag(p[0], p[1], 22, 19, -14 + i * 4, i + 1);
      });
      extra += hanging(258, 238, 40, paperStar(258, 292, 14, 0)) +
               hanging(300, 218, 26, paperBall(300, 256, 11, 2));
    } else if (kind === "other"){
      extra += pearls(330, 198, 4) + pearls(296, 212, 5) +
               pearls(262, 230, 6) +
               rosette(336, 196, 15, ["#8fb8a4", "#a8c8ae", "#7aa88f"]);
    } else if (kind === "movement"){
      /* a smaller track along the top of the left window,
         with a tiny train running slowly on it */
      extra += trackLine(252, 290, 332, 253) +
               runningTrain(290, 267, .42, -24.7, 11, -5, 14, -4,
                            [[-33, 3, false], [33, 1, true]]);
    } else if (kind === "food"){
      extra += aL("M340 200 Q298 212 258 234", "#739e63", 3.2) +
               skLeaf(324, 202, 40, 9, -56, vineGreens[1]) +
               skLeaf(294, 214, 40, 9, -122, vineGreens[0]) +
               skLeaf(266, 228, 38, 9, -58, vineGreens[2]) +
               berries(306, 222, ["#d96a5a", "#c95a4c"]) +
               berries(272, 240, ["#eda87e", "#e08a5a"]) +
               aL("M258 234 Q252 276 258 314", "#739e63", 3) +
               berries(254, 282, ["#8a7bb8", "#7565a8"]) +
               skLeaf(262, 302, 36, 8, -40, vineGreens[1]);
    } else if (kind === "feelings"){
      extra += aL("M340 200 Q298 212 258 234", vineGreens[3], 3.2) +
               skLeaf(324, 202, 42, 11, -56, vineGreens[1]) +
               skLeaf(294, 214, 42, 11, -122, vineGreens[0]) +
               skLeaf(266, 228, 40, 11, -58, vineGreens[2]) +
               flower(310, 212, 11, "#f2c4d4", "#f2d38a") +
               flower(272, 236, 10, "#fdf3ec", "#eec25e") +
               aL("M258 234 Q252 276 258 314", vineGreens[3], 3) +
               flower(252, 274, 10, "#e8a7b8", "#fdf3d8") +
               bud(262, 304, -16, "#f2c4d4");
    } else {
      extra += aL("M340 200 Q298 212 258 234", "#5d8a68", 3.4) +
               ivyLeaf(324, 200, 16, -52, greens[1]) +
               ivyLeaf(294, 212, 16, -118, greens[0]) +
               ivyLeaf(266, 226, 15, -54, greens[2]) +
               aL("M258 234 Q252 276 258 314", "#5d8a68", 3.2) +
               ivyLeaf(248, 268, 14, -146, greens[2]) +
               ivyLeaf(260, 300, 13, 172, greens[1]) +
               aL("M258 314 q-12 6 -8 15 q3 7 10 3", "#64936f", 2.4);
    }
    h += sk(s, 2, extra);
    return h;
  }

  function skeletonFoodWall(s){
    /* the kitchen shelves sit high on the left wall, clear
       of the shelf unit in front of them: the unit's cap
       (even the tall bookcase, cap at h224) hides the wall
       below t=.35, so every board, jar and hanging pan
       ends above that line and nothing is cut by the
       shelf top. Two boards, jars on both, and below the
       lower board a row of hanging things — herbs, a
       checked towel, a ladle and a pan — all inside the
       band the shelf cannot reach */
    var h = "";
    function board(t){
      return wallQuad("L", 1.04, 1.86, t, t + .028, "#dcbd8f") +
             wallQuad("L", 1.04, 1.86, t + .028, t + .048, "#c9a877");
    }
    function brackets(t){
      var out = "";
      [1.06, 1.78].forEach(function(a){
        out += polyP([wallPt("L",a,t), wallPt("L",a + .07,t),
                      wallPt("L",a,t + .052)], "#b5906a");
      });
      return out;
    }
    /* the lower shelf: jars, a pot, stacked plates, a bottle */
    var shelf = board(.20) + brackets(.248), p;
    p = wallPt("L", 1.14, .20);
    shelf += skJar(p[0], p[1], 34, 36, "#e3c88f", "#c98f7a");
    p = wallPt("L", 1.34, .20);
    shelf += aD("M" + (p[0] - 22) + " " + p[1] + " L" + (p[0] - 17) + " " +
                (p[1] - 26) + " L" + (p[0] + 17) + " " + (p[1] - 26) +
                " L" + (p[0] + 22) + " " + p[1] + " Q" + p[0] + " " +
                (p[1] + 4) + " " + (p[0] - 22) + " " + p[1] + "Z", "#cf8b8b") +
             aE(p[0], p[1] - 27, 19, 5.5, "#b57f6d") + aC(p[0], p[1] - 33, 4.5, "#8a6a52");
    p = wallPt("L", 1.53, .20);
    shelf += aE(p[0], p[1] - 4, 26, 7.5, "#fdf8ec") +
             aE(p[0], p[1] - 13, 24, 7, "#a9c9d8") +
             aE(p[0], p[1] - 22, 21, 6.5, "#fdf8ec");
    p = wallPt("L", 1.68, .20);
    shelf += aR(p[0] - 10, p[1] - 30, 20, 30, 6, "#8ab596") +
             aR(p[0] - 4.5, p[1] - 42, 9, 14, 3, "#7aa883");
    p = wallPt("L", 1.81, .20);
    shelf += skJar(p[0], p[1], 26, 32, "#e2c0cc", "#c98f7a");
    h += sk(s, 0, shelf);
    /* a second shelf above, clear of the jars below it */
    var upper = board(.03) + brackets(.078);
    p = wallPt("L", 1.14, .03);
    upper += skJar(p[0], p[1], 32, 36, "#cf8b8b", "#a8895f");
    p = wallPt("L", 1.35, .03);
    upper += aD("M" + (p[0] - 20) + " " + (p[1] - 14) + " Q" + p[0] + " " +
                (p[1] + 5) + " " + (p[0] + 20) + " " + (p[1] - 14) +
                " Q" + p[0] + " " + (p[1] - 7) + " " + (p[0] - 20) + " " +
                (p[1] - 14) + "Z", "#93b8c9");
    p = wallPt("L", 1.56, .03);
    upper += skJar(p[0], p[1], 30, 38, "#e3c88f", "#b57f6d");
    p = wallPt("L", 1.76, .03);
    upper += aR(p[0] - 12, p[1] - 28, 24, 28, 6, "#fdf8ec") +
             aR(p[0] - 12, p[1] - 28, 24, 9, 4, "#d8aab9");
    h += sk(s, 1, upper);
    /* hanging below the lower board, in the band above
       the shelf unit's cap: a herb bundle, a checked
       towel, a ladle and a frying pan */
    var hang = "";
    p = wallPt("L", 1.16, .248);
    hang += aL("M" + f1(p[0]) + " " + f1(p[1]) + " L" + f1(p[0]) + " " +
               f1(p[1] + 10), "#a8895f", 3.4) +
      skLeaf(p[0] - 7, p[1] + 22, 34, 9, 118, "#7aa883") +
      skLeaf(p[0] + 7, p[1] + 22, 34, 9, 62, "#8ab596") +
      skLeaf(p[0], p[1] + 27, 36, 10, 90, "#93b79b") +
      aC(p[0] - 11, p[1] + 14, 5, "#fdf3d8") +
      aC(p[0] - 11, p[1] + 27, 5, "#e8c6d2");
    hang += wallQuad("L", 1.32, 1.50, .255, .345, "#fdf8ec");
    for (var i = 0; i < 4; i++) for (var j = 0; j < 2; j++){
      if ((i + j) % 2) continue;
      hang += wallQuad("L", 1.32 + i * .045, 1.365 + i * .045,
                       .255 + j * .045, .30 + j * .045,
                       "#d98a7a", ' opacity=".5"');
    }
    p = wallPt("L", 1.56, .248);
    hang += aL("M" + f1(p[0]) + " " + f1(p[1]) + " L" + f1(p[0] - 2) + " " +
               f1(p[1] + 16), "#a8895f", 3.6) +
             aE(p[0] - 3, p[1] + 24, 9, 11, "#c9a877", 12);
    p = wallPt("L", 1.68, .248);
    hang += aL("M" + f1(p[0]) + " " + f1(p[1]) + " L" + f1(p[0]) + " " +
               f1(p[1] + 9), "#a8895f", 3.6) +
             aC(p[0], p[1] + 22, 13, "#8ea2ab") +
             aC(p[0], p[1] + 22, 9, "#b9cdd8");
    h += sk(s, 2, hang);
    return h;
  }

  function skeletonMovementWall(s){
    /* a map on the right wall under the FIX window, its
       route dotted across */
    var map = wallQuad("R", .34, .98, .29, .67, "#fdf8ec") +
              wallQuad("R", .38, .94, .33, .63, "#d7e8f2") +
              aE(562, 262, 32, 16, "#a8c8ae", 24) +
              aE(612, 322, 27, 13.5, "#bcd3ac", 24) +
              aE(556, 332, 21, 10.5, "#a8c8ae", 24) +
              aL("M540 340 Q580 306 604 330 Q622 348 636 338", "#93b8c9", 5) +
              '<path d="M540 298 L566 262 L590 304 L618 272" fill="none" ' +
              'stroke="#d98a7a" stroke-width="6.5" stroke-linecap="round" ' +
              'stroke-dasharray="0.1 12.5"/>' +
              aC(540, 298, 8, "#cf8b8b") + aC(540, 298, 3, "#ffffff") +
              aC(618, 272, 8, "#e3c88f") + aC(618, 272, 3, "#ffffff");
    var h = sk(s, 0, map);
    /* a travel poster toward the back corner */
    var poster = wallQuad("R", .04, .34, .28, .58, "#fdf8ec") +
                 wallQuad("R", .07, .31, .32, .54, "#b9e0f4") +
                 aC(478, 202, 9, "#f2d492") +
                 polyP([wallPt("R",.07,.54), wallPt("R",.17,.40),
                        wallPt("R",.25,.54)], "#8ab596") +
                 polyP([wallPt("R",.16,.54), wallPt("R",.24,.43),
                        wallPt("R",.31,.54)], "#7aa883") +
                 wallQuad("R", .10, .28, .485, .525, "#5f8fb4") +
                 aC(486, 252, 4.5, "#3d4a56") + aC(502, 259, 4.5, "#3d4a56");
    h += sk(s, 2, poster);
    return h;
  }

  function skeletonFeelingsWall(s){
    /* the lower windows' curtains grow wider and thicker,
       with a scalloped valance — the same sway as the
       curtains underneath */
    /* the feelings pink itself, only leaned a little
       toward the theme's curtain so it stays pink in
       every colour scheme instead of going grey */
    var col = mixHex("#e8b7c4", roomTheme().curtain, .18);
    var col2 = mixHex("#d8a0b2", roomTheme().curtain, .18);
    var h = "";
    /* the thick curtains draw in and pull back with the
       mood exactly as the thin ones under them do (see
       curtainReach): neutral inner edge .105, .14 at the
       saddest — the same .08 strip of light left open —
       and .07 at the happiest, folds riding along */
    var reach = curtainReach(.105, .14, .07);
    [WINDOWS[1], WINDOWS[2]].forEach(function(w){
      h += '<g class="curtain">' +
             wallQuad(w.side, w.a0 - .01, w.a0 + reach, .30, .70, col,
                      ' opacity=".9"') + '</g>' +
           '<g class="curtain curtain-late">' +
             wallQuad(w.side, w.a1 - reach, w.a1 + .01, .30, .70, col,
                      ' opacity=".9"') + '</g>' +
           wallQuad(w.side, w.a0 + reach * .38, w.a0 + reach * .57, .32, .68, col2,
                    ' opacity=".5"') +
           wallQuad(w.side, w.a1 - reach * .57, w.a1 - reach * .38, .32, .68, col2,
                    ' opacity=".5"') +
           wallQuad(w.side, w.a0 - .03, w.a1 + .03, .285, .36, col2,
                    ' opacity=".95"');
      for (var a = w.a0; a <= w.a1 + .001; a += .06){
        var p = wallPt(w.side, a, .36);
        h += aC(f1(p[0]), f1(p[1]), 9, col2);
      }
    });
    return sk(s, 0, h);
  }

  function skeletonMakingWall(s){
    /* a pegboard on the right wall, between the FIX window
       and the lower window, tools hanging on it */
    var peg = wallQuad("R", 1.0, 1.46, .27, .63, "#e6d7bc");
    for (var a = 1.04; a < 1.45; a += .068)
      for (var t = .31; t < .62; t += .062){
        var p = wallPt("R", a, t);
        peg += aC(f1(p[0]), f1(p[1]), 2.3, "#c9b48c");
      }
    peg += wallQuad("R", 1.375, 1.415, .33, .58, "#e3c88f") +
           aL("M700 332 L714 298", "#c9a877", 7) +
           polyP([[696,288],[724,296],[720,311],[692,303]], "#aebfca") +
           aL("M694 330 L710 358 M710 330 L694 358", "#8ea2ab", 4) +
           '<circle cx="691" cy="364" r="7" fill="none" stroke="#8ea2ab" stroke-width="4"/>' +
           '<circle cx="713" cy="364" r="7" fill="none" stroke="#8ea2ab" stroke-width="4"/>' +
           aC(664, 368, 15, "#e8a7b8") + aC(664, 368, 7, "#e6d7bc");
    var h = sk(s, 0, peg);
    /* pinned paper over the board, and a small shelf under
       it with pencils and jars */
    var paper = wallQuad("R", 1.045, 1.185, .295, .455, "#ffffff") +
                wallQuad("R", 1.24, 1.36, .47, .62, "#fdf3d8");
    [.34, .385, .43].forEach(function(t){
      var p1 = wallPt("R", 1.07, t), p2 = wallPt("R", 1.16, t);
      paper += line(f1(p1[0]), f1(p1[1]), f1(p2[0]), f1(p2[1]),
                    "#b9cdd8", 3, ' opacity=".8"');
    });
    paper += '<circle cx="673" cy="290" r="11" fill="none" stroke="#d8aab9" stroke-width="3.5"/>' +
             aStar(710, 362, 10, "#eec25e") +
             wallQuad("R", 1.02, 1.45, .65, .678, "#dcbd8f") +
             wallQuad("R", 1.02, 1.45, .678, .70, "#c9a877") +
             aL("M662 356 L666 384 M672 352 L674 384 M682 356 L680 384",
                "#d98a7a", 4) +
             aR(657, 354, 26, 30, 5, "#93b8c9") +
             skJar(702, 397, 26, 34, "#c9bcd8", "#a8895f") +
             aR(718, 384, 26, 26, 4, "#e3c88f") +
             aR(722, 366, 20, 20, 4, "#a8c8ae");
    h += sk(s, 1, paper);
    return h;
  }

  function skeletonWall(str){
    return skeletonMovementWall(str.movement) +
           skeletonMakingWall(str.making) +
           skeletonFoodWall(str.food) +
           skeletonFeelingsWall(str.feelings) +
           skeletonWindowWall(str);
  }

  function skeletonFloor(str){
    var h = "";
    /* an entry mat on the foreground floor, in front of
       the rug (which ends at v=2.54) and clear of the
       storage boxes (u to 1.20) */
    var mat = polyP([P(1.28,2.62,1),P(1.72,2.62,1),P(1.72,3.02,1),P(1.28,3.02,1)],
                    "#8fb4c9") +
              polyP([P(1.35,2.69,2),P(1.65,2.69,2),P(1.65,2.95,2),P(1.35,2.95,2)],
                    "#a9c9d8");
    [2.79, 2.89].forEach(function(v){
      var p1 = P(1.35, v, 2), p2 = P(1.65, v, 2);
      mat += line(f1(p1[0]), f1(p1[1]), f1(p2[0]), f1(p2[1]),
                  "#fdf8ec", 4, ' opacity=".7"');
    });
    h += sk(str.movement, 1, mat);
    /* dots along the rug's border */
    function dotRow(a, b, n){
      var out = "";
      for (var i = 0; i <= n; i++){
        var t = i / n;
        out += aC(f1(a[0] + (b[0] - a[0]) * t),
                  f1(a[1] + (b[1] - a[1]) * t), 5,
                  i % 2 ? "#fdf3d8" : "#e8a7b8");
      }
      return out;
    }
    h += sk(str.feelings, 2,
            dotRow([386,658], [218,736], 6) +
            dotRow([218,736], [386,813], 6) +
            dotRow([386,813], [554,736], 6));
    return h;
  }

  /* a work table beside the desk, in the strip between
     the bed and the desk: u .94-1.28, clear of the bed
     (u to .68 with its platform) on one side and of the
     desk (u from 1.36) on the other, its top at the
     desk's height. It is drawn before the desk unit, so
     the chair in front of it (v .54-.76) occludes the
     table's front leg and materials box the way it
     should, instead of the leg painting over the chair
     back. Paper and pencils on it, a materials box
     underneath */
  function skeletonMid(str){
    function leg(u, v){
      var a = P(u, v, 54), b = P(u, v, 0);
      return line(f1(a[0]), f1(a[1]), f1(b[0]), f1(b[1]), "#c9a877", 9);
    }
    var cup = P(1.20, .12, 62), box1 = P(1.00, .12, 62);
    var table = skBox(1.00, 1.20, .18, .38, 0, 32,
                      "#d8cde6", "#c9bcd8", "#b3a6c6") +
      leg(.98, .10) + leg(1.24, .10) + leg(.98, .36) + leg(1.24, .36) +
      polyP([P(.94,.40,44),P(1.28,.40,44),P(1.28,.40,62),P(.94,.40,62)],
            "#dcbd8f") +
      polyP([P(1.28,.40,44),P(1.28,.06,44),P(1.28,.06,62),P(1.28,.40,62)],
            "#d3af7d") +
      polyP([P(.94,.06,62),P(1.28,.06,62),P(1.28,.40,62),P(.94,.40,62)],
            "#f0d9ae") +
      polyP([P(1.00,.15,63),P(1.15,.15,63),P(1.15,.31,63),P(1.00,.31,63)],
            "#ffffff") +
      line(f1(P(1.02,.20,64)[0]), f1(P(1.02,.20,64)[1]),
           f1(P(1.13,.20,64)[0]), f1(P(1.13,.20,64)[1]),
           "#b9cdd8", 3, ' opacity=".8"') +
      aL("M" + f1(cup[0] - 4) + " " + f1(cup[1] - 24) + " L" +
         f1(cup[0] - 2) + " " + f1(cup[1] - 6) + " M" +
         f1(cup[0] + 5) + " " + f1(cup[1] - 26) + " L" +
         f1(cup[0] + 4) + " " + f1(cup[1] - 6), "#d98a7a", 4) +
      aR(f1(cup[0] - 13), f1(cup[1] - 14), 26, 24, 5, "#b8aec9") +
      aR(f1(box1[0] - 15), f1(box1[1] - 12), 30, 20, 4, "#a8c8ae") +
      aR(f1(box1[0] - 10), f1(box1[1] - 27), 20, 16, 4, "#e3c88f");
    return sk(str.making, 2, table);
  }

  function skeletonSofa(str){
    var s = str.feelings, h = "";
    function cushion(x, y, w, hh, rot, body, inner){
      return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ')">' +
        aR(-w/2, -hh/2, w, hh, 16, body) +
        aR(-w/2 + 8, -hh/2 + 8, w - 16, hh - 16, 12, inner) +
        aC(0, 0, 4, body) + '</g>';
    }
    /* cushions against the backrest and a throw over the
       seat front (the low table, drawn after, overlaps its
       lower edge the way it should) */
    h += sk(s, 1,
      cushion(408, 656, 64, 58, 24, "#e8a7b8", "#f2c9d4") +
      cushion(482, 694, 60, 54, 24, "#f2d492", "#f8e3b0") +
      polyP([[338,702],[448,752],[440,802],[330,754]], "#dcb3c2") +
      polyP([[338,702],[448,752],[446,766],[336,716]], "#e8c6d2") +
      line(334, 732, 444, 782, "#fdf3d8", 5, ' opacity=".8"'));
    /* a round cushion between them and a pouf beside the sofa */
    h += sk(s, 2,
      aC(446, 672, 27, "#c9bcd8") + aC(446, 672, 19, "#d8cde6") +
      aC(446, 672, 4, "#b3a6c6") +
      aE(580, 822, 44, 20, "#d8aab9") + aE(580, 810, 41, 18, "#e8c6d2") +
      aC(580, 808, 4, "#c98ba0"));
    return h;
  }

  function skeletonFront(str){
    var h = "";
    /* shoes on the entry mat */
    function shoe(x, y, body){
      return '<g transform="translate(' + x + ' ' + y + ') rotate(24)">' +
        aE(0, 0, 26, 9, "#fdf8ec") +
        aD("M-24 0 Q-22 -16 -6 -17 L12 -12 Q26 -8 25 0 Q0 5 -24 0Z", body) +
        aR(-17, -21, 15, 10, 4, body) + '</g>';
    }
    /* stacked storage boxes in the front-left corner, tape
       across the top and a label on the front */
    function tape(u0, u1, v0, v1, hh){
      var vm = (v0 + v1) / 2;
      return polyP([P(u0,vm - .035,hh), P(u1,vm - .035,hh),
                    P(u1,vm + .035,hh), P(u0,vm + .035,hh)],
                   "#fdf8ec", ' opacity=".75"');
    }
    function label(u0, u1, v, h0, h1){
      return polyP([P(u0,v,h1), P(u1,v,h1), P(u1,v,h0), P(u0,v,h0)],
                   "#fdf8ec", ' opacity=".85"');
    }
    var s = str.other;
    h += sk(s, 0,
      skBox(.70, 1.08, 2.28, 2.68, 0, 62, "#e6cda2", "#d3af7d", "#c3a075") +
      tape(.70, 1.08, 2.28, 2.68, 62) + label(.80, .94, 2.68, 20, 44));
    h += sk(s, 1,
      skBox(.76, 1.02, 2.34, 2.62, 62, 112, "#c3d4de", "#a9c0cc", "#93aebc") +
      tape(.76, 1.02, 2.34, 2.62, 112) + label(.84, .96, 2.62, 78, 98));
    /* the top box open, round things inside, rolls leaning
       against the stack and one more small box in front */
    h += sk(s, 2,
      polyP([[134,573],[186,597],[172,562],[120,538]], "#b9cdd8") +
      polyP([[134,573],[186,597],[130,623],[78,599]], "#8ea2ab") +
      aC(120, 590, 13, "#fdf3d8") + aC(146, 602, 11, "#e8a7b8") +
      polyP([[186,597],[130,623],[156,644],[212,618]], "#c3d4de") +
      polyP([[78,599],[130,623],[116,652],[64,628]], "#a9c0cc") +
      aL("M116 754 L126 684", "#fdf8ec", 11) +
      aL("M130 758 L144 694", "#a9c9d8", 10) +
      skBox(.96, 1.20, 2.70, 2.94, 0, 36, "#d3e2d0", "#bcd3ac", "#a8c8ae") +
      tape(.96, 1.20, 2.70, 2.94, 36));
    /* shoes and signpost last: they stand in front of
       the boxes, at the mat's corner */
    h += sk(str.movement, 1,
            shoe(198, 788, "#cf8b8b") + shoe(226, 802, "#93b8c9"));
    /* a signpost at the mat's back corner, its boards
       ending clear of the sofa's left arm (x from 283)
       and of the storage boxes' rolls */
    h += sk(str.movement, 2,
      line(206, 766, 206, 668, "#b5906a", 7) +
      polyP([[206,676],[258,688],[258,704],[206,692]], "#fdf8ec") +
      polyP([[258,688],[270,696],[258,704]], "#e3c88f") +
      polyP([[206,700],[166,688],[166,704],[206,716]], "#a9c9d8") +
      polyP([[166,688],[154,696],[166,704]], "#93b8c9") +
      aC(206, 664, 6, "#c98f7a"));
    return h;
  }

  /* ---------- the ceiling lamp: whose light this is ----------
     One lamp hangs from the top of the room, clear of the
     FIX window, the head chip and ほし, in front of the
     back corner. Six kinds — chandelier, modern pendant,
     andon-style Japanese pendant, bare bulb, glass shade,
     star lamp — and the choice is never the category
     alone: three things are added together, the way the
     floor and the falling things are decided. A hash of
     the earliest memos gives every lamp a personal
     preference, so two people with the same main kind can
     still hang different lamps; the kinds' shares lean it
     (feelings toward a chandelier, nature toward an
     andon, food toward a glass shade, movement and other
     toward a bare bulb, making toward modern or a star,
     with smaller leans besides, so a mixed life mixes the
     leans); and words that name a lamp — シャンデリア,
     ゴスロリ, 和風, 畳, 裸電球, ステンドグラス, 星型 —
     pull theirs up when they keep appearing, one mention
     only tipping a close race. With no memos it is the
     hash alone, so even an empty room is lit. Nothing is
     stored: the memo JSON and the dragged places are
     untouched, and the lamp is part of the room SVG, so
     the copied PNG keeps it as a still frame.
     It is drawn the way the room is drawn: faces of
     colour, no outline — even the cord and the
     chandelier's arms are filled shapes. That it is lit
     is shown by a soft round halo of white light around
     it — a circular blur, nothing cast downward — a
     bright core, and a slow sway on its cord
     (see .lamp-sway), the
     halo breathing a little; prefers-reduced-motion
     leaves it hanging still. When the recent words run
     sad the halo stands a little stronger against the
     quieter room, like the window light. */
  var LAMP_STYLES = ["chandelier","modern","andon",
                     "bulb","glass","star"];
  /* how strongly each kind leans toward each lamp */
  var LAMP_KIND_LEAN = {
    chandelier:{ feelings:3, making:1, food:.5 },
    modern:    { making:2.6, movement:1.4, other:1 },
    andon:     { nature:2.8, feelings:1, food:.6 },
    bulb:      { movement:2.2, other:2.2, making:.6 },
    glass:     { food:2.8, nature:1.4, feelings:.6 },
    star:      { making:2, feelings:1.6, nature:.6, other:.6 }
  };
  var LAMP_HINTS = {
    chandelier:["シャンデリア","ゴスロリ","ゴシック","クリスタル",
                "chandelier","gothic"],
    modern:["モダンな照明","ペンダントライト","北欧インテリア",
            "シンプルな照明","modern lamp","pendant light"],
    andon:["行灯","あんどん","和風の照明","和室","畳","障子","和紙",
           "andon","tatami"],
    bulb:["裸電球","エジソン電球","フィラメント","電球",
          "bare bulb","edison bulb"],
    glass:["ガラスシェード","ガラスの照明","ガラスランプ",
           "ステンドグラス","glass shade","stained glass"],
    star:["星型ランプ","星のランプ","星型の照明","星空",
          "star lamp","star light"]
  };
  var lampCache = null;
  function lampStyle(){
    var total = memos.length;
    var key = total + "|" + (total ? memos[0].text : "") + "|" +
      (total ? memos[total - 1].date + "|" + memos[total - 1].text : "");
    if (lampCache && lampCache.key === key) return lampCache.style;
    var seed = total ? memos.slice(0, 16).map(function(m){
      return m.text;
    }).join("\n") : "innerroom";
    var counts = {}, texts = memos.map(function(m){
      addRoomKindShares(counts, m);
      return normalizeMemoText(m.text);
    });
    var best = "bulb", bestScore = -1;
    LAMP_STYLES.forEach(function(v){
      /* the person's own hash preference, up to 2.4 */
      var score = (hashStr(seed + "|lamp|" + v) % 1000) / 1000 * 2.4;
      /* the kinds' shares, leaning but never deciding alone */
      if (total) KIND_ORDER.forEach(function(k){
        score += (counts[k] || 0) / total *
                 (LAMP_KIND_LEAN[v][k] || 0) * 2;
      });
      /* words that name this lamp, when they keep appearing */
      var hints = LAMP_HINTS[v], hintMemos = 0;
      texts.forEach(function(tx){
        for (var i = 0; i < hints.length; i++)
          if (tx.indexOf(hints[i]) >= 0){ hintMemos++; break; }
      });
      score += Math.min(9, hintMemos * 2.2);
      if (score > bestScore){ bestScore = score; best = v; }
    });
    lampCache = { key:key, style:best };
    return best;
  }
  function ceilingLamp(){
    var style = lampStyle(), mood = roomMoodValence();
    var th = roomTheme();
    /* local coordinates: the pivot (where the cord meets
       the top of the frame) is (0,0), the lamp body hangs
       around y 92-178, the halo centred near y 140 */
    var cord = function(toY, col){
      return aR(-2, 0, 4, toY, 2, col || "#9aa7ae") +
        aD("M-13 0 L13 0 L8 12 L-8 12Z", col || "#8b99a1");
    };
    var body = "", coreY = 140;
    if (style === "chandelier"){
      var gold = "#c9a86a", goldDeep = "#b08d52";
      body = cord(74, goldDeep) +
        '<g transform="translate(0 112) scale(1.28) translate(0 -112)">' +
        aR(-3, 74, 6, 66, 3, gold) +
        aC(0, 104, 8, gold) + aC(0, 146, 6.5, goldDeep);
      /* arms as filled ribbons curving up to the candles,
         two tiers, mirrored */
      [-1, 1].forEach(function(side){
        body += aD("M0 124 C" + (30*side) + " 124 " + (50*side) +
            " 112 " + (55*side) + " 94 L" + (47*side) + " 92 C" +
            (42*side) + " 106 " + (26*side) + " 114 0 114Z", gold) +
          aD("M0 140 C" + (20*side) + " 140 " + (32*side) +
            " 132 " + (36*side) + " 118 L" + (29*side) + " 116 C" +
            (25*side) + " 127 " + (15*side) + " 131 0 131Z", goldDeep);
      });
      /* candles with soft flames, crystal drops below */
      [[-51,84],[-32,108],[0,88],[32,108],[51,84]].forEach(function(c){
        body += aR(c[0]-4, c[1], 8, 17, 3, "#fff8ea") +
          aE(c[0], c[1]-7, 4.6, 7.5, "#eef4f6") +
          aE(c[0], c[1]-5.5, 2.2, 4, "#ffffff");
      });
      [[-42,128],[-20,142],[0,156],[20,142],[42,128]].forEach(function(d){
        body += aP(d[0] + "," + (d[1]-7) + " " + (d[0]+5) + "," + d[1] +
          " " + d[0] + "," + (d[1]+9) + " " + (d[0]-5) + "," + d[1],
          "#dceef5");
      });
      body += '</g>';
      coreY = 112;
    } else if (style === "modern"){
      var shade = mixHex(th.curtain, "#5f7d8c", .45);
      body = cord(92, "#7d8b93") +
        aD("M-54 150 L-19 94 Q0 85 19 94 L54 150 Q0 163 -54 150Z",
           shade) +
        aD("M-54 150 L-19 94 Q-6 88 4 90 L-24 152 Q-42 152 -54 150Z",
           mixHex(shade, "#ffffff", .22)) +
        aE(0, 151, 54, 10.5, "#ffffff") +
        aC(0, 158, 10.5, "#ffffff") + aC(0, 158, 5.5, "#ffffff");
      coreY = 152;
    } else if (style === "andon"){
      var wood = "#b08a5e", woodDeep = "#96714a";
      body = cord(88, woodDeep) +
        aR(-40, 88, 80, 9, 4, wood) +
        aD("M-38 97 L38 97 L42 158 Q0 168 -42 158Z", "#fff6df") +
        aD("M-39.5 118 L39.5 118 L40.5 130 L-40.5 130Z", "#f3e2b8") +
        aD("M-40.5 140 L40.5 140 L41.5 151 L-41.5 151Z", "#f3e2b8") +
        aD("M-14 97 L-7 97 L-8 162 L-15 160Z", "#ecd9ae") +
        aD("M7 97 L14 97 L15 160 L8 162Z", "#ecd9ae") +
        aE(0, 128, 17, 21, "#fffdf2") +
        aR(-42, 158, 84, 9, 4, wood) +
        aP("-5,167 5,167 0,182", "#d8a7b8");
      coreY = 128;
    } else if (style === "bulb"){
      body = cord(104, "#7d8b93") +
        aR(-10, 104, 20, 17, 4, "#c9a86a") +
        aR(-10, 111, 20, 4, 2, "#b08d52") +
        aD("M-8 121 C-26 130 -30 150 -19 165 C-9 178 9 178 19 165 " +
           "C30 150 26 130 8 121Z", "#f4f8fa") +
        aP("-9,152 -5,140 -1,152 3,140 7,152 9,152 4,136 0,148 " +
           "-4,136 -9,152", "#e8a34d") +
        aC(0, 150, 6, "#ffffff") +
        '<ellipse cx="-12" cy="140" rx="4.5" ry="8" fill="#ffffff" ' +
        'opacity=".65" transform="rotate(-18 -12 140)"/>';
      coreY = 148;
    } else if (style === "glass"){
      body = cord(90, "#8b99a1") +
        aD("M-13 90 L13 90 L17 104 L-17 104Z", "#c9a86a") +
        aD("M-17 104 C-40 112 -50 134 -48 152 Q0 166 48 152 " +
           "C50 134 40 112 17 104Z", "#cfe8ec") +
        aD("M-17 104 C-34 112 -42 132 -41 150 Q-28 156 -16 158 " +
           "C-24 138 -22 118 -10 106Z", "#eaf6f7") +
        aD("M12 106 C24 118 27 138 20 158 Q32 156 42 150 " +
           "C43 132 35 112 17 104Z", "#b9dbe2") +
        aC(0, 140, 15, "#ffffff") + aC(0, 140, 8, "#ffffff") +
        aE(0, 154, 48, 8.5, "#eaf6f7") +
        aC(-26, 126, 3, "#ffffff") + aC(24, 120, 2.4, "#ffffff") +
        aC(30, 140, 2.8, "#ffffff");
      coreY = 140;
    } else { /* star */
      body = cord(96, "#b08d52") +
        aStar(0, 140, 47, "#f6d67c") +
        aStar(0, 140, 34, "#ffe9a8") +
        aC(0, 140, 11, "#ffffff") + aC(0, 140, 5.5, "#ffffff") +
        aC(-58, 112, 3.4, "#f6d67c") + aC(58, 118, 2.8, "#ffe9a8") +
        aC(52, 166, 3.2, "#f6d67c") + aC(-52, 168, 2.6, "#ffe9a8");
      coreY = 140;
    }
    /* the lit-ness: a breathing round halo of white light
       and a bright core, nothing cast downward; a sad
       stretch lets the halo stand a little stronger, like
       the window light */
    var glowOp = mood < 0 ? .92 - mood * .35 : .9;
    return '<g transform="translate(425 -30)" pointer-events="none">' +
      '<g class="lamp-sway">' +
      '<rect x="-92" y="0" width="184" height="340" fill="#ffffff" ' +
        'opacity="0"/>' +
      '<g class="lamp-glow"><circle cx="0" cy="' + coreY + '" r="88" ' +
        'fill="url(#lampGlowGrad)" opacity="' + glowOp.toFixed(2) +
        '"/><circle cx="0" cy="' + coreY + '" r="56" ' +
        'fill="url(#lampGlowGrad)" opacity=".55"/></g>' +
      body +
      '<circle cx="0" cy="' + coreY + '" r="26" ' +
        'fill="url(#lampGlowGrad)" opacity=".65"/>' +
      '</g></g>';
  }

  function building(tint, total){
    var wx = weather();
    var str = skeletonStrengths();
    /* the recent feeling, for the furniture layer's
       lightness step below (see shiftSvgLightness); the
       walls and floor already carry theirs through
       roomTheme, and the windows and window light are
       deliberately left out of the step */
    var mood = roomMoodValence();
    var h = '<defs>' +
      '<clipPath id="lvlC"><polygon points="-1600,1343 450,400 2600,1389 2600,2600 -1600,2600"/></clipPath>' +
      '</defs>';
    /* the two walls fill the whole frame above the skirting
       rays from the back corner (450,400): left lighter, right
       slightly deeper, meeting at the corner line. However the
       viewBox is fitted to the screen, wall and floor meet
       every screen edge — no plate, margin or frame. */
    h += poly("-1600,-1600 450,-1600 450,400 -1600,1343", roomTheme().wallL);
    h += poly("450,-1600 2600,-1600 2600,1389 450,400", roomTheme().wallR);
    h += line(450,-1600,450,400,"#ffffff",3,' opacity=".55"');
    WINDOWS.forEach(function(w){ h += drawWindow(w, roomTheme().curtain, wx, true); });
    /* the skeleton's wall features, over the windows where
       they belong (curtains, vines) and under everything
       that stands on the floor */
    h += shiftSvgLightness(skeletonWall(str), mood);
    h += floorOnly();
    /* skirting along the wall bases, tinted by the theme
       once there are memos */
    if (total){
      h += line(-1600,1343,450,400,tint,8,' opacity=".3"') +
           line(450,400,2600,1389,tint,8,' opacity=".3"');
    }
    h += line(-1600,1343,450,400,"#ffffff",3.4,' opacity=".55"') +
         line(450,400,2600,1389,"#ffffff",3.4,' opacity=".55"');
    h += shiftSvgLightness(rug(tint), mood);
    /* the skeleton's floor features lie on the rug and
       floor, under the light pool and the furniture */
    h += shiftSvgLightness(skeletonFloor(str), mood);
    /* the pool of window light on the floor, over the rug
       but under every piece of furniture, so the sofa and
       table stand in it rather than glowing through it */
    h += '<g id="floorPool">' + floorPool() + '</g>';
    /* every piece of furniture takes the mood's lightness
       step together, so a sad room's shelf, desk, bed,
       sofa and low table all sit clearly darker than a
       happy room's, under the unshifted white light */
    /* the work table first, so the desk's chair and the
       bed, both in front of it, occlude it correctly */
    h += shiftSvgLightness(skeletonMid(str), mood);
    h += shiftSvgLightness(deskUnit(tint), mood);
    h += shiftSvgLightness(bed(tint), mood);
    h += shiftSvgLightness(shelfUnit(tint), mood);
    h += shiftSvgLightness(sofa(tint), mood);
    /* cushions and throw on the sofa, before the low table
       so the table overlaps the throw's lower edge */
    h += shiftSvgLightness(skeletonSofa(str), mood);
    h += shiftSvgLightness(lowTable(), mood);
    /* shoes, signpost and storage boxes in the foreground */
    h += shiftSvgLightness(skeletonFront(str), mood);
    h += shiftSvgLightness(cornerPlant(), mood);
    /* the ceiling lamp last, over the walls and furniture
       but under the draggable items, the sunlight and the
       falling things, which are their own layers */
    h += ceilingLamp();
    return h;
  }

/* ---------- small items: the memo decides ---------- */
  /* items cast no shadow: no ground ellipse under them,
     and dragging lifts by scale alone, no drop shadow */

