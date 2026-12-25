"use strict";
/* 小物の描画の部品 */
  /* ---------- abstract items ----------
     Each item is only a few flat shapes in one or two
     colours (plus a cream/brown neutral): no highlights,
     no shading, no small detail — just enough silhouette
     to tell what it is, kept round and soft. */
  var A_CREAM = "#fdf8ec", A_BROWN = "#a8895f", A_GREEN = "#8ab596",
      A_DGREEN = "#7aa883", A_WHITE = "#ffffff",
      /* the grey accent (eyes, wheels, lines) is a light
         blue-grey, never near-black, so it sits quietly in
         the pale room */
      A_PINK = "#e8a7b8", A_GOLD = "#f2d492", A_RED = "#cf8b8b",
      A_SKY = "#a9c9d8", A_POT = "#c98f7a";
  /* Grey, black and dark achromatic item colours are lifted
     to the room's pale tone: a lightness floor of .60 for
     low-saturation colours (black becomes light grey), and
     .52 for near-black colours of any hue, so small eye
     dots are never true black either. Hue and saturation
     are kept, and chromatic browns (wood, soil) are left
     as they are. Applied to item drawings only — the room,
     furniture and corner plant are untouched. */
  function softenItemColors(svg){
    if (typeof svg !== "string") return "";
    return svg.replace(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g, function(hex){
      var h = hex.slice(1);
      if (h.length === 3) h = h[0]+h[0] + h[1]+h[1] + h[2]+h[2];
      var r = parseInt(h.slice(0,2),16)/255,
          g = parseInt(h.slice(2,4),16)/255,
          b = parseInt(h.slice(4,6),16)/255;
      var max = Math.max(r,g,b), min = Math.min(r,g,b), d = max - min;
      var l = (max + min)/2;
      var s = d === 0 ? 0 : d/(1 - Math.abs(2*l - 1));
      var floor = s <= .25 ? .60 : (l <= .30 ? .52 : 0);
      if (!floor || l >= floor) return hex;
      var hue = 0;
      if (d !== 0){
        if (max === r) hue = ((g-b)/d) % 6;
        else if (max === g) hue = (b-r)/d + 2;
        else hue = (r-g)/d + 4;
        hue *= 60; if (hue < 0) hue += 360;
      }
      var c = (1 - Math.abs(2*floor - 1)) * s;
      var x = c * (1 - Math.abs((hue/60) % 2 - 1));
      var m = floor - c/2, rgb;
      if (hue < 60) rgb = [c,x,0]; else if (hue < 120) rgb = [x,c,0];
      else if (hue < 180) rgb = [0,c,x]; else if (hue < 240) rgb = [0,x,c];
      else if (hue < 300) rgb = [x,0,c]; else rgb = [c,0,x];
      return "#" + rgb.map(function(v){
        var n = Math.round((v + m) * 255).toString(16);
        return n.length === 1 ? "0" + n : n;
      }).join("");
    });
  }
  /* The group's average valence tints the whole item
     drawing, accents included, after the softening above
     has lifted any near-black: a sad group leans pale
     blue, muted and a little darker, a happy group warm,
     vivid and a little lighter, a neutral group exactly
     as drawn. */
  function tintItemColors(svg, valence){
    if (typeof svg !== "string" || !svg ||
        !valence || Math.abs(valence) < .02) return svg;
    return svg.replace(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g, function(hex){
      return adjustValenceColor(hex, valence, ITEM_VALENCE_PROFILE);
    });
  }
  function aC(x,y,r,f){ return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"/>'; }
  function aE(x,y,rx,ry,f,rot){
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '"' +
      (rot ? ' transform="rotate(' + rot + ' ' + x + ' ' + y + ')"' : '') + '/>';
  }
  function aR(x,y,w,h,r,f){
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="' + f + '"/>';
  }
  function aP(points,f){ return '<polygon points="' + points + '" fill="' + f + '"/>'; }
  function aD(d,f){ return '<path d="' + d + '" fill="' + f + '"/>'; }
  function aL(d,stroke,w){
    return '<path d="' + d + '" fill="none" stroke="' + stroke + '" stroke-width="' + w +
      '" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  function aStar(cx,cy,r,f){
    var pts = [];
    for (var i=0;i<10;i++){
      var a = -Math.PI/2 + i*Math.PI/5, rr = i%2 ? r*.45 : r;
      pts.push(f1(cx + Math.cos(a)*rr) + "," + f1(cy + Math.sin(a)*rr));
    }
    return aP(pts.join(" "), f);
  }
  function aHeart(cx,cy,sc,f){
    return '<path d="M0 11 C-15 -1 -9 -15 0 -7 C9 -15 15 -1 0 11Z" fill="' + f +
      '" transform="translate(' + cx + ' ' + cy + ') scale(' + sc + ')"/>';
  }
  function aPot(w,h,f){
    return aD("M" + (-w/2) + " 0 L" + (-w/2 + 3) + " " + (-h) + " L" + (w/2 - 3) + " " + (-h) +
              " L" + (w/2) + " 0 Q0 4 " + (-w/2) + " 0Z", f || A_POT);
  }
  /* ---------- title items: the 1541 named things ----------
     Every item is one of the 1541 titles agreed in words
     first (176-277 per kind; feelings, food and movement
     each gained 100 more, appended after their first 177
     so every earlier title keeps its place), drawn as a concrete, readable
     silhouette: fill only, no outline, no shadow, grey and
     black lifted to the room's pale tone by
     softenItemColors. The old abstract set is gone.

     Nothing already placed disappears in the swap: the new
     titles take the old variants' places one for one, in
     the same order within each kind and with the same spot
     types (TITLE_SPOTS, "|" joining the few shapes that had
     two kinds of place). The item key, count, chosen spot,
     colour and jitter all come from the same five memos as
     before, and dragged places are saved under that same
     key, so each placed item simply becomes its new title
     where it already stood. Memos and their JSON shape are
     untouched. The last 94 movement titles (from index
     309, STATION_TRAIN_FIRST_INDEX) are colour variants
     of trains appended for station and line names (see
     RAILWAY_NAME_TITLES): they are chosen only by those
     names, so they stay out of the general movement
     variants below and no item already placed shifts
     its spot because they arrived. */
  var STATION_TRAIN_FIRST_INDEX = 309;
  var TITLES = IR_DATA.TITLES;
  var TITLE_SPOTS = IR_DATA.TITLE_SPOTS;
  var VARIANTS = { nature:[], food:[], movement:[], feelings:[], making:[], other:[] };
  Object.keys(TITLES).forEach(function(kind){
    TITLES[kind].forEach(function(title, i){
      /* station/line-name trains (see
         STATION_TRAIN_FIRST_INDEX) are not general
         movement shapes: leaving them out keeps every
         existing item's spot choice exactly as it was */
      if (kind === "movement" &&
          i >= STATION_TRAIN_FIRST_INDEX) return;
      TITLE_SPOTS[kind][i].split("|").forEach(function(spot){
        VARIANTS[kind].push(["t-" + kind + "-" + i, spot]);
      });
    });
  });
  function itemTitle(name){
    var parts = String(name).split("-");
    if (parts[0] === "t" && TITLES[parts[1]])
      return TITLES[parts[1]][parseInt(parts[2], 10) || 0] || t("item");
    return t("item");
  }
  var A_ORANGE="#e8a56b", A_YELLOW="#f0d98c", A_BLUE="#93b8c9", A_PURPLE="#b8aec9",
      A_TEAL="#8fc1b5", A_PEACH="#f2c4a7", A_LILAC="#d3c6e0", A_MINT="#bcd8c0",
      A_SAND="#ecd9b4", A_WOOD="#dcbd8f", A_WOOD2="#c9a877", A_GREY="#b9c6cc",
      A_NAVY="#8aa8c4", A_ROSE="#e3a7b8", A_LEAF="#93b79b", A_DEEP="#7fae9f";
  function eye(x,y){ return aC(x,y,1.9,"#7d8f99"); }
  function smile(x,y){ return aL("M"+(x-3)+" "+y+" Q"+x+" "+(y+3)+" "+(x+3)+" "+y,"#7d8f99",1.8); }
  function steam(x,y){ return aL("M"+x+" "+y+" q-3 -6 0 -11 q3 -5 0 -10","#c3d6df",2.6); }
  function petals(x,y,r,petal,center,n){
    var s="", i, a;
    n = n||6;
    for(i=0;i<n;i++){ a=-Math.PI/2+i*2*Math.PI/n;
      s+=aE(f1(x+Math.cos(a)*r*.62),f1(y+Math.sin(a)*r*.62),r*.55,r*.38,petal,Math.round(a*180/Math.PI)); }
    return s+aC(x,y,r*.42,center);
  }
  function leafAt(x,y,rx,ry,rot,f){ return aE(x,y,rx,ry,f||A_LEAF,rot); }
  function sprig(x,y,f){ return aL("M"+x+" "+y+" L"+x+" "+(y-16),A_DGREEN,2.6)+
    leafAt(x-6,y-12,7,3.4,-34,f)+leafAt(x+6,y-16,7,3.4,30,f); }
  function basePlinth(c){ return aR(-25,-5,50,5,2.5,c||A_SAND); }
  function wheels(x1,x2,y,r){
    return aC(x1,y,r,A_GREY)+aC(x1,y,r*.45,A_WHITE)+aC(x2,y,r,A_GREY)+aC(x2,y,r*.45,A_WHITE);
  }
  function ringWheels(x1,x2,y,r){
    var s='<circle cx="'+x1+'" cy="'+y+'" r="'+r+'" fill="none" stroke="'+A_GREY+'" stroke-width="3.4"/>';
    if (x2 < 60) s+='<circle cx="'+x2+'" cy="'+y+'" r="'+r+'" fill="none" stroke="'+A_GREY+'" stroke-width="3.4"/>';
    return s;
  }
