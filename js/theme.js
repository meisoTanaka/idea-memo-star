"use strict";
/* 設定と部屋の色（気分による色の寄せ方を含む） */
  /* ---------- settings: item frequency, room colours ----------
     Kept in their own storage entry, apart from the memos:
     the memo JSON shape, the records and the dragged
     positions are untouched by any setting. perItem is
     how many memos make one item (the grouping follows it);
     roomLimit is how many small items the room holds
     at most — 20, 40, 60 or "all", strict even for
     dragged items (see js/tidy-box.js);
     theme recolours the walls, floor, sofa, rug, bed throw
     and curtains as one harmonised set. There is no
     「無意識」 on/off any more: a group's kinds always melt
     into its item (see blendKindColor / meltedKind), the
     room's tone always leans a little toward the kinds
     of all the memos together (see roomTheme), and the
     feeling in the words always tints hue, saturation
     and lightness (see memoValence). An old saved
     settings entry may still carry a melt field; it is
     ignored here and dropped the next time settings save. */
  var SETTINGS_KEY = STORAGE_KEY + "-settings-v1";
  var THEMES = {
    ao:{ wallL:"#d9eaf8", wallR:"#b9d4f0", floor:"#ecd9b4",
      plank:"#dec79c", plank2:"#e4d0a8", tint:"#8fb8ad",
      curtain:"#79b491", frame:"#f3e3c2", ui:"#5f8fb4",
      sofa:{ top:"#cfe4d2", front:"#a9c8ae", side:"#8fb596",
        ctop:"#dcefe0", cfront:"#bcd8c0", cside:"#a3c4a9",
        btop:"#c2dcc6", bside:"#84ad8f", seam:"#7fae8c" } },
    momo:{ wallL:"#fbe7e1", wallR:"#f5cfd4", floor:"#f2dec2",
      plank:"#e6cba6", plank2:"#ecd8b8", tint:"#e3a7b4",
      curtain:"#8fbc9c", frame:"#f8ead6", ui:"#bf7184",
      sofa:{ top:"#f2d0d6", front:"#e2aab6", side:"#d194a4",
        ctop:"#f8e2e6", cfront:"#eec0c9", cside:"#dda3b0",
        btop:"#ecc7ce", bside:"#c9899a", seam:"#bd7f92" } },
    midori:{ wallL:"#e2f0dc", wallR:"#c3dfc2", floor:"#eedcb6",
      plank:"#dfc99c", plank2:"#e7d6ae", tint:"#93b79b",
      curtain:"#f0d98c", frame:"#f3e9c8", ui:"#63906f",
      sofa:{ top:"#f6ecd6", front:"#ecd9b4", side:"#dec79c",
        ctop:"#fdf6e3", cfront:"#f2e3c2", cside:"#e6d2a8",
        btop:"#f0dcbc", bside:"#d3b98c", seam:"#c9a877" } },
    cream:{ wallL:"#fdf4dc", wallR:"#f6e3b8", floor:"#e9d2a4",
      plank:"#dcc08e", plank2:"#e3cb9c", tint:"#dfc084",
      curtain:"#93b8c9", frame:"#f8ecd2", ui:"#a87f3d",
      sofa:{ top:"#f0d3b8", front:"#dfb083", side:"#cf9a6d",
        ctop:"#f6e0c8", cfront:"#eac49c", cside:"#dda87e",
        btop:"#ecc9a8", bside:"#c98f62", seam:"#bd8557" } },
    murasaki:{ wallL:"#eae3f5", wallR:"#d2c4ea", floor:"#eeddc0",
      plank:"#e0cba6", plank2:"#e8d8ba", tint:"#b3a6c6",
      curtain:"#e8a7b8", frame:"#f3e8d8", ui:"#8577b5",
      sofa:{ top:"#ded3ef", front:"#c6b4de", side:"#ab97cb",
        ctop:"#eae2f6", cfront:"#d6c8ea", cside:"#bda9d6",
        btop:"#d2c2e6", bside:"#9d88bf", seam:"#937fb8" } }
  };
  var settings = { perItem:5, theme:"ao", roomLimit:DEFAULT_ROOM_LIMIT };
  try{
    var savedSettings = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "null");
    if (savedSettings){
      if ([1,3,5,10].indexOf(savedSettings.perItem) !== -1)
        settings.perItem = savedSettings.perItem;
      if (THEMES[savedSettings.theme]) settings.theme = savedSettings.theme;
      if ([20, 40, 60, "all"].indexOf(savedSettings.roomLimit) !== -1)
        settings.roomLimit = savedSettings.roomLimit;
    }
  }catch(e){}
  /* the room cap as a number: "all" never fills up, so
     nothing is boxed by the cap alone and a return from
     the box never needs a swap */
  function roomItemLimit(){
    return settings.roomLimit === "all" ? Infinity
                                        : settings.roomLimit;
  }
  /* The chosen theme is the base, and the memos lean on it:
     every room colour (walls, floor, planks, tint, curtain,
     frame, sofa) is mixed toward one colour made from all
     the memos' kinds in their proportions — the same kind
     colours the items melt from, "other" included, so a
     room full of unclassified memos stays muted rather than
     being pushed somewhere. The lean is capped at 15% and
     grows slowly with the count (about 2% at 5 memos, 9%
     at 40, 12% at 100), so early on the room is almost
     exactly the chosen theme and it drifts only as memos
     pile up.
     On top of that, the feeling in the words is translated
     into hue, saturation and plainly into lightness too
     (see memoValence / roomMoodValence): a
     recency-weighted average valence — the newest memos
     count most, the weight halving every 45 memos back, so
     roughly the latest hundred carry about four fifths of
     the mood and older memos only murmur underneath —
     pulls the walls and floor gently toward pale blue
     with lower saturation when the recent words run
     negative, and toward warm cream with higher
     saturation when they run positive, while the curtains
     and the rest only lean a little. The sofa is exempt
     from the hue shift altogether (see sofaFamilyColors):
     one material, one hue, its faces differing only in
     lightness, muted when sad and vivid when happy but
     never split green-on-top and blue-on-the-side. The
     floor boards likewise share the floor's hue, and the
     two walls share one hue between them. The lightness
     difference is meant to read at a glance in a
     screenshot: walls, floor and furniture all step
     clearly down on the negative side and up on the
     positive side, so a sad room and a happy room are
     plainly different rooms. The step stops at a
     lightness floor, so even the saddest room stays
     pale pastel rather than dirty or gloomy-dark, and
     the window light, which grows stronger and whiter
     the sadder the recent words run, stands out against
     the quieter room by contrast — a comforting light —
     while a happy stretch gets the ordinary light (see
     sunlight). It is a
     translation rule, not a verdict on any single memo —
     neutral memos dilute it, and a lightness floor keeps
     even a room full of sad memos pale and harmonised,
     never gloomy-dark. The UI accent is left alone, so
     buttons keep their contrast. KINDS, the valence words
     and memos are defined further down; before they exist
     (the first applyThemeVars call) the plain base theme
     is used, and renderRoom re-applies the variables once
     memos are in. */
  function mixHex(base, overlay, alpha){
    function channel(hex, i){ return parseInt(hex.slice(i, i + 2), 16); }
    return "#" + [1, 3, 5].map(function(i){
      var v = Math.round(channel(base, i) * (1 - alpha) +
                         channel(overlay, i) * alpha).toString(16);
      return v.length === 1 ? "0" + v : v;
    }).join("");
  }
  function hexToHsl(hex){
    var h = hex.slice(1);
    if (h.length === 3) h = h[0]+h[0] + h[1]+h[1] + h[2]+h[2];
    var r = parseInt(h.slice(0,2),16)/255,
        g = parseInt(h.slice(2,4),16)/255,
        b = parseInt(h.slice(4,6),16)/255;
    var max = Math.max(r,g,b), min = Math.min(r,g,b), d = max - min;
    var l = (max + min)/2;
    var s = d === 0 ? 0 : d/(1 - Math.abs(2*l - 1));
    var hue = 0;
    if (d !== 0){
      if (max === r) hue = ((g-b)/d) % 6;
      else if (max === g) hue = (b-r)/d + 2;
      else hue = (r-g)/d + 4;
      hue *= 60; if (hue < 0) hue += 360;
    }
    return [hue, s, l];
  }
  function hslToHex(hue, s, l){
    var c = (1 - Math.abs(2*l - 1)) * s;
    var x = c * (1 - Math.abs((hue/60) % 2 - 1));
    var m = l - c/2, rgb;
    if (hue < 60) rgb = [c,x,0]; else if (hue < 120) rgb = [x,c,0];
    else if (hue < 180) rgb = [0,c,x]; else if (hue < 240) rgb = [0,x,c];
    else if (hue < 300) rgb = [x,0,c]; else rgb = [c,0,x];
    return "#" + rgb.map(function(v){
      var n = Math.round((v + m) * 255).toString(16);
      return n.length === 1 ? "0" + n : n;
    }).join("");
  }
  /* One colour, shifted by a valence in [-1, 1] under a
     strength profile. The difference is carried by hue,
     saturation and a clear step of lightness — down when
     sad, up when happy — bounded by the profile's floor
     and ceiling so the sad side never turns dirty-dark
     and the happy side never blows out to white.
     Negative blends toward a
     pale blue and mutes the saturation; positive blends
     toward a warm amber and lifts the saturation
     multiplicatively, so near-neutral colours stay
     near-neutral instead of picking up a tint from
     nowhere. The blend targets are pale, so blending
     itself barely darkens anything. After the blend the
     hue is pulled toward blue (negative) or amber
     (positive) — but only when it is already within 100°
     of the target: rotating a complementary colour the
     whole way would pass through green or magenta, so
     those (a warm floor going sad, a blue wall going
     happy) are carried by the blend and the saturation
     change instead, crossing through a quiet warm or
     blue grey. A colour left almost unsaturated is
     pulled the rest of the way toward the target hue,
     so greys read blue-grey when sad and warm grey when
     happy — but gradually, in proportion to how little
     saturation is left, never in one jump: a hard switch
     at some saturation threshold would split one piece
     of furniture into a green top and a blue side the
     moment its darker faces crossed the line. */
  var VALENCE_NEG_HEX = "#9dbdd8", VALENCE_POS_HEX = "#ffd9a8";
  var VALENCE_NEG_HUE = 216, VALENCE_POS_HUE = 32;
  function pullHue(hue, target, amount, force){
    var diff = ((target - hue + 540) % 360) - 180;
    if (!force && Math.abs(diff) > 100) return hue;
    return (hue + diff * amount + 360) % 360;
  }
  /* the extra pull for a colour left nearly grey: nothing
     at saturation .14, most of the way at saturation 0,
     smooth in between, and allowed across the colour
     wheel because at that saturation the hue is barely
     visible anyway */
  function greyPull(hue, s, target){
    var low = Math.max(0, 1 - s / .14);
    return pullHue(hue, target, low * low * .9, true);
  }
  function adjustValenceColor(hex, valence, profile){
    if (!valence || Math.abs(valence) < .02) return hex;
    var t = Math.min(1, Math.abs(valence)), mixed, hsl, hue, s, l;
    if (valence < 0){
      mixed = mixHex(hex, profile.negHex || VALENCE_NEG_HEX,
                     profile.blendNeg * t);
      hsl = hexToHsl(mixed);
      hue = pullHue(hsl[0], VALENCE_NEG_HUE, profile.hueNeg * t);
      s = hsl[1] * (1 - profile.satNeg * t);
      hue = greyPull(hue, s, VALENCE_NEG_HUE);
      l = Math.max(profile.floor, hsl[2] - profile.lightNeg * t);
    } else {
      mixed = mixHex(hex, profile.posHex || VALENCE_POS_HEX,
                     profile.blendPos * t);
      hsl = hexToHsl(mixed);
      hue = pullHue(hsl[0], VALENCE_POS_HUE, profile.huePos * t);
      s = Math.min(.95, hsl[1] * (1 + profile.satPos * t));
      hue = greyPull(hue, s, VALENCE_POS_HUE);
      l = Math.min(profile.ceil, hsl[2] + profile.lightPos * t);
    }
    return hslToHex(hue, s, l);
  }
  /* The walls and floor carry the feeling most plainly:
     pale blue, muted and clearly darker on the negative
     side, warm cream, more saturated and clearly lighter
     on the positive side — enough of a lightness step
     that a sad room and a happy room differ at a glance
     in a screenshot, while the lightness floor of .57 keeps even
     the saddest walls and boards clean slate-blue,
     never dirty. Against that quieter sad room the window
     light reads stronger still — stronger and whiter
     the sadder the room, ordinary when happy (see
     sunlight). The curtains and the rest keep the
     thinner room profile, so they keep their identity,
     the furniture takes the same lightness step as one
     layer (see shiftSvgLightness in building), and the
     sofa keeps its hue outright (see sofaFamilyColors).
     An item, being small and the group's own, shifts
     more gently (see tintItemColors): sad things lean
     pale blue, muted and a little darker, happy things
     warm, vivid and a little lighter — a blue thing
     stays blue even in a happy group. */
  /* the happy side blends only a little toward amber —
     more would neutralise a blue wall into grey-green;
     brightness and saturation carry it instead */
  var ROOM_VALENCE_PROFILE = { blendNeg:.34, blendPos:.18,
    satNeg:.52, satPos:.80, lightNeg:.20, lightPos:.09,
    hueNeg:.36, huePos:.28, floor:.55, ceil:.92 };
  var WALL_FLOOR_VALENCE_PROFILE = { blendNeg:.40, blendPos:.20,
    satNeg:.60, satPos:.95, lightNeg:.26, lightPos:.09,
    hueNeg:.42, huePos:.28, floor:.57, ceil:.92,
    negHex:"#8fb4d4", posHex:"#ffd9a8" };
  /* the same strong step for a floor material's own literal
     colours (dark walnut, marble white, carpet dye), whose
     lightness must be allowed to stay where the material
     puts it — only the step, hue and saturation move */
  var FLOOR_MOOD_PROFILE = { blendNeg:.34, blendPos:.20,
    satNeg:.50, satPos:.70, lightNeg:.13, lightPos:.09,
    hueNeg:.38, huePos:.30, floor:.16, ceil:.96,
    negHex:"#8fb4d4", posHex:"#ffd9a8" };
  var WALL_FLOOR_KEYS = { wallL:true, wallR:true, floor:true,
    plank:true, plank2:true };
  var ITEM_VALENCE_PROFILE = { blendNeg:.44, blendPos:.24,
    satNeg:.55, satPos:.90, lightNeg:.11, lightPos:.08,
    hueNeg:.45, huePos:.35, floor:.55, ceil:.94,
    negHex:"#8fb4d4" };
  /* The furniture's share of the mood: one lightness step
     for the whole drawn layer — shelf, desk, bed, sofa,
     low table, rug, skeleton features and the corner
     plant — applied to the finished SVG in building(),
     so every hardcoded wood and cloth colour moves
     together and no piece is left at the neutral level.
     Saturation mutes or livens with it and a lean toward
     blue-grey or amber carries the hue; the walls, floor,
     windows and the pool of window light are not in this
     layer, so the white light keeps its full strength
     against the darker sad room. The step stops at a
     floor of .38 for colours that
     start above it, so dark wood sides never turn muddy
     and colours already darker are left exactly as
     drawn; likewise nothing is pushed past .97. */
  function shiftSvgLightness(svg, valence){
    if (typeof svg !== "string" || !svg ||
        !valence || Math.abs(valence) < .02) return svg;
    var t = Math.min(1, Math.abs(valence));
    var dl = valence < 0 ? -.20 * t : .09 * t;
    /* a lean toward blue-grey when sad and amber when happy
       carries the hue with it, through desaturation rather
       than rotation, so no piece splits into two families */
    var leanHex = valence < 0 ? "#5f7f9e" : "#e8a860";
    var leanAmt = (valence < 0 ? .17 : .14) * t;
    return svg.replace(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g,
      function(hex){
        var hsl = hexToHsl(mixHex(hex, leanHex, leanAmt));
        var sat = valence < 0 ? hsl[1] * (1 - .40 * t)
                              : Math.min(.92, hsl[1] * (1 + .48 * t));
        var l = hsl[2] + dl;
        if (dl < 0 && hsl[2] > .38) l = Math.max(.38, l);
        if (dl > 0 && hsl[2] < .97) l = Math.min(.97, l);
        if (dl > 0 && hsl[2] >= .97) l = hsl[2];
        return hslToHex(hsl[0], sat, l);
      });
  }
  /* The sofa is one material, so all its faces are built
     from a single hue and a single saturation — the front
     face's, after the kinds' lean — and differ only in
     lightness: tops brighter, sides darker, the way one
     cloth shades. The feeling in the words never rotates
     that hue (a green sofa stays green, never blue on
     the side); here it only mutes the saturation when
     sad and livens it when happy. The sofa's lightness
     step comes with the rest of the furniture as one
     layer in building() (see shiftSvgLightness), so its
     legs and cushions move with its faces. The window
     light, not a hue split, is what marks the tops from
     the sides (see sunlight). */
  function sofaFamilyColors(sf, overlay, alpha, valence){
    var anchor = hexToHsl(mixHex(sf.front, overlay, alpha));
    var t = Math.min(1, Math.abs(valence || 0)), s = anchor[1];
    if (valence < 0) s *= 1 - .50 * t;
    else if (valence > 0) s = Math.min(.80, s * (1 + .48 * t));
    var out = {};
    Object.keys(sf).forEach(function(k){
      var hsl = hexToHsl(mixHex(sf[k], overlay, alpha));
      out[k] = hslToHex(anchor[0], s,
                        Math.max(.5, Math.min(.96, hsl[2])));
    });
    return out;
  }
  /* one colour re-hued to another's hue, keeping its own
     saturation and lightness — for surfaces that are one
     material in two shades (the floor and its boards,
     the two walls), so the mood can never split them
     into different colour families */
  function sameHue(hex, anchorHex){
    var hsl = hexToHsl(hex);
    return hslToHex(hexToHsl(anchorHex)[0], hsl[1], hsl[2]);
  }
  /* The room's mood: the feeling of roughly the latest
     hundred memos, not of everything ever written. Each
     memo's weight halves every 45 memos back from the
     newest (by date, so import order cannot skew it), so
     the latest hundred carry about four fifths of the
     weight and a long happy past cannot hold the room
     happy through a sad month — nor the other way round.
     Older memos never vanish entirely; they murmur
     underneath. The result is ramped in by the effective
     weight, so a handful of memos barely moves the room
     and sixty clearly do, however many came before. */
  function roomMoodValence(){
    if (typeof memos === "undefined" || !memos || !memos.length)
      return 0;
    var order = memos.map(function(m, i){ return i; });
    order.sort(function(a, b){
      var da = String(memos[a].date), db = String(memos[b].date);
      return da < db ? -1 : da > db ? 1 : a - b;
    });
    var weighted = 0, weights = 0;
    order.forEach(function(idx, rank){
      var age = order.length - 1 - rank;
      var w = Math.pow(.5, age / 45);
      weighted += memoValence(memos[idx].text) * w;
      weights += w;
    });
    if (!weights) return 0;
    /* amplified past the raw average: neutral words dilute
       every real stretch, and the room should still read
       plainly sad or plainly happy at a glance */
    var mood = (weighted / weights) * weights / (weights + 6) * 1.5;
    return Math.max(-1, Math.min(1, mood));
  }
  var themeCacheKey = "", themeCache = null;
  function roomTheme(){
    var base = THEMES[settings.theme] || THEMES.ao;
    if (typeof KINDS === "undefined" || typeof memos === "undefined" ||
        !memos || !memos.length){
      /* even with no memos the sofa is one material in one
         hue, so the first memo cannot change its shading */
      var plain = {};
      Object.keys(base).forEach(function(k){ plain[k] = base[k]; });
      plain.sofa = sofaFamilyColors(base.sofa, "#ffffff", 0, 0);
      return plain;
    }
    var counts = {}, total = memos.length;
    memos.forEach(function(m){
      addRoomKindShares(counts, m);
    });
    var mood = roomMoodValence();
    var key = settings.theme + "|" + Object.keys(KINDS).map(function(k){
      return (counts[k] || 0).toFixed(4);
    }).join(",") + "|" + mood.toFixed(3);
    if (key === themeCacheKey && themeCache) return themeCache;
    var r = 0, g = 0, b = 0;
    Object.keys(KINDS).forEach(function(k){
      var n = counts[k] || 0;
      if (!n) return;
      var hex = KINDS[k].color, share = n / total;
      r += parseInt(hex.slice(1, 3), 16) * share;
      g += parseInt(hex.slice(3, 5), 16) * share;
      b += parseInt(hex.slice(5, 7), 16) * share;
    });
    var overlay = "#" + [r, g, b].map(function(v){
      var hex = Math.round(v).toString(16);
      return hex.length === 1 ? "0" + hex : hex;
    }).join("");
    var alpha = .15 * total / (total + 30);
    /* the recent feeling (see roomMoodValence), already
       ramped in there */
    var roomValence = mood;
    function lean(value, profile){
      if (typeof value === "string")
        return adjustValenceColor(mixHex(value, overlay, alpha),
                                  roomValence,
                                  profile || ROOM_VALENCE_PROFILE);
      var out = {};
      Object.keys(value).forEach(function(k){ out[k] = lean(value[k]); });
      return out;
    }
    var blended = {};
    Object.keys(base).forEach(function(k){
      blended[k] = k === "ui" ? base[k]
        : k === "sofa" ? sofaFamilyColors(base.sofa, overlay, alpha,
                                           roomValence)
        : lean(base[k],
               WALL_FLOOR_KEYS[k] ? WALL_FLOOR_VALENCE_PROFILE : null);
    });
    /* one material, one hue: the boards take the floor's
       hue and the paler wall takes the deeper wall's, so
       only lightness separates them however the mood leans */
    blended.plank = sameHue(blended.plank, blended.floor);
    blended.plank2 = sameHue(blended.plank2, blended.floor);
    blended.wallL = sameHue(blended.wallL, blended.wallR);
    themeCacheKey = key;
    themeCache = blended;
    return blended;
  }
  function saveSettings(){
    try{ localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); }catch(e){}
  }
  function applyThemeVars(){
    var th = roomTheme(), root = document.documentElement;
    root.style.setProperty("--bg", th.wallL);
    root.style.setProperty("--accent", th.ui);
    var bg = document.getElementById("bgRect");
    if (bg) bg.setAttribute("fill", th.wallL);
  }
