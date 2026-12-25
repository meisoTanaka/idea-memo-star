(function(){
  "use strict";
  var STORAGE_KEY = "hakoniwa-memo-v1";
  var MAX_RENDERED = 180;
  /* ---------- UI language: Japanese / English ----------
     Only the interface wording switches; memos, item
     positions and the JSON shape are untouched. The
     choice is remembered on this browser, defaulting
     to Japanese. */
  var LANG_KEY = STORAGE_KEY + "-lang-v1";
  /* dashboard window in days (1 week / 1 month / 3 months,
     one week by default); kept in memory only, so the
     stored records and keys are untouched */
  var dashPeriodDays = 7;
  /* which dashboard picture is showing — the negaposi
     wave first, then the star field, then the stream of
     kinds, chosen with the three tabs in the card (see
     wireDashboard); in memory only, like the period */
  var DASH_VIEWS = ["wave", "star", "stream"];
  var dashView = "wave";
  var dashIsOpen = false;
  var lang = "ja";
  try{ if (localStorage.getItem(LANG_KEY) === "en") lang = "en"; }catch(e){}
  /* ---------- settings: item frequency, room colours ----------
     Kept in their own storage entry, apart from the memos:
     the memo JSON shape, the records and the dragged
     positions are untouched by any setting. perItem is
     how many memos make one item (the grouping follows it);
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
  var settings = { perItem:5, theme:"ao" };
  try{
    var savedSettings = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "null");
    if (savedSettings){
      if ([1,3,5,10].indexOf(savedSettings.perItem) !== -1)
        settings.perItem = savedSettings.perItem;
      if (THEMES[savedSettings.theme]) settings.theme = savedSettings.theme;
    }
  }catch(e){}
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
  var STR = {
    ja:{
      desc:"マストドンの投稿が部屋に反映されます。", countLabel:"メモ",
      copyImage:"画像をコピー",
      menu:"メニュー", settings:"設定", freqLabel:"アイテムが増える頻度",
      themeLabel:"部屋の色調",
      freqOption:function(n){ return n + "メモごと"; },
      themeNames:{ ao:"あお", momo:"もも", midori:"みどり",
        cream:"くりーむ", murasaki:"むらさき" },
      dashboard:"ダッシュボード",
      dashPeriod:"表示期間", dashPeriod7:"1週間",
      dashPeriod30:"1か月", dashPeriod90:"3か月",
      dashGenre:"ジャンルの流れ",
      dashWave:"連投の波とネガポジ",
      dashCoverage:"判定カバー率",
      dashCoverageNote:function(a, b){
        return "極性語（良い・悪い印象の言葉）が当たったメモ " + a + " / " + b + "件";
      },
      dashHours:"投稿の星空（時間帯）",
      dashOriginMastodon:"マストドン", dashOriginManual:"メモ",
      dashOriginUnknown:"不明",
      dashPos:"ポジ", dashNeg:"ネガ", dashDiff:"差",
      dashPosMore:"ポジ多め", dashNegMore:"ネガ多め",
      dashToneNeutral:"差が小さい・中立",
      dashNoWords:"判定できる言葉なし", dashNightBand:"0–5時",
      dashSummary:function(total, range, shown){
        return "メモ" + total + "件 ・ " + range +
          (shown && shown !== total
            ? "（直近" + shown + "件を表示）" : "") +
          " ・ 図をタップするとその時期の数字が出ます";
      },
      dashWaveReadout:function(label, perDay, count, pos, neg){
        var diff = pos - neg;
        return label + " ・ 1日あたり" + perDay + "件（" + count +
          "件） ・ ポジ" + pos + " / ネガ" + neg + "（差" +
          (diff > 0 ? "+" + diff : diff) + "）";
      },
      dashPeak:function(date, n){
        return "いちばん連投した日 " + date + "・" + n + "件";
      },
      dashStarReadout:function(label, night, count){
        return label + " ・ 夜中・早朝（0–5時）" + night + " / " +
          count + "件" + (count
            ? "（" + Math.round(night / count * 100) + "%）" : "");
      },
      dashStreamReadout:function(label, parts){
        return label + " ・ " + parts;
      },
      dashEmpty:"メモがまだありません。",
      dashGenreCredit:"出典：分類語彙表 新旧コード対応表（国立国語研究所、CC BY 4.0）の語彙＋このアプリ独自のキーワード2490語（一部は日本語ワードネット由来）＋Wikidata（CC0）の固有名詞3273語（車・バイク、ラーメン屋、鉄道、山、アニメ。分野ごとに人気順（sitelinks数順）で最大800語、ラーメン屋は73語）。グラフは当たった言葉の数そのままで数え、複数ジャンルに当たったら分けます（気持ちだけ半分、のような特例はありません）。部屋への反映（家具・骨格・床・照明・窓辺・降るもの・色調・小物）は計算が違い、自分の投稿の中で珍しい言葉ほど重く、よく出るジャンルほど割り引いて数えます（投稿が少ない間は、数だけの割合に寄せます）。部屋の小物は、代表語の分類（同対応表の分類項目）で系統を決めて選ばれます（だるい→飢渇・酔い・疲労・睡眠など→休息系、のように）。固有名詞が代表語のときは、その分野の系統（車・バイク置物系、ラーメン系、電車系、山系、アニメ系）から選ばれます。ラーメン・カフェ・鉄道の言葉（とんこつ、スタバ、特急など）もアプリ独自のリストで拾い、その系統の小物になります。同じ言葉なら同じ小物になります。",
      dashPolarityCredit:"出典：日本語評価極性辞書 ver.1.0（東北大学 乾・岡崎研究室）小林ほか2005／東山ほか2008。名詞編は高村大也氏『単語感情極性対応表』の一部をシードデータとして利用。",
      dashHoursCredit:"出典：メモの時刻（マストドンから取り込んだものは投稿時刻、手で記録したものは記録時刻）。",
      dashOpen:"グラフを開く", dashBack:"← 部屋に戻る",
      dashBubble:"グラフ",
      dashTabsLabel:"グラフの種類",
      dashTabWave:"波", dashTabStar:"星空", dashTabStream:"流れ",
      dashInfoLabel:function(name){ return name + "の説明"; },
      dashCopyLabel:function(name){ return name + "の画像をコピー"; },
      dashGenreInfo:"横軸は時間で、表示期間（直近1週間・1か月・3か月）の中の、色の帯の太さがその時期のジャンル割合です（前後の時期と少しなめらかにつないでいます。白くかすんだ時期は投稿がなかった時期です）。帯をタップすると、その時期の上位ジャンルが出ます。下の数字は全メモでの割合です。メモごとに、当たった言葉の数で自然・たべもの・動き・気持ち・つくる・その他の割合を分けています。複数のジャンルに当たったら、その分だけ分けて数えます（1メモの合計は1です）。このグラフは数そのままです。部屋への反映は計算が違い、家具・骨格・床・照明・窓辺の飾り・降るもの・色調・小物の色や代表語では、自分の投稿の中で珍しい言葉ほど重く、よく出るジャンルほど割り引いて数えます。よく出る言葉やジャンルが部屋を一色にしないための割り引きで、気持ちだけを半分にするような特例はありません。投稿が少ない間（200件ほどたまるまで）は、この割り引きを少しずつ効かせ、数だけの割合に寄せます。だからグラフの割合と、部屋の見た目から受ける割合は少し違います。部屋の小物は、メモ群で当たった言葉のうち、部屋用の重み付けで合計が一番大きい代表語で決まります。代表語を分類語彙表 新旧コード対応表の分類項目に当て、その分類に合う系統の小物から選びます（だるい→飢渇・酔い・疲労・睡眠など→休息系、うれしい→快・喜び→祝い・明るい系、猫→哺乳類→哺乳類系、のように）。同じ言葉なら同じ小物になり、小物をタップすると代表語と分類と系統が見られます（当たった言葉がない群は従来の選び方です）。車・バイクの名前、ラーメン屋、鉄道の駅・路線、山、アニメの固有名詞（Wikidata、CC0）も数え、代表語になるとその分野の系統の小物（車・バイク置物系、ラーメン系、電車系、山系、アニメ系）になります。ラーメン・カフェ・鉄道の言葉（とんこつ、みそ、しょうゆ、しお、まぜそば、スタバ、フラペチーノ、タンブラー、特急、通勤電車、蒸気機関車など）も数え、代表語になると言葉ごとに決まった小物（丼の色や具の違うラーメン、緑のカップやタンブラー、色違いの電車など）になります。駅・路線名は電車系の小物だけから選ばれ、代表的な駅・路線はそれぞれ違う色・種類の電車になります。家具の変化は、上記の部屋用の重み付けをもとにしています。「はーー」のような感嘆や「しよう」「ほしい」は気持ちとして数えます。動詞・形容詞は活用形（がんばろう等）でも元の言葉として数えます。「かも」「しか」のような短いかなの言葉は、文の切れ目に立っているときだけ数えるので、「かもしれない」「ありがとう」の中では数えません。当てはまる言葉がないメモは「その他」になります。文の意味までは読めないので、目安として見てください。",
      dashCoverageInfo:"点10個のうち、色がついた分が割合です。極性語（良い・悪い印象の言葉）が1つでも入っていたメモの割合で、低いと、ネガポジ推移は一部のメモだけで見ていることになります。当たらなかった＝普通・中立、ではありません。",
      dashWaveInfo:"横軸は時間です。波の高さは1日あたりの投稿数（前後の時期となめらかにつないだもの）で、高い時期ほど連投が多かった時期です。小さな点はその日の実際の件数です。高さは件数の平方根に比例させて圧縮しているので、件数が4倍の時期でも高さは2倍です（少ない時期も見えるようにするためです）。正確な件数はタップで出ます。波の色はネガポジの差です。明るい言葉（ポジ）が多めの時期は橙、つらい・悪い印象の言葉（ネガ）が多めの時期は青で、前後となめらかにつないだ1日あたりの差が小さいほど灰色（中立）に近く、差が大きいほど色が濃くなります（差が8語以上でいちばん濃くなります）。いちばん薄い灰色は判定できる言葉がなかった時期です。波をタップすると、その時期の1日あたり件数とポジ・ネガの数が出ます。言葉の数だけで、気持ちそのものの判定ではありません。表示期間は上のボタンで直近1週間・1か月・3か月から選べ、3枚の図すべてに効きます（いちばん新しいメモの日を右端にします）。期間より前のメモは全体のジャンル割合と判定カバー率にだけ入ります。",
      dashHoursInfo:"1つの点が1件のメモで、横軸は日付、縦軸は時刻です（上が0時、下が24時）。上のうすい帯が夜中・早朝（0〜5時）で、点がそこに集まってくる時期が見えます。右端の山は、時間帯ごとの件数の形です。時期をタップすると、その時期の夜中・早朝の割合が出ます。黄色の点がマストドンから取り込んだもので投稿した時刻、控えめな色の点は手で記録したもの（記録した時刻）と由来不明の分です。由来を記録していない分（これまでの分やJSONから読み込んだ分）は「不明」です。表示期間は上のボタンで選べます。",
      kindNames:{ nature:"自然", food:"たべもの", movement:"動き",
        feelings:"気持ち", making:"つくる", other:"その他" },
      sns:"SNS連携",
      snsNote:"Mastodonの公開投稿と「ひかえめ」な投稿（返信・ブースト・フォロワー限定・ダイレクトを除く）を、メモとして取り込みます。初回は最新40件、次からは新しい投稿だけを取り込みます。連携後は、開くたびに自動で確認します。ログインやパスワードは不要で、合言葉を自分のプロフィールに一時的に書いて本人確認します。",
      snsGuide:"画像で見る手順", snsGuideEnlarge:"手順画像を大きく見る",
      snsGuideNote:"1 IDを入れる、2 合言葉をプロフィールに一時的に書いて保存、3「確認する」を押すと連携開始、4 合言葉は消して大丈夫です。画像をタップすると大きく見られます。",
      snsGuideAlt:"合言葉でマストドン連携する4ステップの説明画像：1 IDを入れる、2 合言葉をプロフィールに一時的に書く、3 確認できたら連携開始、4 合言葉は消して大丈夫",
      mastodonAccount:"Mastodonアカウント",
      resync:"再同期", unlink:"解除",
      linked:function(a){ return "連携中：" + a; },
      snsLeadTitle:"マストドン連携",
      snsLeadSub:"合言葉で本人確認して連携できます",
      snsLeadLinkedSub:"開くたびに自動で確認します",
      snsLeadLink:"連携する",
      pastMemos:"過去のメモ（JSON）",
      exportJson:"JSONを書き出す", copyJson:"JSONをコピー",
      exported:function(n){ return n + "件のメモを書き出しました。"; },
      importJson:"JSONを読み込む", clearRoom:"部屋をまっさらに",
      clearConfirm:"ほんとうに消す",
      clearWarning:"部屋と、メモがすべて消えます。もう一度押すと消えます。",
      cleared:"部屋がまっさらになりました。",
      roomImage:"部屋の画像", share:"共有", download:"ダウンロード",
      close:"閉じる",
      pngNoteFail:"コピーできませんでした。画像を長押しして保存・共有するか、ダウンロードしてください。",
      roomAria:"画面の端まで壁と床が広がる部屋。床は投稿に応じて大理石、中央に敷いた葉の縁取りの丸い編みラグ（端は木の床）、濃い茶色の木、今みたいな淡い木、灰色のタイルカーペット、中央に敷いたピンクと白のヨーロピアンな絨毯（端は木の床）のどれかになります。右の壁の高いところに格子のない横長のフィックス窓があり、昼は太陽、夜は月がそこから見え（朝焼けと夕焼けは空の色だけです）、窓の外の空は時刻に合わせて朝焼け・昼・夕焼け・夜と変わり、雲がゆっくり流れ、光が部屋に差し込んで床に光だまりを作っています。左の壁と右の壁の下の方の窓は引き違いで開いていて、カーテンが少し揺れ、悲しい投稿が続くと少しずつ閉じて開きが狭くなり（完全には閉じず、白い光が残ります）、嬉しい投稿が続くと開きます。白いシーツのベッドにメイスターが座っています。左に横長の棚、右に机と木の椅子、手前に大きくソファとローテーブルがあり、右手前には観葉植物が常設されていて（12月1日から25日まではクリスマスツリー、12月26日から1月7日までは門松になります）、ほしが部屋の中に浮かんで小さく光っています。天井からは投稿に応じた照明（シャンデリア、モダンなペンダント、和風の行灯風、裸電球、ガラスシェード、星型ランプのどれか）が吊るされ、丸く白くぼんやり光ってゆっくり揺れています。ジャンルごとのメモの累計で、窓辺の飾り（形は今いちばん多いジャンルで変わり、自然は窓枠とプランターを這う蔦、たべものはハーブと小さな実、動きは窓の上部の線路をゆっくり走る小さな列車、気持ちは咲く花、つくるは紙のガーランドと吊る下がる折り紙、その他は多肉植物とサボテンになります）、キッチン棚、地図と玄関マット、厚いカーテンとクッション、作業台、積み重ねた箱などが増えて消えずに同居し、主ジャンルがはっきりするとソファ・棚・ベッド・机・ラグ・ローテーブルの形や素材もそのジャンルらしく変わり、家具ごとのテイスト（気持ちの白い猫足の棚や自然の木製の猫足の棚、パイプの棚、アンティークや武骨な机、ガラスやトレイ天板のローテーブル、ヨーロピアンやモダンなソファなど）も投稿の内容で人ごとに変わります。空気の中には主ジャンルに応じた花びらと葉、ピンぼけのような丸い光、紙飛行機、黄色く光るキラキラや薄いハート、星粒、シャボン玉のどれかが静かに漂い（最近約100件の投稿に鉄道・車・山・アニメ・ラーメン・カフェの固有名詞や言葉があれば、小さな列車・車・山・フィルム・ラーメン丼・カップが代わりに流れます）、嬉しい投稿が続くと増えて花びらや虹色のシャボン玉などが鮮やかになり、嬉しい投稿が多いときは黄色いキラキラが増えて降り、すごく嬉しいときは薄いハートが降り、普段や悲しい投稿が続くときはキラキラが少なく暗めになり、葉っぱだけになったりします。メモがたまると小物も増え、小物とメイスターはドラッグで動かせます。",
      meisterAria:"メイスター。ドラッグで移動できます",
      dragSuffix:"。タップで選ばれた理由、ドラッグで移動できます", item:"アイテム",
      whyRep:function(w, k){ return "代表語「" + w + "」（" + k + "）で選ばれた"; },
      whyRepCat:function(w, cat, pool){
        return "代表語「" + w + "」（" + cat + "）→" + pool + "の小物";
      },
      whyNoWord:"当たった言葉がなかったので、ジャンルの割合から選ばれた",
      whyKinds:"ジャンルの割合：", whyJoin:"・",
      saveFail:"保存できませんでした。再読み込みで消えるかもしれません",
      saveFailNote:"ただし保存できませんでした。再読み込みで消えるかもしれません。",
      itemAdded:"アイテムがひとつ増えた",
      pngLabel:function(n, date){ return "InnerRoom ・ メモ " + n + " ・ " + date; },
      shared:"共有しました",
      shareFail:"共有できませんでした。長押しやダウンロードを使ってください",
      copied:"コピーしました", copyFail:"コピーできませんでした",
      copyUnsupported:"この環境ではコピーできません",
      pngFail:"画像を作れませんでした",
      importBadFormat:"読み込めませんでした。JSONの形を確認してください。",
      importNoMemos:"読み込めるメモが入っていませんでした。",
      importResult:function(added, duplicates, valid, total){
        if (added && duplicates)
          return added + "件を追加しました（" + duplicates +
            "件は記録済みのため追加していません）。現在" + total + "件です。";
        if (added)
          return added + "件を記録しました。現在" + total + "件です。";
        return valid + "件すべて、すでに記録済みでした。追加は0件です（現在" +
          total + "件）。";
      },
      fileReadFail:"ファイルを読めませんでした。もう一度選んでください。",
      errTimeout:"時間がかかりすぎたため中止しました。もう一度試してください。",
      errShape:"インスタンスの応答を読み取れませんでした。時間をおいてもう一度試してください。",
      errNotFound:function(h){
        return h + " が見つかりませんでした。アカウント名とインスタンスを確認してください。";
      },
      errNoLogin:"このインスタンスでは、ログインなしで投稿を取得できませんでした。",
      errRate:"アクセスが集中しています。少し待ってからもう一度試してください。",
      errHttp:function(status){
        return "取得できませんでした（エラー " + status + "）。時間をおいてもう一度試してください。";
      },
      errConnect:"インスタンスに接続できませんでした。名前を確認するか、時間をおいてもう一度試してください。",
      snsBadHandle:"「@user@instance.example」の形で入力してください。",
      importing:"取り込み中…",
      checking:function(h){ return h + " の投稿を確認しています…"; },
      snsResult:function(o){
        var label = o.isNew ? "新しい投稿" : "投稿", msg;
        if (o.added)
          msg = label + o.checked + "件を確認し、" +
            o.added + "件を新しく取り込みました。";
        else if (o.checked)
          msg = label + o.checked + "件を確認しました。" +
            (o.isNew ? "取り込む投稿はありませんでした。"
                     : "新しい投稿はありませんでした。");
        else if (o.sinceId)
          msg = "新しい投稿はありませんでした。";
        else
          msg = "取り込める投稿がありませんでした。";
        if (o.duplicates) msg += "（" + o.duplicates + "件は記録済み）";
        if (o.excluded) msg += "（対象外" + o.excluded + "件）";
        msg += "現在" + o.total + "件です。";
        return msg;
      },
      importedToast:function(n){ return n + "件を取り込みました"; },
      showPassphrase:"合言葉を表示",
      passphraseLabel:"合言葉",
      copyPassphrase:"コピー",
      snsChallengeNote:function(h){
        return "本人確認のため、この合言葉を " + h +
          " のプロフィールの自己紹介欄か補足情報欄に一時的に貼って保存してください。保存できたら「確認する」を押してください。";
      },
      verifyPassphrase:"確認する", verifying:"確認中…",
      cancelChallenge:"やめる",
      snsVerifyingStatus:function(h){
        return h + " のプロフィールを確認しています…";
      },
      snsPassNotFound:"プロフィールに合言葉が見つかりませんでした。自己紹介欄か補足情報欄に貼って保存してから、少し待って「確認する」をもう一度押してください。",
      snsVerifiedNote:"本人確認できました。合言葉はプロフィールから消して大丈夫です。",
      snsPassSelectHint:"合言葉を選択しました。コピーしてください。",
      unlinked:"連携を解除しました。取り込んだメモは部屋に残ります。"
    },
    en:{
      desc:"Your Mastodon posts become a room.", countLabel:"Memos",
      copyImage:"Copy image",
      menu:"Menu", settings:"Settings", freqLabel:"How often items appear",
      themeLabel:"Room color",
      freqOption:function(n){
        return n === 1 ? "Every memo" : "Every " + n + " memos";
      },
      themeNames:{ ao:"Blue", momo:"Peach", midori:"Green",
        cream:"Cream", murasaki:"Lavender" },
      dashboard:"Dashboard",
      dashPeriod:"Period", dashPeriod7:"1 week",
      dashPeriod30:"1 month", dashPeriod90:"3 months",
      dashGenre:"Flow of kinds",
      dashWave:"Posting wave & tone",
      dashCoverage:"Coverage",
      dashCoverageNote:function(a, b){
        return a + " of " + b + " memos matched a polarity word (a word with a good or bad impression)";
      },
      dashHours:"Star field of posting times",
      dashOriginMastodon:"Mastodon", dashOriginManual:"By hand",
      dashOriginUnknown:"Unknown",
      dashPos:"Pos", dashNeg:"Neg", dashDiff:"Diff",
      dashPosMore:"More positive", dashNegMore:"More negative",
      dashToneNeutral:"Small difference · neutral",
      dashNoWords:"No matched words", dashNightBand:"0–5h",
      dashSummary:function(total, range, shown){
        return total + " memos · " + range +
          (shown && shown !== total
            ? " (showing the latest " + shown + ")" : "") +
          " · tap a picture for that period's numbers";
      },
      dashWaveReadout:function(label, perDay, count, pos, neg){
        var diff = pos - neg;
        return label + " · " + perDay + " a day (" + count +
          ") · pos " + pos + " / neg " + neg + " (diff " +
          (diff > 0 ? "+" + diff : diff) + ")";
      },
      dashPeak:function(date, n){
        return "busiest day " + date + " · " + n;
      },
      dashStarReadout:function(label, night, count){
        return label + " · night / early morning (0–5h) " + night +
          " / " + count + (count
            ? " (" + Math.round(night / count * 100) + "%)" : "");
      },
      dashStreamReadout:function(label, parts){
        return label + " · " + parts;
      },
      dashEmpty:"No memos yet.",
      dashGenreCredit:"Source: Bunrui Goihyo code correspondence table (NINJAL, CC BY 4.0) vocabulary + this app's own list of 2,490 keywords, some derived from Japanese WordNet, + 3,273 proper nouns from Wikidata (CC0): cars and motorbikes, ramen shops, railways, mountains and anime, taken in popularity order (by sitelink count) and capped at 800 per field (ramen shops 73). The graph counts matched words as they are, splitting a memo that matches several kinds between them (no special case such as halving feelings). The room itself \u2014 furniture, skeleton features, floor, lamp, window decoration, falling things, colour tone and items \u2014 is worked out differently: words that are rare in your own posts count for more, and kinds that come up often are discounted (while posts are still few, it stays closer to the plain counts). Each item is chosen by its representative word's category in the same correspondence table, which decides the family of items it comes from (だるい → 飢渇・酔い・疲労・睡眠など → a rest item), so the same word always gives the same item; a proper noun as the representative word gives an item from its field’s family instead. Ramen, café and railway words (とんこつ, スタバ, 特急…) are matched from the app's own list and bring items from those families.",
      dashPolarityCredit:"Source: Japanese Sentiment Polarity Dictionary ver.1.0 (Tohoku University, Inui-Okazaki Lab), Kobayashi et al. 2005 / Higashiyama et al. 2008. The noun volume used part of Hiroya Takamura's word sentiment polarity table as seed data.",
      dashHoursCredit:"Source: memo times — posting time for imported Mastodon posts, recording time for memos recorded by hand.",
      dashOpen:"Open the graphs", dashBack:"← Back to the room",
      dashBubble:"Graphs",
      dashTabsLabel:"Graph type",
      dashTabWave:"Wave", dashTabStar:"Stars", dashTabStream:"Flow",
      dashInfoLabel:function(name){ return "About: " + name; },
      dashCopyLabel:function(name){ return "Copy image: " + name; },
      dashGenreInfo:"Time runs left to right across the chosen period (the latest week, month or three months) and the thickness of each coloured band is that period\u2019s share of the kind, smoothed a little into the periods either side; a washed-out stretch is a stretch with no posts. Tap a band for that period\u2019s leading kinds. The numbers below are the shares over all memos. Each memo is split among nature, food, movement, feelings, making and other by the number of matched words. If several kinds match, the memo is divided between them (each memo adds up to 1). That is the graph\u2019s plain counting. The room is worked out differently: for the furniture, skeleton features, floor, lamp, window decoration, falling things, colour tone, and the items\u2019 colours and representative words, a word that is rare in your own posts counts for more and a kind that comes up often is discounted, so common words and kinds do not paint the whole room one colour; there is no special case such as halving feelings alone. While posts are still few (until roughly 200 have gathered) the discount is eased in gradually, staying closer to the plain counts. So the shares in this graph and the balance you see in the room differ a little. Each item in the room is chosen by the representative matched word for its group of memos (the word with the greatest total under the room weighting): the word is looked up in the Bunrui Goihyo code correspondence table's categories, and the item comes from the family that fits that category (だるい → 飢渇・酔い・疲労・睡眠など → a rest item; うれしい → 快・喜び → a bright, celebratory item; 猫 → 哺乳類 → a mammal item). The same word always gives the same item, and tapping an item shows its representative word, category and family; a group with no matched word keeps the previous way of choosing. Proper nouns — car and motorbike names, ramen shops, railway stations and lines, mountains and anime titles (Wikidata, CC0) — also count, and as the representative word they bring an item from their field’s family (car and motorbike, ramen, trains, mountain or anime). Ramen, café and railway words (とんこつ, みそ, しょうゆ, しお, まぜそば, スタバ, フラペチーノ, タンブラー, 特急, 通勤電車, 蒸気機関車…) also count, and as the representative word each brings its own item — a ramen bowl in its own colours and toppings, a green cup or tumbler, a train in its own livery; a station or line name brings only a train item, and the major stations and lines each bring a different colour or kind of train. The furniture follows the room weighting described above. Cries like 「はーー」, intentions (しよう) and ほしい count as feelings. Verbs and adjectives also match in their conjugated forms (がんばろう counts as がんばる). Short kana words such as かも or しか only count when they stand at a clause boundary, so they do not fire inside かもしれない or ありがとう. A memo with no matching word counts as other. It cannot read the meaning of a sentence, so take it as a rough guide.",
      dashCoverageInfo:"The filled dots out of ten show the share. It is the share of memos containing at least one polarity word (a word with a good or bad impression). If this is low, the trend is based on only some of your memos. No match does not mean neutral.",
      dashWaveInfo:"Time runs left to right. The height of the wave is posts per day, smoothed into the periods either side, so a high stretch is a stretch of heavy posting; the small dots are each day\u2019s actual count. Height is compressed in proportion to the square root of the count, so a period with four times the posts stands twice as high (so quiet periods stay visible); tap for the exact numbers. The colour of the wave is the difference in tone: orange where bright words (positive) ran ahead and blue where hard or bad-impression words (negative) did. The smaller the smoothed difference per day, the closer the colour is to neutral grey; the larger the difference, the stronger the colour, reaching full strength at a difference of eight words or more. The palest grey is where no word matched. Tap the wave for that period\u2019s posts per day and positive / negative counts. It only counts words \u2014 it is not a judgment of how you actually felt. The period buttons above choose the latest week, month or three months for all three pictures at once, ending on the newest memo\u2019s day; memos before the window still count in the overall kind shares and the coverage.",
      dashHoursInfo:"One dot is one memo: date runs left to right and the time of day top (0h) to bottom (24h). The pale band at the top is night and early morning (0\u20135h), so a period when dots gather there is easy to see. The hill at the right edge is the shape of the counts by hour. Tap a period for its night / early-morning share. Mastodon posts are the yellow dots, at the time they were posted; memos recorded by hand (at the time they were recorded) and ones of unknown origin are muted. Memos with no recorded origin (older ones, and ones read in from JSON) are shown as unknown. The period buttons above choose how far back the picture runs.",
      kindNames:{ nature:"Nature", food:"Food", movement:"Movement",
        feelings:"Feelings", making:"Making", other:"Other" },
      sns:"Mastodon",
      snsNote:"Imports your public and unlisted Mastodon posts as memos (replies, boosts, followers-only and direct posts are excluded). The first import takes the latest 40 posts; after that, only new posts are imported. Once linked, it checks automatically each time you open the page. No login or password — you confirm the account is yours by putting a passphrase in your profile for a moment.",
      snsGuide:"See the steps in pictures", snsGuideEnlarge:"Enlarge the steps image",
      snsGuideNote:"1 Enter your ID. 2 Put the passphrase in your profile for a moment and save. 3 Press \u201cVerify\u201d to start linking. 4 You can then remove the passphrase. Tap the image to enlarge it. (The image is in Japanese.)",
      snsGuideAlt:"Four steps for linking Mastodon with a passphrase: 1 enter your ID, 2 put the passphrase in your profile for a moment, 3 once confirmed, linking starts, 4 you can remove the passphrase",
      mastodonAccount:"Mastodon account",
      resync:"Sync again", unlink:"Unlink",
      linked:function(a){ return "Linked: " + a; },
      snsLeadTitle:"Mastodon",
      snsLeadSub:"Link with a passphrase check",
      snsLeadLinkedSub:"Checks automatically on open",
      snsLeadLink:"Link",
      pastMemos:"Past memos (JSON)",
      exportJson:"Export JSON", copyJson:"Copy JSON",
      exported:function(n){
        return "Exported " + n + (n === 1 ? " memo." : " memos.");
      },
      importJson:"Import JSON", clearRoom:"Clear the room",
      clearConfirm:"Really clear it?",
      clearWarning:"The room and all your memos will be deleted. Press again to delete them.",
      cleared:"The room is clear again.",
      roomImage:"Picture of the room", share:"Share", download:"Download",
      close:"Close",
      pngNoteFail:"Couldn't copy. Long-press the image to save or share it, or download it.",
      roomAria:"A room with walls and a floor reaching to the edges of the screen; the floor is marble, a round woven rug with a leaf border laid in the middle with wood floor round its edges, dark brown wood, pale wood, grey tile carpet, or a pink-and-white European rug laid in the middle with wood floor round its edges, depending on the posts. High on the right wall is a long fixed window with no lattice, the sun by day and the moon by night are visible through it (dawn and dusk are coloured sky alone), the sky outside follows the time of day through dawn, day, dusk and night, clouds drift slowly past, and sunlight streams into the room, pooling on the floor. The lower windows on the left and right walls are sliding windows, open, with curtains swaying a little, drawing gradually in when recent posts run sad (never fully closed, white light always left in the middle) and opening when they run happy. Meister sits on a bed with white sheets. There is a long shelf on the left, a desk and wooden chair on the right, a large sofa and low table in front, and a houseplant in the front right corner (it becomes a Christmas tree from December 1 to 25 and a kadomatsu from December 26 to January 7). Hoshi floats inside the room, glowing softly. A ceiling lamp — a chandelier, a modern pendant, a Japanese andon-style pendant, a bare bulb, a glass shade, or a star lamp, depending on the posts — hangs glowing in a soft round white light and swaying slowly. As memos of each kind add up, a window-side decoration whose shape follows the leading kind of post (ivy creeping over the frame and planter for nature, herbs and small berries for food, a small train running slowly on a track along the top of the window for movement, blooming flowers for feelings, a paper garland and hanging origami for making, succulents and a cactus for other), a kitchen shelf, a map and entry mat, thicker curtains and cushions, a work table, and stacked boxes appear and stay, several kinds coexisting in one room, and when one kind clearly dominates, the sofa, shelf, bed, desk, rug and low table themselves change shape and material to match it, and each piece's taste — a white cat-leg shelf for feelings, a wooden cat-leg shelf for nature, a pipe shelf, an antique or rugged desk, a glass or tray-top low table, a European or modern sofa — also varies from person to person with what they post. Petals and leaves, soft out-of-focus orbs of light, paper planes, yellow sparkles of light or pale hearts, star grains or soap bubbles drift quietly in the air depending on the main kind of post (when a railway, car, mountain, anime, ramen or cafe name appears in roughly the latest hundred posts, small trains, cars, mountains, film frames, ramen bowls or cups drift through instead); when recent posts are happy there are more of them and they turn vivid, happy posts let more yellow sparkles fall, very happy posts let pale hearts fall, and ordinary or sad posts leave only a few dimmer sparkles, thin the rest out, slow them down, or leave only leaves. Small items also appear as memos add up, and the items and Meister can be dragged.",
      meisterAria:"Meister. Drag to move",
      dragSuffix:". Tap for why it was chosen, drag to move", item:"Item",
      whyRep:function(w, k){
        return "Chosen by the representative word “" + w + "” (" + k + ")";
      },
      whyRepCat:function(w, cat, pool){
        return "Representative word “" + w + "” (" + cat +
          ") → a " + pool + " item";
      },
      whyNoWord:"No word matched, so it was chosen from the kind shares",
      whyKinds:"Kind shares: ", whyJoin:", ",
      saveFail:"Couldn't save. It may be gone after reloading",
      saveFailNote:" But it couldn't be saved, so it may be gone after reloading.",
      itemAdded:"A new item appeared",
      pngLabel:function(n, date){
        return "InnerRoom · " + n + (n === 1 ? " memo" : " memos") + " · " + date;
      },
      shared:"Shared",
      shareFail:"Couldn't share. Try long-pressing or downloading instead",
      copied:"Copied", copyFail:"Couldn't copy",
      copyUnsupported:"Copying isn't available here",
      pngFail:"Couldn't make the image",
      importBadFormat:"Couldn't import. Please check the shape of the JSON.",
      importNoMemos:"There were no memos to import in that file.",
      importResult:function(added, duplicates, valid, total){
        if (added && duplicates)
          return "Added " + added + " (" + duplicates +
            " were already recorded, so they weren't added). " +
            total + " memos now.";
        if (added)
          return "Recorded " + added + ". " + total + " memos now.";
        return "All " + valid + " were already recorded. Nothing added (" +
          total + " memos now).";
      },
      fileReadFail:"Couldn't read the file. Please choose it again.",
      errTimeout:"It took too long, so it was stopped. Please try again.",
      errShape:"Couldn't read the instance's response. Please wait a bit and try again.",
      errNotFound:function(h){
        return "Couldn't find " + h + ". Please check the account name and instance.";
      },
      errNoLogin:"This instance doesn't let posts be fetched without logging in.",
      errRate:"Too many requests right now. Please wait a bit and try again.",
      errHttp:function(status){
        return "Couldn't fetch posts (error " + status + "). Please wait a bit and try again.";
      },
      errConnect:"Couldn't connect to the instance. Please check the name, or wait a bit and try again.",
      snsBadHandle:"Please enter it in the form “@user@instance.example”.",
      importing:"Importing…",
      checking:function(h){ return "Checking " + h + "'s posts…"; },
      snsResult:function(o){
        var msg;
        if (o.added)
          msg = "Checked " + o.checked + (o.isNew ? " new posts" : " posts") +
            " and imported " + o.added + " new " +
            (o.added === 1 ? "one." : "ones.");
        else if (o.checked)
          msg = "Checked " + o.checked + (o.isNew ? " new posts" : " posts") +
            ". " + (o.isNew ? "There was nothing to import."
                            : "There were no new posts.");
        else if (o.sinceId)
          msg = "There were no new posts.";
        else
          msg = "There were no posts to import.";
        if (o.duplicates) msg += " (" + o.duplicates + " already recorded)";
        if (o.excluded) msg += " (" + o.excluded + " excluded)";
        msg += " " + o.total + (o.total === 1 ? " memo" : " memos") + " now.";
        return msg;
      },
      importedToast:function(n){
        return "Imported " + n + (n === 1 ? " post" : " posts");
      },
      showPassphrase:"Show a passphrase",
      passphraseLabel:"Passphrase",
      copyPassphrase:"Copy",
      snsChallengeNote:function(h){
        return "To confirm this account is yours, paste this passphrase into the bio or profile fields of " +
          h + " for a moment and save. Then press “Verify”.";
      },
      verifyPassphrase:"Verify", verifying:"Verifying…",
      cancelChallenge:"Cancel",
      snsVerifyingStatus:function(h){
        return "Checking " + h + "'s profile…";
      },
      snsPassNotFound:"The passphrase wasn't in the profile yet. Paste it into the bio or profile fields, save, wait a moment, then press “Verify” again.",
      snsVerifiedNote:"Confirmed — you can remove the passphrase from your profile now. ",
      snsPassSelectHint:"Passphrase selected — please copy it.",
      unlinked:"Unlinked. The imported memos stay in the room."
    }
  };
  function t(key){
    var s = STR[lang][key];
    if (typeof s === "function")
      return s.apply(null, Array.prototype.slice.call(arguments, 1));
    return s;
  }
  function el(id){ return document.getElementById(id); }
  function applyLanguage(){
    /* an open why card would stay in the old language */
    if (typeof closeItemWhy === "function") closeItemWhy();
    document.documentElement.lang = lang;
    el("headDesc").textContent = t("desc");
    el("countLabel").textContent = t("countLabel");
    el("pngCopyBtn").setAttribute("aria-label", t("copyImage"));
    el("pngCopyBtn").title = t("copyImage");
    el("menuBtn").setAttribute("aria-label", t("menu"));
    el("menuBtn").title = t("menu");
    el("menuPanel").setAttribute("aria-label", t("menu"));
    el("settingsTitle").textContent = t("settings");
    el("setFreqLabel").textContent = t("freqLabel");
    el("setThemeLabel").textContent = t("themeLabel");
    Array.prototype.forEach.call(
      el("freqOpts").querySelectorAll("[data-per]"), function(btn){
        var n = parseInt(btn.getAttribute("data-per"), 10);
        btn.textContent = t("freqOption", n);
        btn.setAttribute("aria-pressed",
          n === settings.perItem ? "true" : "false");
      });
    Array.prototype.forEach.call(
      el("themeOpts").querySelectorAll("[data-theme]"), function(btn){
        var id = btn.getAttribute("data-theme");
        btn.querySelector(".set-name").textContent =
          STR[lang].themeNames[id] || id;
        btn.setAttribute("aria-pressed",
          id === settings.theme ? "true" : "false");
      });
    el("dashOverlay").setAttribute("aria-label", t("dashboard"));
    el("dashClose").textContent = t("dashBack");
    if (typeof syncDashBubble === "function") syncDashBubble();
    if (typeof syncDashTabs === "function") syncDashTabs();
    syncDashPeriodButtons();
    if (!el("dashOverlay").hidden &&
        typeof renderDashboard === "function" &&
        typeof memos !== "undefined") renderDashboard();
    el("snsSummary").textContent = t("sns");
    el("snsNote").textContent = t("snsNote");
    el("snsGuideSummary").textContent = t("snsGuide");
    el("snsGuideNote").textContent = t("snsGuideNote");
    el("snsGuideImg").alt = t("snsGuideAlt");
    el("snsGuideLink").setAttribute("aria-label", t("snsGuideEnlarge"));
    el("snsAccount").setAttribute("aria-label", t("mastodonAccount"));
    el("snsUnlinkBtn").textContent = t("unlink");
    el("snsPassCopy").textContent = t("copyPassphrase");
    el("snsPass").setAttribute("aria-label", t("passphraseLabel"));
    el("jsonSummary").textContent = t("pastMemos");
    el("exportBtn").textContent = t("exportJson");
    el("copyJsonBtn").textContent = t("copyJson");
    el("importBtn").textContent = t("importJson");
    el("clearBtn").textContent =
      (typeof clearArmed !== "undefined" && clearArmed)
        ? t("clearConfirm") : t("clearRoom");
    el("pngOverlay").setAttribute("aria-label", t("roomImage"));
    el("pngNote").textContent = t("pngNoteFail");
    el("pngImg").alt = t("roomImage");
    el("pngShare").textContent = t("share");
    el("pngDownload").textContent = t("download");
    el("pngClose").textContent = t("close");
    el("roomSvg").setAttribute("aria-label", t("roomAria"));
    el("meisterPos").setAttribute("aria-label", t("meisterAria"));
    var toggle = el("langToggle");
    toggle.textContent = lang === "en" ? "Language　日本語" : "言語　English";
    var toggleLabel = lang === "en" ? "日本語に切り替え" : "Switch to English";
    toggle.setAttribute("aria-label", toggleLabel);
    toggle.title = toggleLabel;
  }
  applyLanguage();
  applyThemeVars();
  /* the hamburger opens the menu — SNS, JSON,
     settings and language all live in there; only the copy
     icon stays out. Choosing a setting applies and saves
     it at once and leaves the menu open, so colours and
     frequency can be tried in the room behind it. A tap
     elsewhere, or Escape, closes it. */
  (function wireMenu(){
    var btn = el("menuBtn"), panel = el("menuPanel");
    function setOpen(open){
      panel.hidden = !open;
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    }
    btn.addEventListener("click", function(){ setOpen(panel.hidden); });
    document.addEventListener("click", function(ev){
      if (!panel.hidden && !panel.contains(ev.target) &&
          !btn.contains(ev.target)) setOpen(false);
    });
    document.addEventListener("keydown", function(ev){
      if (ev.key === "Escape" && !panel.hidden){
        setOpen(false); btn.focus();
      }
    });
    el("freqOpts").addEventListener("click", function(ev){
      var opt = ev.target.closest ? ev.target.closest("[data-per]") : null;
      if (!opt) return;
      settings.perItem = parseInt(opt.getAttribute("data-per"), 10);
      saveSettings(); applyLanguage();
      if (typeof renderRoom === "function") renderRoom();
    });
    el("themeOpts").addEventListener("click", function(ev){
      var opt = ev.target.closest ? ev.target.closest("[data-theme]") : null;
      if (!opt) return;
      settings.theme = opt.getAttribute("data-theme");
      saveSettings(); applyLanguage(); applyThemeVars();
      if (typeof renderRoom === "function") renderRoom();
    });
  })();
  el("langToggle").addEventListener("click", function(){
    lang = lang === "en" ? "ja" : "en";
    try{ localStorage.setItem(LANG_KEY, lang); }catch(e){}
    applyLanguage();
    /* status lines from before the switch would stay in
       the old language, so they start over — except the
       clear warning and an in-progress sync, which are
       restated in the new language */
    el("status").textContent =
      (typeof clearArmed !== "undefined" && clearArmed)
        ? t("clearWarning") : "";
    el("snsStatus").textContent =
      (typeof snsBusy !== "undefined" && snsBusy && snsCheckingHandle)
        ? t("checking", snsCheckingHandle) : "";
    if (typeof refreshSnsUi === "function") refreshSnsUi();
    if (typeof snsBusy !== "undefined" && snsBusy){
      el("snsSyncBtn").textContent = t("importing");
      el("snsLeadAction").textContent = t("importing");
    }
    if (typeof renderRoom === "function") renderRoom();
  });


  var KINDS = {
    nature:   { label:"自然",     color:"#8fb69a" },
    food:     { label:"たべもの", color:"#d8ac84" },
    movement: { label:"動き",     color:"#93b8c9" },
    feelings: { label:"気持ち",   color:"#dcb3c2" },
    making:   { label:"つくる",   color:"#b8aec9" },
    other:    { label:"その他",   color:"#aebbb2" }
  };
  var PALETTES = {
    nature:["#8fb69a","#a8c8ae","#7fae9f","#bcd3ac","#93b79b"],
    food:["#d6a184","#dfb083","#e3c88f","#cf8b8b","#e2c0cc"],
    movement:["#93b8c9","#8aa8b2","#a9c9d8","#d6a184","#e3c88f"],
    feelings:["#d8aab9","#eccdd3","#efc6ae","#c9bcd8","#ecd9ae"],
    making:["#b3a6c6","#c98f7a","#8aa8b2","#dcb287","#93b79b"],
    other:["#ddd0b2","#bfd0c4","#e3c6cd","#ecd9ae","#b9ccd8"]
  };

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
     same word always brings the same thing, tinted by
     everything else in the group. Only a group where no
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


  /* ---------- dashboard ----------
     One picture at a time in place of the room, opened
     from the rounded pill in the upper right (see
     wireDashboard) — there is no dashboard row in the
     hamburger menu.
     Sentiment here is counted with an outside dictionary,
     not the room's own valence words: the Japanese
     Sentiment Polarity Dictionary ver.1.0 (Tohoku
     University, Inui-Okazaki Lab), verb and noun volumes
     together, words of two or more characters containing
     Japanese, embedded below exactly as distributed
     (pos 3801 words, neg 5592 words, space-separated).
     The noun volume was built using part of Hiroya
     Takamura's word sentiment polarity table as seed
     data; the source line under each polarity graph
     says so, and each graph carries its own source so
     none can be misread as covering the others. A memo is
     scanned left to right taking the longest dictionary
     word at each position, never overlapping, and a
     following negation (ない and its kin, as in the
     room's mood) flips that word's sign. Coverage — the
     share of memos where at least one polarity word
     matched — is always shown as ten dots, so the
     reach of the dictionary is never hidden. Nothing is stored: the
     panel recomputes from the memos each time it opens,
     and the JSON shape, records and room are untouched. */
  var POLARITY_POS = IR_DATA.POLARITY_POS;
  var POLARITY_NEG = IR_DATA.POLARITY_NEG;
  var polarityByFirst = null;
  function buildPolarity(){
    polarityByFirst = Object.create(null);
    function add(list, v){
      list.split(" ").forEach(function(word){
        if (!word) return;
        var key = normalizeMemoText(word);
        var first = key.charAt(0);
        if (!polarityByFirst[first]) polarityByFirst[first] = [];
        polarityByFirst[first].push({ w:word, key:key, v:v });
        /* an i-adjective also matches its く / かった forms
           (悲しくない, おいしかった), so the negation flip
           below can reach it; the word counted is still
           the dictionary's own */
        if (key.length >= 3 && key.charAt(key.length - 1) === "い"){
          var stem = key.slice(0, -1);
          polarityByFirst[first].push({ w:word, key:stem + "く", v:v });
          polarityByFirst[first].push({ w:word, key:stem + "かった", v:v });
        }
      });
    }
    add(POLARITY_POS, 1);
    add(POLARITY_NEG, -1);
    Object.keys(polarityByFirst).forEach(function(first){
      polarityByFirst[first].sort(function(a, b){
        return b.key.length - a.key.length;
      });
    });
  }
  var polarityCache = Object.create(null), polarityCacheSize = 0;
  function scanPolarity(text){
    var cacheKey = String(text);
    if (Object.prototype.hasOwnProperty.call(polarityCache, cacheKey))
      return polarityCache[cacheKey];
    if (!polarityByFirst) buildPolarity();
    var s = normalizeMemoText(cacheKey);
    var pos = 0, neg = 0;
    var i = 0;
    while (i < s.length){
      var candidates = polarityByFirst[s.charAt(i)];
      var hit = null;
      if (candidates){
        for (var j = 0; j < candidates.length; j++){
          if (s.substr(i, candidates[j].key.length) ===
              candidates[j].key){ hit = candidates[j]; break; }
        }
      }
      if (!hit){ i++; continue; }
      var v = hit.v;
      var after = s.slice(i + hit.key.length, i + hit.key.length + 8);
      if (/^(く|か|わ|ま|え|め|れ|では|じゃ|は|が|も|し)?(ない|なかった|ありません|ません|ぬ|ず)/.test(after))
        v = -v;
      if (v > 0) pos++; else neg++;
      i += hit.key.length;
    }
    var result = { pos:pos, neg:neg };
    if (polarityCacheSize > 4000){
      polarityCache = Object.create(null);
      polarityCacheSize = 0;
    }
    polarityCache[cacheKey] = result;
    polarityCacheSize++;
    return result;
  }
  function dashEscape(text){
    return String(text).replace(/[&<>"']/g, function(ch){
      return { "&":"&amp;", "<":"&lt;", ">":"&gt;",
               '"':"&quot;", "'":"&#39;" }[ch];
    });
  }
  /* a dashboard section heading with its i button: tapping
     the i opens a short note under the heading saying what
     the chart counts and how it is judged, so the numbers
     never have to speak for themselves. When the section
     is one of the three graphs, a copy icon sits at the
     right end of the heading too (copyView names the
     graph), copying that graph as a picture the same way
     the room is copied (see copyDashGraph); the empty
     states pass no copyView, as there is no graph yet */
  function dashCredit(key){
    return '<p class="dash-credit">' + dashEscape(t(key)) + "</p>";
  }
  function dashHead(id, title, info, copyView){
    return '<div class="dash-sec-head"><h3>' + dashEscape(title) +
      '</h3><button type="button" class="dash-info-btn"' +
      ' aria-expanded="false" aria-controls="dashInfo-' + id +
      '" aria-label="' + dashEscape(t("dashInfoLabel", title)) +
      '">i</button>' +
      (copyView
        ? '<button type="button" class="dash-copy-btn"' +
          ' data-dash-copy="' + copyView + '"' +
          ' aria-label="' + dashEscape(t("dashCopyLabel", title)) +
          '" title="' + dashEscape(t("copyImage")) + '">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"' +
          ' stroke-width="1.8" stroke-linecap="round"' +
          ' stroke-linejoin="round" aria-hidden="true">' +
          '<rect x="9" y="9" width="11" height="11" rx="2.5"/>' +
          '<path d="M5 15H4.5A2.5 2.5 0 0 1 2 12.5v-8' +
          'A2.5 2.5 0 0 1 4.5 2h8A2.5 2.5 0 0 1 15 4.5V5"/></svg></button>'
        : "") +
      '</div>' +
      '<p class="dash-info" id="dashInfo-' + id + '" hidden>' +
      dashEscape(info) + "</p>";
  }
  /* ---------- the dashboard pictures ----------
     Three flat-colour pictures over one shared time axis,
     in the room's own language of colour faces with no
     main outline, instead of bar charts:
       1. a wave whose height is posts per day (the
          posting bursts) and whose colour is the tone
          difference — neutral grey where the difference is
          small, strengthening to orange where positive
          words ran ahead and blue where negative ones did,
          in proportion to the difference — with each day's
          actual count
          as a small dot, and the coverage as ten dots;
       2. a star field of posting times, one dot per memo,
          date across and time of day down, the night and
          early-morning hours as a pale band at the top and
          the shape of the counts by hour as a hill at the
          right edge;
       3. a flowing stream of kinds, each band's thickness
          that period's share, with the overall shares
          underneath.
     The period buttons above the pictures choose the
     window for all three at once — the latest week,
     month or three months, ending on the newest memo's
     day, one week by default. Switching periods
     morphs the pictures: each shape is sampled on a fixed
     grid across the plot, so the wave, the tone colours,
     the stream bands and the hour hill can be interpolated
     point by point whatever the bucket count, and the
     dots slide to their new places, fading out as they
     leave the window and in as they enter it, with a
     slight overshoot so the change stretches a little
     before it settles. Tapping a period in any picture
     puts that period's numbers in the line under it, so
     the text stays minimal until it is asked for. Memos
     before the window still count in the overall shares
     and the coverage. Nothing is stored: this recomputes
     from the memos each time the sheet opens, the chosen
     period lives only in memory, and memo text is never
     shown. */
  function dashR(n){ return Math.round(n * 10) / 10; }
  function dashFmtDate(d){
    return d.getFullYear() + "/" + (d.getMonth() + 1) + "/" +
      d.getDate();
  }
  function dashFmtShort(d){
    return (d.getMonth() + 1) + "/" + d.getDate();
  }
  function dashMix(a, b, t){
    var out = "#";
    for (var i = 1; i < 7; i += 2){
      var va = parseInt(a.substr(i, 2), 16);
      var vb = parseInt(b.substr(i, 2), 16);
      var v = Math.round(va + (vb - va) * t).toString(16);
      out += v.length === 1 ? "0" + v : v;
    }
    return out;
  }
  /* tone colour, by the size of the difference itself
     (pos and neg are smoothed counts per day): a small
     difference stays near the neutral grey however many
     words matched — 11 positive against 11 negative is
     grey, not warm — and the colour strengthens in
     proportion to the difference, orange where positive
     runs ahead and blue where negative does, reaching
     full strength at a difference of eight words a day.
     The palest grey is kept apart for stretches where no
     word matched at all, which is not the same as neutral */
  function dashToneColor(pos, neg){
    if (!pos && !neg) return "#d3dbdd";
    var diff = pos - neg;
    var strength = Math.min(1, Math.abs(diff) / 8);
    if (diff >= 0)
      return dashMix("#b7bfc1", "#de8433", strength);
    return dashMix("#b7bfc1", "#477fb5", strength);
  }
  /* a smooth curve through points (Catmull-Rom as cubic
     Beziers), as a path fragment starting with M or L */
  function dashCurve(pts, move){
    if (!pts.length) return "";
    var d = (move ? "M" : "L") + dashR(pts[0][0]) + " " +
      dashR(pts[0][1]);
    for (var i = 0; i < pts.length - 1; i++){
      var p0 = pts[Math.max(0, i - 1)], p1 = pts[i],
          p2 = pts[i + 1],
          p3 = pts[Math.min(pts.length - 1, i + 2)];
      var loY = Math.min(p1[1], p2[1]), hiY = Math.max(p1[1], p2[1]);
      var loX = Math.min(p1[0], p2[0]), hiX = Math.max(p1[0], p2[0]);
      function clamp(v, lo, hi){ return Math.max(lo, Math.min(hi, v)); }
      d += "C" + dashR(clamp(p1[0] + (p2[0] - p0[0]) / 6, loX, hiX)) +
        " " + dashR(clamp(p1[1] + (p2[1] - p0[1]) / 6, loY, hiY)) +
        " " + dashR(clamp(p2[0] - (p3[0] - p1[0]) / 6, loX, hiX)) +
        " " + dashR(clamp(p2[1] - (p3[1] - p1[1]) / 6, loY, hiY)) +
        " " + dashR(p2[0]) + " " + dashR(p2[1]);
    }
    return d;
  }
  /* [1,2,1] smoothing into the neighbouring periods */
  function dashSmooth(vals){
    return vals.map(function(v, i){
      var sum = 0, w = 0;
      [-1, 0, 1].forEach(function(o){
        var j = i + o;
        if (j < 0 || j >= vals.length) return;
        var ww = o === 0 ? 2 : 1;
        sum += vals[j] * ww; w += ww;
      });
      return sum / w;
    });
  }
  function dashTapRect(x, y, w, h, target, text){
    return '<rect class="dash-tap" x="' + dashR(x) + '" y="' + y +
      '" width="' + dashR(w) + '" height="' + h +
      '" fill="#ffffff" opacity="0" data-readout-target="' +
      target + '" data-readout="' + dashEscape(text) + '"/>';
  }
  /* shared plot geometry; the morph samples every shape
     on DASH_GRID segments across the plot so shapes from
     different windows line up point for point */
  var DASH_W = 480, DASH_X0 = 8, DASH_X1 = 472, DASH_GRID = 56;
  var DASH_WAVE_BASE = 138, DASH_WAVE_TOP = 16;
  var DASH_STAR_X0 = 32, DASH_STAR_X1 = 418;
  var DASH_STAR_TOP = 14, DASH_STAR_BOT = 182;
  var DASH_STREAM_CENTER = 76, DASH_STREAM_HALF = 58;
  var dashCurrentModel = null, dashAnimState = null;
  function syncDashPeriodButtons(){
    var wrap = el("dashPeriod");
    if (!wrap) return;
    wrap.setAttribute("aria-label", t("dashPeriod"));
    el("dashPeriodLabel").textContent = t("dashPeriod");
    Array.prototype.forEach.call(
      el("dashPeriodOpts").querySelectorAll("[data-days]"),
      function(btn){
        var days = parseInt(btn.getAttribute("data-days"), 10);
        btn.textContent = t("dashPeriod" + days);
        btn.setAttribute("aria-pressed",
          days === dashPeriodDays ? "true" : "false");
      });
  }
  /* everything one window of the pictures needs, computed
     from the dated memos; the window ends on the newest
     memo's day and runs periodDays back from there */
  function dashWindowModel(dated, periodDays, total, kindCounts){
    var DAY = 86400000;
    function midnight(d){
      return new Date(d.getFullYear(), d.getMonth(), d.getDate());
    }
    var lastDay = midnight(dated[dated.length - 1].d);
    var windowStart = new Date(lastDay.getTime() -
      (periodDays - 1) * DAY);
    var spanDays = periodDays;
    var bucketDays = Math.max(1, Math.ceil(spanDays / 56));
    var nB = Math.ceil(spanDays / bucketDays);
    var buckets = [];
    for (var bi = 0; bi < nB; bi++){
      var bk = { count:0, pos:0, neg:0, night:0, kinds:{} };
      KIND_ORDER.forEach(function(k){ bk.kinds[k] = 0; });
      buckets.push(bk);
    }
    var shown = dated.filter(function(e){
      return e.d >= windowStart;
    });
    var daily = {}, peakDay = null, peakCount = 0;
    var hourCounts = [], originTotals =
      { mastodon:0, manual:0, unknown:0 }, nightTotal = 0;
    var shownKindCounts = {};
    KIND_ORDER.forEach(function(k){ shownKindCounts[k] = 0; });
    for (var hi = 0; hi < 24; hi++) hourCounts.push(0);
    shown.forEach(function(e){
      var day = midnight(e.d);
      var dayIdx = Math.round((day - windowStart) / DAY);
      var idx = Math.min(nB - 1, Math.floor(dayIdx / bucketDays));
      var b = buckets[idx];
      b.count++; b.pos += e.pos; b.neg += e.neg;
      addMemoKindShares(b.kinds, e.m);
      addMemoKindShares(shownKindCounts, e.m);
      if (e.d.getHours() < 6){ b.night++; nightTotal++; }
      hourCounts[e.d.getHours()]++;
      originTotals[e.origin]++;
      var key = day.getFullYear() + "-" + day.getMonth() + "-" +
        day.getDate();
      if (!daily[key]) daily[key] = { date:day, count:0 };
      daily[key].count++;
      if (daily[key].count > peakCount){
        peakCount = daily[key].count;
        peakDay = day;
      }
    });
    var perDay = buckets.map(function(b, i){
      var days = Math.min(bucketDays, spanDays - i * bucketDays);
      return b.count / Math.max(1, days);
    });
    var smoothPerDay = dashSmooth(perDay);
    var smoothPos = dashSmooth(buckets.map(function(b){
      return b.pos;
    }));
    var smoothNeg = dashSmooth(buckets.map(function(b){
      return b.neg;
    }));
    var maxSmooth = Math.max.apply(null, smoothPerDay.concat([.01]));
    var smoothKinds = {};
    KIND_ORDER.forEach(function(k){
      smoothKinds[k] = dashSmooth(buckets.map(function(b){
        return b.kinds[k];
      }));
    });
    var bandEdges = buckets.map(function(b, i){
      var sum = 0;
      KIND_ORDER.forEach(function(k){ sum += smoothKinds[k][i]; });
      var edges = [DASH_STREAM_CENTER - DASH_STREAM_HALF], acc = 0;
      KIND_ORDER.forEach(function(k){
        var share = sum > 0 ? smoothKinds[k][i] / sum
          : kindCounts[k] / total;
        acc += share;
        edges.push(DASH_STREAM_CENTER - DASH_STREAM_HALF +
          acc * DASH_STREAM_HALF * 2);
      });
      return edges;
    });
    var edgeCols = KIND_ORDER.map(function(k, ki){
      return bandEdges.map(function(edges){ return edges[ki]; });
    });
    edgeCols.push(bandEdges.map(function(edges){
      return edges[KIND_ORDER.length];
    }));
    return {
      periodDays:periodDays, windowStart:windowStart,
      lastDay:lastDay, spanDays:spanDays, bucketDays:bucketDays,
      nB:nB, buckets:buckets, shown:shown, daily:daily,
      peakDay:peakDay, peakCount:peakCount,
      hourCounts:hourCounts, originTotals:originTotals,
      nightTotal:nightTotal, shownKindCounts:shownKindCounts,
      perDay:perDay, smoothPerDay:smoothPerDay,
      smoothPos:smoothPos, smoothNeg:smoothNeg,
      scaleMax:maxSmooth * 1.55, smoothKinds:smoothKinds,
      bandEdges:bandEdges, edgeCols:edgeCols,
      emptyVals:buckets.map(function(b){ return b.count ? 0 : 1; }),
      dotR:shown.length > 900 ? 1.6 : shown.length > 350 ? 2 : 2.6
    };
  }
  function dashBucketLabel(m, i){
    var DAY = 86400000;
    var start = new Date(m.windowStart.getTime() +
      i * m.bucketDays * DAY);
    var end = new Date(Math.min(m.lastDay.getTime(),
      start.getTime() + (m.bucketDays - 1) * DAY));
    return m.bucketDays === 1 ? dashFmtDate(start)
      : dashFmtShort(start) + "–" + dashFmtShort(end);
  }
  function dashBucketLeft(m, i){
    return DASH_X0 + i / m.nB * (DASH_X1 - DASH_X0);
  }
  /* a per-bucket series read at a position u across the
     plot (0 at the left edge, 1 at the right), linearly
     between bucket centres and flat past the end ones */
  function dashSample(vals, nB, u){
    var x = u * nB - .5;
    if (x <= 0) return vals[0];
    if (x >= nB - 1) return vals[nB - 1];
    var i = Math.floor(x), f = x - i;
    return vals[i] * (1 - f) + vals[i + 1] * f;
  }
  function dashWaveY(m, v){
    return DASH_WAVE_BASE -
      Math.sqrt(Math.max(0, v) / m.scaleMax) *
      (DASH_WAVE_BASE - DASH_WAVE_TOP);
  }
  function dashGridPts(yAt){
    var pts = [];
    for (var i = 0; i <= DASH_GRID; i++){
      var u = i / DASH_GRID;
      pts.push([DASH_X0 + u * (DASH_X1 - DASH_X0), yAt(u)]);
    }
    return pts;
  }
  function dashWavePts(m){
    return dashGridPts(function(u){
      return dashWaveY(m, dashSample(m.smoothPerDay, m.nB, u));
    });
  }
  function dashToneRGB(m, u){
    /* per day, so the three-month window (two-day
       buckets) colours on the same scale as the others */
    var hex = dashToneColor(
      dashSample(m.smoothPos, m.nB, u) / m.bucketDays,
      dashSample(m.smoothNeg, m.nB, u) / m.bucketDays);
    return [parseInt(hex.substr(1, 2), 16),
      parseInt(hex.substr(3, 2), 16),
      parseInt(hex.substr(5, 2), 16)];
  }
  function dashBandPts(m, ki){
    var top = dashGridPts(function(u){
      return dashSample(m.edgeCols[ki], m.nB, u);
    });
    var bot = dashGridPts(function(u){
      return dashSample(m.edgeCols[ki + 1], m.nB, u);
    });
    return top.concat(bot.reverse());
  }
  function dashStarY(hours){
    return DASH_STAR_TOP + hours / 24 *
      (DASH_STAR_BOT - DASH_STAR_TOP);
  }
  function dashHillPts(m){
    var hourSmooth = m.hourCounts.map(function(v, i){
      return (m.hourCounts[(i + 23) % 24] + v * 2 +
        m.hourCounts[(i + 1) % 24]) / 4;
    });
    var maxHour = Math.max.apply(null, hourSmooth.concat([.01]));
    return hourSmooth.map(function(v, hr){
      return [426 + v / maxHour * 40, dashStarY(hr + .5)];
    });
  }
  /* a day's dot in one window: [cx, cy, r, opacity]; a day
     outside the window sits just past the edge it left by,
     faded out, so the morph carries it in or out */
  function dashDailyGeom(m, date){
    var DAY = 86400000;
    var key = date.getFullYear() + "-" + date.getMonth() + "-" +
      date.getDate();
    var entry = m.daily[key];
    var dayIdx = Math.round((date - m.windowStart) / DAY);
    var x = DASH_X0 + (dayIdx + .5) / m.spanDays *
      (DASH_X1 - DASH_X0);
    x = Math.max(DASH_X0 - 24, Math.min(DASH_X1 + 24, x));
    if (!entry) return [x, DASH_WAVE_BASE - 4, 1.8, 0];
    var isPeak = entry.count === m.peakCount;
    return [x, Math.max(9, dashWaveY(m, entry.count)),
      isPeak ? 3.4 : 1.8, isPeak ? .85 : .32];
  }
  function dashStarGeom(m, e){
    var DAY = 86400000;
    var spanMs = (m.lastDay.getTime() + DAY) -
      m.windowStart.getTime();
    var x = DASH_STAR_X0 + (e.d - m.windowStart) / spanMs *
      (DASH_STAR_X1 - DASH_STAR_X0);
    x = Math.max(DASH_STAR_X0 - 26,
      Math.min(DASH_STAR_X1 + 26, x));
    var inside = e.d >= m.windowStart &&
      e.d.getTime() < m.lastDay.getTime() + DAY;
    var main = e.origin === "mastodon";
    return [x, dashStarY(e.d.getHours() + e.d.getMinutes() / 60),
      m.dotR * (main ? 1.18 : .82),
      inside ? (main ? .96 : e.origin === "manual" ? .55 : .42) : 0];
  }
  function dashRGB(rgb){
    return "rgb(" + Math.round(rgb[0]) + "," +
      Math.round(rgb[1]) + "," + Math.round(rgb[2]) + ")";
  }
  function dashWavePathD(pts){
    return dashCurve(pts, true) + "L" + DASH_X1 + " " +
      DASH_WAVE_BASE + "L" + DASH_X0 + " " + DASH_WAVE_BASE + "Z";
  }
  function dashClosedPathD(pts){
    return dashCurve(pts, true) + "Z";
  }
  function dashHillPathD(pts){
    return "M426 " + DASH_STAR_TOP + dashCurve(pts, false) +
      "L426 " + DASH_STAR_BOT + "Z";
  }
  function dashCircleAttrs(v){
    return 'cx="' + dashR(v[0]) + '" cy="' + dashR(v[1]) +
      '" r="' + dashR(Math.max(0, v[2])) + '" opacity="' +
      dashR(Math.max(0, Math.min(1, v[3]))) + '"';
  }
  /* how one morphing value travels: point lists, colours
     and dot geometry ride the eased progress (which
     overshoots a little at the end); axis labels name
     the new period from the first frame — like the
     heading, legend and readout, which update at once —
     and only their opacity travels (the middle label
     fading in or out), so the axis never lags a period
     behind the button that was tapped */
  function dashInterpValue(type, from, to, e, t){
    if (type === "text"){
      return {
        text:to.text,
        opacity:Math.max(0, Math.min(1,
          from.opacity + (to.opacity - from.opacity) * t))
      };
    }
    if (type === "path")
      return from.map(function(p, i){
        return [p[0] + (to[i][0] - p[0]) * e,
          p[1] + (to[i][1] - p[1]) * e];
      });
    return from.map(function(v, i){ return v + (to[i] - v) * e; });
  }
  function cancelDashAnim(){
    if (dashAnimState){
      if (dashAnimState.raf)
        cancelAnimationFrame(dashAnimState.raf);
      if (dashAnimState.timer)
        clearTimeout(dashAnimState.timer);
    }
    dashAnimState = null;
  }
  /* where the running morph has got to, by item key, so a
     second period tap mid-flight starts from the shapes
     as they stand instead of snapping back */
  function dashAnimSnapshot(){
    if (!dashAnimState) return null;
    var state = dashAnimState, map = {};
    state.items.forEach(function(it){
      map[it.key] = dashInterpValue(it.type, it.from, it.to,
        state.e, state.t);
    });
    return map;
  }
  function startDashAnim(items){
    if (!items.length) return;
    /* the markup is drawn at the morph's starting values,
       so skipping the morph must still land on the final
       ones — with reduced motion the pictures used to
       stay drawn for the previous period while the
       heading and counts already showed the new one */
    if (window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches){
      items.forEach(function(it){
        if (it.el) it.apply(it.el, it.to);
      });
      return;
    }
    var state = { items:items, t:0, e:0, raf:0, timer:0 };
    dashAnimState = state;
    function applyAll(){
      items.forEach(function(it){
        if (it.el) it.apply(it.el,
          dashInterpValue(it.type, it.from, it.to, state.e, state.t));
      });
    }
    applyAll();
    var start = null, dur = 780;
    function frame(ts){
      if (dashAnimState !== state) return;
      if (start === null) start = ts;
      var t = Math.min(1, (ts - start) / dur);
      /* ease-out with a slight overshoot: the pictures
         stretch a touch past their new shape, then settle */
      var s = 1.2, q = t - 1;
      state.t = t;
      state.e = 1 + (s + 1) * q * q * q + s * q * q;
      applyAll();
      if (t < 1) state.raf = requestAnimationFrame(frame);
      else {
        clearTimeout(state.timer);
        dashAnimState = null;
      }
    }
    state.raf = requestAnimationFrame(frame);
    /* a morph whose frames stop arriving (the tab hidden
       mid-switch, a stalled frame) must not leave the
       pictures drawn for the old period: settle on the
       final values by timer as well */
    state.timer = setTimeout(function(){
      if (dashAnimState !== state) return;
      state.t = 1;
      state.e = 1;
      applyAll();
      dashAnimState = null;
    }, dur + 350);
  }
  function renderDashboard(animate){
    var body = el("dashBody");
    var total = (typeof memos !== "undefined" && memos)
      ? memos.length : 0;
    if (!total){
      cancelDashAnim();
      dashCurrentModel = null;
      el("dashPeriod").hidden = true;
      var emptyHead = {
        wave:["wave", t("dashWave"), t("dashWaveInfo")],
        star:["hours", t("dashHours"), t("dashHoursInfo")],
        stream:["genre", t("dashGenre"), t("dashGenreInfo")]
      }[dashView];
      body.innerHTML = '<div class="dash-sec">' +
        dashHead(emptyHead[0], emptyHead[1], emptyHead[2]) +
        '<p class="dash-empty">' +
        dashEscape(t("dashEmpty")) + "</p></div>";
      return;
    }
    var kindCounts = {}, covered = 0, dated = [];
    KIND_ORDER.forEach(function(k){ kindCounts[k] = 0; });
    memos.forEach(function(m){
      addMemoKindShares(kindCounts, m);
      var scan = scanPolarity(m.text);
      if (scan.pos + scan.neg > 0) covered++;
      var d = new Date(m.date);
      if (!isNaN(d.getTime()))
        dated.push({ d:d, m:m, pos:scan.pos, neg:scan.neg,
                     origin:memoOrigin(m), idx:dated.length });
    });
    /* overall kind shares, kept under the stream */
    var genreLegend = '<div class="genre-legend">';
    KIND_ORDER.forEach(function(k){
      genreLegend += '<div class="genre-row">' +
        '<span class="genre-dot" style="background:' +
        KINDS[k].color + '"></span><span class="g-name">' +
        dashEscape(STR[lang].kindNames[k]) +
        '</span><span class="g-pct">' +
        (kindCounts[k] / total * 100).toFixed(1) +
        '%</span><span class="g-n">' +
        (Math.round(kindCounts[k] * 10) / 10) + "</span></div>";
    });
    genreLegend += "</div>";
    /* coverage as ten dots, always shown */
    var covPct = covered / total * 100;
    var covDots = "";
    for (var ci = 0; ci < 10; ci++)
      covDots += '<span class="cov-dot' +
        (ci < Math.round(covPct / 10) ? " on" : "") + '"></span>';
    var coverageLine = '<div class="cov-line">' +
      '<span class="cov-name">' + dashEscape(t("dashCoverage")) +
      '</span><span class="cov-dots" aria-hidden="true">' + covDots +
      "</span><b>" + covPct.toFixed(1) +
      '%</b><button type="button" class="dash-info-btn"' +
      ' aria-expanded="false" aria-controls="dashInfo-coverage"' +
      ' aria-label="' +
      dashEscape(t("dashInfoLabel", t("dashCoverage"))) +
      '">i</button><span class="cov-note-text">' +
      dashEscape(t("dashCoverageNote", covered, total)) +
      "</span></div>" +
      '<p class="dash-info" id="dashInfo-coverage" hidden>' +
      dashEscape(t("dashCoverageInfo")) + "</p>";
    if (!dated.length){
      cancelDashAnim();
      dashCurrentModel = null;
      el("dashPeriod").hidden = true;
      body.innerHTML = '<div class="dash-sec">' +
        dashHead("genre", t("dashGenre"), t("dashGenreInfo")) +
        genreLegend + coverageLine +
        dashCredit("dashGenreCredit") + "</div>";
      return;
    }
    dated.sort(function(a, b){ return a.d - b.d; });
    var m = dashWindowModel(dated, dashPeriodDays, total, kindCounts);
    /* the window the pictures morph from: the one on
       screen, when this render is a period switch */
    var fromModel = (animate && dashCurrentModel &&
      dashCurrentModel.periodDays !== m.periodDays)
      ? dashCurrentModel : null;
    var snapshot = animate ? dashAnimSnapshot() : null;
    cancelDashAnim();
    var fm = fromModel || m;
    el("dashPeriod").hidden = false;
    syncDashPeriodButtons();
    /* an i note left open stays open across the switch */
    var openInfo = [];
    if (animate)
      Array.prototype.forEach.call(
        body.querySelectorAll(".dash-info:not([hidden])"),
        function(note){ openInfo.push(note.id); });
    /* every morphing element is tagged in the markup and
       registered here in the same order, with the value it
       starts from (returned, for the initial attributes)
       and the value it travels to */
    var animItems = [];
    function anim(key, type, from, to, apply){
      if (snapshot &&
          Object.prototype.hasOwnProperty.call(snapshot, key))
        from = snapshot[key];
      animItems.push({ key:key, type:type, from:from, to:to,
        apply:apply, el:null });
      return from;
    }
    function applyWavePath(elm, pts){
      elm.setAttribute("d", dashWavePathD(pts));
    }
    function applyClosedPath(elm, pts){
      elm.setAttribute("d", dashClosedPathD(pts));
    }
    function applyHillPath(elm, pts){
      elm.setAttribute("d", dashHillPathD(pts));
    }
    function applyFill(elm, rgb){
      elm.setAttribute("fill", dashRGB(rgb));
    }
    function applyCircle(elm, v){
      elm.setAttribute("cx", dashR(v[0]));
      elm.setAttribute("cy", dashR(v[1]));
      elm.setAttribute("r", dashR(Math.max(0, v[2])));
      elm.setAttribute("opacity",
        dashR(Math.max(0, Math.min(1, v[3]))));
    }
    function applyOpacity(elm, v){
      elm.setAttribute("opacity",
        dashR(Math.max(0, Math.min(1, v[0]))));
    }
    function applyText(elm, v){
      elm.textContent = v.text;
      elm.setAttribute("opacity", dashR(v.opacity));
    }
    function axisLabels(key, x0, x1, y, fill){
      function midDate(model){
        return new Date((model.windowStart.getTime() +
          model.lastDay.getTime()) / 2);
      }
      var specs = [
        ["start", x0, "start", fm.windowStart, m.windowStart, 1, 1],
        ["mid", (x0 + x1) / 2, "middle", midDate(fm), midDate(m),
          fm.spanDays > 60 ? 1 : 0, m.spanDays > 60 ? 1 : 0],
        ["end", x1, "end", fm.lastDay, m.lastDay, 1, 1]
      ];
      var h = "";
      specs.forEach(function(spec){
        var from = anim(key + ":" + spec[0], "text",
          { text:dashFmtDate(spec[3]), opacity:spec[5] },
          { text:dashFmtDate(spec[4]), opacity:spec[6] },
          applyText);
        h += '<text data-dash-anim x="' + dashR(spec[1]) +
          '" y="' + y + '" font-size="11.5" text-anchor="' +
          spec[2] + '" fill="' + fill + '" opacity="' +
          dashR(from.opacity) + '">' + dashEscape(from.text) +
          "</text>";
      });
      return h;
    }
    var plotW = DASH_X1 - DASH_X0;
    var html = '<p class="dash-summary">' + dashEscape(
      t("dashSummary", total,
        dashFmtDate(m.windowStart) + "–" + dashFmtDate(m.lastDay),
        m.shown.length)) + "</p>";

    var lastB = m.buckets[m.nB - 1];
    /* ---- 1. the wave: height is posts per day, colour
       is the tone, dots are each day's actual count ---- */
    if (dashView === "wave"){
    var waveFrom = anim("wave", "path", dashWavePts(fm),
      dashWavePts(m), applyWavePath);
    var waveSvg = '<svg class="dash-svg" viewBox="0 0 ' + DASH_W +
      ' 168" role="img" aria-label="' +
      dashEscape(t("dashWave")) + '">' +
      '<defs><clipPath id="dashWaveClip"><path data-dash-anim d="' +
      dashWavePathD(waveFrom) +
      '"/></clipPath></defs><g clip-path="url(#dashWaveClip)">';
    for (var si = 0; si < DASH_GRID; si++){
      var su = (si + .5) / DASH_GRID;
      var toneFrom = anim("tone:" + si, "fill",
        dashToneRGB(fm, su), dashToneRGB(m, su), applyFill);
      waveSvg += '<rect data-dash-anim shape-rendering="crispEdges" x="' +
        dashR(DASH_X0 + si / DASH_GRID * plotW) + '" y="0"' +
        ' width="' + dashR(DASH_X0 + (si + 1) / DASH_GRID * plotW -
          dashR(DASH_X0 + si / DASH_GRID * plotW)) + '" height="' +
        DASH_WAVE_BASE + '" fill="' + dashRGB(toneFrom) + '"/>';
    }
    waveSvg += "</g>";
    var dayDates = {}, dayKeys = [];
    [fm, m].forEach(function(model){
      Object.keys(model.daily).forEach(function(key){
        if (!dayDates[key]){
          dayDates[key] = model.daily[key].date;
          dayKeys.push(key);
        }
      });
    });
    dayKeys.sort(function(a, b){ return dayDates[a] - dayDates[b]; });
    dayKeys.forEach(function(key){
      var date = dayDates[key];
      var from = anim("daily:" + key, "circle",
        dashDailyGeom(fm, date), dashDailyGeom(m, date),
        applyCircle);
      waveSvg += '<circle data-dash-anim ' + dashCircleAttrs(from) +
        ' fill="#4e6b7a"/>';
    });
    waveSvg += axisLabels("waveLabel", DASH_X0, DASH_X1, 160,
      "#8494a0");
    m.buckets.forEach(function(b, i){
      waveSvg += dashTapRect(dashBucketLeft(m, i), 0,
        plotW / m.nB, DASH_WAVE_BASE, "dashWaveReadout",
        t("dashWaveReadout", dashBucketLabel(m, i),
          dashR(m.perDay[i]), b.count, b.pos, b.neg));
    });
    waveSvg += "</svg>";
    html += '<div class="dash-sec">' +
      dashHead("wave", t("dashWave"), t("dashWaveInfo"), "wave") +
      '<div class="dash-panel dash-panel-wave">' + waveSvg +
      '<p class="dash-readout" id="dashWaveReadout" ' +
      'aria-live="polite">' + dashEscape(
        t("dashPeak", dashFmtDate(m.peakDay), m.peakCount) + " ・ " +
        t("dashWaveReadout", dashBucketLabel(m, m.nB - 1),
          dashR(m.perDay[m.nB - 1]), lastB.count, lastB.pos,
          lastB.neg)) + "</p>" +
      '<div class="dash-legend dash-tone-legend">' +
      '<span class="dash-tone-bar" aria-hidden="true"></span>' +
      '<span class="dash-tone-labels"><span>' +
      dashEscape(t("dashNegMore")) + "</span><span>" +
      dashEscape(t("dashToneNeutral")) + "</span><span>" +
      dashEscape(t("dashPosMore")) + "</span></span>" +
      '<span class="dash-legend-item"><span class="dash-dot" ' +
      'style="background:#d3dbdd"></span>' +
      dashEscape(t("dashNoWords")) + "</span></div>" +
      coverageLine + "</div>" +
      dashCredit("dashPolarityCredit") +
      dashCredit("dashHoursCredit") + "</div>";

    }
    /* ---- 2. the star field: one dot per memo, date
       across, time of day down ---- */
    if (dashView === "star"){
    var starSvg = '<svg class="dash-svg" viewBox="0 0 ' + DASH_W +
      ' 212" role="img" aria-label="' +
      dashEscape(t("dashHours")) + '">' +
      '<defs><clipPath id="dashStarClip"><rect x="' + DASH_STAR_X0 +
      '" y="' + DASH_STAR_TOP + '" width="' +
      (DASH_STAR_X1 - DASH_STAR_X0) + '" height="' +
      (DASH_STAR_BOT - DASH_STAR_TOP) + '"/></clipPath></defs>' +
      '<rect x="' + DASH_STAR_X0 + '" y="' + DASH_STAR_TOP +
      '" width="' + (DASH_STAR_X1 - DASH_STAR_X0) + '" height="' +
      dashR(dashStarY(6) - DASH_STAR_TOP) +
      '" fill="#ffffff" opacity=".13" rx="6"/>' +
      '<text x="' + (DASH_STAR_X0 + 7) + '" y="' +
      (DASH_STAR_TOP + 14) +
      '" font-size="11.5" fill="#cdd6ee">' +
      dashEscape(t("dashNightBand")) + "</text>";
    [0, 6, 12, 18, 24].forEach(function(hr){
      starSvg += '<line x1="' + DASH_STAR_X0 + '" y1="' +
        dashR(dashStarY(hr)) +
        '" x2="' + DASH_STAR_X1 + '" y2="' + dashR(dashStarY(hr)) +
        '" stroke="#ffffff" stroke-width="1" opacity=".09"/>' +
        '<text x="' + (DASH_STAR_X0 - 6) + '" y="' +
        dashR(dashStarY(hr) + 3.5) + '" font-size="11" ' +
        'text-anchor="end" fill="#93a3c4">' + hr + "</text>";
    });
    /* the shape of the counts by hour, as a hill at the
       right edge (smoothed round the clock) */
    var hillFrom = anim("hill", "path", dashHillPts(fm),
      dashHillPts(m), applyHillPath);
    starSvg += '<path data-dash-anim d="' + dashHillPathD(hillFrom) +
      '" fill="#8fa3cc" opacity=".5"/>';
    /* Mastodon is the main stream of posts, so its dots
       are the yellow stars; by-hand and unknown memos
       stay in muted blue-greys behind them */
    var originColors = { mastodon:"#ffd23f", manual:"#93a7c9",
                         unknown:"#77839a" };
    starSvg += '<g clip-path="url(#dashStarClip)">';
    dated.forEach(function(e){
      var fromG = dashStarGeom(fm, e), toG = dashStarGeom(m, e);
      if (!fromG[3] && !toG[3]) return;
      var from = anim("star:" + e.idx, "circle", fromG, toG,
        applyCircle);
      starSvg += '<circle data-dash-anim ' + dashCircleAttrs(from) +
        ' fill="' + originColors[e.origin] + '"/>';
    });
    starSvg += "</g>";
    starSvg += axisLabels("starLabel", DASH_STAR_X0, DASH_STAR_X1,
      204, "#93a3c4");
    m.buckets.forEach(function(b, i){
      starSvg += dashTapRect(
        DASH_STAR_X0 + i / m.nB * (DASH_STAR_X1 - DASH_STAR_X0), 0,
        (DASH_STAR_X1 - DASH_STAR_X0) / m.nB, DASH_STAR_BOT,
        "dashStarReadout",
        t("dashStarReadout", dashBucketLabel(m, i), b.night,
          b.count));
    });
    starSvg += "</svg>";
    var originLabels = {
      mastodon:t("dashOriginMastodon"),
      manual:t("dashOriginManual"),
      unknown:t("dashOriginUnknown")
    };
    var starLegend = '<div class="dash-legend">';
    ["mastodon", "manual", "unknown"].forEach(function(origin){
      if (origin === "unknown" && !m.originTotals.unknown) return;
      starLegend += '<span class="dash-legend-item">' +
        '<span class="dash-dot" style="background:' +
        originColors[origin] + '"></span>' +
        dashEscape(originLabels[origin]) + " " +
        m.originTotals[origin] + "</span>";
    });
    starLegend += "</div>";
    html += '<div class="dash-sec">' +
      dashHead("hours", t("dashHours"), t("dashHoursInfo"), "star") +
      '<div class="dash-panel dash-panel-star">' + starSvg +
      '<p class="dash-readout" id="dashStarReadout" ' +
      'aria-live="polite">' + dashEscape(
        t("dashStarReadout",
          dashFmtDate(m.windowStart) + "–" + dashFmtDate(m.lastDay),
          m.nightTotal, m.shown.length) + " ・ " +
        t("dashStarReadout", dashBucketLabel(m, m.nB - 1),
          lastB.night, lastB.count)) + "</p>" + starLegend +
      "</div>" + dashCredit("dashHoursCredit") + "</div>";

    }
    /* ---- 3. the stream of kinds ---- */
    if (dashView === "stream"){
    var streamSvg = '<svg class="dash-svg" viewBox="0 0 ' + DASH_W +
      ' 168" role="img" aria-label="' +
      dashEscape(t("dashGenre")) + '">';
    KIND_ORDER.forEach(function(k, ki){
      var from = anim("band:" + k, "path", dashBandPts(fm, ki),
        dashBandPts(m, ki), applyClosedPath);
      streamSvg += '<path data-dash-anim d="' +
        dashClosedPathD(from) + '" fill="' + KINDS[k].color + '"/>';
    });
    /* quiet stretches wash out */
    for (var wi = 0; wi < DASH_GRID; wi++){
      var wu = (wi + .5) / DASH_GRID;
      var washFrom = anim("wash:" + wi, "opacity",
        [dashSample(fm.emptyVals, fm.nB, wu) * .55],
        [dashSample(m.emptyVals, m.nB, wu) * .55], applyOpacity);
      streamSvg += '<rect data-dash-anim shape-rendering="crispEdges" x="' +
        dashR(DASH_X0 + wi / DASH_GRID * plotW) + '" y="' +
        (DASH_STREAM_CENTER - DASH_STREAM_HALF) + '" width="' +
        dashR(DASH_X0 + (wi + 1) / DASH_GRID * plotW -
          dashR(DASH_X0 + wi / DASH_GRID * plotW)) + '" height="' +
        (DASH_STREAM_HALF * 2) + '" fill="#faf5ec" opacity="' +
        dashR(washFrom[0]) + '"/>';
    }
    streamSvg += axisLabels("streamLabel", DASH_X0, DASH_X1, 160,
      "#a08b74");
    m.buckets.forEach(function(b, i){
      var sum = 0;
      KIND_ORDER.forEach(function(k){ sum += m.smoothKinds[k][i]; });
      var ranked = KIND_ORDER.map(function(k){
        return { k:k, share:sum > 0
          ? m.smoothKinds[k][i] / sum : kindCounts[k] / total };
      }).sort(function(a, c){ return c.share - a.share; });
      var parts = ranked.slice(0, 3).filter(function(r){
        return r.share >= .05;
      }).map(function(r){
        return STR[lang].kindNames[r.k] + " " +
          Math.round(r.share * 100) + "%";
      }).join(" ・ ");
      streamSvg += dashTapRect(dashBucketLeft(m, i),
        DASH_STREAM_CENTER - DASH_STREAM_HALF, plotW / m.nB,
        DASH_STREAM_HALF * 2, "dashStreamReadout",
        t("dashStreamReadout", dashBucketLabel(m, i), parts));
    });
    streamSvg += "</svg>";
    var topKind = KIND_ORDER.slice().sort(function(a, b){
      return m.shownKindCounts[b] - m.shownKindCounts[a];
    })[0];
    html += '<div class="dash-sec">' +
      dashHead("genre", t("dashGenre"), t("dashGenreInfo"), "stream") +
      '<div class="dash-panel dash-panel-stream">' + streamSvg +
      '<p class="dash-readout" id="dashStreamReadout" ' +
      'aria-live="polite">' + dashEscape(
        t("dashStreamReadout",
          dashFmtDate(m.windowStart) + "–" + dashFmtDate(m.lastDay),
          STR[lang].kindNames[topKind] + " " +
          Math.round(m.shownKindCounts[topKind] /
            m.shown.length * 100) + "%")) +
      "</p></div>" + genreLegend +
      dashCredit("dashGenreCredit") + "</div>";
    }
    body.innerHTML = html;
    openInfo.forEach(function(id){
      var note = el(id);
      if (!note) return;
      note.hidden = false;
      var btn = body.querySelector(
        '[aria-controls="' + id + '"]');
      if (btn) btn.setAttribute("aria-expanded", "true");
    });
    var tagged = body.querySelectorAll("[data-dash-anim]");
    animItems.forEach(function(it, i){ it.el = tagged[i] || null; });
    dashCurrentModel = m;
    if (animate && (fromModel || snapshot))
      startDashAnim(animItems);
  }
  /* the pill's wording: it only ever opens the graphs,
     starting from the wave; switching between graphs is
     the tabs' job, inside the card */
  function syncDashBubble(){
    var bubble = el("dashBubble");
    if (!bubble) return;
    bubble.setAttribute("aria-expanded",
      dashIsOpen ? "true" : "false");
    el("dashBubbleLabel").textContent = t("dashBubble");
    bubble.setAttribute("aria-label", t("dashOpen"));
    bubble.title = bubble.getAttribute("aria-label");
  }
  /* the three graph tabs: labels in the current language,
     the cushion under the picture showing (data-view on
     the row drives it in CSS), aria-selected to match */
  function syncDashTabs(){
    var tabs = el("dashTabs");
    if (!tabs) return;
    tabs.setAttribute("aria-label", t("dashTabsLabel"));
    tabs.setAttribute("data-view", dashView);
    Array.prototype.forEach.call(
      tabs.querySelectorAll("[data-view]"), function(tab){
        var view = tab.getAttribute("data-view");
        tab.querySelector(".dash-tab-label").textContent =
          t("dashTab" + view.charAt(0).toUpperCase() + view.slice(1));
        tab.setAttribute("aria-selected",
          view === dashView ? "true" : "false");
      });
  }
  (function wireDashboard(){
    var stage = el("dashOverlay");
    var wrap = el("roomWrap");
    var room = el("roomSvg");
    var bubble = el("dashBubble");
    var tabs = el("dashTabs");
    var body = el("dashBody");
    /* Tapping the pill sends the room picture away
       downwards (CSS on .dash-open) and the negaposi wave
       rises in its place, starting from one week; the
       pill slips away with the room and the three tabs
       in the card switch between wave, star field and
       stream. Closing brings the room — and the pill —
       back. Reduced motion gets each change at once,
       no travel. */
    var reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)");
    var closeTimer = null, switchTimer = null, switchInTimer = null;
    function cancelSwitch(){
      if (switchTimer){ clearTimeout(switchTimer); switchTimer = null; }
      if (switchInTimer){
        clearTimeout(switchInTimer); switchInTimer = null;
      }
      body.classList.remove("dash-switch-out", "dash-switch-in");
    }
    function openDash(){
      if (dashIsOpen) return;
      if (closeTimer){ clearTimeout(closeTimer); closeTimer = null; }
      cancelSwitch();
      if (typeof closeItemWhy === "function") closeItemWhy();
      dashIsOpen = true;
      dashView = "wave";
      /* each opening starts from one week, as the wave
         does; the period chosen last time is not kept */
      dashPeriodDays = 7;
      renderDashboard();
      stage.hidden = false;
      stage.classList.remove("dash-leaving");
      wrap.classList.add("dash-open");
      room.inert = true;
      syncDashBubble();
      syncDashTabs();
      if (!reduced.matches){
        stage.classList.remove("dash-entering");
        void stage.offsetWidth;
        stage.classList.add("dash-entering");
      }
      el("dashClose").focus();
    }
    function finishClose(){
      closeTimer = null;
      stage.hidden = true;
      stage.classList.remove("dash-entering", "dash-leaving");
      cancelDashAnim();
    }
    function closeDash(refocus){
      if (!dashIsOpen) return;
      dashIsOpen = false;
      cancelSwitch();
      wrap.classList.remove("dash-open");
      room.inert = false;
      syncDashBubble();
      if (reduced.matches){
        finishClose();
      } else {
        stage.classList.remove("dash-entering");
        void stage.offsetWidth;
        stage.classList.add("dash-leaving");
        if (closeTimer) clearTimeout(closeTimer);
        closeTimer = setTimeout(finishClose, 560);
      }
      if (refocus) bubble.focus();
    }
    function switchDash(view){
      if (DASH_VIEWS.indexOf(view) === -1 || view === dashView)
        return;
      /* the picture slides the way the tabs lie: picking
         a tab to the right sends the old picture left */
      body.style.setProperty("--switch-dir",
        DASH_VIEWS.indexOf(view) > DASH_VIEWS.indexOf(dashView)
          ? "1" : "-1");
      dashView = view;
      syncDashTabs();
      if (reduced.matches){
        cancelSwitch();
        renderDashboard();
        return;
      }
      /* the old picture slips away, then the new one is
         drawn and stretches in; a quick second tap just
         retargets the picture again */
      body.classList.remove("dash-switch-in");
      body.classList.add("dash-switch-out");
      if (switchTimer) clearTimeout(switchTimer);
      switchTimer = setTimeout(function(){
        switchTimer = null;
        renderDashboard();
        body.classList.remove("dash-switch-out");
        void body.offsetWidth;
        body.classList.add("dash-switch-in");
        if (switchInTimer) clearTimeout(switchInTimer);
        switchInTimer = setTimeout(function(){
          switchInTimer = null;
          body.classList.remove("dash-switch-in");
        }, 640);
      }, 215);
    }
    bubble.addEventListener("click", openDash);
    tabs.addEventListener("click", function(ev){
      var tab = ev.target.closest
        ? ev.target.closest("[data-view]") : null;
      if (tab) switchDash(tab.getAttribute("data-view"));
    });
    /* arrow keys walk the tabs, as tabs are expected to */
    tabs.addEventListener("keydown", function(ev){
      if (ev.key !== "ArrowLeft" && ev.key !== "ArrowRight") return;
      var i = DASH_VIEWS.indexOf(dashView) +
        (ev.key === "ArrowRight" ? 1 : -1);
      i = (i + DASH_VIEWS.length) % DASH_VIEWS.length;
      switchDash(DASH_VIEWS[i]);
      var tab = tabs.querySelector(
        '[data-view="' + DASH_VIEWS[i] + '"]');
      if (tab) tab.focus();
      ev.preventDefault();
    });
    /* the i buttons toggle their note and the copy icon
       copies its graph; delegated, because the stage's
       contents are rebuilt on every open */
    body.addEventListener("click", function(ev){
      var tap = ev.target.closest
        ? ev.target.closest("[data-readout]") : null;
      if (tap){
        var out = el(tap.getAttribute("data-readout-target"));
        if (out) out.textContent = tap.getAttribute("data-readout");
        return;
      }
      var copyBtn = ev.target.closest
        ? ev.target.closest(".dash-copy-btn") : null;
      if (copyBtn){
        copyDashGraph(copyBtn);
        return;
      }
      var infoBtn = ev.target.closest
        ? ev.target.closest(".dash-info-btn") : null;
      if (!infoBtn) return;
      var note = el(infoBtn.getAttribute("aria-controls"));
      if (!note) return;
      note.hidden = !note.hidden;
      infoBtn.setAttribute("aria-expanded",
        note.hidden ? "false" : "true");
    });
    el("dashPeriodOpts").addEventListener("click", function(ev){
      var opt = ev.target.closest
        ? ev.target.closest("[data-days]") : null;
      if (!opt) return;
      var days = parseInt(opt.getAttribute("data-days"), 10);
      if (days === dashPeriodDays){
        /* tapping the chosen period again while its morph
           is still travelling settles the pictures on it
           at once, instead of leaving them mid-flight */
        if (dashAnimState){
          cancelSwitch();
          renderDashboard();
        }
        return;
      }
      dashPeriodDays = days;
      syncDashPeriodButtons();
      cancelSwitch();
      renderDashboard(true);
    });
    el("dashClose").addEventListener("click", function(){
      closeDash(true);
    });
    stage.addEventListener("click", function(ev){
      if (ev.target === stage) closeDash(true);
    });
    document.addEventListener("keydown", function(ev){
      if (ev.key === "Escape" && dashIsOpen) closeDash(true);
    });
  })();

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
     express train), so the same word always brings
     the same thing and different words bring
     different things. Unlike the Wikidata words, a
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

  /* ---------- storage: the trial's own keys, never clobbered ----------
     Memos live in hakoniwa-memo-v1 (a plain array of
     {date, text, kind} — the JSON format is unchanged) and
     dragged item positions in hakoniwa-memo-v1-item-pos.
     Recovery rules, after a build showed 0 memos on a phone
     that had 200: the main key and the brief multi-room
     trial's -rooms-v1 are always read and merged, with
     duplicates dropped by date+text. Only when both give
     nothing (and the room was not cleared) are the backup
     copy, then the previous app's idea-memo-star-v1, then
     any other memo-shaped key read instead.
     An empty or unreadable main key never hides memos that
     survive in another key, nothing is written back on load
     unless a merge actually recovered something, and save()
     refuses to overwrite stored memos with fewer (or zero)
     memos — it merges the stored ones back in instead.
     The only way to empty the room is the explicit
     "部屋をまっさらに" button, which also drops the backup. */
  var ROOMS_KEY = STORAGE_KEY + "-rooms-v1";
  var POS_KEY = STORAGE_KEY + "-item-pos";
  var POS_V2_KEY = STORAGE_KEY + "-pos-v2";
  var BACKUP_KEY = STORAGE_KEY + "-backup-v1";
  var OLD_KEY = "idea-memo-star-v1";
  var CLEARED_KEY = STORAGE_KEY + "-cleared-v1";
  var posIsV2 = false;
  try{ posIsV2 = !!localStorage.getItem(POS_V2_KEY); }catch(e){}
  /* Set when a stored memo that was "other" (or carried no
     usable kind) is reclassified by the current keyword
     lists while being read, so the load path knows to save
     the list back once. Only the kind changes — date, text,
     count and dragged positions are untouched, and a memo
     already in a real kind is never reclassified. */
  var kindReclassified = false;
  function sanitizeMemos(list){
    if (!Array.isArray(list)) return [];
    var kindMap = { move:"movement", feeling:"feelings", make:"making" };
    var out = [];
    list.forEach(function(m){
      if (!m || typeof m.text !== "string" || !m.text.trim()) return;
      var date = typeof m.date === "string" && m.date ? m.date
        : (m.ts ? new Date(m.ts).toISOString() : new Date(0).toISOString());
      var kind = kindMap[m.kind] || m.kind;
      if (!KINDS[kind] || kind === "other"){
        var detected = detectKind(m.text);
        if (detected !== "other") kindReclassified = true;
        kind = detected;
      }
      out.push({ date:date, text:m.text, kind:kind });
    });
    return out;
  }
  /* One memo identity everywhere — load, save, import and
     the displayed count all read the same deduped list.
     Identity is date+text, with the date compared by the
     instant it names (so "2026-01-01T00:00:00Z" and
     "2026-01-01T00:00:00.000Z" are the same memo, not two)
     and the text trimmed. The stored date and text are
     never rewritten; the one exception is kind, where a
     memo stored as "other" may be reclassified by newer
     keyword lists when it is read (see sanitizeMemos). */
  function memoKey(m){
    var t = Date.parse(m.date);
    return (isNaN(t) ? String(m.date || "") : t) + "|" + String(m.text).trim();
  }
  function dedupeMemos(list){
    var seen = {}, out = [];
    list.forEach(function(m){
      var key = memoKey(m);
      if (seen[key]) return;
      seen[key] = true;
      out.push(m);
    });
    return out;
  }
  /* Where each memo came from — Mastodon import or
     recorded by hand — for the dashboard's time-of-day
     colours only. It lives in its own storage entry, a
     map from a hash of the memo's date+text identity
     (the same identity dedupe uses) to "mastodon" or
     "manual", so the memos themselves and the JSON
     shape stay exactly {date, text, kind}. Memos from
     before this was recorded, and memos read in from
     JSON, have no entry and count as unknown; a post a
     later sync meets again is recorded then, even when
     it is already in the room. Clearing the room drops
     the map with the memos. */
  var ORIGIN_KEY = STORAGE_KEY + "-origin-v1";
  var memoOrigins = {};
  try{
    var savedOrigins = JSON.parse(
      localStorage.getItem(ORIGIN_KEY) || "null");
    if (savedOrigins && typeof savedOrigins === "object" &&
        !Array.isArray(savedOrigins)){
      Object.keys(savedOrigins).forEach(function(k){
        if (savedOrigins[k] === "mastodon" ||
            savedOrigins[k] === "manual")
          memoOrigins[k] = savedOrigins[k];
      });
    }
  }catch(e){}
  function originKey(m){
    var key = memoKey(m);
    return hashStr(key).toString(36) + "-" +
      hashStr("origin|" + key).toString(36);
  }
  function memoOrigin(m){
    var origin = memoOrigins[originKey(m)];
    return origin === "mastodon" || origin === "manual"
      ? origin : "unknown";
  }
  function recordMemoOrigin(m, origin){
    if (origin === "mastodon" || origin === "manual")
      memoOrigins[originKey(m)] = origin;
  }
  function saveMemoOrigins(){
    try{
      localStorage.setItem(ORIGIN_KEY, JSON.stringify(memoOrigins));
    }catch(e){}
  }
  function clearMemoOrigins(){
    memoOrigins = {};
    try{ localStorage.removeItem(ORIGIN_KEY); }catch(e){}
  }
  /* a stored value may be the plain memo array, an
     {app, memos:[...]} object, or the multi-room
     trial's {rooms:[{memos:[...]}]} — all read the same */
  function extractMemos(parsed){
    if (Array.isArray(parsed)) return sanitizeMemos(parsed);
    if (!parsed || typeof parsed !== "object") return null;
    if (Array.isArray(parsed.memos)) return sanitizeMemos(parsed.memos);
    if (Array.isArray(parsed.rooms)){
      var all = [];
      parsed.rooms.forEach(function(room){
        if (room && typeof room === "object")
          all = all.concat(sanitizeMemos(room.memos));
      });
      return all;
    }
    return null;
  }
  function readStored(key){
    var raw = null;
    try{ raw = localStorage.getItem(key); }catch(e){ return { raw:null, memos:null, parsed:null }; }
    if (!raw) return { raw:null, memos:null, parsed:null };
    try{
      var parsed = JSON.parse(raw);
      return { raw:raw, memos:extractMemos(parsed), parsed:parsed };
    }catch(e){
      return { raw:raw, memos:null, parsed:null, broken:true };
    }
  }
  function sanitizeItemPos(obj){
    var out = {};
    if (!obj || typeof obj !== "object") return out;
    Object.keys(obj).forEach(function(k){
      var pos = obj[k];
      if (!pos || !isFinite(pos.x) || !isFinite(pos.y)) return;
      if (pos.x < -200 || pos.x > 1100 || pos.y < -200 || pos.y > 2600) return;
      out[k] = { x:pos.x, y:pos.y };
    });
    return out;
  }
  var memos = [], itemPos = {};
  var loadNeedsSave = false;
  (function loadSaved(){
    var main = readStored(STORAGE_KEY);
    var rooms = readStored(ROOMS_KEY);
    var seen = {}, merged = [];
    function addAll(list){
      if (!list) return 0;
      var added = 0;
      list.forEach(function(m){
        var key = memoKey(m);
        if (seen[key]){ loadNeedsSave = true; return; }
        seen[key] = true;
        merged.push(m);
        added++;
      });
      return added;
    }
    addAll(main.memos);
    /* duplicates dropped from the main key (e.g. the same
       200 memos stored twice) are written back cleaned, so
       storage, the count and the items agree from now on */
    /* the multi-room trial's memos merge back in even when
       the main key already has some — but an empty rooms
       entry must never replace the main key's memos */
    if (addAll(rooms.memos)) loadNeedsSave = true;
    var wasCleared = false;
    try{ wasCleared = !!localStorage.getItem(CLEARED_KEY); }catch(e){}
    if (!merged.length && !wasCleared){
      /* main key empty, missing, or unreadable: recover
         from the backup, the previous app's key, or any
         other memo-shaped key this app may have used */
      if (addAll(readStored(BACKUP_KEY).memos)) loadNeedsSave = true;
      if (!merged.length && addAll(readStored(OLD_KEY).memos)) loadNeedsSave = true;
      if (!merged.length){
        try{
          for (var i=0;i<localStorage.length;i++){
            var k = localStorage.key(i);
            if (!k || k === STORAGE_KEY || k === ROOMS_KEY ||
                k === BACKUP_KEY || k === OLD_KEY || k === CLEARED_KEY ||
                k === ORIGIN_KEY) continue;
            if (!/hakoniwa|inside-?room|idea-memo/i.test(k)) continue;
            if (/pos/i.test(k)) continue;
            if (addAll(readStored(k).memos)){ loadNeedsSave = true; break; }
          }
        }catch(e){}
      }
      if (main.broken && merged.length){
        /* keep the unreadable original before replacing it */
        try{ localStorage.setItem(BACKUP_KEY + "-raw", main.raw); }catch(e){}
      }
    }
    memos = merged;
    if (rooms.raw && memos.length) loadNeedsSave = true;
    /* memos that were "other" and now match a kind are
       saved back with their new kind (same date/text, same
       count, positions keyed by date+text so they stay) */
    if (kindReclassified && memos.length) loadNeedsSave = true;
    try{
      var rawPos = localStorage.getItem(POS_KEY);
      if (rawPos) itemPos = sanitizeItemPos(JSON.parse(rawPos));
    }catch(e){}
    if (rooms.parsed && Array.isArray(rooms.parsed.rooms)){
      rooms.parsed.rooms.forEach(function(room){
        if (!room || typeof room !== "object") return;
        var pos = sanitizeItemPos(room.itemPos);
        Object.keys(pos).forEach(function(k){
          if (!itemPos[k]) itemPos[k] = pos[k];
        });
      });
    }
  })();
  /* Places saved while this trial was briefly a garden
     (flagged pos-v2) come back onto the room floor by their
     relative spot in the plot: garden point -> (u,v) ->
     room floor point. Items that would land on the sofa
     back/seat go back to their own place instead;
     メイスター may stay anywhere. */
  if (posIsV2){
    Object.keys(itemPos).forEach(function(k){
      var pos = itemPos[k];
      var v = Math.max(0, Math.min(2, (pos.y - 145) / 480));
      var t = v / 2, left = 105 - 75*t, width = 570 + 150*t;
      var u = Math.max(0, Math.min(2, 2 * (pos.x - left) / width));
      itemPos[k] = {
        x:Math.round(450 + 200*(u - v)),
        y:Math.round(400 + 92*(u + v))
      };
    });
  }
  /* Only garden-migrated places (pos-v2) that land on the
     sofa or the corner plant go back to their own spot.
     A place dragged there by hand — including the
     foreground floor in front of the sofa, which falls
     inside the same rectangle — is kept across reloads. */
  if (posIsV2) Object.keys(itemPos).forEach(function(k){
    var p = itemPos[k];
    if (k !== "meister" && ((p.x > 270 && p.x < 580 && p.y > 555 && p.y < 845) ||
        (p.x > 660 && p.y > 560))) delete itemPos[k]; /* sofa, and the corner plant */
  });
  function storedMemoCount(key){
    var stored = readStored(key);
    return stored.memos ? stored.memos.length : 0;
  }
  /* Returns true only when the memos really landed in
     storage. Unless allowEmpty (the explicit clear button),
     stored memos are merged back in first, so a save can
     never shrink or zero out what is already saved; and
     when there is nothing to save and nothing stored, the
     stored value (even an unreadable one) is left alone. */
  function save(allowEmpty){
    try{
      if (!allowEmpty){
        memos = dedupeMemos(memos);
        var seen = {};
        memos.forEach(function(m){ seen[memoKey(m)] = true; });
        [STORAGE_KEY, ROOMS_KEY, BACKUP_KEY].forEach(function(key){
          var stored = readStored(key);
          if (!stored.memos) return;
          stored.memos.forEach(function(m){
            var k = memoKey(m);
            if (!seen[k]){ seen[k] = true; memos.push(m); }
          });
        });
        if (!memos.length){
          if (storedMemoCount(BACKUP_KEY) > 0) return false;
          return false; /* nothing anywhere: write nothing */
        }
        memos.sort(function(a,b){
          return String(a.date) < String(b.date) ? -1 :
                 String(a.date) > String(b.date) ? 1 : 0;
        });
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(memos));
      if (Object.keys(itemPos).length || allowEmpty)
        localStorage.setItem(POS_KEY, JSON.stringify(itemPos));
      if (memos.length){
        /* the merge above already pulled every unique stored
           memo into memos, so the backup can safely become
           the same deduped list — a backup holding the same
           memos twice is cleaned instead of kept forever */
        try{ localStorage.setItem(BACKUP_KEY, JSON.stringify(memos)); }catch(e){}
      }
      if (allowEmpty && !memos.length){
        localStorage.removeItem(BACKUP_KEY);
        localStorage.removeItem(BACKUP_KEY + "-raw");
        /* remember the explicit clear, so recovery from an
           older key does not resurrect the memos next load */
        localStorage.setItem(CLEARED_KEY, "1");
      }
      if (memos.length) localStorage.removeItem(CLEARED_KEY);
      localStorage.removeItem(ROOMS_KEY);
      localStorage.removeItem(POS_V2_KEY);
      return true;
    }catch(e){ return false; }
  }
  function saveItemPos(allowEmpty){
    try{
      if (!Object.keys(itemPos).length && !allowEmpty){
        var raw = localStorage.getItem(POS_KEY);
        if (raw && Object.keys(sanitizeItemPos(JSON.parse(raw))).length)
          return false; /* never zero out saved places */
      }
      localStorage.setItem(POS_KEY, JSON.stringify(itemPos));
      return true;
    }catch(e){ return false; }
  }
  /* persist only an actual recovery/merge — a plain load
     writes nothing, so it cannot overwrite saved memos */
  if (loadNeedsSave && memos.length) save();
  else if (posIsV2 && saveItemPos(true)){
    try{ localStorage.removeItem(POS_V2_KEY); }catch(e){}
  }

  /* iso floor point: u toward the right wall, v toward the left wall,
     h = height of the level. Back corner P(0,0), right P(2,0),
     left P(0,2), front P(2,2). */
  function P(u, v, h){ return [450 + 200*(u-v), 400 + 92*(u+v) - (h||0)]; }
  function pts(list){ return list.map(function(p){ return f1(p[0]) + "," + f1(p[1]); }).join(" "); }
  function polyP(list, fill, extra){ return poly(pts(list), fill, extra); }

  /* ---------- the room: walls and floor to the screen edges ----------
     Walls and a light wood floor in the chosen room colours, a high FIX window on
     the right wall with the sun in it, a 4-pane window on
     the left wall and one lower on the right wall above the
     desk, white-sheet bed. No stairs, no loft. A long empty
     shelf stands along the left wall, clear of the window
     and the bed; a desk with a wooden chair stands along
     the right wall; the sofa and its low table sit well
     into the foreground from the start, on a wide rug, so
     the enlarged frame is used largely. Memos add the
     small draggable items and, by their kinds' proportions,
     the room's skeleton features (see skeletonStrengths);
     every other fixed piece is initial furniture. */
  function rect(x,y,w,h,fill,rx,extra){
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (rx||0) +
      '" fill="' + fill + '"' + (extra||"") + '/>';
  }
  function poly(points,fill,extra){
    return '<polygon points="' + points + '" fill="' + fill + '"' + (extra||"") + '/>';
  }
  function line(x1,y1,x2,y2,stroke,w,extra){
    return '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + '" stroke="' + stroke +
      '" stroke-width="' + w + '" stroke-linecap="round" fill="none"' + (extra||"") + '/>';
  }
  /* The sky outside the windows follows the local clock:
     dawn glow, day, the dark sky over an orange horizon at
     dusk, and night with a crescent moon and stars. The
     palette is interpolated smoothly between keyframes
     anchored to an approximate sunrise and sunset for the
     season (Japan), so the boundary between the dark upper
     sky and the orange horizon at dawn and dusk melts
     rather than steps, and a page left open across dusk
     changes gradually (see refreshSky and its timer). The
     colours sit a step lighter than a real sky so the pane
     belongs to the pastel room instead of floating in it.
     The sun belongs to the day only and the moon to the
     night only: dawn and dusk are glow alone, with neither
     body in them. The day's weather still rides on top:
     cloud and precipitation grey the palette toward
     overcast, hide the stars and dim the sun or moon
     behind the cloud rather than erasing it, and in winter
     precipitation is snow, exactly as before. Everything
     is plain SVG
     shapes and a gradient — no page CSS — so the copied
     PNG shows the same sky. The room itself is untouched:
     walls, floor and furniture keep their colours at every
     hour, and only the window light follows the daylight
     (see sunParams), so the room never goes gloomy at
     night — the lamp and a faint shaft of moonlight carry
     it. */
  function skyByTime(now){
    var hour = now.getHours() + now.getMinutes() / 60 +
               now.getSeconds() / 3600;
    var jan1 = new Date(now.getFullYear(), 0, 0);
    var doy = Math.floor((now - jan1) / 86400000);
    /* 1 at the summer solstice, -1 at the winter one */
    var season = Math.cos((doy - 172) / 365 * 2 * Math.PI);
    var sunrise = 6.05 - 1.05 * season;   /* 5.0 .. 7.1 */
    var sunset = 18.25 + 1.05 * season;   /* 17.2 .. 19.3 */
    /* [top, middle, horizon, cloud, darkness 0..1] — every
       phase lifted a little in lightness (the night and the
       twilights most), so the sky reads as part of the room */
    var night = ["#3a4a75", "#4a5d8a", "#5d719c", "#66799f", 1];
    var day = ["#b2e0f7", "#c8ecfa", "#e8f6fd", "#ffffff", 0];
    var keys = [
      [0, night],
      [sunrise - 1.7, night],
      [sunrise - .7, ["#46547e", "#7a7194", "#dba08d", "#8a7f9c", .82]],
      [sunrise + .15, ["#6479b0", "#d99aa0", "#f9ae66", "#f5c6ae", .38]],
      [sunrise + 1.3, ["#9fd3f0", "#cdeaf8", "#f8e3c2", "#ffffff", .08]],
      [sunrise + 2.8, day],
      [sunset - 2.8, day],
      [sunset - 1.3, ["#a2d2f0", "#d6ecf5", "#f6e4bd", "#fdf6e8", .08]],
      [sunset - .1, ["#4a5a8a", "#bb7486", "#fc9a4e", "#77658a", .42]],
      [sunset + .8, ["#3c4a78", "#756388", "#e08a5c", "#5f557e", .78]],
      [sunset + 1.7, night],
      [24, night]
    ];
    var a = keys[0], b = keys[keys.length - 1];
    for (var i = 0; i < keys.length - 1; i++){
      if (hour >= keys[i][0] && hour <= keys[i + 1][0]){
        a = keys[i]; b = keys[i + 1]; break;
      }
    }
    var span = Math.max(.001, b[0] - a[0]);
    var t = Math.min(1, Math.max(0, (hour - a[0]) / span));
    t = t * t * (3 - 2 * t); /* ease, so each phase lingers */
    function mix(i){ return mixHex(a[1][i], b[1][i], t); }
    var dark = a[1][4] + (b[1][4] - a[1][4]) * t;
    /* where the one sun (or, at night, the moon) stands in
       its arc — 0 at rising, 1 at setting — and how high;
       daylight is how much light the room gets from it.
       vis is whether the body itself shows: the sun only
       once the dawn glow has passed and until the dusk glow
       begins, the moon only once night has settled and
       until it starts to lift — so dawn and dusk hold
       neither, just the coloured sky. */
    function ramp(x, a, b){
      var u = Math.min(1, Math.max(0, (x - a) / (b - a)));
      return u * u * (3 - 2 * u);
    }
    var body, daylight = 0;
    if (hour >= sunrise && hour <= sunset){
      var p = (hour - sunrise) / (sunset - sunrise);
      var alt = Math.sin(Math.PI * p);
      body = { moon:false, p:p, alt:alt,
               vis:ramp(hour, sunrise + .55, sunrise + 1.25) *
                   (1 - ramp(hour, sunset - 1.25, sunset - .55)) };
      daylight = Math.min(1, alt * 1.7);
    } else {
      var sinceSet = hour > sunset ? hour - sunset
                                   : hour + 24 - sunset;
      var q = sinceSet / (24 - (sunset - sunrise));
      body = { moon:true, p:q, alt:Math.sin(Math.PI * q),
               vis:hour > sunset
                 ? ramp(hour, sunset + 1.05, sunset + 1.75)
                 : 1 - ramp(hour, sunrise - 1.75, sunrise - 1.05) };
    }
    /* twilight glow either side of rising and setting, so
       the room's light never dips as the sun crosses the
       horizon */
    var toEdge = Math.min(Math.abs(hour - sunrise),
                          Math.abs(hour - sunset));
    daylight = Math.max(daylight, .14 * (1 - toEdge / .9), 0);
    return { top:mix(0), mid:mix(1), hor:mix(2), cloud:mix(3),
             dark:dark, daylight:daylight, body:body };
  }
  function weather(){
    var now = new Date(), month = now.getMonth() + 1;
    var dateKey = now.getFullYear() + "-" + month + "-" + now.getDate();
    var r = hashStr(dateKey) % 9;
    var precip = r < 2, cloudy = r === 2;
    var snowy = month === 12 || month === 1 || month === 2;
    var sky = skyByTime(now);
    if (precip || cloudy){
      /* overcast greys the whole sky toward the weather's
         own tone — pale by day, deep by night — so a snowy
         dusk is a muted orange under dark grey, not a clear
         sunset with flakes pasted on */
      var grey = mixHex("#b6c7d1", "#465873", sky.dark);
      var f = precip ? .5 : .38;
      sky.top = mixHex(sky.top, grey, f);
      sky.mid = mixHex(sky.mid, grey, f);
      sky.hor = mixHex(sky.hor, grey, f);
      sky.cloud = mixHex(sky.cloud,
                         mixHex("#eef3f4", "#5d6f8f", sky.dark), .55);
    }
    return { precip:precip, cloudy:cloudy, snowy:snowy,
             dateKey:dateKey, sky:sky };
  }
  /* one flat cloud: a single solid colour, a flat underside
     and three round bumps on top — no gradient, no shadow,
     no layered ellipses. The shapes share one fill, so they
     read as one silhouette. */
  function flatCloud(cx, cy, w, h, fill){
    var yb = cy + h/2;
    return '<g fill="' + fill + '">' +
      '<rect x="' + f1(cx - w/2) + '" y="' + f1(yb - h*.48) + '" width="' + f1(w) +
        '" height="' + f1(h*.48) + '" rx="' + f1(h*.2) + '"/>' +
      '<circle cx="' + f1(cx - w*.24) + '" cy="' + f1(yb - h*.48) + '" r="' + f1(h*.36) + '"/>' +
      '<circle cx="' + f1(cx + w*.04) + '" cy="' + f1(yb - h*.56) + '" r="' + f1(h*.46) + '"/>' +
      '<circle cx="' + f1(cx + w*.31) + '" cy="' + f1(yb - h*.46) + '" r="' + f1(h*.31) + '"/></g>';
  }
  /* the sun by day, the crescent moon by night — one body
     only, in the high FIX window, travelling its arc from
     the back-corner end at rising to the front end at
     setting, warm and low at the day's edges, pale and
     high at midday; at dawn and dusk neither shows (see
     vis in skyByTime). Colour only, no outline: the
     crescent is a single filled path, the glow a
     translucent disc. Cloud and precipitation — snow
     included — dim it behind the weather instead of
     erasing it, so a snowy night still holds its moon. */
  function skyBody(wx, x, y, w, h){
    var body = wx.sky.body;
    if (body.vis <= .02) return "";
    var dim = wx.precip ? .55 : wx.cloudy ? .7 : 1;
    var fx = .14 + .72 * body.p;
    var cx = x + w * fx;
    /* the pane's centreline at this x, the body offset
       toward its lower edge when low, its upper when high */
    var cy = y + h * (.298 + .406 * fx) +
             (body.moon ? 30 - 62 * body.alt
                        : 38 - 76 * body.alt);
    if (body.moon){
      var mop = body.vis * dim *
                Math.min(1, .35 + .65 * body.alt * 2.5);
      if (mop <= .02) return "";
      var r = 12;
      return '<circle cx="' + f1(cx) + '" cy="' + f1(cy) + '" r="24" ' +
               'fill="#f8f0d8" opacity="' + (.16 * mop).toFixed(3) + '"/>' +
             '<path d="M' + f1(cx) + ' ' + f1(cy - r) +
               ' A' + r + ' ' + r + ' 0 1 0 ' + f1(cx) + ' ' + f1(cy + r) +
               ' A' + f1(r * .78) + ' ' + r + ' 0 1 1 ' + f1(cx) + ' ' +
               f1(cy - r) + 'Z" fill="#f8f0d8" opacity="' +
               mop.toFixed(3) + '"/>';
    }
    var sop = body.vis * dim *
              Math.min(1, .35 + .65 * body.alt * 2.2);
    var sunCol = mixHex("#ffa257", "#f4d99b",
                        Math.min(1, body.alt * 1.6));
    return '<circle cx="' + f1(cx) + '" cy="' + f1(cy) + '" r="30" fill="' +
             sunCol + '" opacity="' +
             ((.30 * (1 - body.alt) + .10) * sop).toFixed(3) + '"/>' +
           '<circle cx="' + f1(cx) + '" cy="' + f1(cy) + '" r="15" fill="' +
             sunCol + '" opacity="' + sop.toFixed(3) + '"/>';
  }
  function skyScene(wx, x, y, w, h, clipId, showSun, fix, side){
    var sky = wx.sky;
    /* the gradient runs across the pane, perpendicular to
       its slanted top and bottom edges, so the horizon
       colour hugs the whole lower edge — the orange band
       at dusk is level in the window, not tilted with the
       bounding box */
    var slope = side === "L" ? -.46 : .46;
    var thick = h - Math.abs(slope) * w;
    var half = thick * .91 / 2;
    var cxm = x + w / 2, cym = y + h / 2;
    var dx = -slope * .91, dy = .91;
    var stops = [sky.top, sky.mid, mixHex(sky.mid, sky.hor, .65), sky.hor];
    var offs = [0, .48, .8, 1];
    var out = '<g clip-path="url(#' + clipId + ')">' +
      '<defs><linearGradient id="' + clipId + 'Sky" ' +
        'gradientUnits="userSpaceOnUse" x1="' + f1(cxm - dx * half) +
        '" y1="' + f1(cym - dy * half) + '" x2="' + f1(cxm + dx * half) +
        '" y2="' + f1(cym + dy * half) + '">';
    stops.forEach(function(c, i){
      out += '<stop id="' + clipId + 'Stop' + i + '" offset="' + offs[i] +
             '" stop-color="' + c + '"/>';
    });
    out += '</linearGradient></defs>' +
           rect(x, y, w, h, "url(#" + clipId + 'Sky)');
    /* stars, always drawn but only as visible as the night
       is dark and clear, so refreshSky can fade them in at
       dusk without rebuilding the window */
    var starOp = (wx.precip || wx.cloudy) ? 0 :
      Math.min(1, Math.max(0, (sky.dark - .3) / .7));
    var sr = rng(hashStr(clipId + "stars"));
    out += '<g id="' + clipId + 'Stars" opacity="' + starOp.toFixed(3) + '">';
    var nStars = fix ? 16 : 9;
    for (var s = 0; s < nStars; s++){
      out += '<circle cx="' + f1(x + 6 + sr() * (w - 12)) + '" cy="' +
             f1(y + 6 + sr() * (h - 12)) + '" r="' + f1(.9 + sr() * .9) +
             '" fill="#fdf6d8" opacity="' + (.35 + .6 * sr()).toFixed(2) + '"/>';
    }
    out += '</g>';
    if (showSun){
      out += '<g id="skyBody">' + skyBody(wx, x, y, w, h) + '</g>';
    }
    /* in the FIX pane the cloud drifts lower and toward the
       front (right) end, clear of the sun's midday place; a
       small flat pill cloud keeps it company. Both are the
       one solid colour — white by day, lit pink at dawn, a
       dark silhouette against the dusk, deep blue-grey at
       night. The pair repeats one window-width to each side
       and the whole track flows left to right by exactly
       that width (see .cloud), so clouds keep entering from
       the left and leaving on the right, slowly, in every
       window; each pane starts at its own point in the flow. */
    var cloudDur = w / 4.5;
    var cloudDelay = -((hashStr(clipId) % 100) / 100) * cloudDur;
    out += '<g class="cloud" id="' + clipId + 'Clouds" opacity="' +
      (1 - .35 * sky.dark).toFixed(3) +
      '" style="--cloud-shift:' + f1(w) +
      'px;animation-duration:' + f1(cloudDur) +
      's;animation-delay:' + f1(cloudDelay) + 's">';
    [-w, 0, w].forEach(function(off){
      out += flatCloud(x + off + w*(fix ? .62 : .46), y + h*(fix ? .56 : .4),
                w*(fix ? .52 : .66), fix ? 27 : 17, sky.cloud) +
             flatCloud(x + off + w*(fix ? .82 : .68), y + h*(fix ? .38 : .62),
                w*(fix ? .3 : .4), fix ? 17 : 12, sky.cloud);
    });
    out += '</g>';
    if (wx.precip){
      var pr = rng(hashStr(wx.dateKey + "precip" + x));
      for (var k=0;k<18;k++){
        var px = x + 6 + pr()*(w-12), py = y + 8 + pr()*(h-30), d = f1(pr()*1.6);
        if (wx.snowy){
          out += '<circle class="flake" cx="' + f1(px) + '" cy="' + f1(py) + '" r="' + f1(1.8 + pr()*2) +
                 '" fill="#ffffff" opacity=".9" style="animation-delay:-' + d + 's"/>';
        } else {
          out += '<line class="drop" x1="' + f1(px) + '" y1="' + f1(py) + '" x2="' + f1(px-4) + '" y2="' + f1(py+13) +
                 '" stroke="' + mixHex("#9dbccb", "#c7d6e8", sky.dark) +
                 '" stroke-width="2.4" stroke-linecap="round" opacity=".8" style="animation-delay:-' + d + 's"/>';
        }
      }
    }
    return out + '</g>';
  }
  /* recolour the sky in place as the clock moves — gradient
     stops, stars, the sun/moon, cloud colour, and the
     window light — without rebuilding the room, so the
     drifting clouds and curtains never jump and a drag in
     progress is undisturbed */
  function refreshSky(){
    var wx = weather(), sky = wx.sky;
    var stops = [sky.top, sky.mid, mixHex(sky.mid, sky.hor, .65), sky.hor];
    WINDOWS.forEach(function(w){
      stops.forEach(function(c, i){
        var el = document.getElementById(w.clip + "Stop" + i);
        if (el) el.setAttribute("stop-color", c);
      });
      var stars = document.getElementById(w.clip + "Stars");
      if (stars) stars.setAttribute("opacity",
        ((wx.precip || wx.cloudy) ? 0 :
          Math.min(1, Math.max(0, (sky.dark - .3) / .7))).toFixed(3));
      var clouds = document.getElementById(w.clip + "Clouds");
      if (clouds){
        clouds.setAttribute("opacity", (1 - .35 * sky.dark).toFixed(3));
        var parts = clouds.querySelectorAll("g");
        for (var i = 0; i < parts.length; i++)
          parts[i].setAttribute("fill", sky.cloud);
      }
      if (w.sun){
        var body = document.getElementById("skyBody");
        if (body){
          var s = windowShape(w);
          var xs = s.map(function(p){ return p[0]; }),
              ys = s.map(function(p){ return p[1]; });
          body.innerHTML = skyBody(wx, Math.min.apply(null, xs),
            Math.min.apply(null, ys),
            Math.max.apply(null, xs) - Math.min.apply(null, xs),
            Math.max.apply(null, ys) - Math.min.apply(null, ys));
        }
      }
    });
    var pool = document.getElementById("floorPool");
    if (pool) pool.innerHTML = floorPool();
    var shaft = document.getElementById("sunlight");
    if (shaft) shaft.innerHTML = sunlight();
  }

  /* High on the right wall, a long FIX window — one fixed
     pane, no lattice, no curtains — and the single sun is
     seen through it. Its top edge is raised well above the
     4-pane windows' .34 top and the pane is taller than
     before (t -.30 to .10), reaching up into the enlarged
     frame. The usual 4-pane window stays on the left wall
     toward the back corner, clear of the long shelf in
     front of it, and one lower on the right wall above the
     desk; neither of those carries a sun. */
  var WINDOWS = [
    { side:"R", a0:.30, a1:1.30, t0:-.30, t1:.10, clip:"winClipFix", sun:true, fix:true },
    { side:"L", a0:.62, a1:.98, clip:"winClipL1" },
    { side:"R", a0:1.52, a1:1.88, clip:"winClip2" }
  ];
  function wallPt(side, a, t){
    return side === "L" ? [450 - 200*a, 60 + 92*a + 340*t]
                        : [450 + 200*a, 60 + 92*a + 340*t];
  }
  function windowShape(w){
    var t0 = w.t0 == null ? .34 : w.t0, t1 = w.t1 == null ? .66 : w.t1;
    return [wallPt(w.side,w.a0,t0), wallPt(w.side,w.a1,t0),
            wallPt(w.side,w.a1,t1), wallPt(w.side,w.a0,t1)];
  }
  /* How far each lower-window curtain reaches in from its
     side, by the room's recent mood (the same valence that
     steps the lightness down when sad and up when happy):
     the sadder the recent words run, the further the two
     curtains draw toward the middle and the narrower the
     opening between them — but they never meet, so a strip
     of sky and white light always stays in the centre;
     the happier, the further they pull back and the wider
     the opening. Neutral keeps the reach each curtain has
     always had. The sway animation is untouched, so the
     curtains still stir in the breeze at any opening. */
  function curtainReach(neutral, sad, happy){
    var mood = roomMoodValence();
    if (mood < 0) return neutral + (sad - neutral) * Math.min(1, -mood);
    return neutral + (happy - neutral) * Math.min(1, mood);
  }
  function drawWindow(w, curtain, wx, curtains){
    var frame = roomTheme().frame;
    var s = windowShape(w), am = (w.a0 + w.a1) / 2;
    var xs = s.map(function(p){ return p[0]; }), ys = s.map(function(p){ return p[1]; });
    var h = skyScene(wx, Math.min.apply(null,xs), Math.min.apply(null,ys),
                     Math.max.apply(null,xs)-Math.min.apply(null,xs),
                     Math.max.apply(null,ys)-Math.min.apply(null,ys),
                     w.clip, w.sun, w.fix, w.side);
    if (w.fix){
      /* one plain pane and a simple frame — no lattice,
         nothing to open, no sheen over the flat sky */
      h += polyP(s, "none", ' stroke="' + frame + '" stroke-width="6" stroke-linejoin="round"');
      return h;
    }
    /* the lower windows stand open, sliding-sash style: the
       back half is clear open sky (a touch brighter, no
       lattice, no glass), and its sash has slid over the
       front half — drawn as a second frame a few px into
       the room over the front pane, with a small handle by
       the meeting rail. The breeze from the opening is
       what stirs the curtains. */
    /* the open half's extra brightness is daylight's, so
       at night it all but vanishes against the dark sky */
    var openOp = (.04 + .10 * wx.sky.daylight).toFixed(3);
    h += polyP([wallPt(w.side,w.a0,.34),wallPt(w.side,am,.34),
                wallPt(w.side,am,.66),wallPt(w.side,w.a0,.66)],
               "#ffffff", ' opacity="' + openOp + '"');
    var c = wallPt(w.side,am,.50), d = wallPt(w.side,w.a1,.50);
    h += line(c[0],c[1],d[0],d[1],frame,5);
    var inward = w.side === "L" ? [5,2.5] : [-5,2.5];
    var sash = [wallPt(w.side,am,.34),wallPt(w.side,w.a1,.34),
                wallPt(w.side,w.a1,.66),wallPt(w.side,am,.66)]
               .map(function(p){ return [p[0]+inward[0], p[1]+inward[1]]; });
    h += polyP(sash, "#ffffff",
               ' fill-opacity="' + (.05 + .11 * wx.sky.daylight).toFixed(3) +
               '" stroke="' + frame + '" stroke-width="5" stroke-linejoin="round"');
    var a = wallPt(w.side,am,.34), b = wallPt(w.side,am,.66);
    h += line(a[0],a[1],b[0],b[1],frame,6);
    var h1 = wallPt(w.side,am+.025,.455), h2 = wallPt(w.side,am+.025,.545);
    h += line(f1(h1[0]+inward[0]),f1(h1[1]+inward[1]),
              f1(h2[0]+inward[0]),f1(h2[1]+inward[1]),"#c9a877",3.5);
    h += polyP(s, "none", ' stroke="' + frame + '" stroke-width="7" stroke-linejoin="round"');
    if (curtains){
      /* neutral reach .09, drawn in to .14 when the mood is
         at its saddest (a .08 strip of light left open in
         the middle of the .36-wide window) and pulled back
         to .055 at its happiest; a touch more opaque when
         drawn in, a touch sheerer when open. The paler
         inner band is colour, not a line, so the moving
         edge reads against the sky */
      var reach = curtainReach(.09, .14, .055);
      var mood = roomMoodValence();
      var cop = (mood < 0 ? .5 + .18 * Math.min(1, -mood)
                          : .5 - .08 * Math.min(1, mood)).toFixed(2);
      var l1 = wallPt(w.side,w.a0,.32), l2 = wallPt(w.side,w.a0+reach,.32);
      var l3 = wallPt(w.side,w.a0+reach-.02,.68), l4 = wallPt(w.side,w.a0,.68);
      var r1 = wallPt(w.side,w.a1-reach,.32), r2 = wallPt(w.side,w.a1,.32);
      var r3 = wallPt(w.side,w.a1,.68), r4 = wallPt(w.side,w.a1-reach+.02,.68);
      var lb = reach * .72, rb = reach * .72;
      h += '<g class="curtain">' + polyP([l1,l2,l3,l4], curtain, ' opacity="' + cop + '"') +
             polyP([wallPt(w.side,w.a0+lb,.32),l2,l3,
                    wallPt(w.side,w.a0+lb-.015,.68)], "#ffffff", ' opacity=".20"') + '</g>' +
           '<g class="curtain curtain-late">' + polyP([r1,r2,r3,r4], curtain, ' opacity="' + cop + '"') +
             polyP([r1,wallPt(w.side,w.a1-rb,.32),
                    wallPt(w.side,w.a1-rb+.015,.68),r4], "#ffffff", ' opacity=".20"') + '</g>';
    }
    return h;
  }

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
    var strength = (wx.precip ? .22 : wx.cloudy ? .42 : 1.12) *
      (1 + 1.75 * sad) * (.10 + .90 * daylight);
    if (sad) strength = Math.max(strength, sad * (.30 + .70 * daylight));
    var col = wx.precip ? "#eef3f6" : wx.cloudy ? "#f5f9fc" : "#f8fbff";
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
  /* ---- animals ---- */
  function quad(o){
    /* o: body, belly, ear(pointy|round|long|floppy|horn|antler|none), tail(up|long|curl|fluffy|thin|none),
       pattern(stripes|spots|patches|wool|none), snout, mane, trunk, neck */
    var s="";
    if(o.tail==="long") s+=aL("M-16 -24 Q-30 -20 -27 -4",o.body,5);
    if(o.tail==="up") s+=aL("M-16 -26 Q-26 -38 -20 -46",o.body,5.4);
    if(o.tail==="curl") s+=aL("M-17 -26 q-8 -2 -6 -9 q2 -6 8 -4",o.body,3.4);
    if(o.tail==="fluffy") s+=aE(-22,-30,8,13,o.accent||o.body,24);
    if(o.tail==="thin") s+=aL("M-17 -24 Q-27 -14 -24 -2",o.body,3);
    s+=aR(-14,-11,6,11,3,o.body)+aR(-4,-11,6,11,3,o.body)+aR(7,-11,6,11,3,o.body)+aR(15,-11,6,11,3,o.body);
    s+=aE(0,-20,19,12,o.body);
    if(o.belly) s+=aE(2,-15,12,7,o.belly);
    if(o.pattern==="stripes") s+=aL("M-10 -30 L-8 -14 M-1 -32 L1 -13 M8 -31 L9 -15",o.accent,3.4);
    if(o.pattern==="spots") s+=aC(-9,-25,4,o.accent)+aC(3,-29,3.2,o.accent)+aC(9,-18,3.6,o.accent)+aC(-3,-16,2.8,o.accent);
    if(o.pattern==="wool"){ var i; for(i=0;i<7;i++) s+=aC(-15+i*5.4,-30+(i%2)*5,6.4,A_WHITE); }
    if(o.neck) s+=aD("M10 -26 L20 -50 L29 -46 L19 -20Z",o.body);
    var hx=o.neck?26:17, hy=o.neck?-50:-31;
    if(o.mane) s+=aC(hx-3,hy+2,14,o.mane);
    if(o.ear==="pointy") s+=aP((hx-8)+","+(hy-6)+" "+(hx-6)+","+(hy-17)+" "+(hx-1)+","+(hy-8),o.body)+
                             aP((hx+2)+","+(hy-8)+" "+(hx+7)+","+(hy-17)+" "+(hx+9)+","+(hy-6),o.body);
    if(o.ear==="round") s+=aC(hx-7,hy-7,5,o.body)+aC(hx+7,hy-7,5,o.body)+aC(hx-7,hy-7,2.4,o.accent||A_PEACH)+aC(hx+7,hy-7,2.4,o.accent||A_PEACH);
    if(o.ear==="long") s+=aE(hx-5,hy-16,4,12,o.body,-12)+aE(hx+5,hy-16,4,12,o.body,12)+aE(hx-5,hy-16,1.9,8,A_ROSE,-12)+aE(hx+5,hy-16,1.9,8,A_ROSE,12);
    if(o.ear==="floppy") s+=aE(hx-8,hy-2,4.6,9,o.accent||o.body,14)+aE(hx+8,hy-2,4.6,9,o.accent||o.body,-14);
    if(o.ear==="horn") s+=aL("M"+(hx-6)+" "+(hy-7)+" q-6 -8 -1 -13 M"+(hx+6)+" "+(hy-7)+" q6 -8 1 -13",A_SAND,3.6);
    if(o.ear==="antler") s+=aL("M"+(hx-5)+" "+(hy-8)+" L"+(hx-11)+" "+(hy-20)+" M"+(hx-8)+" "+(hy-14)+" L"+(hx-15)+" "+(hy-16)+
                                " M"+(hx+5)+" "+(hy-8)+" L"+(hx+11)+" "+(hy-20)+" M"+(hx+8)+" "+(hy-14)+" L"+(hx+15)+" "+(hy-16),A_WOOD2,3);
    if(o.ear==="big") s+=aC(hx-10,hy-4,7,o.body)+aC(hx+10,hy-4,7,o.body)+aC(hx-10,hy-4,3.6,A_GREY)+aC(hx+10,hy-4,3.6,A_GREY);
    s+=aC(hx,hy,9.6,o.face||o.body);
    if(o.pattern==="patches") s+=aE(hx-4,hy-2,3.4,4.6,A_GREY,20)+aE(hx+4,hy-2,3.4,4.6,A_GREY,-20);
    if(o.snout) s+=aE(hx+6,hy+3,6,4.4,o.snout)+aC(hx+10,hy+2,1.8,"#7d8f99");
    if(o.trunk) s+=aL("M"+(hx+8)+" "+(hy+2)+" Q"+(hx+16)+" "+(hy+10)+" "+(hx+12)+" "+(hy+20),o.body,6);
    s+=eye(hx+2,hy-2);
    if(o.cheek) s+=aC(hx-4,hy+4,3,A_ROSE);
    return s;
  }
  function bird(o){
    var s="";
    if(o.fan){ var i; for(i=0;i<7;i++){ var a=-Math.PI/2+(i-3)*.34;
      s+=aE(f1(Math.cos(a)*24),f1(-26+Math.sin(a)*24),6,11,i%2?A_TEAL:A_BLUE,Math.round(a*180/Math.PI)+90)+
         aC(f1(Math.cos(a)*30),f1(-26+Math.sin(a)*30),3.2,A_GOLD); } }
    if(o.tailFeathers) s+=aP("-12,-24 -30,-38 -24,-18 -32,-24 -20,-12",o.accent||o.body);
    s+=aL("M-4 -10 L-4 0 M5 -10 L5 0",A_ORANGE,2.8);
    s+=aE(0,-20,16,12,o.body,-14);
    if(o.belly) s+=aE(4,-16,9.6,8,o.belly,-14);
    s+=aE(-3,-22,10,6.4,o.wing||o.body,-24);
    if(o.neckCurve) s+=aL("M10 -26 Q22 -34 17 -46",o.body,7);
    var hx=o.neckCurve?17:13, hy=o.neckCurve?-47:-33;
    if(o.crest) s+=aC(hx-3,hy-9,3.6,o.crest)+aC(hx+1,hy-11,3.8,o.crest)+aC(hx+5,hy-9,3.4,o.crest);
    if(o.earTufts) s+=aP((hx-9)+","+(hy-4)+" "+(hx-7)+","+(hy-14)+" "+(hx-2)+","+(hy-7),o.body)+
                       aP((hx+9)+","+(hy-4)+" "+(hx+7)+","+(hy-14)+" "+(hx+2)+","+(hy-7),o.body);
    s+=aC(hx,hy,8.6,o.face||o.body);
    if(o.facePatch) s+=aE(hx,hy+1,6.4,6,A_WHITE);
    if(o.beak==="flat") s+=aE(hx+10,hy+2,6.4,3.2,A_ORANGE);
    else if(o.beak==="long") s+=aP((hx+6)+","+(hy-1)+" "+(hx+24)+","+(hy+5)+" "+(hx+6)+","+(hy+4),A_ORANGE);
    else if(o.beak==="hook") s+=aD("M"+(hx+6)+" "+(hy-3)+" Q"+(hx+15)+" "+(hy-1)+" "+(hx+11)+" "+(hy+6)+" Q"+(hx+7)+" "+(hy+3)+" "+(hx+6)+" "+(hy+2)+"Z",A_GOLD);
    else s+=aP((hx+7)+","+(hy-2)+" "+(hx+15)+","+(hy+1)+" "+(hx+7)+","+(hy+4),A_ORANGE);
    s+=eye(hx+2,hy-2);
    if(o.cheek) s+=aC(hx-3,hy+3,2.8,A_ROSE);
    return s;
  }
  function fishShape(x,y,sc,f,accent){
    return '<g transform="translate('+x+' '+y+') scale('+sc+')">'+
      aP("8,0 20,-8 20,8",accent||f)+aE(0,0,14,8,f)+aE(-2,-6,6,3.4,accent||f,-24)+eye(-8,-2)+'</g>';
  }
  function tank(inner){
    return aR(-24,-44,48,42,5,"#cfe8ef")+aR(-24,-44,48,10,5,"#e6f3f7")+inner+aR(-26,-3,52,4,2,A_WOOD);
  }
  function insect(t,f,accent){
    var s="";
    if(t==="butterfly") s=aE(-14,-34,13,9,f,-32)+aE(14,-34,13,9,f,32)+aE(-11,-16,10,7.4,accent,28)+aE(11,-16,10,7.4,accent,-28)+
      aE(0,-25,3.6,12,A_BROWN)+aC(0,-38,4.4,A_BROWN)+aL("M-2 -41 Q-8 -50 -13 -51 M2 -41 Q8 -50 13 -51",A_BROWN,2);
    else if(t==="ladybug") s=aL("M-14 -8 L-20 -2 M14 -8 L20 -2 M-15 -16 L-22 -14 M15 -16 L22 -14",A_GREY,2.6)+
      aD("M-18 -6 A18 17 0 0 1 18 -6Z",A_RED)+aL("M0 -23 L0 -6","#a97c7c",3)+
      aC(-8,-16,3.2,A_GREY)+aC(8,-16,3.2,A_GREY)+aC(-5,-9,2.6,A_GREY)+aC(6,-10,2.6,A_GREY)+aC(0,-24,5,A_GREY)+eye(-2,-25)+eye(2,-25);
    else if(t==="bee") s=aE(-9,-38,11,6,A_WHITE,-26)+aE(10,-39,10,5.6,A_WHITE,24)+aE(0,-19,17,13,A_GOLD)+
      aE(-4,-19,4.6,12,A_BROWN)+aE(5,-19,3.6,11,A_BROWN)+eye(12,-23)+aC(13,-16,2.8,A_ROSE);
    else if(t==="ant") s=aL("M-8 -10 L-14 0 M0 -10 L-2 0 M8 -10 L13 0",A_BROWN,2.6)+
      aE(-14,-16,9,7,f)+aC(0,-15,6.4,f)+aC(11,-19,6,f)+aL("M13 -24 Q17 -32 22 -33 M9 -24 Q8 -33 3 -36",A_BROWN,2)+eye(13,-20);
    else if(t==="spider") s=aL("M-10 -22 L-24 -32 M-12 -16 L-27 -18 M-11 -10 L-24 -4 M10 -22 L24 -32 M12 -16 L27 -18 M11 -10 L24 -4",A_GREY,3)+
      aE(0,-18,13,11,f)+aC(0,-30,7,f)+eye(-3,-31)+eye(3,-31)+smile(0,-27);
    else if(t==="cicada") s=aE(-13,-26,8,17,"#dcefe8",28)+aE(13,-26,8,17,"#dcefe8",-28)+aE(0,-20,9,16,f)+
      aC(0,-37,7,f)+eye(-4,-38)+eye(4,-38);
    else if(t==="dragonfly") s=aE(-17,-36,16,5,"#dcefe8",-18)+aE(17,-36,16,5,"#dcefe8",18)+
      aE(-15,-27,13,4.4,"#cfe8ef",16)+aE(15,-27,13,4.4,"#cfe8ef",-16)+
      aL("M0 -34 L0 -4",f,5.4)+aC(0,-38,5.4,f)+eye(-2,-39)+eye(2,-39);
    else if(t==="firefly") s=aC(0,-18,19,"#f6ecc0")+aE(-10,-34,9,5,A_WHITE,-26)+aE(10,-34,9,5,A_WHITE,24)+
      aE(0,-20,11,13,f)+aE(0,-12,7.6,7,A_YELLOW)+aC(0,-34,5.4,A_BROWN)+eye(-2,-35)+eye(2,-35);
    else if(t==="beetle"||t==="stag") s=aL("M-12 -8 L-19 -1 M12 -8 L19 -1 M-14 -18 L-22 -16 M14 -18 L22 -16",A_BROWN,2.8)+
      aE(0,-19,14,16,f)+aL("M0 -34 L0 -5",accent,3)+aC(0,-36,6.4,f)+
      (t==="beetle"? aL("M0 -41 Q1 -54 10 -56",A_BROWN,4.4)+aL("M7 -53 L13 -50",A_BROWN,3)
                   : aL("M-4 -40 Q-14 -50 -11 -58 M4 -40 Q14 -50 11 -58",A_BROWN,4)+aL("M-12 -52 L-18 -50 M12 -52 L18 -50",A_BROWN,3))+
      eye(-3,-37)+eye(3,-37);
    else if(t==="grasshopper") s=aL("M-6 -14 L-20 -30 L-16 -2 M4 -12 L2 0 M12 -12 L16 0",A_DGREEN,3.4)+
      aE(-2,-20,18,8,f,-10)+aE(-4,-25,13,5,accent,-16)+aC(16,-26,6.4,f)+
      aL("M18 -31 Q24 -42 29 -44",A_DGREEN,2)+eye(18,-27);
    else if(t==="mantis") s=aL("M-4 -16 L-16 0 M6 -16 L4 0 M12 -24 L24 -34 L19 -20 M10 -28 L22 -42 L26 -28",A_DGREEN,3.6)+
      aE(-6,-24,16,7,f,-24)+aP("8,-44 20,-44 14,-30",f)+eye(11,-39)+eye(17,-39);
    return s;
  }
  function animalTitle(t,c){
    var q={
      "猫":{body:A_PEACH,ear:"pointy",tail:"up",belly:A_WHITE,cheek:1},
      "犬":{body:A_SAND,ear:"floppy",tail:"up",accent:A_WOOD2,snout:A_WHITE},
      "うさぎ":{body:A_WHITE,ear:"long",tail:"none",belly:A_WHITE,cheek:1},
      "くま":{body:A_WOOD2,ear:"round",tail:"none",belly:A_SAND,snout:A_SAND,accent:A_SAND},
      "きつね":{body:A_ORANGE,ear:"pointy",tail:"fluffy",accent:A_WHITE,belly:A_WHITE},
      "たぬき":{body:A_GREY,ear:"round",tail:"fluffy",accent:A_BROWN,belly:A_CREAM,face:A_CREAM},
      "しか":{body:A_PEACH,ear:"antler",tail:"thin",belly:A_WHITE,pattern:"spots",accent:A_WHITE},
      "りす":{body:A_ORANGE,ear:"pointy",tail:"fluffy",accent:A_PEACH,belly:A_CREAM},
      "ハリネズミ":{body:A_BROWN,ear:"round",tail:"none",face:A_SAND,accent:A_SAND},
      "パンダ":{body:A_WHITE,ear:"round",tail:"none",accent:A_GREY,pattern:"patches"},
      "コアラ":{body:A_GREY,ear:"big",tail:"none",belly:A_WHITE,accent:A_WHITE},
      "ぞう":{body:A_BLUE,ear:"big",tail:"thin",trunk:1,accent:A_SKY},
      "きりん":{body:A_YELLOW,ear:"round",tail:"thin",neck:1,pattern:"spots",accent:A_ORANGE},
      "しまうま":{body:A_WHITE,ear:"pointy",tail:"thin",pattern:"stripes",accent:A_GREY},
      "ライオン":{body:A_PEACH,ear:"round",tail:"thin",mane:A_ORANGE},
      "トラ":{body:A_ORANGE,ear:"round",tail:"long",pattern:"stripes",accent:A_BROWN,belly:A_WHITE},
      "さる":{body:A_WOOD2,ear:"round",tail:"long",face:A_PEACH,belly:A_PEACH,accent:A_PEACH},
      "ひつじ":{body:A_WHITE,ear:"floppy",tail:"none",pattern:"wool",face:A_GREY,accent:A_GREY},
      "やぎ":{body:A_WHITE,ear:"horn",tail:"up",belly:A_CREAM},
      "うま":{body:A_WOOD2,ear:"pointy",tail:"fluffy",accent:A_BROWN,snout:A_PEACH},
      "うし":{body:A_WHITE,ear:"horn",tail:"thin",pattern:"spots",accent:A_GREY,snout:A_ROSE},
      "ぶた":{body:A_ROSE,ear:"pointy",tail:"curl",snout:A_PEACH,cheek:1},
      "モグラ":{body:A_GREY,ear:"none",tail:"thin",snout:A_ROSE,belly:A_CREAM},
      "ビーバー":{body:A_WOOD2,ear:"round",tail:"fluffy",accent:A_BROWN,snout:A_SAND},
      "そり犬":{body:A_GREY,ear:"pointy",tail:"fluffy",accent:A_WHITE,belly:A_WHITE},
      "アルマジロ":{body:A_PEACH,ear:"pointy",tail:"long",pattern:"stripes",accent:A_WOOD2}
    };
    var keys=Object.keys(q), i;
    for(i=0;i<keys.length;i++) if(t.indexOf(keys[i])!==-1){
      var s=quad(q[keys[i]]);
      if(keys[i]==="ハリネズミ") s=aD("M-22 -4 L-20 -16 L-13 -12 L-14 -24 L-6 -19 L-5 -30 L2 -22 L7 -32 L10 -21 L16 -25 L15 -13 L20 -14 L17 -4Z",A_BROWN)+
        aE(15,-11,8.6,7.4,A_SAND)+eye(18,-12)+aC(22,-8,2.2,"#7d8f99");
      if(keys[i]==="アルマジロ") s=aE(0,-16,20,15,A_PEACH)+aL("M-12 -28 Q-16 -16 -12 -5 M-2 -31 Q-5 -16 -2 -3 M8 -29 Q6 -16 8 -5",A_WOOD2,3.4)+
        aE(20,-12,7,6,A_SAND)+eye(22,-13)+aL("M-19 -12 Q-29 -8 -27 0",A_PEACH,4);
      return s;
    }
    if(t.indexOf("カンガルー")!==-1) return aL("M-12 -16 Q-28 -10 -26 0",A_PEACH,6)+
      aE(-18,-2,11,4.4,A_PEACH)+aE(8,-2,11,4.4,A_PEACH)+aE(-2,-22,14,17,A_PEACH,-10)+
      aE(3,-18,8,11,A_CREAM,-10)+aC(6,-24,6,A_CREAM)+aE(12,-44,4,11,A_PEACH,-14)+aE(20,-43,4,11,A_PEACH,16)+
      aC(15,-36,8.6,A_PEACH)+aE(22,-32,5.6,4,A_CREAM)+eye(17,-38);
    var b={
      "あひる":{body:A_YELLOW,beak:"flat",wing:A_GOLD,cheek:1},
      "にわとり":{body:A_WHITE,crest:A_RED,beak:"point",wing:A_SAND,tailFeathers:1,accent:A_TEAL},
      "ひよこ":{body:A_YELLOW,beak:"point",wing:A_GOLD,cheek:1},
      "ふくろう":{body:A_WOOD2,earTufts:1,facePatch:1,belly:A_SAND,wing:A_BROWN},
      "すずめ":{body:A_PEACH,beak:"point",wing:A_WOOD2,belly:A_WHITE,cheek:1},
      "つばめ":{body:A_NAVY,beak:"point",wing:A_BLUE,belly:A_WHITE,tailFeathers:1,accent:A_NAVY},
      "かもめ":{body:A_WHITE,beak:"point",wing:A_GREY,belly:A_WHITE},
      "白鳥":{body:A_WHITE,beak:"point",wing:A_CREAM,neckCurve:1},
      "フラミンゴ":{body:A_ROSE,beak:"hook",wing:A_PINK,neckCurve:1},
      "くじゃく":{body:A_TEAL,beak:"point",wing:A_BLUE,fan:1,crest:A_TEAL},
      "オウム":{body:A_RED,beak:"hook",wing:A_TEAL,tailFeathers:1,accent:A_BLUE,cheek:1},
      "インコ":{body:A_MINT,beak:"hook",wing:A_TEAL,cheek:1},
      "カラス":{body:A_GREY,beak:"point",wing:A_BLUE,tailFeathers:1,accent:A_GREY},
      "はと":{body:A_GREY,beak:"point",wing:A_BLUE,belly:A_WHITE},
      "わし":{body:A_BROWN,beak:"hook",wing:A_WOOD2,face:A_WHITE,tailFeathers:1,accent:A_WHITE},
      "ペリカン":{body:A_WHITE,beak:"long",wing:A_GREY}
    };
    keys=Object.keys(b);
    for(i=0;i<keys.length;i++) if(t.indexOf(keys[i])!==-1) return bird(b[keys[i]]);
    if(t.indexOf("ペンギン")!==-1) return aE(-8,-2,7,3.6,A_ORANGE)+aE(8,-2,7,3.6,A_ORANGE)+
      aE(0,-24,15,23,A_NAVY)+aE(0,-19,10,16,A_WHITE)+aE(-15,-26,5,12,A_NAVY,18)+aE(15,-26,5,12,A_NAVY,-18)+
      eye(-4,-38)+eye(4,-38)+aP("-3,-34 3,-34 0,-30",A_ORANGE)+aC(-8,-33,2.8,A_ROSE)+aC(8,-33,2.8,A_ROSE);
    if(t.indexOf("かえる")!==-1||t.indexOf("カエル")!==-1) return aE(-16,-3,8.6,4.6,A_DGREEN)+aE(16,-3,8.6,4.6,A_DGREEN)+
      aE(0,-16,18,14.6,t.indexOf("カエル")!==-1?A_MINT:A_LEAF)+aE(0,-10,10.6,8,"#eef3df")+aC(-9,-30,6.4,A_LEAF)+aC(9,-30,6.4,A_LEAF)+
      aC(-9,-30,3,A_WHITE)+aC(9,-30,3,A_WHITE)+eye(-9,-30)+eye(9,-30)+smile(0,-18)+aC(-13,-19,3,A_ROSE)+aC(13,-19,3,A_ROSE);
    if(t.indexOf("亀")!==-1) return aE(-14,-3,7,4,A_GREEN)+aE(9,-3,7,4,A_GREEN)+
      aD("M-21 -4 A21 18 0 0 1 16 -4Z",A_DEEP)+aC(-3,-15,6.4,A_LEAF)+aC(8,-11,4.6,A_LEAF)+
      aC(21,-11,6.4,A_MINT)+eye(23,-12)+smile(22,-8);
    if(t.indexOf("わに")!==-1) return aE(-4,-11,22,9,A_LEAF)+aP("-24,-13 -36,-6 -24,-4",A_DGREEN)+
      aD("M14 -17 L34 -13 L34 -7 L14 -6Z",A_LEAF)+aP("20,-7 23,-7 21.5,-3 26,-7 29,-7 27.5,-3",A_WHITE)+
      aC(13,-19,4.6,A_LEAF)+eye(13,-19)+aL("M-14 -18 L-10 -12 M-4 -20 L0 -13 M6 -19 L9 -13",A_DGREEN,3)+
      aR(-14,-6,7,6,3,A_DGREEN)+aR(6,-6,7,6,3,A_DGREEN);
    if(t.indexOf("へび")!==-1) return aE(0,-7,20,8,A_LEAF)+aE(-4,-15,15,7.4,A_MINT)+aE(2,-22,10,6,A_LEAF)+
      aL("M8 -24 Q16 -34 22 -36",A_LEAF,7)+aC(23,-37,6.4,A_LEAF)+eye(25,-38)+aL("M29 -36 L36 -38 M36 -38 L34 -34",A_ROSE,2)+
      aC(-8,-16,3,A_YELLOW)+aC(4,-23,2.6,A_YELLOW);
    if(t.indexOf("とかげ")!==-1||t.indexOf("ヤモリ")!==-1||t.indexOf("カメレオン")!==-1){
      var col=t.indexOf("カメレオン")!==-1?A_TEAL:t.indexOf("ヤモリ")!==-1?"#d8c9b8":A_LEAF;
      return aL("M-16 -14 Q-30 -18 -28 -30 Q-27 -38 -20 -36",col,5)+
        aE(-2,-16,17,9,col,-8)+aC(15,-22,7.6,col)+aC(17,-24,3.4,A_WHITE)+eye(17,-24)+
        aL("M-10 -9 L-16 0 M8 -9 L12 0",col,4)+aC(-8,-20,3.4,A_YELLOW)+aC(2,-15,2.8,A_ROSE);
    }
    if(t.indexOf("かに")!==-1) return aL("M-14 -12 L-24 -4 M-15 -18 L-26 -16 M14 -12 L24 -4 M15 -18 L26 -16",A_RED,3.4)+
      aC(-20,-30,8,A_RED)+aC(20,-30,8,A_RED)+aP("-20,-36 -13,-42 -15,-31",A_PEACH)+aP("20,-36 13,-42 15,-31",A_PEACH)+
      aE(0,-17,16,11,A_RED)+aL("M-5 -26 L-5 -34 M5 -26 L5 -34",A_RED,3)+aC(-5,-36,3.6,A_WHITE)+aC(5,-36,3.6,A_WHITE)+eye(-5,-36)+eye(5,-36)+smile(0,-17);
    if(t.indexOf("えび")!==-1) return aD("M-18 -6 Q-24 -30 2 -40 Q24 -46 26 -30 Q27 -16 12 -12 Q24 -6 16 0 Q-4 4 -18 -6Z",A_PEACH)+
      aL("M-8 -34 Q-4 -22 -10 -12 M4 -38 Q8 -26 2 -15 M15 -36 Q18 -26 13 -17",A_RED,3)+
      aP("-18,-8 -30,-16 -28,-2",A_RED)+eye(20,-32)+aL("M22 -38 Q30 -48 36 -49 M18 -40 Q22 -52 28 -55",A_RED,2.2);
    if(t.indexOf("たこ")!==-1) return aL("M-16 -14 Q-20 -2 -13 0 M-6 -12 Q-8 0 -2 0 M5 -12 Q5 0 11 0 M15 -14 Q20 -3 14 0",A_ROSE,6)+
      aD("M-18 -12 A18 20 0 0 1 18 -12Z",A_ROSE)+eye(-6,-24)+eye(6,-24)+smile(0,-19)+aC(-12,-19,3.2,A_PINK)+aC(12,-19,3.2,A_PINK);
    if(t.indexOf("いか")!==-1) return aL("M-10 -16 Q-13 -2 -7 0 M0 -15 L0 0 M10 -16 Q13 -2 7 0",A_PEACH,5)+
      aP("-8,-18 8,-18 15,-44 0,-52 -15,-44",A_PEACH)+aE(-13,-38,7,10,A_ROSE,-30)+aE(13,-38,7,10,A_ROSE,30)+eye(-5,-24)+eye(5,-24);
    if(t.indexOf("くらげ")!==-1) return aL("M-13 -22 q-4 10 1 20 M-4 -24 q-3 12 1 24 M5 -24 q3 12 -1 24 M13 -22 q4 10 -1 20",A_LILAC,4)+
      aD("M-18 -22 A18 17 0 0 1 18 -22Z",A_LILAC)+aC(-7,-31,3.4,A_WHITE)+eye(-5,-27)+eye(5,-27)+smile(0,-23);
    if(t.indexOf("ひとで")!==-1) return aStar(0,-20,21,A_ORANGE)+aC(0,-20,4,A_PEACH)+
      aC(-9,-27,2,A_PEACH)+aC(9,-27,2,A_PEACH)+aC(-11,-13,2,A_PEACH)+aC(11,-13,2,A_PEACH)+eye(-3,-21)+eye(3,-21);
    if(t.indexOf("貝殻")!==-1) return aD("M0 0 L-22 -26 A24 24 0 0 1 22 -26Z",A_PEACH)+
      aL("M0 -2 L-16 -28 M0 -2 L-7 -34 M0 -2 L0 -36 M0 -2 L7 -34 M0 -2 L16 -28",A_ROSE,2.6)+aC(0,-3,4,A_ROSE);
    if(t.indexOf("サンゴ")!==-1) return aL("M0 0 L0 -30 M0 -18 L-14 -32 M0 -24 L13 -38 M-14 -32 L-20 -44 M-14 -32 L-8 -46 M13 -38 L10 -50 M13 -38 L21 -47",A_ROSE,6.4)+
      aC(-20,-45,4,A_PINK)+aC(10,-51,4,A_PINK)+aC(21,-48,4,A_PINK);
    if(t.indexOf("クジラ")!==-1) return aP("-18,-22 -32,-34 -28,-16 -34,-12 -19,-12",A_BLUE)+
      aE(0,-19,22,13,A_BLUE)+aE(3,-12,16,7,A_WHITE)+eye(14,-21)+smile(17,-16)+
      aL("M6 -33 q-2 -8 -8 -10 M8 -33 q1 -9 7 -11",A_SKY,3);
    if(t.indexOf("イルカ")!==-1) return aP("-16,-18 -30,-28 -27,-12 -33,-8 -17,-9",A_SKY)+
      aD("M-18 -14 Q-6 -34 14 -30 Q30 -26 32 -18 Q24 -12 8 -12 Q-10 -12 -18 -14Z",A_SKY)+
      aP("-2,-29 4,-40 9,-28",A_BLUE)+aE(2,-17,7,4,A_BLUE,30)+eye(20,-21);
    if(t.indexOf("ちょうちょ")!==-1||t.indexOf("蝶")!==-1) return insect("butterfly",c,A_PINK);
    if(t.indexOf("てんとう虫")!==-1) return insect("ladybug",c,A_GREY);
    if(t.indexOf("かたつむり")!==-1||t.indexOf("カタツムリ")!==-1) return aE(2,-5,21,6,A_SAND)+
      aC(-8,-20,14,c)+aC(-8,-20,8,A_WHITE)+aC(-8,-20,3.6,c)+aC(17,-12,6,A_SAND)+
      aL("M15 -17 L11 -28 M20 -17 L23 -28",A_WOOD2,2.6)+aC(11,-29,2.8,c)+aC(23,-29,2.8,c)+eye(19,-13);
    if(t.indexOf("みつばち")!==-1) return insect("bee",c,A_BROWN);
    if(t.indexOf("あり")!==-1||t.indexOf("アリ")!==-1) return (t.indexOf("アリ型")!==-1?basePlinth(A_WOOD):"")+insect("ant",A_BROWN,c);
    if(t.indexOf("クモ")!==-1) return insect("spider",A_GREY,c);
    if(t.indexOf("せみ")!==-1) return insect("cicada",A_DEEP,c);
    if(t.indexOf("とんぼ")!==-1) return insect("dragonfly",A_TEAL,c);
    if(t.indexOf("ほたる")!==-1) return insect("firefly",A_BROWN,c);
    if(t.indexOf("かぶと虫")!==-1) return insect("beetle",A_WOOD2,c);
    if(t.indexOf("くわがた")!==-1) return insect("stag",A_BROWN,c);
    if(t.indexOf("バッタ")!==-1) return insect("grasshopper",A_LEAF,A_MINT);
    if(t.indexOf("かまきり")!==-1) return insect("mantis",A_LEAF,c);
    return null;
  }
  /* ---- plants & nature decor ---- */
  function treeCanopy(t){
    if(/桜/.test(t)) return aC(-13,-42,12,A_ROSE)+aC(12,-46,13,A_PINK)+aC(0,-56,13,"#f2c4ce")+aC(-4,-38,4,A_WHITE)+aC(9,-52,3.4,A_WHITE);
    if(/もみじ/.test(t)) return aC(-13,-42,11,A_ORANGE)+aC(12,-46,12,A_RED)+aC(0,-55,12,A_PEACH);
    if(/いちょう/.test(t)) return aC(-13,-42,11,A_YELLOW)+aC(12,-46,12,A_GOLD)+aC(0,-55,12,"#f6e3a1");
    if(/柳/.test(t)) return aL("M-16 -52 Q-20 -30 -16 -16 M-6 -57 Q-8 -32 -5 -14 M5 -57 Q7 -32 5 -14 M15 -52 Q19 -30 15 -16",A_LEAF,5)+aE(0,-54,17,9,A_MINT);
    if(/椰子/.test(t)) return aL("M0 -46 Q-20 -58 -30 -48 M0 -46 Q-12 -64 -24 -62 M0 -46 Q0 -66 8 -64 M0 -46 Q16 -62 27 -56 M0 -46 Q24 -52 30 -40",A_DGREEN,5)+aC(-4,-44,4.4,A_BROWN)+aC(5,-43,4.4,A_BROWN);
    if(/杉/.test(t)) return aP("-13,-30 13,-30 0,-52",A_DEEP)+aP("-9,-44 9,-44 0,-66",A_DGREEN);
    if(/松/.test(t)) return aE(-14,-40,13,7,A_DGREEN,-16)+aE(13,-46,14,7.6,A_LEAF,14)+aE(0,-56,13,7,A_DGREEN);
    if(/オリーブ/.test(t)) return aC(-12,-43,11,"#b5c99b")+aC(11,-47,12,A_MINT)+aC(0,-56,11,"#c9d8b4")+aC(-8,-40,2.8,A_DEEP)+aC(7,-50,2.8,A_DEEP)+aC(13,-40,2.6,A_DEEP);
    var fruit=/りんご/.test(t)?A_RED:/みかん/.test(t)?A_ORANGE:/柿/.test(t)?"#e09a5f":/梅/.test(t)?A_ROSE:/桃/.test(t)?A_PEACH:/梨/.test(t)?"#e8e0a8":null;
    if(fruit) return aC(-12,-43,12,A_LEAF)+aC(11,-47,12.6,A_MINT)+aC(0,-56,12,A_LEAF)+
      aC(-13,-40,3.6,fruit)+aC(2,-52,3.6,fruit)+aC(13,-42,3.6,fruit)+aC(-3,-44,3.2,fruit);
    return aC(-12,-43,12,A_LEAF)+aC(11,-47,12.6,A_MINT)+aC(0,-56,12,A_DEEP);
  }
  function flowerHead(t,x,y){
    if(/ひまわり/.test(t)) return petals(x,y,13,A_YELLOW,A_BROWN,9);
    if(/朝顔/.test(t)) return aD("M"+(x-10)+" "+(y-8)+" Q"+x+" "+(y+4)+" "+(x+10)+" "+(y-8)+" Q"+x+" "+(y-16)+" "+(x-10)+" "+(y-8)+"Z",A_BLUE)+aC(x,y-6,3.4,A_WHITE);
    if(/コスモス/.test(t)) return petals(x,y,10,A_PINK,A_YELLOW,8);
    if(/チューリップ/.test(t)) return aD("M"+(x-8)+" "+(y-11)+" L"+x+" "+(y-3)+" L"+(x+8)+" "+(y-11)+" L"+(x+8)+" "+(y+5)+" Q"+x+" "+(y+10)+" "+(x-8)+" "+(y+5)+"Z",A_ROSE);
    if(/バラ/.test(t)) return aC(x,y,9,A_RED)+aC(x,y,5.6,A_ROSE)+aC(x,y,2.6,A_RED)+leafAt(x-11,y+6,7,3.4,-30)+leafAt(x+11,y+6,7,3.4,30);
    if(/菊/.test(t)) return petals(x,y,10,A_WHITE,A_YELLOW,10);
    if(/百合/.test(t)) return aE(x-8,y-4,5,11,A_WHITE,-36)+aE(x+8,y-4,5,11,A_WHITE,36)+aE(x,y-7,5.4,12,"#f6e8ee")+aC(x,y,2.8,A_GOLD);
    if(/紫陽花/.test(t)){ var s="",i; for(i=0;i<8;i++){ var a=i*Math.PI/4;
      s+=aC(f1(x+Math.cos(a)*7),f1(y+Math.sin(a)*7),5.4,i%2?A_LILAC:A_BLUE); } return s+aC(x,y,5,A_LILAC); }
    if(/ラベンダー/.test(t)) return aL("M"+x+" "+(y+12)+" L"+x+" "+(y-4),A_DGREEN,2.6)+
      aE(x,y-9,4.6,10,A_PURPLE)+aC(x-4,y-6,2.6,A_LILAC)+aC(x+4,y-12,2.6,A_LILAC);
    if(/菜の花/.test(t)) return petals(x,y,8,A_YELLOW,"#e8c96b",5);
    if(/すずらん/.test(t)) return aL("M"+x+" "+(y+12)+" Q"+(x+8)+" "+(y-6)+" "+(x+13)+" "+(y-8),A_DGREEN,2.6)+
      aD("M"+(x+6)+" "+(y-4)+" a5 6 0 0 1 10 0 l-1.6 4 h-6.8Z",A_WHITE)+
      aD("M"+(x-9)+" "+(y+2)+" a5 6 0 0 1 10 0 l-1.6 4 h-6.8Z",A_WHITE)+leafAt(x-8,y+10,8,3.6,-40);
    if(/たんぽぽ/.test(t)) return petals(x,y,10,A_YELLOW,"#e8c96b",10);
    if(/クローバー/.test(t)) return aC(x-6,y-5,6,A_LEAF)+aC(x+6,y-5,6,A_LEAF)+aC(x,y+3,6,A_DGREEN)+aL("M"+x+" "+(y+6)+" L"+x+" "+(y+14),A_DGREEN,2.6);
    return petals(x,y,10,A_PINK,A_YELLOW,6);
  }
  function vaseFlowers(t,c){
    var s=aL("M0 -18 L-13 -36 M0 -18 L0 -40 M0 -18 L13 -36",A_DGREEN,3);
    if(/ラベンダー/.test(t)) s+=flowerHead(t,-13,-42)+flowerHead(t,0,-47)+flowerHead(t,13,-42);
    else if(/ひまわり|紫陽花/.test(t)) s+=leafAt(-14,-30,9,4,-36)+leafAt(14,-30,9,4,36)+flowerHead(t,0,-44);
    else s+=flowerHead(t,-13,-42)+flowerHead(t,0,-48)+flowerHead(t,13,-42);
    return s+aD("M-11 0 Q-14 -13 -6 -20 L6 -20 Q14 -13 11 0 Q0 3 -11 0Z",c);
  }
  function natureTitle(t,c){
    if(/の置物|のぬいぐるみ|型の置物/.test(t)||t==="貝殻"){ var a=animalTitle(t,c); if(a) return a; }
    if(/盆栽の|鉢植えの竹/.test(t)){
      if(/竹/.test(t)) return aPot(30,16)+aR(-13,-58,5,44,2.4,A_LEAF)+aR(-2,-66,5,52,2.4,A_DGREEN)+aR(9,-54,5,40,2.4,A_LEAF)+
        aL("M-13 -44 L-8 -44 M-2 -52 L3 -52 M9 -40 L14 -40",A_MINT,2.4)+
        leafAt(-18,-58,10,4,-34)+leafAt(18,-62,10,4,30)+leafAt(2,-70,10,4,-8);
      return aPot(36,14,A_BLUE)+aL("M0 -14 Q-4 -28 3 -38",A_BROWN,5.6)+treeCanopy(t);
    }
    if(/ぶどう棚|藤棚/.test(t)){
      var col=/藤/.test(t)?A_LILAC:A_PURPLE, s=aL("M-22 0 L-22 -44 M22 0 L22 -44 M-26 -44 L26 -44",A_WOOD2,4.4)+
        aE(-14,-47,13,7,A_LEAF)+aE(8,-49,15,7.6,A_MINT)+aE(20,-45,10,6,A_LEAF);
      [-16,0,16].forEach(function(x){ s+=aC(x,-36,4,col)+aC(x-4,-30,3.6,col)+aC(x+4,-30,3.6,col)+aC(x,-24,3.4,col); });
      return s;
    }
    if(/の花瓶$/.test(t)) return vaseFlowers(t,A_TEAL)+aC(0,-10,3.4,A_WHITE);
    if(/花瓶の/.test(t)) return vaseFlowers(t,c);
    if(/サボテン/.test(t)) return aPot(26,17)+aL("M-6 -34 Q-17 -34 -16 -45 M6 -27 Q16 -27 15 -38",A_DGREEN,7.6)+
      aR(-7,-50,14,34,7,A_LEAF)+petals(0,-53,6,A_ROSE,A_YELLOW,5);
    if(/多肉植物/.test(t)){ var s2=aPot(30,15),i; for(i=0;i<7;i++){ var an=-Math.PI/2+(i-3)*.5;
      s2+=aE(f1(Math.cos(an)*13),f1(-24+Math.sin(an)*9),6.4,9.6,i%2?A_TEAL:A_MINT,Math.round(an*180/Math.PI)+90); }
      return s2+aC(0,-26,6,A_TEAL); }
    if(/観葉植物/.test(t)) return aPot(28,19)+aL("M0 -19 L0 -40",A_DGREEN,4)+
      leafAt(-15,-42,14,6.4,-40)+leafAt(15,-42,14,6.4,40)+leafAt(-10,-56,13,6,-58,A_MINT)+
      leafAt(10,-56,13,6,58)+leafAt(0,-64,7,15,0,A_DEEP)+leafAt(-17,-28,11,5,-18,A_MINT)+leafAt(17,-28,11,5,18);
    if(t==="盆栽") return aPot(36,14,A_TEAL)+aL("M-2 -14 Q-8 -26 2 -34 Q10 -40 8 -46",A_BROWN,5.6)+
      aE(-13,-38,13,7.6,A_LEAF)+aE(11,-50,14,8,A_MINT)+aE(0,-30,11,6.4,A_DGREEN);
    if(/苔玉/.test(t)) return aR(-17,-4,34,4.6,2.3,A_WOOD)+aC(0,-19,16,A_LEAF)+aC(-7,-26,4,A_MINT)+aC(8,-15,3.6,A_DGREEN)+
      sprig(-4,-32,A_MINT)+sprig(7,-30);
    if(/きのこ/.test(t)) return aR(-6,-19,12,19,4.6,A_CREAM)+aD("M-20 -16 Q0 -42 20 -16 Q0 -9 -20 -16Z",A_RED)+
      aC(-8,-24,3.4,A_WHITE)+aC(6,-28,2.8,A_WHITE)+aC(11,-19,2.2,A_WHITE);
    if(/どんぐり/.test(t)) return leafAt(13,-38,10,4.6,-28)+aD("M-13 -22 Q-13 -2 0 2 Q13 -2 13 -22Z","#e0b184")+
      aD("M-15 -22 Q0 -35 15 -22 Q0 -16 -15 -22Z",A_BROWN)+aL("M0 -29 Q2 -36 7 -38",A_BROWN,3.4);
    if(/松ぼっくり/.test(t)) return aE(0,-42,9,6.4,"#c49a6b")+aE(0,-31,13,7.6,A_BROWN)+aE(0,-19,15,8.4,"#c49a6b")+
      aE(0,-7,11.6,6.6,A_BROWN)+leafAt(17,-3,9,4,-24);
    if(/木の実/.test(t)) return aL("M0 -44 Q-2 -28 0 -14 M0 -34 Q-12 -30 -15 -22 M0 -34 Q12 -30 15 -22",A_BROWN,3)+
      aC(-15,-18,7,A_RED)+aC(15,-18,7,A_ORANGE)+aC(0,-10,7.6,A_ROSE)+leafAt(-8,-44,10,4.4,-30)+leafAt(9,-46,10,4.4,26,A_MINT);
    if(/葉っぱの冠|花かんむり/.test(t)){ var s3="",j; for(j=0;j<9;j++){ var aa=Math.PI*(.08+j*.105);
      s3+=leafAt(f1(Math.cos(aa)*20),f1(-14-Math.sin(aa)*17),8,3.8,Math.round(-aa*180/Math.PI)+90,j%2?A_MINT:A_LEAF); }
      if(/花/.test(t)) s3+=petals(-16,-26,7,A_PINK,A_YELLOW,5)+petals(0,-33,7.6,A_WHITE,A_YELLOW,5)+petals(16,-26,7,A_ROSE,A_YELLOW,5);
      return s3; }
    if(/さかなの置物/.test(t)) return basePlinth(A_WOOD)+fishShape(0,-26,1.5,A_SKY,A_BLUE)+aL("M0 -16 L0 -6",A_WOOD2,4);
    if(/水槽の小魚/.test(t)) return tank(fishShape(-4,-24,1,A_ORANGE,A_GOLD)+fishShape(10,-34,.62,A_SKY,A_BLUE)+
      aC(-14,-36,2.4,A_WHITE)+aC(-10,-41,1.8,A_WHITE)+aE(14,-8,8,3.4,A_SAND));
    if(/水槽の海藻/.test(t)) return tank(aL("M-14 -4 q-5 -14 0 -26 q5 -10 0 -16 M0 -4 q5 -16 0 -30 q-4 -10 1 -16 M14 -4 q-5 -12 0 -24",A_DGREEN,5.4)+
      fishShape(6,-30,.55,A_GOLD,A_ORANGE)+aE(0,-6,17,3.6,A_SAND));
    if(/金魚/.test(t)) return aC(0,-20,20,"#cfe8ef")+aE(0,-39,11,3.4,A_WHITE)+
      fishShape(-2,-20,1,A_RED,A_ORANGE)+aE(-16,-8,6,3,A_LEAF,-30)+aC(10,-31,2.2,A_WHITE);
    if(/水槽のこい/.test(t)) return tank(fishShape(-2,-23,1.15,A_WHITE,A_RED)+aC(-8,-26,4,A_RED)+
      aC(12,-36,2.2,A_WHITE)+aE(13,-8,8,3.4,A_GREY));
    if(/めだか/.test(t)) return tank(fishShape(-10,-26,.6,A_GREY,A_SKY)+fishShape(4,-33,.6,A_SAND,A_GOLD)+
      fishShape(12,-20,.55,A_GREY,A_SKY)+aL("M-18 -4 q-3 -12 1 -22 M18 -4 q3 -12 -1 -20",A_LEAF,4));
    if(/スコップ/.test(t)) return aL("M6 -52 L-6 -20",A_WOOD2,5)+aR(2,-58,13,9,4,A_RED)+
      aD("M-14 -22 L2 -28 L8 -8 Q-2 2 -10 -4Z",A_GREY)+aE(12,-4,11,4.6,A_BROWN);
    if(/水差し|ジョウロ/.test(t)){
      var snail=/カタツムリ/.test(t);
      if(/ジョウロ/.test(t)) return aL("M-11 -10 L-27 -24",A_TEAL,6)+aE(-29,-26,7,5,A_TEAL,-32)+aL("M12 -23 Q25 -18 20 -5",A_TEAL,4.6)+aD("M-14 -27 L14 -27 L12 0 Q0 4 -12 0Z",A_TEAL)+aL("M-30 -18 l-4 7 M-25 -15 l-2 8",A_SKY,2.6);
      return aL("M-11 -10 L-26 -23",c,5.6)+aC(-28,-25,5.4,c)+aL("M12 -23 Q25 -18 20 -5",c,4.6)+
        aD("M-14 -27 L14 -27 L12 0 Q0 4 -12 0Z",c)+
        (snail? aC(0,-15,8,A_WHITE)+aC(0,-15,3.8,c)+eye(-20,-24) : aC(0,-15,4,A_WHITE));
    }
    if(/登山用リュック|バックパック|リュック/.test(t)) return backpackShape(/バックパック/.test(t)?A_ORANGE:c,/登山/.test(t));
    if(/レジャーシート/.test(t)) return aP("-26,-6 0,-16 26,-6 0,4",A_ROSE)+aP("-26,-6 -13,-11 13,1 0,6",A_WHITE)+
      aP("-13,-11 0,-16 26,-6 13,-1",A_WHITE)+aE(-8,-10,6,3.4,A_SAND)+aC(9,-9,3.6,A_RED)+(/ピクニック/.test(t)?aR(-4,-14,12,7,3,A_WOOD):aC(-16,-7,3,A_YELLOW));
    if(/ランタン/.test(t)) return lanternShape(c);
    if(/焚き火台/.test(t)) return aL("M-14 -8 L-18 0 M14 -8 L18 0 M0 -8 L0 0",A_GREY,3.6)+
      aD("M-20 -16 L20 -16 L13 -7 L-13 -7Z",A_GREY)+aL("M-12 -17 L10 -21 M12 -17 L-9 -22",A_BROWN,4.6)+
      aD("M0 -42 Q11 -28 6 -19 Q3 -14 0 -17 Q-4 -14 -7 -20 Q-11 -30 0 -42Z",A_ORANGE)+
      aD("M0 -33 Q6 -26 3 -20 Q0 -17 -3 -21 Q-5 -27 0 -33Z",A_YELLOW);
    if(/携帯用シャワー/.test(t)) return aL("M8 -50 Q20 -44 16 -30",A_GREY,4)+aD("M4 -56 L18 -50 L14 -42 L2 -47Z",A_SKY)+
      aL("M2 -44 L-3 -26 M8 -43 L6 -25 M13 -42 L14 -25",A_SKY,2.6)+aR(-13,-24,22,24,6,c)+aR(-9,-18,14,5,2.5,A_WHITE);
    if(/折りたたみバケツ|バケツ/.test(t)) return aL("M-16 -34 Q0 -52 16 -34",A_GREY,3.4)+
      aD("M-18 -34 L18 -34 L14 -2 Q0 2 -14 -2Z",c)+aL("M-17 -24 L17 -24 M-15 -13 L15 -13",A_WHITE,3.4);
    if(/クーラーボックス/.test(t)) return aR(-24,-30,48,30,6,A_WHITE)+aR(-24,-38,48,11,5,c)+
      aL("M-12 -38 Q0 -50 12 -38",A_GREY,4)+aR(-6,-22,12,7,3,A_GREY);
    if(/虫取りかご/.test(t)) return aR(-17,-38,34,38,5,"#e6f3f7")+aR(-19,-44,38,8,4,A_LEAF)+
      aL("M-17 -25 L17 -25 M-6 -38 L-6 0 M6 -38 L6 0",A_MINT,2.6)+insect("butterfly",A_PINK,A_LILAC).replace(/-3[0-9]/g,"-20");
    if(/日傘/.test(t)) return umbrellaShape(A_ROSE,false)+aL("M-28 -27 q5 6 10 0 q5 6 10 0 q5 6 10 0 q5 6 10 0 q5 6 10 0",A_WHITE,3.4);
    if(/ビーチパラソル|パラソル/.test(t)) return aL("M0 -34 L6 0",A_WOOD2,4)+
      aD("M-30 -30 A31 24 0 0 1 30 -30 Q20 -36 10 -30 Q0 -36 -10 -30 Q-20 -36 -30 -30Z",A_ROSE)+
      aD("M-10 -30 Q-6 -52 0 -54 Q6 -52 10 -30 Q0 -36 -10 -30Z",A_WHITE)+aC(0,-56,3.4,A_GOLD);
    if(/浮き輪/.test(t)) return '<circle cx="0" cy="-20" r="19" fill="none" stroke="'+A_ROSE+'" stroke-width="11"/>'+
      aL("M-14 -34 L-8 -27 M14 -34 L8 -27 M-14 -6 L-8 -13 M14 -6 L8 -13",A_WHITE,7);
    if(/ヘッドライト/.test(t)) return aD("M-20 -26 A21 19 0 0 1 20 -26 L20 -18 A21 19 0 0 0 -20 -18Z",c)+
      aR(-10,-32,20,17,6,A_GREY)+aC(0,-23,6,A_YELLOW)+aC(0,-23,2.8,A_WHITE);
    if(/クライミングシューズ|登山靴|トレッキングシューズ/.test(t)) return shoePair(/トレッキング/.test(t)?A_TEAL:c,/クライミング/.test(t)?A_ROSE:A_WOOD2);
    if(/ロープ/.test(t)) return '<circle cx="0" cy="-20" r="18" fill="none" stroke="'+A_ORANGE+'" stroke-width="6"/>'+
      '<circle cx="0" cy="-20" r="10" fill="none" stroke="'+A_PEACH+'" stroke-width="5.4"/>'+
      aL("M14 -8 Q24 -4 22 2",A_ORANGE,5)+aC(22,2,3.4,A_GREY);
    if(/サングラス/.test(t)) return sunglassesShape(c)+(/アウトドア/.test(t)?aL("M-24 -30 Q-28 -12 -14 -8 M24 -30 Q28 -12 14 -8",A_ROSE,2.8):"");
    if(/スノーシュー/.test(t)) return aE(-11,-6,11,17,A_SKY)+aE(12,-6,11,17,A_BLUE)+
      aL("M-19 -14 L-3 -14 M-20 -4 L-2 -4 M4 -14 L20 -14 M3 -4 L21 -4",A_WHITE,3)+
      aR(-16,-12,10,9,3,A_GREY)+aR(7,-12,10,9,3,A_GREY);
    if(/クーラーバッグ/.test(t)) return aL("M-13 -34 Q0 -48 13 -34",A_GREY,4)+aR(-22,-35,44,35,8,c)+
      aR(-22,-35,44,9,4,A_WHITE)+aR(-8,-20,16,10,4,A_WHITE)+aC(0,-15,3,A_SKY);
    if(/キャンプ用ストーブ/.test(t)) return aL("M-13 -6 L-17 0 M13 -6 L17 0",A_GREY,3.6)+aR(-16,-22,32,17,5,A_GREY)+
      aC(0,-14,6,A_BLUE)+aR(-12,-34,24,12,5,A_RED)+aL("M12 -29 Q20 -27 18 -21",A_GREY,3.4);
    if(/タオルセット/.test(t)) return aR(-20,-14,40,14,6,A_WHITE)+aR(-17,-27,34,14,6,A_SKY)+aR(-14,-39,28,13,6,A_ROSE)+
      aL("M-14 -33 L14 -33 M-17 -20 L17 -20",A_WHITE,3);
    if(/浄水ボトル|水筒/.test(t)) return bottleShape(c,"drop");
    if(/ウォーターシューズ|ビーチサンダル/.test(t)) return aE(-11,-5,9,15,c,10)+aE(12,-5,9,15,c,-10)+
      aL("M-15 -12 L-8 -20 L-3 -12 M8 -12 L13 -20 L18 -12",A_WHITE,3.4)+(/ウォーター/.test(t)?aL("M-18 -8 L-4 -8 M5 -8 L19 -8",A_WHITE,3):aC(-11,-16,3,A_YELLOW)+aC(12,-16,3,A_YELLOW));
    if(/虹色の傘|傘/.test(t)) return umbrellaShape(c,/虹/.test(t));
    if(/雲型クッション|クッション/.test(t)) return cushionShape(/雲/.test(t)?A_WHITE:c,/雲/.test(t)?"cloud":/花柄/.test(t)?"flower":/ハート/.test(t)?"heart":"plain");
    if(/雨粒型のモビール|モビール/.test(t)) return mobileShape(t,c);
    if(/雪の結晶/.test(t)) return snowflakeShape(A_SKY);
    if(/つらら/.test(t)) return aL("M-20 -52 L20 -52",A_WOOD2,3.4)+
      aP("-18,-52 -10,-52 -14,-18",A_SKY)+aP("-6,-52 3,-52 -1,-8","#cfe8ef")+aP("7,-52 16,-52 12,-24",A_SKY)+
      aL("M-14 -52 L-14 -58 M12 -52 L12 -58",A_GREY,2.4);
    if(/太陽型の壁掛け時計|朝日型の目覚まし|目覚まし時計/.test(t)) return sunClockShape(t);
    if(/三日月型ランプ|月/.test(t)&&/ランプ|枕/.test(t)) return aD("M14 -52 A24 24 0 1 0 14 -4 A19 19 0 1 1 14 -52Z",A_YELLOW)+
      aStar(15,-42,7,A_GOLD)+aR(-8,-4,26,4.6,2.3,A_WOOD);
    if(/星型の置物|願い事の星型飾り/.test(t)) return aStar(0,-26,24,A_YELLOW)+eye(-4,-27)+eye(4,-27)+smile(0,-22)+aC(-9,-22,3,A_ROSE)+aC(9,-22,3,A_ROSE);
    if(/流れ星/.test(t)) return aP("-4,-34 26,-48 10,-26",A_SKY)+aP("-2,-22 24,-28 8,-14",A_PINK)+aStar(-12,-26,15,A_YELLOW)+eye(-14,-27)+smile(-11,-23);
    if(/写真立て|写真額|似顔絵額|押し花額|賞状額/.test(t)) return photoFrameShape(t,c);
    if(/雷型のネオン/.test(t)) return aP("4,-56 -14,-24 -2,-24 -8,0 16,-32 3,-32 12,-56",A_YELLOW)+aC(0,-28,27,"#f6ecc0").replace('fill="#f6ecc0"','fill="#f6ecc0" opacity=".45"');
    if(/ミストランプ|加湿器/.test(t)) return aD("M-15 0 Q-17 -26 -7 -36 L7 -36 Q17 -26 15 0Z",A_WHITE)+
      aE(0,-40,8,4,A_SKY)+aC(-5,-50,4.6,"#dcefe8")+aC(4,-56,5.6,"#e6f3f7")+aC(0,-15,5,A_YELLOW);
    if(/シャボン玉/.test(t)) return aC(-13,-42,11,"#dcefe8")+aC(8,-50,8,"#e6f3f7")+aC(16,-34,6,"#f6e8ee")+
      aC(-16,-46,3,A_WHITE)+aR(-7,-24,14,24,5,c)+aL("M7 -20 L18 -34",A_WOOD2,3.4)+
      '<circle cx="21" cy="-38" r="6" fill="none" stroke="'+A_GREY+'" stroke-width="2.8"/>';
    if(/風車/.test(t)) return pinwheelShape(c);
    if(/リース/.test(t)) return wreathShape(t,c);
    if(/ラベンダーのドライフラワー/.test(t)) return aP("-6,-20 6,-20 10,0 -10,0",A_SAND)+aL("M0 -20 L-12 -38 M0 -20 L0 -42 M0 -20 L12 -38",A_DGREEN,2.6)+flowerHead("ラベンダー",-13,-44)+flowerHead("ラベンダー",0,-49)+flowerHead("ラベンダー",13,-44);
    if(/ドライフラワー/.test(t)) return bouquetShape(t,c,true);
    if(/切り株型スツール|切り株/.test(t)) return aD("M-20 -30 L20 -30 L18 0 L-18 0Z",A_BROWN)+aE(0,-30,20,7,A_SAND)+
      aE(0,-30,12,4.2,A_WOOD)+aE(0,-30,5,2,A_SAND)+aL("M-18 -16 L18 -16",A_WOOD2,3);
    if(/落ち葉のしおり|押し花しおり|しおり/.test(t)) return aR(-9,-52,18,52,4,A_CREAM)+
      leafAt(0,-36,9,13,24,/落ち葉/.test(t)?A_ORANGE:A_ROSE)+aL("M0 -52 Q2 -60 8 -61",A_RED,2.6)+aC(0,-47,2.6,A_GOLD);
    if(t==="新芽") return aPot(26,16)+aL("M0 -16 L0 -38",A_DGREEN,4)+leafAt(-10,-42,11,5.6,-36,A_MINT)+leafAt(10,-46,11,5.6,32);
    if(t==="つぼみ") return aPot(24,15)+aL("M0 -15 L0 -34",A_DGREEN,3.6)+leafAt(-9,-26,9,4.6,-34)+
      aD("M0 -56 Q11 -42 7 -32 Q3 -27 0 -30 Q-3 -27 -7 -32 Q-11 -42 0 -56Z",A_ROSE);
    if(t==="花びら") return aE(-8,-14,13,7,A_ROSE,-28)+aE(10,-20,13,7,A_PINK,24)+aE(0,-30,12,6.6,"#f2c4ce",-6)+aC(0,-8,3,A_YELLOW);
    if(/種まきの鉢|苗ポット|植木鉢|プランター/.test(t)) return aPot(/プランター/.test(t)?42:30,19)+
      aE(0,-19,/プランター/.test(t)?20:14,4.4,A_BROWN)+(/苗/.test(t)?sprig(0,-20):/種まき/.test(t)?aC(-7,-21,2.6,A_SAND)+aC(0,-22,2.6,A_SAND)+aC(7,-21,2.6,A_SAND):sprig(-8,-20)+sprig(7,-20,A_MINT));
    if(/巣箱/.test(t)) return aL("M0 -56 L0 -48",A_BROWN,3)+aP("-21,-34 0,-50 21,-34",A_POT)+aR(-15,-34,30,34,3,c)+
      aC(0,-22,6.4,"#8a6f4d")+aL("M-8 -10 L8 -10",A_WOOD2,3.6);
    if(/鳥の巣型のかご/.test(t)) return aD("M-22 -16 Q0 4 22 -16 L17 -24 Q0 -14 -17 -24Z",A_WOOD2)+
      aL("M-18 -18 Q0 -8 18 -18 M-14 -11 Q0 -3 14 -11",A_BROWN,2.6)+aE(-7,-24,6,7.6,A_SKY)+aE(6,-25,6,7.6,A_WHITE)+aE(0,-28,5.4,7,A_PEACH);
    if(/蜘蛛の巣/.test(t)) return '<circle cx="0" cy="-28" r="23" fill="none" stroke="'+A_GREY+'" stroke-width="2.4"/>'+
      '<circle cx="0" cy="-28" r="14" fill="none" stroke="'+A_GREY+'" stroke-width="2.2"/>'+
      aL("M0 -51 L0 -5 M-23 -28 L23 -28 M-16 -44 L16 -12 M16 -44 L-16 -12",A_GREY,2.2)+insect("spider",A_GREY,c).replace(/translate/g,"");
    if(/はちみつポット|はちみつ瓶/.test(t)) return honeyJarShape()+(/ポット/.test(t)?aL("M10 -40 L22 -56",A_WOOD2,4)+aE(24,-58,6,8,A_GOLD,32):"");
    if(/雪だるま/.test(t)) return snowmanShape();
    if(/かまくら/.test(t)) return aD("M-26 0 A26 26 0 0 1 26 0Z",A_WHITE)+aD("M-9 0 A9 13 0 0 1 9 0Z",A_SKY)+
      aC(-16,-24,3,"#dcefe8")+aC(15,-30,2.6,"#dcefe8");
    return null;
  }
  function backpackShape(c,hiking){
    return aL("M-13 -38 Q-22 -24 -18 -6 M13 -38 Q22 -24 18 -6",c,5)+
      aD("M-17 0 L-17 -34 Q-17 -50 0 -50 Q17 -50 17 -34 L17 0Z",c)+
      aR(-17,-50,34,13,6,A_WHITE)+aR(-10,-26,20,18,6,A_WHITE)+aR(-4,-31,8,7,3,A_GOLD)+
      (hiking? aL("M-17 -40 L17 -40",A_ORANGE,4)+aC(0,-17,4,A_TEAL) : aHeart(0,-17,1,A_ROSE));
  }
  function lanternShape(c){
    return aL("M-8 -48 Q0 -58 8 -48",A_GREY,3.4)+aR(-11,-50,22,7,3.4,A_GREY)+
      aD("M-13 -43 L13 -43 L16 -12 L-16 -12Z","#fdf3d8")+aC(0,-28,8,A_YELLOW)+
      aL("M-13 -43 L-16 -12 M13 -43 L16 -12 M0 -43 L0 -12",A_GREY,2.6)+aR(-16,-12,32,8,3.6,A_GREY)+aC(0,-28,3.4,A_WHITE);
  }
  function shoePair(c,accent){
    function shoe(x,flip){ return '<g transform="translate('+x+' 0) scale('+flip+' 1)">'+
      aD("M-8 -30 L5 -30 L6 -14 Q18 -12 19 -5 L19 0 L-8 0Z",c)+aR(-9,-34,15,7,3.4,A_WHITE)+
      aL("M-2 -24 L6 -20 M-2 -18 L7 -14",accent,2.8)+aR(-9,-4,29,4.6,2.3,A_WHITE)+'</g>'; }
    return shoe(-13,1)+shoe(15,-1);
  }
  function sunglassesShape(c){
    return aL("M-24 -34 L-14 -28 M24 -34 L14 -28",c,4)+aR(-25,-32,21,17,7,c)+aR(4,-32,21,17,7,c)+
      aL("M-4 -27 Q0 -31 4 -27",c,4)+aL("M-20 -28 L-11 -19 M9 -28 L18 -19",A_WHITE,3.4);
  }
  function umbrellaShape(c,rainbow){
    var s=aL("M0 -36 L0 -8 Q0 2 9 0",A_WOOD2,4);
    if(rainbow) s+=aD("M-30 -28 A31 26 0 0 1 30 -28 Q20 -34 10 -28 Q0 -34 -10 -28 Q-20 -34 -30 -28Z",A_RED)+
      aD("M-20 -30 A21 20 0 0 1 20 -30 Q10 -35 0 -30 Q-10 -35 -20 -30Z",A_YELLOW)+
      aD("M-10 -31 A11 12 0 0 1 10 -31 Q0 -35 -10 -31Z",A_SKY);
    else s+=aD("M-30 -28 A31 26 0 0 1 30 -28 Q20 -34 10 -28 Q0 -34 -10 -28 Q-20 -34 -30 -28Z",c)+
      aD("M-10 -30 Q-6 -52 0 -54 Q6 -52 10 -30 Q0 -35 -10 -30Z",A_WHITE);
    return s+aC(0,-56,3.4,A_GOLD);
  }
  function cushionShape(c,kind){
    if(kind==="cloud") return aC(-15,-16,12,A_WHITE)+aC(0,-23,15,A_WHITE)+aC(15,-16,12,A_WHITE)+aR(-24,-20,48,20,9,A_WHITE)+
      eye(-6,-18)+eye(6,-18)+smile(0,-13)+aC(-12,-13,3,A_ROSE)+aC(12,-13,3,A_ROSE);
    if(kind==="heart") return aHeart(0,-22,2.1,c)+aC(-8,-30,4,A_WHITE);
    var s=aR(-22,-38,44,38,13,c)+aR(-16,-32,32,26,9,A_WHITE);
    if(kind==="flower") s+=petals(0,-19,10,A_PINK,A_YELLOW,6);
    else s+=aC(0,-19,4,A_WHITE);
    return s;
  }
  function mobileShape(t,c){
    var s=aL("M-22 -54 L22 -54",A_WOOD2,3.6)+aL("M0 -54 L0 -62",A_GREY,2.6);
    if(/つらら/.test(t)){ [-16,0,16].forEach(function(x,i){ s+=aL("M"+x+" -54 L"+x+" -46",A_GREY,2)+aP((x-6)+",-46 "+(x+6)+",-46 "+x+","+(-18-i*6),i%2?A_SKY:"#cfe8ef"); }); return s; }
    if(/流れ星/.test(t)){ [-14,8].forEach(function(x,i){ s+=aL("M"+x+" -54 L"+x+" -42",A_GREY,2)+aStar(x,-32,10,A_YELLOW)+aP((x+6)+",-36 "+(x+20)+",-42 "+(x+8)+",-27",A_SKY); }); return s; }
    if(/雨粒/.test(t)) [-16,0,16].forEach(function(x,i){
      s+=aL("M"+x+" -54 L"+x+" "+(-40+i*5),A_GREY,2)+
        aD("M"+x+" "+(-40+i*5)+" Q"+(x+8)+" "+(-26+i*5)+" "+x+" "+(-20+i*5)+" Q"+(x-8)+" "+(-26+i*5)+" "+x+" "+(-40+i*5)+"Z",A_SKY); });
    else if(/蝶/.test(t)) [-16,0,16].forEach(function(x,i){
      s+=aL("M"+x+" -54 L"+x+" "+(-42+i*4),A_GREY,2)+
        '<g transform="translate('+x+' '+(-30+i*4)+') scale(.62)">'+insect("butterfly",i%2?A_LILAC:A_PINK,A_SKY)+'</g>'; });
    else [-16,0,16].forEach(function(x,i){
      s+=aL("M"+x+" -54 L"+x+" "+(-42+i*4),A_GREY,2)+aStar(x,-30+i*4,10,i%2?A_PINK:A_YELLOW); });
    return s;
  }
  function snowflakeShape(c){
    var s="",i; for(i=0;i<6;i++){ var a=i*Math.PI/3, x=f1(Math.cos(a)*21), y=f1(-28+Math.sin(a)*21);
      s+=aL("M0 -28 L"+x+" "+y,c,3.6);
      var bx=Math.cos(a)*13, by=-28+Math.sin(a)*13;
      s+=aL("M"+f1(bx)+" "+f1(by)+" L"+f1(bx+Math.cos(a-.7)*8)+" "+f1(by+Math.sin(a-.7)*8)+
            " M"+f1(bx)+" "+f1(by)+" L"+f1(bx+Math.cos(a+.7)*8)+" "+f1(by+Math.sin(a+.7)*8),c,2.8); }
    return s+aC(0,-28,4,A_WHITE);
  }
  function sunClockShape(t){
    t=t||"";
    var s="",i; for(i=0;i<8;i++){ var a=i*Math.PI/4;
      s+=aL("M"+f1(Math.cos(a)*17)+" "+f1(-28+Math.sin(a)*17)+" L"+f1(Math.cos(a)*25)+" "+f1(-28+Math.sin(a)*25),A_GOLD,4.6); }
    s+=aC(0,-28,17,A_YELLOW)+aC(0,-28,12.6,A_CREAM)+aL("M0 -28 L0 -37 M0 -28 L7 -24",A_BROWN,3)+aC(0,-28,2.4,A_BROWN);
    if(/目覚まし/.test(t)) s+=aL("M-13 -13 L-17 -3 M13 -13 L17 -3",A_GREY,4)+aC(-16,-46,5.4,A_GOLD)+aC(16,-46,5.4,A_GOLD);
    if(/ランプ/.test(t)) s+=aR(-13,-6,26,5,2.5,A_WOOD);
    return s;
  }
  function photoFrameShape(t,c){
    var inner;
    if(/夕焼け/.test(t)) inner=aR(-15,-46,30,34,3,"#f2c4a7")+aC(0,-28,8,A_ORANGE)+aP("-15,-12 -4,-24 5,-12",A_PURPLE)+aP("0,-12 10,-21 15,-12",A_NAVY);
    else if(/虹/.test(t)) inner=aR(-15,-46,30,34,3,"#dcefe8")+aL("M-11 -16 A11 11 0 0 1 11 -16",A_RED,4)+aL("M-6 -16 A6 6 0 0 1 6 -16",A_YELLOW,4)+aC(-11,-15,4.6,A_WHITE)+aC(11,-15,4.6,A_WHITE);
    else if(/魚/.test(t)) inner=aR(-15,-46,30,34,3,"#cfe8ef")+fishShape(-2,-29,.85,A_ORANGE,A_GOLD);
    else if(/蝶/.test(t)) inner=aR(-15,-46,30,34,3,A_CREAM)+'<g transform="translate(0 8) scale(.8)">'+insect("butterfly",A_PINK,A_LILAC)+'</g>';
    else if(/押し花/.test(t)) inner=aR(-15,-46,30,34,3,A_CREAM)+petals(0,-32,9,A_ROSE,A_YELLOW,6)+aL("M0 -24 L0 -14",A_DGREEN,2.6)+leafAt(-6,-18,7,3.4,-30);
    else if(/似顔絵/.test(t)) inner=aR(-15,-46,30,34,3,A_CREAM)+aC(0,-33,9,A_PEACH)+
      aD("M-9 -38 Q0 -48 9 -38 Q4 -42 0 -40 Q-4 -42 -9 -38Z",A_BROWN)+eye(-3.4,-34)+eye(3.4,-34)+smile(0,-29)+
      aD("M-11 -12 Q0 -22 11 -12Z",A_TEAL);
    else if(/家族|集合/.test(t)) inner=aR(-15,-46,30,34,3,"#fdf3d8")+
      aC(-8,-34,5.6,A_PEACH)+aC(7,-35,6.2,A_PEACH)+aC(0,-27,4.6,A_PEACH)+
      aD("M-14 -12 Q-8 -25 -2 -12Z",A_BLUE)+aD("M1 -12 Q7 -26 14 -12Z",A_ROSE)+aD("M-5 -12 Q0 -20 5 -12Z",A_YELLOW)+
      eye(-10,-35)+eye(-6,-35)+eye(5,-36)+eye(9,-36)+
      (/集合/.test(t)?aC(-12,-24,3.8,A_PEACH)+aC(12,-24,3.8,A_PEACH):"");
    else if(/賞状/.test(t)) inner=aR(-15,-46,30,34,3,A_WHITE)+aL("M-9 -38 L9 -38 M-9 -31 L9 -31 M-9 -24 L3 -24",A_GREY,2.6)+aC(8,-17,4.6,A_RED);
    else if(/門型/.test(t)) inner=aR(-15,-46,30,34,3,"#dcefe8")+aP("-13,-38 0,-46 13,-38 13,-34 -13,-34",A_POT)+aR(-4,-28,8,16,3,A_BROWN)+aC(-10,-18,4,A_LEAF)+aC(10,-18,4,A_LEAF);
    else if(/ドア型/.test(t)) inner=aR(-15,-46,30,34,3,A_CREAM)+aR(-8,-44,16,32,7,c)+aC(4,-28,2.4,A_GOLD);
    else if(/窓枠型/.test(t)) inner=aR(-15,-46,30,34,3,"#cfe8ef")+aL("M0 -46 L0 -12 M-15 -29 L15 -29",A_WHITE,3.4)+aC(-7,-38,4,A_YELLOW)+aC(7,-20,4.6,A_WHITE);
    else inner=aR(-15,-46,30,34,3,"#dcefe8")+aC(7,-38,5,A_YELLOW)+aP("-15,-12 -5,-27 4,-12",A_LEAF)+aP("0,-12 9,-23 15,-12",A_DEEP)+petals(-8,-18,5.4,A_PINK,A_YELLOW,5);
    return aR(-19,-50,38,42,4,/写真額/.test(t)?A_GREY:A_WOOD)+inner+aP("-8,-8 8,-8 13,0 -13,0",A_WOOD2);
  }
  function pinwheelShape(c){
    var s=aL("M0 -30 L0 0",A_WOOD2,3.6),i,cols=[A_ROSE,A_YELLOW,A_SKY,A_MINT];
    for(i=0;i<4;i++){
      s+='<g transform="translate(0 -34) rotate('+(i*90)+')">'+aP("0,0 20,-6 14,10",cols[i])+'</g>'; }
    return s+aC(0,-34,4,A_WHITE);
  }
  function wreathShape(t,c){
    var cols=/クリスマス/.test(t)?[A_RED,A_GOLD,A_WHITE]:/ひまわり/.test(t)?[A_YELLOW,A_ORANGE,A_YELLOW]:
             /紅葉/.test(t)?[A_ORANGE,A_RED,A_YELLOW]:[A_PINK,A_WHITE,A_YELLOW];
    var s='<circle cx="0" cy="-28" r="19" fill="none" stroke="'+A_DGREEN+'" stroke-width="10"/>',i;
    for(i=0;i<8;i++){ var a=i*Math.PI/4;
      s+=aC(f1(Math.cos(a)*19),f1(-28+Math.sin(a)*19),4.4,cols[i%3]); }
    return s+aP("-2,-8 -12,4 0,0 12,4 2,-8",A_ROSE);
  }
  function bouquetShape(t,c,dried){
    var cols=/ありがとう/.test(t)?[A_YELLOW,A_ROSE,A_WHITE]:/お礼/.test(t)?[A_PINK,A_WHITE,A_ROSE]:/お祝い/.test(t)?[A_RED,A_YELLOW,A_PINK]:
             dried?[A_LILAC,A_PEACH,A_SAND]:[A_ROSE,A_YELLOW,A_PINK];
    return aP("-6,-22 6,-22 12,0 -12,0",A_CREAM)+aL("M-8 -12 L8 -12",A_ROSE,4)+
      aL("M0 -22 L-13 -36 M0 -22 L0 -40 M0 -22 L13 -36",A_DGREEN,2.8)+
      petals(-14,-40,9,cols[0],A_YELLOW,6)+petals(0,-46,10,cols[1],A_YELLOW,6)+petals(14,-40,9,cols[2],A_YELLOW,6)+
      leafAt(-18,-30,8,3.8,-36)+leafAt(18,-30,8,3.8,36);
  }
  function honeyJarShape(){
    return aR(-14,-34,28,34,8,A_GOLD)+aR(-15,-41,30,9,4,A_WOOD2)+
      aD("M-14 -30 Q-6 -22 0 -29 Q7 -36 14 -29 L14 -34 L-14 -34Z","#e8b96b")+
      insect("bee",A_GOLD,A_BROWN).replace(/-3[0-9]/g,"-18");
  }
  function snowmanShape(){
    return aC(0,-15,16,A_WHITE)+aC(0,-38,11.6,A_WHITE)+aL("M-13 -32 L-25 -42 M13 -32 L25 -40",A_BROWN,3.4)+
      aR(-11,-52,22,6,3,A_RED)+aR(-8,-62,16,11,3,A_RED)+eye(-4,-40)+eye(4,-40)+
      aP("0,-37 10,-35 0,-33",A_ORANGE)+aL("M-9 -28 Q0 -23 9 -28",A_TEAL,6)+aC(0,-17,2.4,A_GREY)+aC(0,-10,2.4,A_GREY);
  }
  function bottleShape(c,mark){
    var s=aR(-5,-52,10,9,3,A_GREY)+aD("M-5 -44 L5 -44 L11 -34 L11 -4 Q11 0 6 0 L-6 0 Q-11 0 -11 -4 L-11 -34Z",c)+
      aR(-11,-28,22,15,3,A_WHITE);
    if(mark==="drop") s+=aD("M0 -26 Q6 -18 0 -15 Q-6 -18 0 -26Z",A_SKY);
    else if(mark==="heart") s+=aHeart(0,-21,.8,A_ROSE);
    else if(mark==="leaf") s+=leafAt(0,-21,7,4,-30,A_LEAF);
    else s+=aC(0,-21,4.4,A_GOLD);
    return s;
  }
  /* ---- food ---- */
  function fruitTitle(t,c){
    var F={
      "りんご":[A_RED,"round","leaf"],"みかん":[A_ORANGE,"round","leaf"],"桃":[A_PEACH,"peach","leaf"],
      "梨":["#e8e0a8","pear","leaf"],"柿":["#e09a5f","round","cap"],"メロン":["#c9d8a8","melon","stem"],
      "マンゴー":["#f0b96b","oval","leaf"],"レモン":[A_YELLOW,"lemon","leaf"],
      "トマト":[A_RED,"round","star"],"玉ねぎ":["#e8c9a8","onion","sprout"],
      "じゃがいも":["#e0c49a","lumpy","dots"],"さつまいも":["#c98bb0","long","cut"],
      "かぼちゃ":[A_ORANGE,"pumpkin","stem"],"なす":[A_PURPLE,"eggplant","cap"],
      "ピーマン":[A_LEAF,"pepper","stem"],"きゅうり":[A_DGREEN,"cucumber",""],
      "にんじん":[A_ORANGE,"carrot","leaves"],"大根":[A_WHITE,"daikon","leaves"],
      "ごぼう":["#c9a877","burdock","leaves"],"れんこん":["#f0e0c0","lotus",""],
      "しいたけ":[A_BROWN,"shiitake",""],"アボカド":[A_DGREEN,"avocado",""],
      "キウイ":["#b5c99b","kiwi",""],"いちじく":[A_PURPLE,"fig","leaf"],
      "ざくろ":[A_RED,"pomegranate","crown"]
    };
    if(/バナナ/.test(t)) return aD("M-4 -52 Q-26 -34 -20 -8 Q-18 2 -8 0 Q-16 -24 2 -44Z",A_YELLOW)+
      aD("M4 -52 Q-12 -30 -4 -4 Q0 4 8 0 Q2 -26 12 -42Z","#f6e3a1")+aR(-5,-57,9,7,3,A_BROWN);
    if(/いちご/.test(t)) return aD("M0 2 Q-19 -12 -15 -30 Q-11 -42 0 -42 Q11 -42 15 -30 Q19 -12 0 2Z",A_RED)+
      aP("-13,-40 0,-48 13,-40 6,-36 0,-42 -6,-36",A_DGREEN)+aL("M0 -46 Q1 -53 6 -55",A_DGREEN,3)+
      aC(-7,-28,1.9,A_WHITE)+aC(6,-24,1.9,A_WHITE)+aC(-2,-16,1.9,A_WHITE)+aC(8,-33,1.7,A_WHITE);
    if(/ぶどう/.test(t)){ var s=aL("M0 -44 Q2 -52 8 -54",A_BROWN,3.4)+leafAt(-9,-48,10,4.6,-28),i;
      [[-11,-36],[0,-38],[11,-36],[-8,-26],[4,-27],[13,-25],[-3,-16],[8,-15],[2,-6]].forEach(function(p){
        s+=aC(p[0],p[1],7.4,A_PURPLE)+aC(p[0]-2,p[1]-2,2,A_LILAC); }); return s; }
    if(/すいか/.test(t)) return aE(0,-24,24,20,A_DGREEN)+aL("M-14 -40 Q-10 -24 -14 -8 M0 -44 L0 -4 M14 -40 Q10 -24 14 -8",A_LEAF,4.6)+
      aD("M14 -6 L30 -16 L30 -2Z",A_RED)+aC(22,-9,1.7,A_GREY)+aC(26,-6,1.5,A_GREY);
    if(/パイナップル/.test(t)) return aL("M0 -40 L-12 -58 M0 -40 L0 -62 M0 -40 L12 -58 M0 -40 L-19 -50 M0 -40 L19 -50",A_DGREEN,5.4)+
      aE(0,-20,16,21,A_YELLOW)+aL("M-14 -32 L14 -10 M14 -32 L-14 -10 M-16 -21 L16 -21",A_ORANGE,2.6);
    if(/さくらんぼ/.test(t)) return aL("M-11 -22 Q-8 -44 8 -52 M13 -26 Q14 -42 8 -52",A_DGREEN,2.8)+
      leafAt(14,-52,10,4.4,24)+aC(-12,-15,10,A_RED)+aC(13,-19,10.6,"#d97b8b")+aC(-15,-19,2.8,A_WHITE)+aC(9,-23,2.8,A_WHITE);
    if(/ブルーベリー|ラズベリー/.test(t)){ var col=/ブルー/.test(t)?A_NAVY:A_ROSE, s2=leafAt(0,-44,11,4.8,-14);
      [[-13,-14],[0,-10],[13,-14],[-8,-26],[7,-27],[0,-36]].forEach(function(p){
        s2+=aC(p[0],p[1],8.4,col)+aC(p[0]-2,p[1]-3,2.2,A_WHITE); }); return s2; }
    if(/とうもろこし/.test(t)) return aE(-13,-12,7,16,A_LEAF,-24)+aE(13,-12,7,16,A_MINT,24)+
      aR(-10,-52,20,46,9,A_YELLOW)+aL("M-5 -50 L-5 -8 M0 -52 L0 -6 M5 -50 L5 -8 M-10 -38 L10 -38 M-10 -26 L10 -26 M-10 -14 L10 -14","#e8c96b",2.4);
    if(/ブロッコリー|カリフラワー/.test(t)){ var col2=/ブロッコリー/.test(t)?A_DGREEN:A_CREAM;
      return aD("M-6 0 L-4 -18 L4 -18 L7 0Z",A_MINT)+aC(-13,-28,11,col2)+aC(12,-29,11,col2)+aC(0,-38,12.6,col2)+
        aC(-6,-33,3,A_WHITE)+aC(7,-36,2.6,A_WHITE); }
    if(/キャベツ|レタス/.test(t)){ var col3=/レタス/.test(t)?A_MINT:A_LEAF;
      return aC(0,-22,21,col3)+aD("M-21 -22 A21 21 0 0 1 0 -43 Q-8 -28 -4 -14 Q-14 -16 -21 -22Z",A_MINT)+
        aD("M21 -22 A21 21 0 0 0 0 -43 Q8 -28 4 -14 Q14 -16 21 -22Z",A_WHITE)+aC(0,-22,7,A_CREAM); }
    if(/ほうれん草/.test(t)) return aL("M0 -6 L-14 -34 M0 -6 L-5 -42 M0 -6 L5 -44 M0 -6 L14 -36",A_DGREEN,3.4)+
      leafAt(-16,-40,9,13,-24)+leafAt(-6,-48,9,14,-8,A_MINT)+leafAt(6,-50,9,14,8)+leafAt(16,-42,9,13,24,A_MINT)+
      aE(0,-4,8,5,A_ROSE);
    if(t==="ねぎ") return aL("M-8 0 L-14 -46 M0 0 L0 -52 M8 0 L14 -46",A_LEAF,6)+
      aL("M-9 -14 L-11 -30 M0 -16 L0 -34 M9 -14 L11 -30",A_WHITE,6.4);
    var keys=Object.keys(F),i;
    for(i=0;i<keys.length;i++) if(t===keys[i]){
      var f=F[keys[i]], col=f[0], shape=f[1], top=f[2], s3="";
      if(shape==="round") s3=aC(0,-20,19,col);
      else if(shape==="peach") s3=aC(-7,-20,14,col)+aC(7,-20,14,A_ROSE)+aL("M0 -36 Q-3 -20 0 -5",A_PEACH,3);
      else if(shape==="pear") s3=aD("M0 -44 Q8 -34 13 -24 Q20 -8 10 -2 Q0 2 -10 -2 Q-20 -8 -13 -24 Q-8 -34 0 -44Z",col);
      else if(shape==="melon") s3=aE(0,-21,21,19,col)+aL("M-12 -37 Q-16 -21 -12 -6 M12 -37 Q16 -21 12 -6 M0 -40 L0 -2","#a8c8ae",2.6);
      else if(shape==="oval") s3=aE(0,-21,16,20,col,18);
      else if(shape==="lemon") s3=aE(0,-20,21,14,col,-24)+aC(-19,-11,4.4,col)+aC(19,-29,4.4,col);
      else if(shape==="onion") s3=aD("M0 -42 Q17 -30 17 -17 Q17 -3 0 -2 Q-17 -3 -17 -17 Q-17 -30 0 -42Z",col)+
        aL("M-8 -34 Q-12 -18 -7 -5 M8 -34 Q12 -18 7 -5",A_PEACH,2.6);
      else if(shape==="lumpy") s3=aE(-6,-16,15,12,col,-14)+aE(10,-24,12,10,"#ecd3a8",18);
      else if(shape==="long") s3=aE(0,-18,22,11,col,-18)+aE(15,-10,8,8,"#f6e3a1",-18);
      else if(shape==="pumpkin") s3=aE(-11,-19,12,16,col)+aE(11,-19,12,16,col)+aE(0,-19,12,17,"#e89a5f");
      else if(shape==="eggplant") s3=aD("M6 -40 Q20 -28 14 -10 Q8 2 -6 0 Q-18 -3 -14 -18 Q-10 -32 6 -40Z",col);
      else if(shape==="pepper") s3=aD("M-15 -34 Q-19 -8 -8 -2 L8 -2 Q19 -8 15 -34 Q7 -40 0 -36 Q-7 -40 -15 -34Z",col)+
        aL("M-6 -36 Q-8 -18 -5 -5 M6 -36 Q8 -18 5 -5",A_DGREEN,3);
      else if(shape==="cucumber") s3=aR(-22,-26,44,15,7.5,col)+aL("M-18 -21 L18 -21 M-18 -16 L18 -16",A_LEAF,2.8)+
        aC(-12,-18,1.8,A_MINT)+aC(2,-19,1.8,A_MINT)+aC(13,-17,1.8,A_MINT);
      else if(shape==="carrot") s3=aP("-11,-34 11,-34 0,2",col)+aL("M-6 -24 L3 -24 M-4 -14 L4 -14","#d97b4f",2.8);
      else if(shape==="daikon") s3=aD("M-9 -36 L9 -36 L5 -6 Q2 3 0 2 Q-2 3 -5 -6Z",col)+aL("M-6 -26 L5 -26 M-5 -16 L4 -16",A_MINT,2.6);
      else if(shape==="burdock") s3=aL("M-8 -34 L-3 0 M5 -36 L9 -2",col,8)+aC(-6,-24,2,A_BROWN)+aC(7,-18,2,A_BROWN);
      else if(shape==="lotus") s3=aE(0,-20,19,15,col)+aC(-9,-24,3.6,A_WHITE)+aC(0,-28,3.6,A_WHITE)+aC(9,-24,3.6,A_WHITE)+
        aC(-6,-14,3.2,A_WHITE)+aC(6,-14,3.2,A_WHITE);
      else if(shape==="shiitake") s3=aR(-6,-16,12,16,4,A_CREAM)+aD("M-21 -14 Q0 -40 21 -14 Q0 -8 -21 -14Z",col)+
        aL("M-12 -22 Q0 -30 12 -22",A_PEACH,3);
      else if(shape==="avocado") s3=aD("M0 -44 Q15 -32 16 -18 Q17 -3 0 -2 Q-17 -3 -16 -18 Q-15 -32 0 -44Z",col)+
        aD("M0 -38 Q11 -28 11 -17 Q11 -6 0 -6 Q-11 -6 -11 -17 Q-11 -28 0 -38Z","#c9d8a8")+aC(0,-15,6,A_BROWN);
      else if(shape==="kiwi") s3=aE(0,-20,19,15,"#a8895f")+aE(4,-20,13,10.6,"#b5c99b")+aE(4,-20,5,4,A_CREAM)+
        aC(-2,-26,1.5,A_GREY)+aC(10,-25,1.5,A_GREY)+aC(-2,-14,1.5,A_GREY)+aC(10,-15,1.5,A_GREY);
      else if(shape==="fig") s3=aD("M0 -42 Q14 -30 14 -17 Q14 -3 0 -2 Q-14 -3 -14 -17 Q-14 -30 0 -42Z",col)+
        aD("M0 -34 Q9 -25 9 -16 Q9 -7 0 -7 Q-9 -7 -9 -16 Q-9 -25 0 -34Z",A_ROSE)+aC(0,-17,3,A_PEACH);
      else if(shape==="pomegranate") s3=aC(0,-19,18,col)+aP("-6,-36 -3,-46 0,-38 4,-46 7,-36",A_BROWN)+
        aD("M6 -30 Q18 -22 14 -8 Q8 -16 4 -18Z",A_ROSE)+aC(10,-18,2.4,A_RED)+aC(13,-13,2.2,A_RED);
      if(top==="leaf") s3+=aL("M0 -38 Q1 -46 6 -49",A_BROWN,3.2)+leafAt(11,-48,9,4.4,28);
      if(top==="cap") s3+=aP("-12,-36 0,-44 12,-36 6,-32 0,-37 -6,-32",A_DGREEN)+aL("M0 -42 Q1 -49 6 -51",A_BROWN,3.2);
      if(top==="star") s3+=aP("0,-46 3,-39 11,-40 5,-35 8,-28 0,-32 -8,-28 -5,-35 -11,-40 -3,-39",A_DGREEN);
      if(top==="stem") s3+=aL("M0 -38 Q2 -47 8 -50",A_DGREEN,4.4);
      if(top==="sprout") s3+=aL("M0 -42 Q-2 -50 -7 -53 M0 -42 Q3 -51 9 -53",A_LEAF,3.2);
      if(top==="leaves") s3+=leafAt(-9,-42,8,12,-26)+leafAt(0,-46,8,13,0,A_MINT)+leafAt(9,-42,8,12,26);
      if(top==="dots") s3+=aC(-10,-18,2,A_BROWN)+aC(8,-28,2,A_BROWN)+aC(13,-18,1.8,A_BROWN);
      if(top==="cut") s3+=aC(15,-10,4.6,"#f6e3a1");
      s3+=aC(-7,-28,3.4,A_WHITE);
      return s3;
    }
    return null;
  }
  function bowlFood(food,bits,bowlCol){
    var s=aE(0,-24,21,7,food)+bits+
      aD("M-23 -24 L23 -24 Q20 -4 0 -2 Q-20 -4 -23 -24Z",bowlCol||A_BLUE)+
      aL("M-20 -15 Q0 -10 20 -15",A_WHITE,3);
    return s;
  }
  function plateFood(food,bits){
    return aE(0,-6,26,8,A_WHITE)+aE(0,-7,20,6,"#e6f3f7")+aE(0,-13,17,8,food)+bits;
  }
  function noodleBowl(t){
    var soup=/うどん/.test(t)?"#f2e3c2":/そば/.test(t)?"#e8d9b8":/ラーメン/.test(t)?"#e8b96b":
             /そうめん/.test(t)?A_WHITE:/冷やし中華/.test(t)?"#f6e3a1":/フォー/.test(t)?"#f2ecd8":
             /トムヤム/.test(t)?"#e09a5f":"#f2e3c2";
    var s=bowlFood(soup,"",/ラーメン/.test(t)?A_RED:A_BLUE);
    s+=aL("M-14 -27 q5 -5 10 0 q5 5 10 0 q5 -5 10 0 M-12 -22 q5 -5 10 0 q5 5 10 0",
          /そば/.test(t)?"#c9b48a":A_CREAM,3.2);
    if(/ラーメン/.test(t)) s+=aE(10,-28,6,4.6,A_WHITE)+aC(10,-28,2.8,A_YELLOW)+aC(-11,-28,4.6,A_ROSE)+aL("M-4 -30 L-2 -38 M2 -30 L5 -38",A_LEAF,3);
    if(/冷やし中華/.test(t)) s+=aR(-13,-31,9,5,2,A_YELLOW)+aR(3,-32,9,5,2,A_ROSE)+aL("M-4 -33 L6 -28",A_DGREEN,3.4)+aC(12,-27,3.4,A_RED);
    if(/フォー/.test(t)) s+=aL("M-12 -30 Q-6 -38 0 -31 M6 -31 Q12 -38 15 -30",A_LEAF,3.4)+aC(10,-27,3.6,A_PEACH);
    if(/トムヤム/.test(t)) s+=aD("M6 -34 Q16 -32 15 -24 Q9 -27 6 -29Z",A_PEACH)+aC(-10,-28,3.4,A_RED)+leafAt(-3,-32,7,3.4,-24,A_DGREEN);
    s+=aL("M12 -30 L26 -48 M17 -28 L30 -44",A_WOOD2,3);
    return s;
  }
  function dishTitle(t,c){
    if(/味噌汁/.test(t)) return bowlFood("#e0b184",aR(-9,-29,8,6,2,A_WHITE)+aR(4,-27,7,5,2,A_WHITE)+
      aL("M-3 -31 q4 -4 8 0",A_DGREEN,3),A_POT)+steam(-6,-34)+steam(7,-34);
    if(/ごはん茶碗/.test(t)) return bowlFood(A_WHITE,aC(-7,-28,4,A_WHITE)+aC(5,-30,4.6,A_WHITE)+aC(0,-25,3,A_YELLOW),A_BLUE);
    if(/納豆/.test(t)) return bowlFood("#e8c9a8",aC(-8,-27,3.4,"#d9a86b")+aC(0,-29,3.6,"#d9a86b")+aC(8,-26,3.2,"#d9a86b")+
      aL("M-8 -30 Q0 -40 9 -31",A_CREAM,2.4),A_TEAL);
    if(/麻婆豆腐/.test(t)) return bowlFood(A_RED,aR(-11,-30,9,7,2,A_WHITE)+aR(2,-31,9,7,2,A_WHITE)+aC(-3,-26,2.4,A_DGREEN)+aC(10,-26,2.2,A_DGREEN),A_GREY);
    if(t==="豆腐") return aE(0,-5,24,7,A_WHITE)+aR(-16,-30,32,25,4,A_WHITE)+aR(-16,-30,32,8,4,"#f2f8f6")+
      aL("M-5 -30 L-5 -6 M6 -30 L6 -6","#dce8e2",2.6)+aC(0,-34,3,A_DGREEN);
    if(/卵焼き/.test(t)) return plateFood(A_YELLOW,aR(-17,-24,12,13,4,"#f0d98c")+aR(-4,-26,12,15,4,A_YELLOW)+aR(9,-24,12,13,4,"#f6e3a1")+
      aL("M-14 -18 Q-11 -21 -8 -18 M-1 -20 Q2 -23 5 -20 M12 -18 Q15 -21 18 -18","#e8b96b",2.4));
    if(/焼き魚/.test(t)) return aE(0,-6,27,8,A_WHITE)+fishShape(-2,-16,1.25,A_BLUE,A_GREY)+
      aL("M-12 -20 L-9 -13 M-3 -22 L0 -14 M6 -21 L9 -14",A_BROWN,2.6)+aC(18,-10,4.6,A_YELLOW);
    if(/刺身/.test(t)) return aE(0,-6,27,8,A_BLUE)+aD("M-20 -12 Q-10 -24 0 -13 Q-10 -7 -20 -12Z",A_ROSE)+
      aD("M-4 -13 Q7 -26 17 -14 Q6 -8 -4 -13Z",A_RED)+aD("M-12 -8 Q-1 -18 10 -9 Q0 -4 -12 -8Z",A_WHITE)+
      leafAt(17,-16,8,4,30,A_DGREEN)+aC(-18,-8,3.6,A_LEAF);
    if(/巻き寿司/.test(t)){ var s=aR(-24,-12,48,9,4,A_WOOD);
      [-16,0,16].forEach(function(x){ s+=aC(x,-20,9,A_GREY)+aC(x,-20,6.6,A_WHITE)+aC(x,-20,3,A_ROSE); }); return s; }
    if(/いなり寿司/.test(t)) return plateFood(A_PEACH,aD("M-19 -12 Q-19 -28 -9 -28 Q1 -28 1 -12Z","#e0b184")+
      aD("M3 -12 Q3 -30 13 -30 Q23 -30 23 -12Z","#e8c49a")+aC(-9,-29,3,A_WHITE)+aC(13,-31,3,A_WHITE));
    if(/ちらし寿司/.test(t)) return bowlFood(A_WHITE,aD("M-15 -28 Q-7 -36 1 -29 Q-7 -24 -15 -28Z",A_ROSE)+
      aD("M2 -29 Q10 -37 17 -30 Q9 -25 2 -29Z",A_RED)+aR(-4,-33,9,5,2,A_YELLOW)+aC(12,-26,2.6,A_DGREEN)+aC(-12,-25,2.6,A_ORANGE),A_POT);
    if(t==="寿司") return aR(-25,-11,50,8,4,A_WOOD)+
      aR(-20,-22,15,11,5,A_WHITE)+aD("M-21 -21 Q-12 -30 -4 -21 Q-12 -17 -21 -21Z",A_ROSE)+
      aR(-2,-22,15,11,5,A_WHITE)+aD("M-3 -21 Q5 -30 14 -21 Q5 -17 -3 -21Z",A_RED)+
      aR(15,-20,11,9,4,A_YELLOW)+aL("M15 -20 L26 -20",A_GREY,4);
    if(/うどん|ラーメン|そうめん|冷やし中華|フォー|トムヤムクン/.test(t)||t==="そば") return noodleBowl(t);
    if(/お好み焼き/.test(t)) return plateFood("#e8c49a",aE(0,-16,19,10,"#e0b184")+
      aL("M-15 -20 q7 -6 14 0 q7 6 14 0 M-13 -13 q7 -6 14 0 q7 6 13 0",A_CREAM,3)+aC(-8,-22,2.4,A_DGREEN)+aC(7,-17,2.4,A_DGREEN));
    if(/たこ焼き/.test(t)){ var s2=aR(-24,-13,48,10,5,A_WOOD);
      [[-16,-19],[0,-21],[16,-19],[-8,-13],[9,-13]].forEach(function(p){ s2+=aC(p[0],p[1],7.6,"#e0b184"); });
      return s2+aL("M-18 -24 q6 -5 12 0 q6 5 12 0 q6 -5 12 0",A_CREAM,2.8)+aC(-6,-20,2,A_DGREEN)+aC(10,-16,2,A_DGREEN); }
    if(/焼きそば|パスタ/.test(t)){
      var col=/パスタ/.test(t)?"#f0d98c":"#e8c49a";
      return plateFood(col,aL("M-16 -20 q6 -8 12 -2 q6 6 12 0 q5 -5 10 -1 M-14 -13 q6 -7 12 -1 q6 6 12 0",
        /パスタ/.test(t)?"#e8c96b":A_BROWN,3.6)+
        (/パスタ/.test(t)? aC(-9,-24,4.4,A_RED)+aC(8,-25,4.4,A_RED)+leafAt(0,-28,7,3.4,-20,A_DGREEN)
                        : aC(-10,-24,3.4,A_ROSE)+aL("M4 -27 L12 -21",A_DGREEN,3.4)+aC(13,-24,3,A_ORANGE)))+
        aL("M14 -22 L27 -40 M19 -20 L31 -36",A_WOOD2,2.8);
    }
    if(/カレーライス/.test(t)) return plateFood(A_WHITE,aD("M0 -24 A19 11 0 0 1 19 -13 L0 -13Z","#c98a5f")+
      aC(9,-19,3.4,A_ORANGE)+aC(14,-15,3,A_YELLOW)+aC(-10,-18,4.6,A_WHITE)+aC(-4,-22,4,A_WHITE));
    if(/オムライス/.test(t)) return plateFood(A_YELLOW,aE(0,-16,19,10,A_YELLOW)+
      aL("M-12 -20 Q0 -26 12 -20",A_RED,4.4)+aC(-6,-15,2.2,A_WHITE));
    if(/チャーハン/.test(t)) return bowlFood("#f0d9ae",aC(-9,-28,3,A_ORANGE)+aC(2,-30,3,A_DGREEN)+aC(11,-27,3,A_ROSE)+aC(-2,-25,2.6,A_YELLOW),A_TEAL);
    if(/餃子/.test(t)){ var s3=aE(0,-6,27,8,A_WHITE);
      [-15,0,15].forEach(function(x){ s3+=aD("M"+(x-10)+" -12 Q"+x+" -28 "+(x+10)+" -12 Q"+x+" -7 "+(x-10)+" -12Z","#f2e3c2")+
        aL("M"+(x-6)+" -18 q3 -4 6 0 q3 4 6 0","#e0b184",2.4); }); return s3; }
    if(/春巻き/.test(t)) return plateFood("#e8c49a",aR(-20,-24,30,11,5.5,"#e8c49a")+aR(-8,-33,30,11,5.5,"#f0d0a0")+
      aL("M-14 -24 L-12 -14 M2 -33 L4 -23","#d9a86b",2.6)+leafAt(17,-16,8,4,28,A_LEAF));
    if(/酢豚|回鍋肉|青椒肉絲|エビチリ/.test(t)){
      var main=/エビ/.test(t)?A_PEACH:/青椒/.test(t)?A_LEAF:/回鍋/.test(t)?A_MINT:A_RED;
      return plateFood(main,aC(-11,-20,6.6,main)+aC(2,-24,7,main)+aC(13,-18,6.2,main)+
        aL("M-14 -26 L-6 -20 M6 -29 L13 -23",A_DGREEN,3.6)+aC(-2,-17,3,A_ORANGE)+aC(9,-26,2.8,A_YELLOW));
    }
    if(/ハンバーグ|ステーキ|メンチカツ/.test(t)) return plateFood(A_BROWN,
      aE(0,-16,/ステーキ/.test(t)?20:16,/ステーキ/.test(t)?9:11,/メンチ/.test(t)?"#d9a86b":A_BROWN)+
      aL("M-11 -20 Q0 -25 11 -20",/ステーキ/.test(t)?"#a97c50":A_BROWN,4)+
      aC(13,-24,4.6,A_ORANGE)+leafAt(-15,-22,8,4,-28,A_LEAF)+
      (/ハンバーグ/.test(t)? aL("M-8 -25 q8 -5 16 0","#8a5a3a",4.6):""));
    if(/唐揚げ|とんかつ|コロッケ/.test(t)){
      if(/とんかつ/.test(t)) return plateFood("#e0b184",aE(0,-16,19,10,"#e0b184")+
        aL("M-9 -24 L-7 -10 M0 -26 L1 -9 M9 -24 L10 -11","#c98a5f",3)+aE(-16,-22,8,5,A_MINT,-20));
      var s4=aE(0,-6,26,8,A_WHITE);
      if(/コロッケ/.test(t)) return s4+aE(-9,-15,13,8,"#e8c49a",-12)+aE(11,-17,12,7.6,"#e0b184",14)+
        aL("M-16 -19 Q-9 -23 -2 -19 M4 -21 Q11 -25 18 -21","#c98a5f",3)+aE(-18,-22,8,4.6,A_MINT,-20);
      [[-13,-16],[2,-20],[14,-14],[-3,-11]].forEach(function(p){ s4+=aC(p[0],p[1],7.6,"#e0b184")+aC(p[0]-2,p[1]-3,2.4,"#f0d0a0"); });
      return s4+aC(19,-22,4.4,A_YELLOW)+leafAt(-19,-22,8,4,-28,A_LEAF);
    }
    if(/グラタン|ドリア|ラザニア/.test(t)) return aD("M-24 -22 L24 -22 L18 -4 L-18 -4Z",A_WHITE)+
      aE(0,-23,23,7,"#f0d98c")+aC(-9,-26,4.6,"#e8b96b")+aC(7,-27,5,"#e8b96b")+
      (/ラザニア/.test(t)? aL("M-16 -15 L16 -15 M-14 -9 L14 -9",A_RED,3):/ドリア/.test(t)? aL("M-15 -12 Q0 -8 15 -12",A_WHITE,4)+aC(-8,-23,2.6,A_DGREEN):aC(0,-23,2.6,A_DGREEN))+
      aL("M16 -26 L28 -40",A_GREY,3.4);
    if(/ピザ/.test(t)) return aC(0,-24,23,"#f0d0a0")+aC(0,-24,18.6,"#f6e3a1")+
      aC(-9,-32,4.6,A_RED)+aC(9,-33,4.6,A_RED)+aC(0,-18,4.6,A_RED)+aC(-13,-18,3.4,A_DGREEN)+aC(13,-19,3.4,A_DGREEN)+
      aL("M0 -47 L0 -24 M-20 -35 L20 -14 M20 -35 L-20 -14","#e0b184",2.4);
    if(/サンドイッチ/.test(t)) return plateFood(A_CREAM,aP("-20,-10 -20,-30 2,-10",A_CREAM)+aP("-20,-15 0,-15 -20,-30",A_MINT)+
      aP("4,-10 4,-30 24,-10",A_CREAM)+aP("4,-15 22,-15 4,-30",A_ROSE)+aL("M-20 -30 L2 -10 M4 -30 L24 -10","#e0b184",3));
    if(/ハンバーガー/.test(t)) return aD("M-19 -30 Q0 -52 19 -30Z","#f0d0a0")+aC(-8,-40,1.9,A_WHITE)+aC(5,-44,1.9,A_WHITE)+
      aD("M-21 -29 Q-14 -22 -7 -29 Q0 -22 7 -29 Q14 -22 21 -29 L21 -24 L-21 -24Z",A_LEAF)+
      aR(-19,-24,38,8,4,A_BROWN)+aP("-16,-17 16,-17 8,-10 -8,-10",A_YELLOW)+aD("M-19 -12 L19 -12 Q17 0 0 0 Q-17 0 -19 -12Z","#f0d0a0");
    if(/ホットドッグ/.test(t)) return aD("M-24 -24 Q-24 -36 -10 -35 L16 -33 Q27 -32 26 -22 Q25 -10 10 -11 L-12 -12 Q-24 -13 -24 -24Z","#f0d0a0")+
      aL("M-19 -27 Q0 -33 20 -26",A_RED,7)+aL("M-16 -29 q6 -5 12 0 q6 5 12 0 q5 -4 10 -1",A_YELLOW,2.8);
    if(/タコス/.test(t)) return aD("M-22 -8 A23 23 0 0 1 22 -8Z","#f0d98c")+
      aC(-13,-29,5.6,A_LEAF)+aC(0,-34,6,A_MINT)+aC(13,-29,5.6,A_LEAF)+aC(-6,-31,3.4,A_RED)+aC(7,-32,3.4,A_RED)+
      aL("M-22 -8 L22 -8","#e8b96b",3.4);
    if(/ケバブ/.test(t)) return aL("M-20 2 L18 -50",A_WOOD2,3.6)+aE(-8,-18,10,8,"#c98a5f",32)+aE(1,-30,10,8,"#b08256",32)+aE(10,-42,9,7.6,"#c98a5f",32)+aC(-14,-26,4.6,A_LEAF)+aC(6,-20,4.4,A_RED);
    if(/ブリトー/.test(t)) return aD("M-22 -14 Q-24 -30 -8 -34 L14 -36 Q26 -35 25 -24 Q24 -12 8 -11 L-10 -10 Q-20 -10 -22 -14Z",A_CREAM)+
      aL("M-14 -33 Q-8 -22 -13 -12 M4 -35 Q9 -24 4 -12","#e8d9b8",3)+aC(20,-28,4.6,A_LEAF)+aC(23,-20,3.6,A_RED);
    if(/サラダ/.test(t)) return bowlFood(A_MINT,leafAt(-11,-30,10,5.6,-30)+leafAt(9,-31,10,5.6,28,A_LEAF)+
      aC(-4,-28,4.6,A_RED)+aC(11,-26,4,A_YELLOW)+aE(0,-33,7,4.4,A_WHITE),A_TEAL);
    if(/スープ|シチュー|ポトフ|ミネストローネ|クラムチャウダー/.test(t)){
      var col2=/ミネストローネ/.test(t)?A_RED:/シチュー|クラム/.test(t)?A_CREAM:"#f0d9ae";
      return aL("M15 -24 Q27 -22 25 -13 Q23 -5 15 -6",c,4.6)+
        aD("M-17 -30 L17 -30 L14 -3 Q0 1 -14 -3Z",c)+aE(0,-30,17,5,col2)+
        aC(-7,-31,3.2,A_ORANGE)+aC(6,-32,3,A_DGREEN)+steam(-6,-38)+steam(6,-38)+
        (/ポトフ/.test(t)? aR(-12,-34,8,7,2.4,A_YELLOW)+aR(4,-35,8,7,2.4,A_MINT):/クラム/.test(t)? aD("M-13 -33 Q-7 -39 -2 -33 Q-7 -29 -13 -33Z",A_SAND)+aD("M4 -34 Q10 -40 15 -34 Q9 -30 4 -34Z",A_SAND):/マグ/.test(t)? aHeart(0,-17,1,A_WHITE):"");
    }
    if(/パエリア/.test(t)) return aE(0,-12,27,11,A_GREY)+aE(0,-14,24,9,"#f0d98c")+
      aD("M-14 -22 Q-5 -28 -2 -20 Q-8 -16 -14 -22Z",A_PEACH)+aD("M8 -24 Q17 -26 17 -18 Q11 -15 8 -24Z",A_PEACH)+
      aC(0,-16,4,A_RED)+aC(-16,-14,3.4,A_DGREEN)+aC(15,-12,3.4,A_YELLOW)+aL("M-27 -14 L-34 -18 M27 -14 L34 -18",A_GREY,3.6);
    if(/リゾット|ニョッキ/.test(t)) return plateFood(A_CREAM,
      /ニョッキ/.test(t)? aE(-11,-18,7,5,A_CREAM,-18)+aE(2,-22,7,5,"#f6ecd6",14)+aE(13,-16,7,5,A_CREAM,-10)+
        aC(-4,-26,3.4,A_RED)+leafAt(8,-27,7,3.4,24,A_DGREEN)
      : aC(-8,-20,4,A_WHITE)+aC(6,-23,4.4,A_WHITE)+aC(0,-15,3.4,"#f2e3c2")+aC(11,-17,3,A_DGREEN));
    if(/キッシュ|タルト/.test(t)) return aP("-22,-8 22,-8 8,-34 -14,-28","#f0d0a0")+
      aP("-14,-28 8,-34 20,-12 -18,-12","#f6e3a1")+
      (/タルト/.test(t)? aC(-6,-24,4.6,A_RED)+aC(6,-26,4.4,A_YELLOW)+aC(12,-18,4,A_PURPLE)
                       : aC(-6,-24,3.6,A_DGREEN)+aC(7,-25,3.4,A_ORANGE)+aC(2,-17,3,A_ROSE));
    if(/ビビンバ/.test(t)) return bowlFood(A_WHITE,aP("-19,-27 0,-33 0,-24 -16,-21",A_ORANGE)+
      aP("0,-33 18,-27 15,-21 0,-24",A_LEAF)+aP("-16,-21 15,-21 8,-16 -9,-16",A_BROWN)+
      aC(0,-27,5.6,A_WHITE)+aC(0,-27,2.8,A_YELLOW),A_GREY);
    return null;
  }
  function sweetTitle(t,c){
    if(/食パン/.test(t)) return aD("M-20 -4 L-20 -26 Q-20 -42 -6 -42 L6 -42 Q20 -42 20 -26 L20 -4Z","#f0d0a0")+
      aD("M-15 -8 L-15 -25 Q-15 -37 -5 -37 L5 -37 Q15 -37 15 -25 L15 -8Z",A_CREAM);
    if(/クロワッサン/.test(t)) return aD("M-26 -14 Q-28 -30 -12 -31 Q0 -38 12 -31 Q28 -30 26 -14 Q14 -20 6 -13 Q0 -8 -6 -13 Q-14 -20 -26 -14Z","#e8b96b")+
      aL("M-12 -30 Q-8 -20 -12 -14 M12 -30 Q8 -20 12 -14 M0 -34 L0 -13","#d9a86b",2.8);
    if(/バゲット/.test(t)) return '<g transform="rotate(-24)">'+aR(-30,-30,60,17,8.5,"#e8c49a")+
      aL("M-18 -28 L-12 -17 M-2 -28 L4 -17 M14 -28 L20 -17","#d9a86b",3.4)+'</g>';
    if(/メロンパン/.test(t)) return aD("M-21 -6 A21 19 0 0 1 21 -6Z","#f0d98c")+
      aL("M-14 -20 L14 -8 M14 -20 L-14 -8 M-7 -25 L7 -6 M7 -25 L-7 -6","#e0b96b",2.6);
    if(/あんぱん|カレーパン/.test(t)) return aE(0,-16,20,15,/カレー/.test(t)?"#e0b184":"#f0d0a0")+
      (/カレー/.test(t)? aC(-8,-22,2,A_WHITE)+aC(6,-26,2,A_WHITE)+aC(10,-15,2,A_WHITE)
                       : aC(0,-31,3.4,A_GREY)+aC(-9,-24,1.8,A_WHITE)+aC(8,-22,1.8,A_WHITE));
    if(/シナモンロール/.test(t)) return aC(0,-20,19,"#f0d0a0")+'<circle cx="0" cy="-20" r="12" fill="none" stroke="#b08256" stroke-width="4"/>'+
      '<circle cx="0" cy="-20" r="5" fill="none" stroke="#b08256" stroke-width="3.6"/>'+aC(-12,-32,3.4,A_WHITE)+aC(11,-30,3,A_WHITE);
    if(/ベーグル|ドーナツ/.test(t)){
      var icing=/ドーナツ/.test(t)?A_ROSE:"#f0d0a0";
      return aC(0,-20,20,icing)+aC(0,-20,8,A_CREAM)+
        (/ドーナツ/.test(t)? aL("M-14 -30 l5 3 M2 -36 l4 4 M13 -27 l-5 3 M-8 -12 l5 -3",A_WHITE,2.8)
                           : aC(-11,-31,1.9,A_BROWN)+aC(10,-30,1.9,A_BROWN)+aC(0,-37,1.9,A_BROWN));
    }
    if(/マフィン|カップケーキ/.test(t)) return aP("-15,-22 15,-22 11,0 -11,0",c)+
      aL("M-8 -21 L-6 -3 M0 -22 L0 -2 M8 -21 L6 -3",A_WHITE,2.8)+
      aC(-10,-27,8,"#f0d0a0")+aC(9,-28,8.6,"#f0d0a0")+aC(0,-34,9.6,"#e8c49a")+aC(0,-43,4.6,A_RED);
    if(/スコーン/.test(t)) return aD("M-19 -6 Q-21 -28 -6 -32 L10 -34 Q21 -30 19 -12 Q10 -4 -4 -5Z","#f0d0a0")+
      aL("M-16 -18 Q0 -24 17 -19","#d9a86b",3.4)+aC(2,-36,4.6,A_ROSE);
    if(/パンケーキ/.test(t)) return aE(0,-5,25,7,A_WHITE)+aE(0,-13,19,7,"#f0d0a0")+aE(0,-21,17,6.6,"#f6dcb4")+
      aE(0,-29,15,6,"#f0d0a0")+aR(-5,-39,11,8,2.4,A_YELLOW)+aL("M-10 -27 Q-6 -18 -9 -13 M9 -28 Q13 -20 10 -14","#d9a86b",3.4);
    if(/ワッフル/.test(t)) return aR(-20,-40,40,38,9,"#f0c98f")+
      aL("M-7 -40 L-7 -3 M7 -40 L7 -3 M-20 -27 L20 -27 M-20 -14 L20 -14","#d9a86b",3.4)+aR(-5,-47,11,8,2.4,A_YELLOW);
    if(/クレープ/.test(t)) return aP("-16,-38 16,-38 0,2","#f6dcb4")+aL("M-16 -38 Q0 -30 16 -38","#e8c49a",4)+
      aC(-8,-42,7,A_WHITE)+aC(7,-43,7.6,A_WHITE)+aC(0,-48,5,A_RED)+aC(-11,-40,3.4,A_ROSE);
    if(/ショートケーキ|チーズケーキ/.test(t)) return aE(0,-5,25,7,A_WHITE)+
      aP("-18,-8 16,-8 16,-28 -18,-18",/チーズ/.test(t)?"#f6e3a1":A_WHITE)+
      aP("-18,-18 16,-28 16,-33 -18,-23",/チーズ/.test(t)?"#e8c96b":A_ROSE)+
      aC(8,-37,5.4,A_RED)+leafAt(14,-40,6,3,30,A_DGREEN);
    if(/モンブラン/.test(t)) return aE(0,-5,24,7,A_WHITE)+aD("M-17 -8 Q-15 -34 0 -38 Q15 -34 17 -8Z","#e0b184")+
      aL("M-13 -14 Q0 -20 13 -14 M-11 -23 Q0 -29 11 -23 M-7 -31 Q0 -35 7 -31","#b08256",3)+aC(0,-41,5.4,A_BROWN);
    if(/プリン/.test(t)) return aE(0,-5,24,7,A_WHITE)+aD("M-15 -8 L-12 -30 Q0 -35 12 -30 L15 -8Z","#f6dcb4")+
      aE(0,-31,12,4.6,"#c98a5f")+aC(0,-38,4.6,A_RED);
    if(/ゼリー/.test(t)) return aE(0,-5,23,7,A_WHITE)+aD("M-16 -8 A16 18 0 0 1 16 -8Z",A_ROSE)+
      aC(-6,-22,3.4,A_WHITE)+aC(7,-16,2.8,A_WHITE)+aC(0,-32,4.4,A_RED)+leafAt(7,-34,6,3,28,A_DGREEN);
    if(/アイスクリーム/.test(t)) return aP("-13,-24 13,-24 0,2","#e0b184")+
      aL("M-9 -18 L7 -8 M9 -18 L-7 -8","#c98a5f",2.4)+aC(-9,-32,10,A_PINK)+aC(9,-33,10,A_MINT)+aC(0,-43,10.6,A_WHITE)+aC(0,-54,4,A_RED);
    if(/かき氷/.test(t)) return aD("M-19 -18 L19 -18 L13 0 L-13 0Z",A_SKY)+
      aD("M-18 -18 Q-14 -44 0 -46 Q14 -44 18 -18Z",A_WHITE)+aD("M-12 -34 Q0 -42 12 -34 Q8 -24 0 -27 Q-8 -24 -12 -34Z",A_ROSE)+
      aL("M10 -40 L20 -56",A_RED,4)+aC(0,-49,4,A_RED);
    if(/たい焼き/.test(t)) return aP("14,-24 28,-36 27,-12", "#e8b96b")+
      aE(-2,-24,19,13,"#f0c98f")+aL("M-12 -34 Q-4 -24 -12 -14 M0 -36 Q8 -24 0 -12","#d9a86b",2.8)+eye(-13,-27)+smile(-15,-21);
    if(/どら焼き/.test(t)) return aE(0,-10,20,9,"#e0b184")+aE(0,-19,20,9,"#f0c98f")+aE(0,-14.5,19,4.6,A_BROWN);
    if(/大福/.test(t)) return aE(0,-15,19,15,A_WHITE)+aC(0,-31,4.6,A_ROSE)+aC(-7,-22,3,"#f2e3ec")+aE(0,-4,22,5,A_MINT);
    if(/団子/.test(t)) return aL("M0 2 L0 -52",A_WOOD2,3.4)+aC(0,-14,10,A_MINT)+aC(0,-30,10,A_WHITE)+aC(0,-46,10,A_ROSE);
    if(/ようかん/.test(t)) return aE(0,-5,25,7,A_WHITE)+aR(-19,-26,24,20,4,"#a97c7c")+aR(3,-22,15,16,4,"#c98b8b")+
      aL("M-19 -20 L5 -20","#8a6a6a",3);
    if(/カステラ/.test(t)) return aR(-21,-30,42,26,5,"#f0c98f")+aR(-21,-30,42,8,4,"#d9a86b")+
      aL("M-7 -22 L-7 -5 M7 -22 L7 -5","#e8b96b",3);
    if(/クッキー/.test(t)) return aC(-9,-16,14,"#e8c49a")+aC(11,-24,13,"#f0d0a0")+
      aC(-13,-20,2.4,A_BROWN)+aC(-4,-12,2.2,A_BROWN)+aC(7,-28,2.4,A_BROWN)+aC(15,-19,2.2,A_BROWN);
    if(/マカロン/.test(t)) return aE(-10,-14,14,8,A_PINK)+aE(-10,-18,14,5,A_WHITE)+aE(-10,-23,14,8,A_ROSE)+
      aE(12,-26,13,7.6,A_MINT)+aE(12,-30,13,4.6,A_WHITE)+aE(12,-35,13,7.6,A_TEAL);
    if(/キャンディ/.test(t)) return aP("-12,-24 -27,-34 -25,-14",A_SKY)+aP("12,-24 27,-34 25,-14",A_SKY)+
      aC(0,-24,14,A_ROSE)+aL("M-9 -34 Q0 -24 -9 -14 M9 -34 Q0 -24 9 -14",A_WHITE,3.6);
    if(/チョコレート/.test(t)) return aR(-17,-42,34,42,5,"#a97c6b")+
      aL("M0 -42 L0 0 M-17 -28 L17 -28 M-17 -14 L17 -14","#8a5f4f",3.4)+aP("17,-14 30,-22 30,-2 17,0","#c98b8b");
    if(/ポップコーン/.test(t)) return aP("-16,-30 16,-30 12,0 -12,0",A_RED)+aL("M-6 -30 L-4 0 M6 -30 L4 0",A_WHITE,5)+
      aC(-13,-36,8,A_CREAM)+aC(0,-42,9,A_WHITE)+aC(13,-36,8,A_CREAM)+aC(-5,-33,6.4,"#f6e3a1")+aC(7,-33,6.4,"#f6e3a1");
    if(/ポテトチップス/.test(t)) return aR(-17,-44,34,44,7,A_YELLOW)+aR(-17,-44,34,9,4,A_ORANGE)+
      aC(0,-22,10,A_WHITE)+aE(0,-22,7,4.6,"#f0d98c",-18)+aL("M-11 -8 L11 -8",A_ORANGE,3.4);
    if(/せんべい/.test(t)) return aC(-8,-18,16,"#e8c49a")+aC(12,-28,13,"#f0d0a0")+
      aC(-13,-24,2,A_BROWN)+aC(-3,-13,2,A_BROWN)+aC(9,-32,1.9,A_BROWN)+aL("M-20 -30 Q-8 -36 4 -30","#d9a86b",2.6);
    if(/あられ/.test(t)) return bowlFood(A_WHITE,aC(-10,-28,5,A_ROSE)+aC(0,-31,5.4,A_YELLOW)+aC(10,-28,5,A_MINT)+
      aC(-5,-24,4.6,A_WHITE)+aC(6,-24,4.6,A_PEACH),A_TEAL);
    if(/プリッツェル/.test(t)) return '<path d="M0 -8 C-24 -8 -26 -34 -12 -38 C-2 -41 0 -30 0 -24 C0 -30 2 -41 12 -38 C26 -34 24 -8 0 -8Z" fill="none" stroke="#d9a86b" stroke-width="8"/>'+
      aC(-13,-30,2,A_WHITE)+aC(12,-31,2,A_WHITE)+aC(0,-13,2,A_WHITE);
    if(/チュロス/.test(t)) return aR(-16,-34,34,34,6,A_ROSE)+aL("M-13 -34 L-18 -56 M-3 -34 L-3 -60 M7 -34 L12 -57 M15 -34 L22 -52","#e8c49a",8)+
      aL("M-15 -48 l6 3 M-5 -52 l6 3 M9 -49 l6 3",A_WHITE,2.6);
    if(/エクレア/.test(t)) return aR(-24,-28,48,17,8.5,"#f0d0a0")+aD("M-24 -24 Q-24 -36 -10 -35 L14 -35 Q24 -34 24 -25 Q14 -20 6 -26 Q-2 -19 -10 -26 Q-18 -19 -24 -24Z","#a97c6b");
    if(/パフェ|ヨーグルトパフェ/.test(t)) return aP("-14,-38 14,-38 7,-10 -7,-10","#dcefe8")+
      aD("M-13 -36 L13 -36 L10 -24 L-10 -24Z",A_ROSE)+aD("M-10 -24 L10 -24 L8 -14 L-8 -14Z",A_WHITE)+
      aL("M0 -10 L0 -3 M-10 -2 L10 -2",A_GREY,3.4)+aC(-8,-43,8,A_WHITE)+aC(8,-44,8.4,A_PINK)+aC(0,-52,4.6,A_RED)+
      aL("M12 -40 L22 -56",A_SKY,4)+(/ヨーグルト/.test(t)?aC(-13,-30,4,A_RED)+aC(13,-28,4,A_BLUE):"");
    if(/誕生日ケーキ/.test(t)) return birthdayCakeShape(/ろうそく/.test(t));
    return null;
  }
  function birthdayCakeShape(candleOnly){
    var s=aE(0,-4,26,7,A_WHITE)+aR(-20,-26,40,22,5,A_WHITE)+aD("M-20 -26 Q-13 -18 -7 -25 Q0 -17 7 -25 Q13 -18 20 -26 L20 -31 L-20 -31Z",A_ROSE)+
      aC(-13,-35,4.6,A_RED)+aC(0,-37,5,A_RED)+aC(13,-35,4.6,A_RED);
    if(candleOnly) s+=aR(-2,-52,4.6,15,2.3,A_SKY)+aD("M0 -62 Q6 -54 0 -50 Q-6 -54 0 -62Z",A_YELLOW);
    return s;
  }
  function drinkTitle(t,c){
    if(t==="水筒") return aR(-6,-54,12,9,3.4,A_TEAL)+aL("M-11 -40 Q0 -58 11 -40",A_BROWN,3.4)+aD("M-12 -45 L12 -45 L13 -4 Q13 0 8 0 L-8 0 Q-13 0 -13 -4Z",c)+aR(-13,-30,26,14,4,A_WHITE)+aC(0,-23,4.4,A_SKY);
    if(/コーヒーカップ|笑顔マグカップ|マグカップ|スープマグ|ホットミルクマグ/.test(t))
      return aL("M13 -24 Q26 -22 24 -13 Q22 -4 13 -6",c,4.6)+aD("M-14 -30 L14 -30 L12 -3 Q0 1 -12 -3Z",c)+
        aE(0,-30,14,4.2,/ミルク/.test(t)?A_WHITE:"#a97c6b")+steam(-5,-38)+steam(6,-38)+
        (/笑顔/.test(t)? eye(-5,-18)+eye(5,-18)+smile(0,-14) : aHeart(0,-17,.85,A_WHITE));
    if(/紅茶ポット|ティーポット|急須/.test(t)) return teapotShape(c);
    if(/抹茶茶碗/.test(t)) return bowlFood(A_LEAF,aL("M-11 -28 q6 -5 12 0 q6 5 11 0","#b5c99b",3.4),A_GREY)+steam(0,-36);
    if(/ほうじ茶/.test(t)) return aD("M-12 -30 L12 -30 L10 -3 Q0 1 -10 -3Z",A_TEAL)+aE(0,-30,12,4,"#c98a5f")+steam(-4,-38)+steam(6,-38);
    if(/グラス|ジュース|レモネード|スムージー|タピオカ|ソーダフロート/.test(t)){
      var col=/オレンジ/.test(t)?A_ORANGE:/レモネード/.test(t)?"#f6e3a1":/スムージー/.test(t)?A_ROSE:
              /タピオカ/.test(t)?"#e8c9a8":/ソーダ/.test(t)?A_SKY:/麦茶/.test(t)?"#e0b96b":A_SKY;
      var s=aP("-13,-42 13,-42 10,0 -10,0","#dcefe8")+aP("-12,-36 12,-36 10,-2 -10,-2",col)+
        aL("M6 -38 L15 -56",A_ROSE,4.4);
      if(/タピオカ/.test(t)) s+=aC(-6,-7,3.2,A_BROWN)+aC(2,-5,3.2,A_BROWN)+aC(7,-9,3,A_BROWN)+aL("M6 -38 L13 -58",A_TEAL,6);
      if(/ソーダフロート/.test(t)) s+=aC(0,-46,10,A_WHITE)+aC(0,-56,4,A_RED);
      if(/レモネード|オレンジ/.test(t)) s+=aC(11,-40,6.4,A_YELLOW)+aC(11,-40,3.4,A_CREAM);
      if(/スムージー/.test(t)) s+=aC(-8,-45,5,A_RED)+leafAt(6,-47,7,3.4,28,A_DGREEN);
      return s;
    }
    if(t==="ヨーグルト") return aP("-15,-36 15,-36 11,-2 -11,-2",A_WHITE)+aR(-16,-42,32,8,4,A_SKY)+aE(0,-36,15,4.4,A_CREAM)+aC(-6,-24,4.6,A_RED)+aC(7,-18,4,A_BLUE);
    if(/牛乳瓶/.test(t)) return aR(-7,-52,14,8,3,A_RED)+
      aD("M-7 -45 L7 -45 L12 -34 L12 -3 Q12 0 8 0 L-8 0 Q-12 0 -12 -3 L-12 -34Z",A_WHITE)+
      aR(-12,-28,24,14,3,A_SKY)+aC(0,-21,4.4,A_WHITE);
    if(/ホットチョコレート/.test(t)) return aL("M13 -24 Q26 -22 24 -13 Q22 -4 13 -6",A_ROSE,4.6)+
      aD("M-14 -30 L14 -30 L12 -3 Q0 1 -12 -3Z",A_ROSE)+aE(0,-31,13,4.6,A_WHITE)+aC(-6,-34,4.6,A_WHITE)+aC(6,-35,5,A_WHITE)+aC(0,-38,3.4,A_RED);
    if(/ワイングラス/.test(t)) return aD("M-14 -48 L14 -48 Q13 -26 0 -24 Q-13 -26 -14 -48Z","#dcefe8")+
      aD("M-12 -40 L12 -40 Q11 -28 0 -26 Q-11 -28 -12 -40Z","#c98b9b")+
      aL("M0 -24 L0 -4 M-11 -2 L11 -2",A_GREY,3.4);
    if(/ビールジョッキ/.test(t)) return aL("M14 -30 Q28 -28 26 -16 Q24 -5 14 -7",A_GREY,5)+
      aR(-15,-38,30,38,5,"#f0c96b")+aL("M-7 -34 L-7 -6 M2 -34 L2 -6",A_WHITE,3.4)+
      aC(-10,-42,7,A_WHITE)+aC(1,-46,8,A_WHITE)+aC(11,-42,7,A_WHITE);
    if(/徳利/.test(t)) return aD("M-5 -52 L5 -52 L7 -42 Q17 -34 16 -18 Q15 -2 0 -2 Q-15 -2 -16 -18 Q-17 -34 -7 -42Z",A_TEAL)+
      aL("M-14 -24 Q0 -18 14 -24",A_WHITE,3.4)+petals(0,-33,6,A_WHITE,A_YELLOW,5);
    if(/おちょこ/.test(t)) return aD("M-16 -26 L16 -26 L11 -6 Q0 -2 -11 -6Z",A_WHITE)+aE(0,-26,16,4.6,"#dcefe8")+
      aC(0,-16,4.4,A_BLUE)+aE(14,-8,10,6,A_TEAL)+aE(14,-10,6,3.6,A_WHITE);
    if(/やかん|電気ケトル/.test(t)) return aL("M-14 -20 L-27 -32",A_GREY,6)+aC(-28,-33,4.6,A_GREY)+
      aL("M-10 -38 Q0 -52 12 -40",A_GREY,4.4)+aD("M-17 -36 L17 -36 L20 -6 Q20 0 13 0 L-13 0 Q-20 0 -20 -6Z",c)+
      aC(0,-38,4,A_BROWN)+aC(10,-18,3.4,A_RED)+(/電気/.test(t)?aR(-19,-4,38,5,2.5,A_GREY)+aL("M17 -30 Q27 -24 20 -12",A_GREY,4):"");
    if(/チーズ$/.test(t)) return aP("-24,-6 20,-20 24,-4 -16,2",A_YELLOW)+aP("-24,-6 -16,2 -16,-12 -24,-18", "#f6e3a1")+
      aC(-6,-13,4,"#e8c96b")+aC(9,-12,3.2,"#e8c96b")+aC(15,-17,2.6,"#e8c96b");
    if(/ハム|ベーコン|ソーセージ/.test(t)){
      if(/ソーセージ/.test(t)) return plateFood(A_ROSE,aL("M-18 -18 Q0 -28 18 -17",A_ROSE,10)+
        aL("M-14 -22 L-11 -15 M0 -25 L2 -17 M13 -22 L15 -15",A_WHITE,2.6));
      if(/ベーコン/.test(t)) return plateFood(A_ROSE,aD("M-22 -14 Q-11 -22 0 -14 Q11 -6 22 -14 L22 -6 Q11 2 0 -6 Q-11 -14 -22 -6Z",A_ROSE)+
        aD("M-22 -24 Q-11 -32 0 -24 Q11 -16 22 -24 L22 -17 Q11 -9 0 -17 Q-11 -25 -22 -17Z","#e3a7b8")+
        aL("M-20 -19 Q0 -27 20 -19",A_WHITE,3));
      return aE(0,-18,19,15,A_ROSE)+aE(0,-18,13,10,"#eec0cc")+aC(-5,-21,3,A_WHITE)+aC(7,-15,2.6,A_WHITE);
    }
    if(/目玉焼き/.test(t)) return plateFood(A_WHITE,aE(-4,-16,16,9,A_WHITE)+aE(10,-13,11,7,A_WHITE)+aC(-2,-17,6.4,A_YELLOW)+aC(-4,-19,2.2,A_WHITE));
    if(/ゆで卵/.test(t)) return aE(-11,-16,11,14,A_WHITE)+aE(12,-14,11,13,A_WHITE)+
      aE(12,-14,7,8.6,A_CREAM)+aC(12,-14,4.4,A_YELLOW);
    if(/オムレツ/.test(t)) return plateFood(A_YELLOW,aE(0,-16,20,10,A_YELLOW)+aL("M-13 -20 Q0 -26 13 -20","#e8b96b",3.6)+aC(15,-24,3.6,A_RED));
    if(/バター/.test(t)) return aE(0,-5,24,7,A_WHITE)+aR(-17,-24,34,17,4,"#f6e3a1")+aP("-17,-24 17,-24 11,-31 -11,-31",A_YELLOW)+
      aR(-4,-38,12,8,2.4,A_YELLOW);
    if(/ジャム瓶|ピクルス瓶/.test(t)) return aR(-14,-36,28,36,7,/ピクルス/.test(t)?"#c9d8a8":A_ROSE)+
      aR(-15,-43,30,9,4,A_GOLD)+aR(-10,-27,20,15,4,A_WHITE)+
      (/ピクルス/.test(t)? aR(-7,-25,6,11,3,A_DGREEN)+aR(2,-25,6,11,3,A_LEAF)
                         : aC(0,-20,5,A_RED)+leafAt(6,-25,6,3,28,A_DGREEN));
    if(/オリーブオイル/.test(t)) return aR(-4,-54,8,9,3,A_GOLD)+aD("M-4 -46 L4 -46 L10 -36 L10 -3 Q10 0 6 0 L-6 0 Q-10 0 -10 -3 L-10 -36Z","#b5c99b")+
      aR(-10,-30,20,16,3,A_CREAM)+aC(-3,-22,3.6,A_DGREEN)+aC(4,-20,3.2,A_DEEP)+leafAt(0,-27,6,3,-24);
    if(/ナッツの器|ドライフルーツ|グラノーラ|シリアル/.test(t))
      return bowlFood("#e8c9a8",aE(-9,-28,6,4,"#d9a86b",-24)+aE(3,-31,6.4,4.4,"#c98a5f",18)+
        aC(12,-27,3.6,/ドライ/.test(t)?A_ROSE:A_BROWN)+aC(-2,-25,3.2,A_YELLOW)+(/シリアル/.test(t)?aC(-13,-31,3.4,"#f0d98c")+aC(5,-34,3.4,"#f0d98c"):/グラノーラ/.test(t)?aC(-13,-30,3.2,A_RED)+aC(13,-32,3,A_BLUE):aE(0,-33,6,3.6,"#d9a86b",-20)),c);
    if(/おにぎり/.test(t)&&!/弁当/.test(t)) return aP("0,-44 22,-6 -22,-6",A_WHITE)+
      aR(-9,-20,18,15,3,A_GREY)+aC(-8,-32,2.4,A_WHITE);
    return null;
  }
  function teapotShape(c){
    return aL("M15 -20 Q30 -20 28 -9 Q26 0 15 -3",c,5.4)+aP("-15,-18 -30,-29 -26,-11",c)+
      aE(0,-15,18,15,c)+aC(0,-32,4,A_BROWN)+aL("M-11 -24 Q0 -19 11 -24",A_WHITE,3)+steam(-24,-36);
  }
  function foodTitle(t,c){
    if(/ホットチョコレート/.test(t)) return drinkTitle(t,c);
    return fruitTitle(t,c)||dishTitle(t,c)||sweetTitle(t,c)||drinkTitle(t,c);
  }
  /* ---- movement ---- */
  function carShape(t,c){
    var body=c, s="";
    if(/バス/.test(t)&&!/バス停/.test(t)) s=aR(-27,-38,54,30,8,body)+aR(-22,-34,11,12,3,"#cfe8ef")+aR(-8,-34,11,12,3,"#cfe8ef")+
      aR(6,-34,11,12,3,"#cfe8ef")+aR(19,-34,7,12,3,"#cfe8ef")+aL("M-27 -16 L27 -16",A_WHITE,3.4);
    else if(/トラック|宅配/.test(t)) s=aR(-27,-40,34,32,4,A_WHITE)+aL("M-27 -30 L7 -30",c,4)+
      aD("M9 -28 L20 -28 Q27 -27 27 -18 L27 -8 L9 -8Z",body)+aR(13,-25,10,9,2.6,"#cfe8ef");
    else if(/クレーン車|ショベルカー|ブルドーザー|トラクター/.test(t)){
      if(/トラクター/.test(t)) s=aR(-24,-34,26,18,5,body)+aR(-18,-48,16,16,4,"#cfe8ef")+
        aD("M2 -20 L24 -16 L24 -8 L2 -8Z",body)+aC(-15,-9,11,A_GREY)+aC(-15,-9,5,A_WHITE)+aC(17,-7,7,A_GREY)+aC(17,-7,3.2,A_WHITE);
      else s=aR(-22,-20,40,13,6,A_GREY)+aC(-13,-13,4.6,A_WHITE)+aC(0,-13,4.6,A_WHITE)+aC(12,-13,4.6,A_WHITE)+
        aR(-16,-38,22,19,4,body)+aR(-12,-35,13,11,3,"#cfe8ef")+
        (/クレーン/.test(t)? aL("M2 -36 L26 -54",A_GOLD,5)+aL("M26 -54 L26 -38",A_GREY,2.6)+aR(21,-38,10,8,2,A_WOOD)
         :/ショベル/.test(t)? aL("M4 -34 L20 -46 L28 -34",A_GOLD,6)+aD("M22 -34 L34 -30 L29 -19 L21 -24Z",A_GREY)
         : aP("18,-26 30,-22 30,-4 18,-8",A_GOLD));
      return s;
    }
    else if(/キャンピングカー|キッチンカー|移動図書館|移動販売|キッチントレーラー/.test(t)){
      s=aR(-27,-40,42,32,7,A_WHITE)+aD("M15 -28 L23 -28 Q28 -27 28 -18 L28 -8 L15 -8Z",body)+
        aR(-22,-34,15,12,3,"#cfe8ef")+aR(-3,-34,12,24,3,c);
      if(/キッチン/.test(t)) s+=aP("-25,-40 8,-40 12,-32 -21,-32",A_ROSE)+aR(-20,-30,22,10,3,"#fdf3d8")+aC(-14,-25,3,A_ORANGE)+aC(-5,-25,3,A_LEAF);
      if(/図書館/.test(t)) s+=aR(-21,-30,6,16,2,A_RED)+aR(-14,-30,6,16,2,A_BLUE)+aR(-7,-30,6,16,2,A_YELLOW);
      if(/販売/.test(t)) s+=aP("-25,-40 8,-40 12,-32 -21,-32",A_TEAL)+aC(-15,-25,3.6,A_RED)+aC(-6,-25,3.6,A_YELLOW)+aC(2,-25,3.6,A_LEAF);
      if(/キャンピング/.test(t)) s+=aL("M-24 -44 L10 -44",A_GREY,3.4)+aC(-14,-25,3,A_GOLD);
      if(/トレーラー/.test(t)) s+=aL("M28 -14 L38 -8",A_GREY,3.6)+aC(-18,-4,4,A_GREY);
    }
    else {
      var col=/消防/.test(t)?A_RED:/救急|パトカー/.test(t)?A_WHITE:/タクシー/.test(t)?A_YELLOW:body;
      s=aD("M-27 -8 L-27 -18 Q-27 -24 -19 -25 L-12 -38 Q-10 -42 -4 -42 L12 -42 Q17 -42 20 -36 L25 -25 Q28 -23 28 -17 L28 -8Z",col)+
        aD("M-10 -37 L-4 -37 L-4 -26 L-15 -26Z","#cfe8ef")+aD("M0 -37 L11 -37 L16 -26 L0 -26Z","#cfe8ef");
      if(/オープンカー/.test(t)) s=aD("M-27 -8 L-27 -20 Q-20 -26 -8 -25 L16 -25 Q27 -24 28 -16 L28 -8Z",col)+
        aC(-8,-30,6,A_PEACH)+aD("M-14 -25 Q-8 -33 -2 -25Z",A_BLUE)+aP("14,-25 22,-36 25,-24","#cfe8ef");
      if(/タクシー/.test(t)) s+=aR(-6,-50,13,8,3,A_WHITE)+aC(0,-46,2.6,A_GOLD);
      if(/救急/.test(t)) s+=aL("M-2 -20 L-2 -11 M-6 -15.5 L3 -15.5",A_RED,4.4);
      if(/消防/.test(t)) s+=aL("M-20 -44 L18 -50 M-18 -39 L20 -45",A_GREY,3.4)+aL("M-12 -43 L-10 -38 M0 -45 L2 -40 M12 -46 L14 -41",A_GREY,2.6)+aC(20,-20,3.4,A_YELLOW);
      if(/パトカー/.test(t)) s+=aR(-9,-50,8,7,3,A_RED)+aR(0,-50,8,7,3,A_BLUE)+aL("M-27 -15 L28 -15",A_NAVY,5);
      if(/ごみ収集/.test(t)) s=aR(-27,-38,36,30,6,A_TEAL)+aD("M-27 -38 L-16 -38 L-20 -8 L-27 -8Z",A_DEEP)+
        aD("M11 -28 L21 -28 Q27 -27 27 -18 L27 -8 L11 -8Z",A_WHITE)+aR(15,-25,9,9,2.6,"#cfe8ef")+aC(-8,-24,5,A_WHITE);
      if(/電気自動車/.test(t)) s+=leafAt(2,-17,8,4.4,-24,A_LEAF)+aC(22,-20,3,A_YELLOW);
    }
    return s+wheels(-16,17,-7,7.4);
  }
  function trainShape(t,c){
    var s="";
    if(/新幹線/.test(t)) s=aD("M-28 -34 L12 -34 Q28 -32 30 -20 L30 -12 L-28 -12Z",A_WHITE)+
      aL("M-28 -22 L29 -20",A_BLUE,5)+aR(-22,-31,9,6,3,"#cfe8ef")+aR(-9,-31,9,6,3,"#cfe8ef")+aR(4,-31,9,6,3,"#cfe8ef");
    else if(/モノレール/.test(t)) s=aR(-27,-42,54,24,10,c)+aR(-21,-37,10,10,3,"#cfe8ef")+aR(-7,-37,10,10,3,"#cfe8ef")+
      aR(7,-37,10,10,3,"#cfe8ef")+aR(-5,-18,10,9,3,A_GREY)+aR(-30,-9,60,6,3,A_GREY)+aR(-3,-3,6,3,1.5,A_GREY);
    else if(/ケーブルカー|ロープウェイ|リフト/.test(t)){
      s=aL("M-30 -54 L30 -44",A_GREY,3);
      if(/リフト/.test(t)) s+=aL("M0 -49 L0 -34",A_GREY,3.4)+aR(-11,-34,22,6,3,c)+aR(-11,-46,5,13,2.4,c)+
        aC(-3,-40,5,A_PEACH)+aD("M-8 -34 Q-3 -42 3 -34Z",A_BLUE)+aL("M2 -34 L8 -24 L14 -24",A_GREY,3.4);
      else if(/ケーブルカー/.test(t)) s=aL("M-30 -6 L30 -34",A_GREY,3.4)+aL("M-30 -12 L30 -40",A_GREY,2.6)+
        aD("M-14 -18 L14 -30 L14 -8 L-14 2Z",c)+aR(-9,-24,9,10,3,"#cfe8ef")+aR(3,-27,8,10,3,"#cfe8ef");
      else s+=aL("M0 -49 L0 -40",A_GREY,3.6)+aR(-16,-40,32,30,7,c)+aR(-12,-36,24,14,4,"#cfe8ef")+
        aL("M0 -36 L0 -22",A_WHITE,3)+aC(-6,-29,3.4,A_PEACH)+aC(7,-29,3.4,A_PEACH);
      return s;
    }
    else s=aR(-28,-40,56,28,9,c)+aR(-22,-35,10,11,3,"#cfe8ef")+aR(-8,-35,10,11,3,"#cfe8ef")+
      aR(6,-35,10,11,3,"#cfe8ef")+aR(19,-35,7,11,3,"#cfe8ef")+aL("M-28 -18 L28 -18",A_WHITE,3.6)+
      (/路面電車/.test(t)? aL("M-6 -40 L4 -52 L14 -40 M-12 -52 L20 -52",A_GREY,2.8):"")+
      (/地下鉄/.test(t)? aC(0,-45,5,A_YELLOW)+aL("M-3 -45 L3 -45",A_WHITE,2.6):"");
    return s+wheels(-17,17,-8,6.4)+aL("M-30 -2 L30 -2",A_GREY,3)+
      aL("M-22 -5 L-22 1 M-8 -5 L-8 1 M7 -5 L7 1 M21 -5 L21 1",A_WOOD2,3);
  }
  function twoWheelShape(t,c){
    if(/一輪車/.test(t)) return ringWheels(0,99,-13,13)+aL("M0 -13 L-2 -36 M0 -13 L9 -30",c,4)+
      aR(-11,-41,19,6,3,A_BROWN)+aL("M9 -30 L15 -36",A_GREY,3.4);
    if(/三輪車/.test(t)) return ringWheels(-17,17,-10,10)+aC(17,-10,3,A_GREY)+
      aL("M-17 -10 L-2 -28 L17 -10 M-2 -28 L-4 -38 M17 -10 L13 -34",c,4)+
      aR(-13,-43,17,6,3,A_BROWN)+aL("M7 -38 L19 -38",A_GREY,3.6)+aR(8,-34,15,11,3,A_WOOD);
    if(/バイク|スクーター|宅配バイク/.test(t)){
      var s=ringWheels(-18,18,-10,10)+
        aD("M-20 -12 Q-22 -30 -8 -31 L4 -30 Q10 -22 6 -14 L-6 -12Z",c)+
        aR(-17,-36,20,7,3.4,A_BROWN)+aL("M12 -14 L18 -34",A_GREY,4.4)+aL("M12 -36 L22 -38",A_GREY,3.6)+aC(20,-31,3.6,A_YELLOW);
      if(/スクーター/.test(t)) s=ringWheels(-17,18,-9,9)+aD("M-19 -11 Q-21 -28 -9 -29 L-2 -28 L-2 -13Z",c)+
        aR(-16,-34,17,6,3,A_BROWN)+aD("M8 -12 L15 -36 Q21 -36 20 -27 L17 -12Z",c)+aC(19,-33,3.4,A_YELLOW);
      if(/宅配/.test(t)) s+=aR(-30,-46,19,17,4,A_WHITE)+aL("M-30 -38 L-11 -38",A_TEAL,3.4);
      return s;
    }
    if(/車椅子/.test(t)) return ringWheels(-8,99,-15,15)+aC(19,-6,6,A_GREY)+
      aL("M-8 -15 L4 -15 L10 -6 M4 -15 L2 -32",c,4)+aR(-12,-36,17,6,3,c)+aR(-15,-52,6,20,3,c)+aL("M-15 -52 L-22 -50",A_GREY,3.4);
    if(/ベビーカー/.test(t)) return ringWheels(-14,15,-8,8)+aL("M-14 -8 L-4 -24 M15 -8 L2 -24 M-4 -24 L-20 -40",A_GREY,3.6)+
      aD("M-18 -38 Q-18 -24 -2 -23 L14 -24 Q18 -34 8 -39 Q-6 -43 -18 -38Z",c)+aC(2,-36,5.4,A_PEACH)+aD("M-16 -39 A13 12 0 0 1 4 -44 L2 -36Z",A_WHITE);
    if(/台車|リヤカー|荷車/.test(t)){
      if(/一輪/.test(t)) return ringWheels(0,99,-10,10)+aD("M-24 -34 L24 -34 L14 -16 L-14 -16Z",A_WOOD)+aL("M14 -28 L30 -40 M-14 -28 L-28 -36",A_WOOD2,4)+aR(-12,-46,16,12,3,c);
      if(/リヤカー/.test(t)) return ringWheels(-15,15,-10,10)+aR(-25,-32,50,14,4,A_TEAL)+aL("M25 -26 L36 -34",A_GREY,4)+aR(-18,-44,15,12,3,A_SAND)+aR(0,-46,16,14,3,c);
      if(/荷車/.test(t)) return ringWheels(-16,16,-12,12)+aR(-25,-34,50,10,3,A_WOOD)+aL("M-25 -34 L-25 -46 M25 -34 L25 -46 M-25 -46 L25 -46",A_WOOD2,3.6)+aR(-14,-44,17,10,3,A_SAND);
      return ringWheels(-13,14,-9,9)+aR(-24,-26,48,8,3,A_WOOD)+aR(-20,-40,15,14,3,A_SAND)+aR(-3,-44,17,18,3,c)+aL("M24 -22 L32 -34",A_GREY,3.6);
    }
    if(/馬車|牛車|人力車/.test(t)){
      var s2=ringWheels(-16,16,-12,12);
      if(/人力車/.test(t)) s2+=aL("M-16 -12 L-6 -30 M16 -12 L6 -30 M6 -28 L28 -20",A_WOOD2,4)+
        aR(-15,-36,30,8,4,c)+aD("M-15 -36 A15 13 0 0 1 15 -36Z",A_WHITE)+aC(0,-38,5,A_PEACH);
      else s2+=aR(-19,-44,38,26,7,c)+aR(-13,-39,11,13,3,"#cfe8ef")+aR(3,-39,11,13,3,"#cfe8ef")+
        aP("-22,-44 22,-44 14,-52 -14,-52",A_BROWN)+aL("M19 -24 L32 -18",A_WOOD2,3.6)+
        (/馬車/.test(t)? aE(27,-30,7,5,A_WOOD2,30)+aP("24,-36 28,-44 31,-35",A_BROWN)
                      : aE(27,-28,7,5.4,A_WHITE,20)+aL("M23 -34 q-4 -6 1 -9 M31 -34 q4 -6 -1 -9",A_SAND,2.8));
      return s2;
    }
    /* bicycle */
    return ringWheels(-18,18,-11,11)+aL("M-18 -11 L-4 -29 L13 -29 L18 -11 M-4 -29 L2 -11 L-18 -11 M2 -11 L13 -29",c,3.8)+
      aR(-12,-35,15,5.4,2.7,A_BROWN)+aL("M13 -29 L11 -37 M6 -38 L17 -38",A_GREY,3.4)+aC(2,-11,4,A_GREY);
  }
  function boatShape(t,c){
    var s="";
    if(/潜水艦/.test(t)) return aE(0,-18,27,11,c)+aR(-8,-36,17,11,5,c)+aL("M2 -36 L2 -45 L10 -45",A_GREY,3.6)+
      aC(-14,-18,3.6,"#cfe8ef")+aC(-2,-18,3.6,"#cfe8ef")+aC(10,-18,3.6,"#cfe8ef")+aP("-26,-18 -34,-27 -34,-9",c)+
      aL("M-24 -4 q6 -5 12 0 q6 5 12 0 q6 -5 12 0 q6 5 12 0",A_SKY,3.4);
    if(/カヌー|カヤック/.test(t)) return aD("M-30 -16 Q0 -6 30 -16 Q22 -4 0 -3 Q-22 -4 -30 -16Z",c)+
      aE(0,-15,13,4.6,/カヤック/.test(t)?A_WHITE:A_BROWN)+aL("M-16 -30 L16 -12",A_WOOD2,3.6)+aE(-19,-32,7,4,A_YELLOW,-38)+aE(19,-10,7,4,A_YELLOW,-38)+
      aL("M-22 1 q6 -4 12 0 q6 4 12 0 q6 -4 12 0",A_SKY,3);
    if(/ヨット|帆船/.test(t)) s=aL("M0 -16 L0 -56",A_WOOD2,3.6)+
      aP("3,-54 3,-20 24,-20",A_WHITE)+aP("-3,-48 -3,-20 -19,-20",A_CREAM)+
      (/帆船/.test(t)? aP("-16,-44 16,-44 11,-34 -11,-34",A_SAND)+aL("M-16 -44 L16 -44",A_BROWN,3):aP("0,-56 12,-52 0,-48",A_ROSE));
    else s=aR(-13,-30,24,15,4,A_WHITE)+aR(-8,-27,8,8,2.6,"#cfe8ef")+aR(3,-27,7,8,2.6,"#cfe8ef")+
      aL("M16 -15 L16 -34",A_WOOD2,3.4)+aP("16,-34 27,-29 16,-25",A_ROSE);
    return s+aD("M-27 -16 L27 -16 L18 -3 L-18 -3Z",c)+aL("M-24 1 q6 -4 12 0 q6 4 12 0 q6 -4 12 0",A_SKY,3.2);
  }
  function airShape(t,c){
    if(/ヘリコプター/.test(t)) return aL("M-30 -52 L30 -52",A_GREY,4)+aL("M0 -52 L0 -42",A_GREY,4)+
      aE(-4,-28,19,14,c)+aD("M-14 -38 Q2 -42 8 -30 Q0 -22 -12 -25Z","#cfe8ef")+
      aL("M14 -30 L30 -36",c,6)+aL("M30 -44 L30 -28",A_GREY,3.6)+aL("M-14 -12 L14 -12 M-10 -15 L-10 -12 M10 -15 L10 -12",A_GREY,3.4);
    if(/気球/.test(t)) return aD("M0 -62 Q24 -58 22 -36 Q20 -20 8 -14 L-8 -14 Q-20 -20 -22 -36 Q-24 -58 0 -62Z",A_ROSE)+
      aD("M-8 -60 Q-14 -38 -8 -15 L8 -15 Q14 -38 8 -60 Q0 -63 -8 -60Z",A_YELLOW)+
      aL("M-7 -14 L-6 -6 M7 -14 L6 -6",A_BROWN,2.6)+aR(-8,-7,16,9,3,A_WOOD);
    if(/飛行船/.test(t)) return aE(0,-36,29,14,c)+aP("-24,-44 -34,-54 -32,-36 -34,-24 -24,-29",A_ROSE)+
      aR(-10,-24,20,9,4,A_WOOD)+aC(-14,-38,3.4,A_WHITE)+aC(0,-40,3.4,A_WHITE)+aC(14,-38,3.4,A_WHITE);
    if(/宇宙船/.test(t)) return aE(0,-30,26,11,c)+aD("M-13 -36 A13 12 0 0 1 13 -36Z","#cfe8ef")+aC(0,-42,4.4,A_PEACH)+aC(-16,-28,3.4,A_YELLOW)+aC(0,-25,3.4,A_ROSE)+aC(16,-28,3.4,A_YELLOW)+aStar(-24,-50,5,A_YELLOW)+aStar(24,-54,4.4,A_PINK);
    if(/ロケット/.test(t)) return aD("M0 -62 Q15 -44 13 -18 L-13 -18 Q-15 -44 0 -62Z",A_WHITE)+
      aC(0,-40,6.4,"#cfe8ef")+aP("-12,-24 -24,-4 -12,-8",A_RED)+aP("12,-24 24,-4 12,-8",A_RED)+
      aD("M-7 -16 Q0 -2 7 -16 Q4 -6 0 -4 Q-4 -6 -7 -16Z",A_ORANGE)+aStar(-20,-48,6,A_YELLOW)+aStar(21,-54,5,A_PINK);
    /* airplane */
    return aD("M-30 -22 Q-28 -34 -14 -35 L16 -34 Q30 -33 31 -26 Q30 -19 16 -18 L-16 -18 Q-29 -18 -30 -22Z",A_WHITE)+
      aP("-4,-20 8,-20 16,-2 4,-2",c)+aP("-26,-33 -34,-48 -22,-46 -16,-34",c)+
      aC(-12,-28,3,"#cfe8ef")+aC(-2,-28,3,"#cfe8ef")+aC(8,-28,3,"#cfe8ef")+aC(20,-27,3.4,"#cfe8ef")+
      aL("M-24 -12 q7 -4 14 0 M8 -10 q7 -4 14 0",A_SKY,3);
  }
  function infraShape(t,c){
    var s=basePlinth();
    if(/駅の模型|駅前/.test(t)) return s+aR(-22,-34,44,29,4,A_CREAM)+aP("-26,-34 26,-34 16,-46 -16,-46",A_POT)+
      aR(-6,-24,12,19,5,A_BROWN)+aR(-19,-29,9,10,2.6,"#cfe8ef")+aR(11,-29,9,10,2.6,"#cfe8ef")+
      aR(-10,-43,20,7,3,A_WHITE)+aC(0,-39.5,2.6,A_TEAL)+(/駅前/.test(t)?aC(-24,-16,7,A_LEAF)+aL("M-24 -10 L-24 -4",A_BROWN,3.4)+aC(24,-14,6,A_MINT):"");
    if(/改札/.test(t)) return s+aR(-22,-30,13,25,4,A_GREY)+aR(9,-30,13,25,4,A_GREY)+
      aP("-9,-24 2,-19 -9,-13",A_TEAL)+aP("9,-24 -2,-19 9,-13",A_TEAL)+aC(-15,-34,3.4,A_LEAF)+aC(15,-34,3.4,A_LEAF);
    if(/踏切/.test(t)) return s+aL("M0 -5 L0 -44",A_GREY,4.6)+aL("M-13 -52 L13 -38 M13 -52 L-13 -38",A_YELLOW,5)+
      aC(-8,-34,4.6,A_RED)+aC(8,-34,4.6,A_RED)+aL("M0 -26 L26 -18",A_WHITE,6)+aL("M6 -25 L11 -23 M15 -22 L20 -20",A_RED,6);
    if(/信号機/.test(t)) return s+aL("M-12 -5 L-12 -46 L8 -46",A_GREY,4.6)+aR(2,-56,15,32,6,A_GREY)+
      aC(9.5,-49,4.4,A_RED)+aC(9.5,-40,4.4,A_YELLOW)+aC(9.5,-31,4.4,A_LEAF);
    if(/横断歩道/.test(t)) return s+aP("-26,-5 26,-5 18,-24 -18,-24",A_GREY)+
      aP("-19,-8 -10,-8 -12,-21 -16,-21",A_WHITE)+aP("-5,-8 4,-8 3,-21 -3,-21",A_WHITE)+aP("9,-8 18,-8 15,-21 11,-21",A_WHITE);
    if(/桟橋/.test(t)) return aL("M-24 0 q6 -4 12 0 q6 4 12 0 q6 -4 12 0 q6 4 12 0",A_SKY,3.4)+aL("M-18 -8 L-18 0 M0 -8 L0 0 M18 -8 L18 0",A_BROWN,4.6)+aR(-28,-14,56,7,3,A_WOOD)+aL("M-24 -14 L-24 -24 M24 -14 L24 -24 M-24 -24 L24 -24",A_WOOD2,3);
    if(/吊り橋|アーチ橋|橋の模型/.test(t)){
      if(/吊り橋/.test(t)) return s+aL("M-18 -5 L-18 -46 M18 -5 L18 -46",A_RED,5)+
        aL("M-28 -34 Q0 -14 28 -34",A_GREY,3)+aL("M-28 -14 L28 -14",A_WOOD,6)+
        aL("M-12 -24 L-12 -14 M0 -20 L0 -14 M12 -24 L12 -14",A_GREY,2.4);
      if(/アーチ/.test(t)) return s+aD("M-27 -8 Q0 -34 27 -8 L27 -4 L-27 -4Z",A_POT)+
        aD("M-13 -7 A13 12 0 0 1 13 -7Z","#dcefe8")+aL("M-24 -13 Q0 -32 24 -13",A_WHITE,3.4);
      return s+aL("M-28 -22 Q0 -36 28 -22",A_TEAL,7)+aL("M-20 -24 L-20 -5 M0 -29 L0 -5 M20 -24 L20 -5",A_GREY,4.4)+
        aL("M-28 -28 Q0 -42 28 -28",A_WOOD2,3.4);
    }
    if(/トンネル/.test(t)) return s+aD("M-27 -5 Q-24 -42 0 -44 Q24 -42 27 -5Z",A_LEAF)+
      aD("M-13 -5 L-13 -24 A13 13 0 0 1 13 -24 L13 -5Z",A_GREY)+aC(-17,-32,3.4,A_MINT)+aC(16,-35,3,A_MINT);
    if(/高速道路|立体交差/.test(t)) return s+aL("M-16 -5 L-16 -24 M16 -5 L16 -24",A_GREY,6)+
      aR(-29,-32,58,9,4,A_GREY)+aL("M-26 -27.5 L26 -27.5",A_WHITE,2.6)+
      '<g transform="translate(-8 18) scale(.62)">'+carShape("自動車",A_ROSE)+'</g>'+
      (/立体/.test(t)? aR(-29,-48,58,8,4,A_BLUE)+aL("M-24 -44 L24 -44",A_WHITE,2.4):"");
    if(/バス停/.test(t)) return s+aL("M-14 -5 L-14 -48",A_GREY,4)+aC(-14,-52,8,A_TEAL)+aR(-18,-55,8,6,2,A_WHITE)+
      aR(-4,-18,26,6,3,A_WOOD)+aL("M0 -12 L0 -5 M18 -12 L18 -5",A_WOOD2,3.6)+aR(-4,-30,26,5,2.5,A_WOOD);
    if(/桟橋/.test(t)) return aL("M-24 0 q6 -4 12 0 q6 4 12 0 q6 -4 12 0 q6 4 12 0",A_SKY,3.4)+
      aL("M-18 -8 L-18 0 M0 -8 L0 0 M18 -8 L18 0",A_BROWN,4.6)+aR(-28,-14,56,7,3,A_WOOD)+
      aL("M-24 -14 L-24 -24 M24 -14 L24 -24 M-24 -24 L24 -24",A_WOOD2,3);
    if(/滑走路/.test(t)) return s+aP("-28,-5 28,-5 16,-26 -16,-26",A_GREY)+
      aL("M0 -8 L0 -12 M0 -16 L0 -20 M0 -23 L0 -25",A_WHITE,3.4)+
      '<g transform="translate(6 -8) scale(.55)">'+airShape("飛行機",A_BLUE)+'</g>';
    if(/灯台/.test(t)) return aP("-13,0 13,0 9,-44 -9,-44",A_WHITE)+aP("-11,-14 11,-14 10,-25 -10,-25",A_RED)+
      aP("-10,-33 10,-33 9,-44 -9,-44",A_RED)+aR(-9,-54,18,11,4,A_GREY)+aC(0,-48.5,4.4,A_YELLOW)+
      aP("-9,-54 9,-54 0,-62",A_GREY)+aL("M10 -50 L28 -58 M10 -46 L28 -40","#f6e3a1",4);
    if(/クレーンの模型/.test(t)) return s+aL("M-14 -5 L-14 -52 M-14 -52 L28 -52 M-14 -40 L10 -52",A_GOLD,5)+
      aL("M20 -52 L20 -34",A_GREY,2.6)+aR(13,-34,14,11,3,A_WOOD)+aR(-22,-16,16,11,3,A_GREY)+aC(-14,-8,4,A_GREY);
    if(/線路/.test(t)) return s+aL("M-24 -8 L24 -20 M-24 -18 L24 -30",A_GREY,3.6)+
      aL("M-18 -6 L-20 -20 M-6 -9 L-8 -23 M6 -12 L4 -26 M18 -15 L16 -29",A_WOOD2,4);
    if(/枕木/.test(t)) return aR(-24,-13,48,10,3,A_WOOD2)+aR(-21,-24,42,10,3,A_WOOD)+aR(-17,-35,34,10,3,A_WOOD2);
    if(/駅の時計/.test(t)) return s+aL("M0 -5 L0 -34",A_GREY,4.6)+aC(0,-44,14,A_WHITE)+
      '<circle cx="0" cy="-44" r="14" fill="none" stroke="'+A_GREY+'" stroke-width="3.4"/>'+
      aL("M0 -44 L0 -53 M0 -44 L7 -40",A_BROWN,3);
    if(/案内標識|道路標識/.test(t)) return s+aL("M0 -5 L0 -38",A_GREY,4.4)+
      (/道路/.test(t)? aP("0,-60 17,-42 -17,-42",A_WHITE)+aP("0,-55 12,-44 -12,-44",A_RED)
                     : aR(-19,-56,38,17,5,A_TEAL)+aP("6,-52 15,-47.5 6,-43",A_WHITE)+aL("M-13 -47.5 L8 -47.5",A_WHITE,3.4));
    if(/屋台/.test(t)) return ringWheels(-14,15,-8,8)+aR(-24,-30,48,22,4,A_WOOD)+
      aP("-27,-30 27,-30 20,-42 -20,-42",A_RED)+aL("M-18 -30 L-18 -20 M-6 -30 L-6 -20 M6 -30 L6 -20 M18 -30 L18 -20",A_WHITE,5)+
      aC(-12,-16,3.6,A_ORANGE)+aC(0,-16,3.6,A_YELLOW)+aC(12,-16,3.6,A_ROSE);
    return null;
  }
  function gearTitle(t,c){
    if(/懐中電灯型ランタン/.test(t)) return lanternShape(c)+aL("M14 -30 L28 -36 M14 -22 L28 -20","#f6e3a1",3.6);
    if(t==="ランタン") return aL("M0 -58 L0 -48",A_GREY,2.6)+aE(0,-27,16,20,A_YELLOW)+aL("M-15 -36 Q0 -30 15 -36 M-16 -26 Q0 -20 16 -26 M-14 -16 Q0 -11 14 -16",A_ORANGE,2.6)+aR(-8,-50,16,6,3,A_BROWN)+aR(-8,-9,16,6,3,A_BROWN);
    if(/スーツケース|旅行かばん/.test(t)) return aL("M-9 -42 L-9 -52 L9 -52 L9 -42",A_GREY,4)+
      aR(-19,-42,38,40,8,c)+aL("M-7 -42 L-7 -3 M7 -42 L7 -3",A_WHITE,3.6)+aR(-6,-27,12,9,3,A_GOLD)+
      aC(-12,-1,3.4,A_GREY)+aC(12,-1,3.4,A_GREY)+(/旅行かばん/.test(t)?aL("M-19 -34 L19 -34 M-19 -10 L19 -10",A_BROWN,4)+aR(-15,-27,10,8,2,A_ROSE):aC(12,-34,3.4,A_YELLOW));
    if(/パスポート/.test(t)) return aR(-15,-46,30,46,5,A_NAVY)+aC(0,-32,8,A_GOLD)+
      aL("M-8 -32 L8 -32 M0 -40 L0 -24",A_WHITE,2.4)+aR(-9,-16,18,4,2,A_WHITE);
    if(t==="地図"||/世界地図|日本地図/.test(t)) return mapShape(t,c);
    if(/コンパス/.test(t)&&!/製図/.test(t)) return aC(0,-24,21,A_GOLD)+aC(0,-24,16.6,A_CREAM)+
      aP("0,-39 5,-24 0,-19 -5,-24",A_RED)+aP("0,-9 5,-24 0,-29 -5,-24",A_BLUE)+aC(0,-24,3,A_BROWN)+
      aL("M0 -45 L0 -52",A_GREY,3.4)+aC(0,-54,3.6,A_GREY);
    if(/双眼鏡/.test(t)) return aR(-20,-38,15,32,6,c)+aR(5,-38,15,32,6,c)+aR(-7,-32,14,9,4,A_GREY)+
      aC(-12.5,-13,5.6,"#cfe8ef")+aC(12.5,-13,5.6,"#cfe8ef")+aL("M-16 -38 Q0 -52 16 -38",A_BROWN,3);
    if(/カメラ/.test(t)) return cameraShape(t,c);
    if(/帽子型ヘルメット|ヘルメット/.test(t)) return aD("M-21 -16 A21 20 0 0 1 21 -16Z",c)+
      aR(-25,-19,50,8,4,c)+aL("M0 -36 L0 -19",A_WHITE,5)+aL("M-14 -12 Q0 -6 14 -12",A_GREY,3.4);
    if(/サングラスケース|眼鏡ケース/.test(t)) return aR(-24,-28,48,24,11,c)+aL("M-24 -18 L24 -18",A_WHITE,3)+
      (/眼鏡/.test(t)? aC(-10,-18,7,A_WHITE)+aC(10,-18,7,A_WHITE)+aL("M-3 -19 L3 -19",A_WHITE,2.6) : sunglassesShape(A_WHITE).replace(/-3[0-9]/g,"-20"));
    if(/水筒ホルダー/.test(t)) return bottleShape(c,"drop")+aL("M-11 -34 Q0 -58 11 -34",A_BROWN,3.6);
    if(/寝袋/.test(t)) return aR(-15,-50,30,50,14,c)+aR(-15,-50,30,14,7,A_WHITE)+
      aL("M-15 -28 L15 -28 M-15 -14 L15 -14",A_WHITE,3.4)+aC(0,-43,5.4,A_PEACH);
    if(/テント/.test(t)) return aP("-28,0 0,-46 28,0",c)+aP("-11,0 0,-30 11,0",A_BROWN)+
      aP("0,-46 11,0 28,0",A_WHITE)+aL("M0 -46 L0 -54",A_WOOD2,3)+aP("0,-54 13,-50 0,-46",A_ROSE);
    if(/ハンモック/.test(t)) return aL("M-28 -44 L-28 0 M28 -44 L28 0",A_WOOD2,5)+
      aD("M-28 -40 Q0 -12 28 -40 L24 -30 Q0 -8 -24 -30Z",c)+aL("M-18 -32 Q0 -18 18 -32",A_WHITE,3)+
      leafAt(-28,-48,10,5,-30)+leafAt(28,-48,10,5,30,A_MINT)+(/木陰/.test(t)?aC(-28,-52,11,A_LEAF)+aC(28,-52,11,A_MINT):"");
    if(/折りたたみ椅子/.test(t)) return aL("M-16 0 L10 -30 M16 0 L-10 -30",A_WOOD2,4.4)+aR(-18,-36,36,8,4,A_WOOD)+aR(-16,-52,32,8,4,A_WOOD);
    if(/キャンプチェア/.test(t)) return chairShape(c,"camp");
    if(/懐中電灯/.test(t)) return '<g transform="rotate(24)">'+aR(-8,-44,16,34,6,c)+
      aR(-11,-54,22,12,5,A_GREY)+aC(0,-48,5.4,A_YELLOW)+aL("M-6 -30 L6 -30",A_WHITE,3.4)+'</g>'+
      aP("14,-52 30,-58 28,-40", "#f6e3a1");
    if(/折りたたみ傘/.test(t)) return aL("M0 -8 Q0 2 9 0",A_WOOD2,4)+
      aD("M-9 -46 Q0 -54 9 -46 L5 -10 L-5 -10Z",c)+aL("M0 -50 L0 -12",A_WHITE,3)+aR(-7,-24,14,6,3,A_WHITE);
    if(/ストック|登山用ストック/.test(t)) return aL("M-10 0 L-4 -46 M12 0 L6 -46",A_GREY,4)+
      aR(-13,-54,15,9,4,A_BROWN)+aR(0,-54,15,9,4,A_BROWN)+aC(-10,-2,3.6,A_GREY)+aC(12,-2,3.6,A_GREY)+(/登山用/.test(t)?aE(-9,-10,7,3.4,A_ROSE)+aE(11,-10,7,3.4,A_ROSE):"");
    if(/スキー板/.test(t)) return aL("M-12 0 L-8 -52 M8 0 L12 -52",A_BLUE,7)+
      aD("M-16 -52 Q-12 -62 -6 -56 L-8 -48Z",A_BLUE)+aD("M4 -52 Q8 -62 14 -56 L12 -48Z",A_ROSE)+
      aR(-15,-30,13,9,3,A_GREY)+aR(5,-30,13,9,3,A_GREY)+aL("M-22 -6 L-18 -40 M24 -6 L20 -40",A_GREY,3);
    if(/スノーボード/.test(t)) return '<g transform="rotate(18)">'+aR(-11,-56,22,56,11,c)+
      aL("M-11 -40 Q0 -34 11 -40 M-11 -18 Q0 -12 11 -18",A_WHITE,4)+
      aR(-8,-34,16,8,3,A_GREY)+aR(-8,-14,16,8,3,A_GREY)+'</g>';
    if(/そり/.test(t)) return aL("M-26 -4 Q26 -4 30 -16",/そり滑り/.test(t)?A_BLUE:A_RED,5)+aL("M-22 -12 L22 -12 M-16 -20 L18 -20",A_WOOD,6)+
      aL("M-18 -20 L-18 -8 M14 -20 L14 -8",A_WOOD2,4)+aL("M24 -16 Q32 -24 30 -32",A_BROWN,3);
    if(/スケート靴|ローラースケート/.test(t)){
      var s=shoePair(c,A_WHITE);
      if(/ローラー/.test(t)) s+=aC(-20,2,3.6,A_GREY)+aC(-6,2,3.6,A_GREY)+aC(8,2,3.6,A_GREY)+aC(21,2,3.6,A_GREY);
      else s+=aL("M-24 3 L-2 3 M4 3 L26 3",A_GREY,3.4);
      return s;
    }
    if(/スケートボード|キックボード/.test(t)){
      if(/キック/.test(t)) return aR(-24,-8,42,6,3,c)+aC(-18,-1,5,A_GREY)+aC(18,-1,5,A_GREY)+
        aL("M16 -8 L22 -44 M13 -46 L29 -46",A_GREY,4.4);
      return aR(-27,-13,54,8,4,c)+aL("M-20 -9 L20 -9",A_WHITE,3)+aC(-16,-1,5,A_GREY)+aC(16,-1,5,A_GREY);
    }
    if(/ボディボード/.test(t)) return '<g transform="rotate(10)">'+aR(-16,-48,32,50,15,c)+aL("M-16 -34 Q0 -26 16 -34 M-16 -18 Q0 -10 16 -18",A_WHITE,4)+'</g>';
    if(/サーフボード/.test(t)) return '<g transform="rotate(14)">'+
      aD("M0 -60 Q15 -44 13 -8 Q12 2 0 2 Q-12 2 -13 -8 Q-15 -44 0 -60Z",c)+
      aL("M0 -56 L0 0",A_WHITE,4)+aD("M-13 -30 Q0 -22 13 -30 L13 -20 Q0 -12 -13 -20Z",A_YELLOW)+'</g>';
    if(t==="オール") return aL("M-14 2 L16 -46",A_WOOD2,4.6)+aE(20,-52,7,13,A_WOOD,32)+aC(-15,3,4,A_BROWN);
    if(/パドル/.test(t)) return aL("M-18 0 L14 -44",A_WOOD2,4.6)+
      aE(19,-50,8,13,c,38)+aE(-20,2,6,9,A_WOOD,38);
    if(/救命浮き輪|ライフジャケット/.test(t)){
      if(/ジャケット/.test(t)) return aD("M-17 -48 L-6 -52 L0 -42 L6 -52 L17 -48 L20 -6 L-20 -6Z",/カヌー/.test(t)?A_YELLOW:A_ORANGE)+
        aL("M0 -42 L0 -6 M-19 -28 L19 -28 M-20 -14 L20 -14",A_YELLOW,4)+aR(-5,-32,10,7,3,A_GREY);
      return '<circle cx="0" cy="-22" r="19" fill="none" stroke="'+A_WHITE+'" stroke-width="11"/>'+
        aL("M-14 -36 L-8 -29 M14 -36 L8 -29 M-14 -8 L-8 -15 M14 -8 L8 -15",A_RED,7.4);
    }
    if(/ヨガマット/.test(t)) return aR(-13,-52,26,52,12,c)+aE(0,-52,13,5,A_WHITE)+
      aL("M-13 -34 L13 -34 M-13 -18 L13 -18",A_WHITE,4)+aL("M13 -44 Q24 -36 20 -24",A_BROWN,3);
    if(/ダンベル/.test(t)) return aL("M-16 -24 L16 -24",A_GREY,7)+aR(-26,-38,11,28,5,c)+aR(15,-38,11,28,5,c)+
      aR(-31,-33,6,18,3,A_GREY)+aR(25,-33,6,18,3,A_GREY);
    if(/縄跳び/.test(t)) return aL("M-20 -44 Q0 -2 20 -44",A_ROSE,3.6)+
      aR(-26,-54,9,16,4,A_WOOD)+aR(17,-54,9,16,4,A_WOOD);
    if(/フラフープ/.test(t)) return '<circle cx="0" cy="-26" r="24" fill="none" stroke="'+c+'" stroke-width="6"/>'+
      aL("M-17 -43 L-12 -37 M17 -43 L12 -37 M-17 -9 L-12 -15 M17 -9 L12 -15",A_YELLOW,6);
    if(/サッカーボール|バスケットボール|バレーボール|ラグビーボール|サイン入りボール/.test(t)) return ballShape(t,c);
    if(/ラケット/.test(t)) return racketShape(t,c);
    if(/野球グローブ/.test(t)) return aD("M-16 -8 Q-22 -34 -10 -44 Q-4 -50 1 -42 Q6 -52 12 -43 Q20 -48 20 -34 Q20 -14 8 -6 Q-6 0 -16 -8Z",A_WOOD2)+
      aL("M-8 -40 Q-6 -24 -10 -12 M3 -42 Q4 -26 0 -12 M13 -40 Q13 -26 9 -13","#a97c50",2.8)+aC(14,-8,8,A_WHITE)+aL("M9 -13 Q14 -8 19 -13",A_RED,2.4);
    if(t==="バット") return '<g transform="rotate(28)">'+aR(-5,-58,10,44,5,A_WOOD)+aR(-3.4,-16,6.8,17,3.4,A_BROWN)+'</g>'+aC(-16,-10,9,A_WHITE)+aL("M-21 -16 Q-16 -10 -21 -4 M-11 -16 Q-16 -10 -11 -4",A_RED,2.4);
    if(/ゴルフクラブ/.test(t)) return aL("M10 -56 L-8 -10",A_GREY,4)+aR(4,-60,15,8,4,A_BROWN)+
      aD("M-16 -12 Q-4 -16 2 -8 Q-4 0 -14 -2Z",A_GREY)+aC(14,-6,6,A_WHITE)+aL("M14 -12 L14 -34",A_GREY,2.6)+aP("14,-34 27,-30 14,-26",A_RED);
    if(/ボウリングピン/.test(t)) return aD("M0 -54 Q9 -46 7 -34 Q16 -24 13 -10 Q10 0 0 0 Q-10 0 -13 -10 Q-16 -24 -7 -34 Q-9 -46 0 -54Z",A_WHITE)+
      aL("M-7 -38 Q0 -34 7 -38 M-8 -32 Q0 -28 8 -32",A_RED,3.6);
    if(/ダーツ/.test(t)) return aC(0,-32,22,A_CREAM)+aC(0,-32,15,A_RED)+aC(0,-32,8.6,A_CREAM)+aC(0,-32,3.6,A_RED)+
      aL("M14 -18 L26 -6",A_GREY,3.4)+aP("26,-6 32,-14 33,-3",A_BLUE)+aP("26,-6 18,-3 29,3",A_BLUE);
    if(/弓矢/.test(t)) return aL("M-14 -56 Q-30 -28 -14 0",A_BROWN,5)+aL("M-14 -56 L-14 0",A_GREY,2)+
      aL("M-14 -28 L24 -28",A_WOOD2,3.6)+aP("24,-28 14,-33 15,-23",A_GREY)+aP("-14,-28 -24,-35 -22,-21",A_ROSE);
    if(/釣り竿/.test(t)) return aL("M-22 0 L24 -56",A_TEAL,4)+aL("M24 -56 L24 -30",A_GREY,2)+
      aC(24,-26,4,A_RED)+aC(-12,-16,6,A_GREY)+aC(-12,-16,2.6,A_WHITE)+fishShape(16,-14,.55,A_SKY,A_BLUE);
    if(/釣り糸リール/.test(t)) return aC(0,-24,17,A_GREY)+aC(0,-24,11,A_SKY)+aC(0,-24,4,A_WHITE)+
      aL("M12 -34 Q24 -40 26 -30",A_GREY,3.6)+aC(26,-28,4.4,A_BROWN)+aR(-5,-8,10,8,3,A_GREY);
    if(/虫取り網|タモ網/.test(t)) return aL("M-8 0 L8 -34",A_WOOD2,4.4)+
      '<circle cx="13" cy="-44" r="15" fill="#e6f3f7" opacity=".75"/>'+
      '<circle cx="13" cy="-44" r="15" fill="none" stroke="'+A_GREY+'" stroke-width="3.4"/>'+
      aL("M0 -52 L26 -36 M26 -52 L0 -36",A_GREY,1.8)+(/タモ/.test(t)?fishShape(13,-44,.7,A_SKY,A_BLUE):insect("butterfly",A_PINK,A_LILAC).replace(/-3[0-9]/g,"-44"));
    if(/望遠鏡/.test(t)) return telescopeShape(c);
    if(/三脚/.test(t)) return aR(-11,-52,22,10,4,A_GREY)+aL("M0 -42 L-18 0 M0 -42 L0 0 M0 -42 L18 0",A_GREY,4.4)+
      aL("M-11 -22 L11 -22",A_GREY,3);
    if(/脚立|はしご/.test(t)) return aL("M-14 0 L-8 -52 M14 0 L8 -52",A_WOOD2,5)+
      aL("M-12.6 -13 L12.6 -13 M-11.4 -26 L11.4 -26 M-10.2 -39 L10.2 -39",A_WOOD,5.4)+
      (/脚立/.test(t)? aR(-13,-57,26,7,3.4,A_GREY):"");
    if(/タイヤ型/.test(t)) return aC(0,-22,21,A_GREY)+aC(0,-22,11,A_WHITE)+aL("M-15 -37 L-8 -30 M15 -37 L8 -30 M-15 -7 L-8 -14 M15 -7 L8 -14",A_WHITE,5);
    if(/車輪型/.test(t)) return aC(0,-24,22,A_GREY)+aC(0,-24,13,A_WHITE)+aC(0,-24,5,A_GREY)+
      aL("M0 -37 L0 -11 M-13 -24 L13 -24 M-9 -33 L9 -15 M9 -33 L-9 -15",A_GREY,3.4);
    if(/ハンドル型/.test(t)) return '<circle cx="0" cy="-26" r="21" fill="none" stroke="'+A_GREY+'" stroke-width="6"/>'+
      aL("M-19 -20 L19 -20 M0 -20 L0 -7",A_GREY,5.4)+aC(0,-22,6,c);
    if(/石畳柄のラグ|ラグ|畳型ラグ/.test(t)) return rugShape(t,c);
    if(/踏み台/.test(t)) return aR(-22,-16,44,8,3,A_WOOD)+aR(-16,-30,32,8,3,A_SAND)+
      aL("M-18 -8 L-18 0 M18 -8 L18 0 M-12 -22 L-12 -16 M12 -22 L12 -16",A_WOOD2,4.4);
    if(/登山用帽子|通学帽子|帽子/.test(t)) return hatShape(t,c);
    if(/レインウェア|レインコート/.test(t)) return garmentShape("coat",A_YELLOW)+aL("M-8 -34 L8 -34",A_WHITE,3.4);
    if(/釣り用ベスト/.test(t)) return aD("M-16 -50 L-5 -54 L0 -42 L5 -54 L16 -50 L19 -6 L-19 -6Z",A_TEAL)+
      aR(-15,-34,12,11,3,A_DEEP)+aR(3,-34,12,11,3,A_DEEP)+aR(-15,-19,12,10,3,A_DEEP)+aR(3,-19,12,10,3,A_DEEP);
    if(/買い物かご|市場用エコバッグ|エコバッグ|トートバッグ/.test(t)) return bagShape(t,c);
    if(/砂遊びセット/.test(t)) return aD("M-16 -26 L16 -26 L12 0 L-12 0Z",A_YELLOW)+aL("M-16 -26 Q0 -42 16 -26",A_GREY,3.4)+
      aL("M12 -24 L24 -40",A_WOOD2,4)+aD("M18 -48 L30 -42 L24 -32 L15 -38Z",A_ROSE)+aE(-8,-30,8,5,A_SAND);
    if(/雪遊び用手袋|手袋/.test(t)) return mittenPair(/雪遊び/.test(t)?A_SKY:c);
    if(/傘立て/.test(t)){
      if(!/長靴/.test(t)) return aD("M-14 -34 L14 -34 L12 -2 L-12 -2Z",c)+aE(0,-34,14,4.4,A_GREY)+umbrellaShape(A_SKY,false);
      return aD("M-11 -44 L9 -44 L9 -14 Q22 -12 22 -4 L22 0 L-11 0Z",c)+
      aR(-12,-48,22,7,3.4,A_WHITE)+umbrellaShape(A_ROSE,false);
    }
    if(/風見鶏/.test(t)) return aL("M0 0 L0 -34",A_GREY,4)+aL("M-24 -8 L24 -8",A_GREY,3.4)+
      aP("-24,-8 -18,-14 -12,-8 -18,-2",A_GOLD)+aP("24,-8 18,-14 12,-8 18,-2",A_GOLD)+
      bird({body:A_GOLD,beak:"point",crest:A_RED,tailFeathers:1,accent:A_ORANGE,wing:A_ORANGE});
    if(/凧/.test(t)) return aP("0,-58 20,-34 0,-10 -20,-34",c)+aL("M0 -58 L0 -10 M-20 -34 L20 -34",A_WHITE,2.8)+
      aL("M0 -10 Q-8 2 2 6",A_GREY,2.4)+aP("-6,-2 4,-4 -1,4",A_ROSE)+aP("-2,4 8,2 3,10",A_YELLOW);
    if(/紙飛行機/.test(t)) return aP("-28,-14 28,-40 6,-6",A_WHITE)+aP("-28,-14 6,-6 -6,2",A_SKY)+
      aL("M-28 -14 L28 -40",A_GREY,2.4)+aL("M-24 -4 q8 5 16 1",A_SKY,3);
    if(/風船/.test(t)) return balloonShape(c);
    if(/竹とんぼ/.test(t)) return aL("M0 -34 L0 0",A_WOOD2,4)+aE(-15,-40,16,5.4,A_ROSE,-14)+aE(15,-40,16,5.4,A_SKY,14)+aC(0,-40,4,A_GOLD);
    if(/ブーメラン/.test(t)) return aD("M-24 -14 Q-26 -38 -4 -44 Q8 -46 12 -36 Q2 -34 -4 -28 Q-12 -20 -8 -8 Q-18 -4 -24 -14Z",c)+
      aD("M24 -14 Q26 -38 4 -44 Q-8 -46 -12 -36 Q-2 -34 4 -28 Q12 -20 8 -8 Q18 -4 24 -14Z",A_YELLOW);
    if(/ヨーヨー/.test(t)) return aL("M0 -56 L0 -30",A_GREY,2.4)+aC(0,-18,15,c)+aC(0,-18,8,A_WHITE)+aStar(0,-18,6,A_YELLOW);
    if(t==="こま") return aD("M-20 -30 Q0 -38 20 -30 Q16 -12 0 -2 Q-16 -12 -20 -30Z",c)+
      aL("M-18 -24 Q0 -30 18 -24 M-13 -15 Q0 -20 13 -15",A_YELLOW,3.6)+aR(-3,-44,6,12,3,A_WOOD2);
    if(/羽子板/.test(t)) return aR(-11,-54,22,40,9,c)+aR(-4,-16,8,17,4,A_WOOD2)+
      petals(0,-36,10,A_PINK,A_YELLOW,5)+aC(17,-44,4.6,A_ROSE)+aP("17,-40 12,-30 17,-34 22,-30",A_WHITE);
    if(/けん玉/.test(t)) return aL("M0 -34 L0 0",A_WOOD,6)+aD("M-20 -38 Q0 -28 20 -38 L16 -28 Q0 -20 -16 -28Z",A_WOOD)+
      aC(14,-46,9,A_RED)+aL("M8 -40 Q2 -34 0 -30",A_GREY,2.2)+aC(-14,-42,3.4,A_WOOD2);
    if(/シャボン玉吹き具/.test(t)) return aL("M-6 0 L8 -34",A_ROSE,5)+
      '<circle cx="13" cy="-43" r="11" fill="#dcefe8" opacity=".8"/>'+
      '<circle cx="13" cy="-43" r="11" fill="none" stroke="'+A_GREY+'" stroke-width="3"/>'+
      aC(-14,-34,7,"#e6f3f7")+aC(-20,-48,5,"#f6e8ee");
    if(/水鉄砲/.test(t)) return aR(-22,-36,34,15,7,A_SKY)+aR(10,-33,16,8,4,A_BLUE)+
      aD("M-14 -22 L-4 -22 L-8 -4 L-18 -4Z",A_ROSE)+aR(-16,-44,18,9,4,A_YELLOW)+
      aL("M27 -29 q8 -3 12 2 M27 -24 q8 0 11 5",A_SKY,3);
    if(/雪玉作り器/.test(t)) return aL("M-20 -6 L-6 -30 M20 -6 L6 -30",A_RED,5)+aC(-6,-36,11,A_RED)+aC(7,-38,11,A_ROSE)+
      aC(0,-16,10,A_WHITE)+aC(-3,-19,2.6,"#dcefe8");
    if(/ゴーグル|安全ゴーグル/.test(t)) return aL("M-26 -36 L26 -36",/安全/.test(t)?A_YELLOW:A_GREY,6)+
      aR(-24,-44,48,22,10,c)+aR(-19,-40,38,14,7,"#cfe8ef")+aL("M-14 -38 L-4 -28 M4 -38 L14 -28",A_WHITE,3.4);
    if(/サーフィン用ワックス/.test(t)) return aC(0,-14,17,A_WHITE)+aC(0,-22,13,"#f2f8f6")+
      aL("M-12 -26 Q0 -32 12 -26",A_SKY,3.4)+aE(14,-6,9,5,A_YELLOW,-18);
    if(/自転車のベル/.test(t)) return aD("M-17 -12 A17 16 0 0 1 17 -12Z",A_GOLD)+aR(-19,-14,38,7,3.4,A_GREY)+
      aC(0,-30,4.4,A_GREY)+aL("M14 -26 L24 -34",A_GREY,3.4)+aC(25,-35,3.6,A_RED);
    if(/自転車の鍵|鍵束/.test(t)) return keysShape(t);
    return null;
  }
  function mapShape(t,c){
    var s=aP("-26,-46 -9,-52 8,-46 26,-52 26,-8 8,-2 -9,-8 -26,-2",A_CREAM)+
      aL("M-9 -52 L-9 -8 M8 -46 L8 -2",A_GREY,2.4);
    if(/日本/.test(t)) s+=aL("M-14 -12 Q-6 -22 -2 -30 Q3 -40 14 -44",A_LEAF,7)+aC(16,-45,4,A_LEAF);
    else if(/世界/.test(t)) s+=aE(-15,-32,9,7,A_LEAF,-18)+aE(13,-36,11,8,A_MINT,14)+aE(4,-16,8,6,A_LEAF,20);
    else s+=aL("M-20 -16 Q-8 -28 2 -24 Q12 -20 20 -32",A_ROSE,3.4)+aC(-18,-15,4,A_RED)+aStar(19,-34,6,A_GOLD)+
      aE(-14,-38,7,5,A_MINT,-20)+aE(12,-14,7,5,A_SKY,16);
    return s;
  }
  function cameraShape(t,c){
    var s=aR(-22,-36,44,32,7,c)+aR(-14,-43,16,8,3.6,c)+aC(0,-20,11,A_GREY)+aC(0,-20,7,"#cfe8ef")+
      aC(-2,-23,2.6,A_WHITE)+aC(16,-31,3.4,A_YELLOW)+aR(-19,-32,8,6,2.6,A_WHITE);
    if(/一眼/.test(t)) s+=aC(0,-20,13,A_GREY)+aC(0,-20,8.6,A_BLUE)+aP("-8,-43 8,-43 4,-50 -4,-50",c);
    if(/フィルム/.test(t)) s+=aL("M-22 -30 L22 -30",A_BROWN,4)+aC(-15,-20,5,A_SAND)+aC(15,-20,5,A_SAND);
    if(/ビデオ/.test(t)) s=aR(-24,-34,38,26,8,c)+aP("14,-30 30,-38 30,-14 14,-20",A_GREY)+
      aC(22,-26,5.4,"#cfe8ef")+aR(-18,-28,13,10,3,"#cfe8ef")+aC(-2,-31,3,A_RED)+aL("M-12 -8 L-18 0 M8 -8 L12 0",A_GREY,4);
    return s;
  }
  function chairShape(c,kind){
    if(kind==="camp") return aL("M-16 0 L-6 -28 M16 0 L6 -28 M-16 -28 L16 -28",A_GREY,4)+
      aD("M-18 -30 L18 -30 L14 -16 L-14 -16Z",c)+aD("M-18 -30 L-14 -50 L14 -50 L18 -30Z",c)+aL("M-15 -42 L15 -42",A_WHITE,3.4);
    if(kind==="rocking") return aL("M-24 -2 Q0 6 24 -2",A_WOOD2,4.6)+aL("M-14 -4 L-12 -24 M14 -4 L12 -24",A_WOOD2,4.4)+
      aR(-17,-30,34,8,4,c)+aR(-17,-54,8,26,4,c)+aL("M-13 -46 L-9 -46 M-13 -37 L-9 -37",A_WHITE,3);
    if(kind==="hammock") return aL("M-24 0 Q0 -8 24 0",A_WOOD2,4.6)+aL("M0 -6 L0 -18",A_GREY,4)+
      aD("M-20 -48 Q-22 -18 0 -16 Q22 -18 20 -48 Q10 -40 0 -42 Q-10 -40 -20 -48Z",c)+aC(0,-34,7,A_WHITE);
    if(kind==="beanbag") return aD("M-22 -4 Q-26 -30 -8 -38 Q4 -48 16 -36 Q27 -24 22 -4 Q0 3 -22 -4Z",c)+
      aE(0,-30,12,6,A_WHITE)+aC(-9,-18,3.4,A_WHITE);
    if(kind==="floor") return aR(-19,-14,38,13,6,c)+aD("M-19 -14 L-15 -44 Q0 -50 15 -44 L19 -14Z",c)+aR(-12,-38,24,18,7,A_WHITE);
    if(kind==="stool") return aE(0,-32,19,7,c)+aL("M-13 -28 L-16 0 M13 -28 L16 0 M0 -26 L0 0",A_WOOD2,4.6)+aL("M-14 -12 L14 -12",A_WOOD2,3.4);
    if(kind==="bath") return aR(-17,-28,34,8,4,c)+aL("M-13 -20 L-16 0 M13 -20 L16 0",c,5)+aL("M-14 -10 L14 -10",A_WHITE,3.4);
    /* plain wooden chair, front view */
    return aL("M-14 0 L-14 -24 M14 0 L14 -24",A_WOOD2,5)+aR(-18,-30,36,8,4,c)+
      aL("M-14 -30 L-14 -54 M14 -30 L14 -54",A_WOOD2,5)+aR(-17,-56,34,9,4,c)+aR(-14,-43,28,7,3.4,A_WOOD);
  }
  function ballShape(t,c){
    if(/ラグビー/.test(t)) return '<g transform="rotate(-28)">'+aE(0,-24,24,14,A_WOOD2)+
      aL("M-10 -34 Q-6 -24 -10 -14 M10 -34 Q6 -24 10 -14",A_WHITE,3.6)+aL("M-5 -24 L5 -24",A_WHITE,2.6)+'</g>';
    var col=/バスケット/.test(t)?A_ORANGE:/バレー/.test(t)?A_WHITE:A_WHITE;
    var s=aC(0,-24,22,col);
    if(/サッカー|サイン/.test(t)) s+=aP("0,-34 8,-28 5,-18 -5,-18 -8,-28",A_GREY)+
      aL("M0 -34 L0 -45 M8 -28 L19 -32 M5 -18 L12 -9 M-5 -18 L-12 -9 M-8 -28 L-19 -32",A_GREY,2.8)+
      (/サイン/.test(t)? aL("M-14 -14 q5 -6 9 -1 q4 4 9 -2",A_BLUE,2.6):"");
    else if(/バスケット/.test(t)) s+=aL("M-22 -24 L22 -24 M0 -46 L0 -2 M-16 -40 Q-6 -24 -16 -8 M16 -40 Q6 -24 16 -8",A_BROWN,2.8);
    else s+=aD("M-20 -36 Q-4 -28 -6 -8 Q-18 -14 -20 -36Z",A_SKY)+aD("M4 -45 Q18 -38 20 -22 Q8 -24 2 -34Z",A_YELLOW)+
      aD("M-4 -4 Q6 -14 18 -10 Q12 0 -4 -4Z",A_ROSE);
    return s;
  }
  function racketShape(t,c){
    var s='<g transform="rotate(24)">'+aE(0,-38,16,20,"#e6f3f7")+
      '<ellipse cx="0" cy="-38" rx="16" ry="20" fill="none" stroke="'+c+'" stroke-width="4.6"/>';
    if(/卓球/.test(t)) return aC(-4,-28,17,A_RED)+aL("M6 -16 L18 -2",A_WOOD,8)+aC(18,-42,6,A_WHITE);
    s+=aL("M-11 -50 L-11 -26 M0 -57 L0 -19 M11 -50 L11 -26 M-15 -44 L15 -44 M-15 -32 L15 -32",A_GREY,1.8)+
      aL("M0 -18 L0 2",A_BROWN,6)+'</g>';
    if(/テニス/.test(t)) s+=aC(-18,-8,7,"#c9d86b")+aL("M-24 -13 Q-18 -8 -24 -3",A_WHITE,2.4);
    if(/バドミントン/.test(t)) s+=aC(18,-10,5,A_WHITE)+aP("18,-14 10,-26 18,-21 26,-26",A_WHITE);
    return s;
  }
  function telescopeShape(c){
    return aL("M-6 -30 L-20 0 M2 -30 L2 0 M8 -30 L22 0",A_WOOD2,4.4)+
      '<g transform="rotate(-28)">'+aR(-26,-48,52,15,7.5,c)+aR(18,-50,12,19,6,A_GREY)+
      aC(28,-40.5,5,"#cfe8ef")+aR(-32,-45,8,9,4,A_BROWN)+'</g>'+aStar(-20,-52,6,A_YELLOW)+aStar(22,-56,5,A_PINK);
  }
  function rugShape(t,c){
    var s=aP("-28,-4 0,-16 28,-4 0,6",c)+aP("-20,-5 0,-13 20,-5 0,3",A_WHITE);
    if(/石畳/.test(t)) s+=aL("M-14 -8 L-7 -2 M0 -11 L0 1 M14 -8 L7 -2",A_GREY,2.6);
    else if(/畳/.test(t)) s+=aL("M-14 -9 L14 -9 M0 -14 L0 4",A_DGREEN,2.6);
    else s+=aC(0,-5,4,A_ROSE);
    return s;
  }
  function hatShape(t,c){
    if(/ニット帽/.test(t)) return aD("M-19 -14 A19 19 0 0 1 19 -14Z",c)+aR(-21,-18,42,10,5,A_WHITE)+
      aC(0,-36,7,A_WHITE)+aL("M-12 -28 L-12 -19 M0 -32 L0 -19 M12 -28 L12 -19",A_WHITE,3);
    if(/キャップ|通学帽子/.test(t)) return aD("M-19 -16 A19 17 0 0 1 19 -16Z",/通学/.test(t)?A_YELLOW:c)+(/通学/.test(t)?aC(-6,-26,3.4,A_WHITE):"")+
      aD("M8 -18 Q28 -20 30 -12 Q18 -8 8 -12Z",c)+aC(0,-33,3.6,A_WHITE);
    if(/登山用帽子/.test(t)) return aE(0,-16,27,7,c)+aD("M-16 -17 A16 15 0 0 1 16 -17Z",c)+aL("M-15 -22 Q0 -17 15 -22",A_BROWN,4.4);
    if(/パーティー帽子/.test(t)) return aP("-16,-8 16,-8 0,-54",c)+aC(0,-56,6,A_YELLOW)+
      aC(-7,-24,3.4,A_WHITE)+aC(6,-34,3.4,A_WHITE)+aC(0,-15,3,A_WHITE)+aL("M-16 -8 Q0 0 16 -8",A_ROSE,3.4);
    return aE(0,-14,27,7,A_SAND)+aD("M-16 -15 A16 15 0 0 1 16 -15Z",A_SAND)+aL("M-15 -20 Q0 -15 15 -20",A_ROSE,5);
  }
  function garmentShape(kind,c){
    if(kind==="tshirt") return aD("M-9 -50 L-24 -40 L-17 -28 L-12 -32 L-12 -6 L12 -6 L12 -32 L17 -28 L24 -40 L9 -50 Q0 -43 -9 -50Z",c)+aHeart(0,-26,1.1,A_WHITE);
    if(kind==="dress") return aD("M-8 -52 L8 -52 L11 -34 L21 -6 Q0 1 -21 -6 L-11 -34Z",c)+
      aL("M-11 -34 L11 -34",A_WHITE,4)+aC(-7,-18,3,A_WHITE)+aC(7,-14,3,A_WHITE);
    if(kind==="skirt") return aD("M-13 -44 L13 -44 L22 -8 Q0 -1 -22 -8Z",c)+aR(-14,-49,28,7,3.4,A_WHITE)+
      aL("M-7 -42 L-11 -10 M0 -42 L0 -7 M7 -42 L11 -10",A_WHITE,2.8);
    if(kind==="pants") return aD("M-14 -50 L14 -50 L17 -6 L6 -6 L0 -30 L-6 -6 L-17 -6Z",c)+
      aR(-14,-50,28,7,3,A_WHITE)+aL("M-10 -38 L-4 -38 M4 -38 L10 -38",A_WHITE,2.8);
    if(kind==="sweater") return aD("M-10 -50 L-23 -42 L-19 -12 L-12 -14 L-12 -6 L12 -6 L12 -14 L19 -12 L23 -42 L10 -50 Q0 -43 -10 -50Z",c)+
      aL("M-12 -22 L12 -22 M-12 -14 L12 -14",A_WHITE,3.6);
    if(kind==="coat") return aD("M-10 -52 L10 -52 L16 -40 L14 -4 L-14 -4 L-16 -40Z",c)+
      aL("M0 -48 L0 -5",A_WHITE,3)+aC(-5,-36,2.4,A_GOLD)+aC(-5,-26,2.4,A_GOLD)+aR(-14,-16,28,6,3,A_BROWN);
    if(kind==="hoodie") return aD("M-11 -46 Q0 -60 11 -46 L22 -38 L18 -12 L12 -14 L12 -6 L-12 -6 L-12 -14 L-18 -12 L-22 -38Z",c)+
      aD("M-8 -46 Q0 -54 8 -46 Q0 -40 -8 -46Z",A_WHITE)+aR(-9,-22,18,11,4,A_WHITE);
    if(kind==="apron") return aD("M-9 -52 L9 -52 L12 -36 L19 -6 L-19 -6 L-12 -36Z",c)+
      aL("M-9 -52 Q0 -60 9 -52",c,3.6)+aR(-8,-24,16,12,4,A_WHITE)+aHeart(0,-18,.8,A_ROSE);
    if(kind==="baby") return aD("M-9 -44 L-20 -36 L-14 -26 L-11 -29 L-11 -10 Q0 -4 11 -10 L11 -29 L14 -26 L20 -36 L9 -44 Q0 -38 -9 -44Z",c)+
      aC(0,-24,4.4,A_WHITE);
    return garmentShape("tshirt",c);
  }
  function bagShape(t,c){
    if(/買い物かご/.test(t)) return aL("M-14 -34 Q0 -52 14 -34",A_GREY,4)+
      aD("M-23 -34 L23 -34 L18 -4 L-18 -4Z",c)+aL("M-20 -24 L20 -24 M-18 -14 L18 -14 M-8 -34 L-6 -4 M8 -34 L6 -4",A_WHITE,2.8)+
      aC(-10,-38,6,A_RED)+aE(8,-39,8,5,A_LEAF,-18);
    if(/ハンドバッグ/.test(t)) return aL("M-11 -34 Q-11 -52 0 -52 Q11 -52 11 -34",A_BROWN,4.4)+
      aD("M-20 -34 L20 -34 L16 -4 L-16 -4Z",c)+aR(-7,-28,14,8,4,A_GOLD);
    if(/ショルダーバッグ/.test(t)) return aL("M-16 -30 Q-6 -58 16 -52",A_BROWN,4)+
      aR(-20,-32,40,28,8,c)+aD("M-20 -32 L20 -32 L16 -18 L-16 -18Z",A_WHITE)+aC(0,-24,3.6,A_GOLD);
    if(/ポーチ|財布型ポーチ/.test(t)) return aR(-21,-30,42,26,11,c)+aL("M-18 -24 L18 -24",A_WHITE,3.4)+aC(14,-24,3.4,A_GOLD)+(/財布型/.test(t)?aC(0,-14,4.6,A_GOLD):aHeart(0,-14,.9,A_WHITE));
    if(/ランドセル/.test(t)) return aR(-17,-46,34,44,9,c)+aD("M-17 -46 L17 -46 L17 -28 Q0 -20 -17 -28Z",A_WHITE)+
      aR(-6,-27,12,9,3,A_GOLD)+aL("M-17 -36 L-24 -20 M17 -36 L24 -20",c,5);
    if(/上履き袋|給食袋/.test(t)) return aD("M-15 -38 L15 -38 L18 -6 Q0 1 -18 -6Z",c)+
      aL("M-15 -38 Q0 -30 15 -38 M-8 -40 Q-14 -52 -20 -50 M8 -40 Q14 -52 20 -50",A_WHITE,3.4)+
      (/上履き/.test(t)? aE(0,-18,10,6,A_WHITE,-14) : aC(0,-18,6,A_YELLOW));
    /* eco / tote */
    return aL("M-11 -34 Q-11 -52 0 -52 Q11 -52 11 -34",c,4.4)+aD("M-19 -34 L19 -34 L16 -3 L-16 -3Z",A_CREAM)+
      (/市場/.test(t)? aC(-8,-38,6,A_RED)+leafAt(8,-40,9,5,24,A_LEAF)+aC(0,-18,4.6,A_ORANGE)
       :/トート/.test(t)? aHeart(0,-18,1.3,A_ROSE) : leafAt(0,-18,9,5.4,-28,A_LEAF));
  }
  function mittenPair(c){
    function mit(x,flip){ return '<g transform="translate('+x+' 0) scale('+flip+' 1)">'+
      aD("M-9 -6 L-9 -34 Q-9 -46 1 -46 Q11 -46 11 -34 L11 -22 Q19 -26 19 -17 Q19 -9 11 -10 L11 -6Z",c)+
      aR(-10,-11,22,8,3.6,A_WHITE)+aStar(1,-30,6,A_WHITE)+'</g>'; }
    return mit(-13,1)+mit(14,-1);
  }
  function keysShape(t){
    t=t||"";
    if(/自転車/.test(t)) return aD("M-14 -30 L14 -30 L14 -8 L-14 -8Z",A_TEAL)+aD("M-9 -30 L-9 -42 A9 9 0 0 1 9 -42 L9 -30", "none").replace('fill="none"','fill="none" stroke="'+A_GREY+'" stroke-width="5"')+aC(0,-19,4.6,A_WHITE)+aL("M16 -36 L28 -24 M23 -29 L29 -32",A_GOLD,4.4);
    if(/キーホルダー/.test(t)) return '<circle cx="0" cy="-44" r="9" fill="none" stroke="'+A_GREY+'" stroke-width="3.6"/>'+aL("M0 -35 L0 -28",A_GREY,3)+aHeart(0,-16,1.7,A_ROSE);
    return '<circle cx="-8" cy="-40" r="10" fill="none" stroke="'+A_GREY+'" stroke-width="3.6"/>'+
      aL("M-3 -32 L12 -12 M7 -19 L14 -22 M11 -14 L18 -17",A_GOLD,5)+
      aL("M-14 -32 L-20 -12 M-20 -17 L-13 -15",A_GREY,4.6)+aHeart(12,-42,1,A_ROSE);
  }
  function balloonShape(c){
    return aE(0,-38,17,20,c)+aP("-4,-19 4,-19 0,-12",c)+aL("M0 -12 Q-6 -4 1 3",A_GREY,2.4)+
      aE(-6,-46,5,8,A_WHITE,-18);
  }
  function movementTitle(t,c){
    if(/紙飛行機|ライフジャケット/.test(t)) return gearTitle(t,c);
    if(/自転車$|三輪車|一輪車|バイク|スクーター|車椅子|ベビーカー|台車|リヤカー|馬車|牛車|人力車|荷車/.test(t)) return twoWheelShape(t,c);
    if(/電車|新幹線|地下鉄|路面電車|モノレール|ケーブルカー|ロープウェイ|リフト/.test(t)) return trainShape(t,c);
    if(/飛行機|ヘリコプター|気球|飛行船|ロケット|宇宙船/.test(t)) return airShape(t,c);
    if(/ヨット|ボート|カヌー|カヤック|帆船|潜水艦/.test(t)) return boatShape(t,c);
    if(/自動車|バス$|トラック|タクシー|救急車|消防車|パトカー|ごみ収集車|クレーン車|ショベルカー|ブルドーザー|トラクター|キャンピングカー|オープンカー|電気自動車|キッチンカー|移動図書館車|移動販売車|キッチントレーラー|宅配バイク/.test(t))
      return /宅配バイク/.test(t)? twoWheelShape(t,c) : carShape(t,c);
    if(/駅の模型|改札|踏切|信号機|横断歩道|橋|トンネル|高速道路|立体交差|バス停|桟橋|滑走路|灯台|クレーンの模型|線路|枕木|駅の時計|標識|屋台|駅前/.test(t)) return infraShape(t,c);
    if(/そり犬/.test(t)) return animalTitle(t,c)+aL("M-18 -12 L-30 -8",A_BROWN,3)+aR(-34,-14,16,6,3,A_WOOD);
    if(/犬ぞり/.test(t)) return aL("M-28 -3 Q10 -3 16 -14",A_RED,4.6)+aR(-24,-16,34,7,3.4,A_WOOD)+
      aL("M8 -14 L22 -22",A_BROWN,3)+animalTitle("犬の置物",c).replace(/translate/g,"");
    var g=gearTitle(t,c); if(g) return g;
    return null;
  }
  /* ---- feelings / people ---- */
  function letterShape(t,c){
    if(/封筒/.test(t)) return aR(-24,-36,48,32,5,A_CREAM)+aP("-24,-36 24,-36 0,-16",A_WHITE)+
      aL("M-24 -36 L0 -16 L24 -36",A_GREY,2.6)+aHeart(0,-22,1.1,A_ROSE)+aR(14,-33,7,8,2,A_SKY);
    if(/瓶入り手紙/.test(t)) return aR(-6,-54,12,8,3,A_WOOD2)+
      aD("M-6 -47 L6 -47 L13 -36 L13 -4 Q13 0 8 0 L-8 0 Q-13 0 -13 -4 L-13 -36Z","#dcefe8")+
      aR(-8,-34,16,26,4,A_CREAM)+aL("M-5 -27 L5 -27 M-5 -20 L3 -20",A_GREY,2.4)+aHeart(0,-13,.8,A_ROSE);
    if(/伝言メモ|付箋メモ|伝言ボード|掲示板|寄せ書きボード|いってらっしゃいボード|おかえりボード/.test(t))
      return boardShape(t,c);
    return aR(-16,-50,32,48,4,A_WHITE)+aL("M-10 -40 L10 -40 M-10 -32 L10 -32 M-10 -24 L4 -24",A_GREY,2.8)+
      aHeart(9,-13,1.2,A_ROSE)+aP("16,-14 16,-2 4,-2",A_SKY);
  }
  function boardShape(t,c){
    var s=aR(-24,-48,48,44,5,A_WOOD)+aR(-20,-44,40,36,4,/掲示板|寄せ書き/.test(t)?A_CREAM:A_WHITE);
    if(/付箋/.test(t)) s+=aR(-16,-40,14,14,2,A_YELLOW)+aR(2,-38,14,14,2,A_PINK)+aR(-8,-22,14,14,2,A_MINT);
    else if(/いってらっしゃい/.test(t)) s+=aC(0,-32,9,A_YELLOW)+aL("M-14 -16 Q0 -22 14 -16",A_TEAL,3.4)+aP("10,-20 18,-16 10,-12",A_TEAL);
    else if(/おかえり/.test(t)) s+=aP("-13,-32 0,-43 13,-32 13,-30 -13,-30",A_POT)+aR(-9,-30,18,15,3,A_CREAM)+aHeart(0,-22,1,A_ROSE);
    else if(/伝言メモ/.test(t)) s+=aR(-15,-41,15,15,2,A_YELLOW)+aR(3,-39,14,14,2,A_PINK)+aHeart(0,-16,1,A_ROSE);
    else if(/寄せ書き/.test(t)) s+=aHeart(-10,-34,1,A_ROSE)+aStar(8,-36,5,A_YELLOW)+aL("M-14 -24 L4 -24 M-8 -16 L12 -16",A_GREY,2.6);
    else s+=aL("M-14 -36 L12 -36 M-14 -28 L8 -28 M-14 -20 L13 -20",A_GREY,2.8)+aHeart(13,-14,.9,A_ROSE)+aC(-15,-40,3,A_RED);
    return s;
  }
  function bookShape(t,c){
    var s=aR(-17,-48,34,46,5,c)+aR(-17,-48,8,46,4,A_WHITE)+aR(-5,-40,17,20,3,A_WHITE);
    if(/卒業アルバム/.test(t)) s+=aC(3,-34,5,A_PEACH)+aP("-4,-22 3,-29 12,-22",A_NAVY)+aStar(10,-38,4,A_YELLOW);
    else if(/写真集/.test(t)) s+=aC(8,-36,4,A_YELLOW)+aP("-4,-22 2,-34 12,-22",A_DEEP);
    else if(/アルバム/.test(t)) s+=aC(3,-33,4.6,A_YELLOW)+aP("-4,-22 3,-31 12,-22",A_LEAF);
    else if(/スクラップブック/.test(t)) s+=aR(-3,-39,12,14,2,A_SKY)+aC(3,-34,3,A_YELLOW)+aHeart(8,-18,.9,A_ROSE);
    else if(/交換日記/.test(t)) s+=aHeart(3,-30,1.3,A_ROSE)+aL("M-4 -18 L11 -18",A_WHITE,2.6);
    else if(/日記帳/.test(t)) s+=aStar(3,-30,6,A_YELLOW);
    else if(/辞書|図鑑/.test(t)) s=aR(-19,-48,38,46,5,c)+aR(-19,-48,9,46,4,A_WHITE)+
      aL("M-6 -38 L14 -38 M-6 -30 L14 -30 M-6 -22 L8 -22",A_WHITE,3.4)+(/図鑑/.test(t)?animalTitle("うさぎの置物",c):aC(9,-13,4.6,A_GOLD));
    else if(/絵本/.test(t)) s+=animalTitle("うさぎの置物",c).replace(/translate/g,"");
    else if(/漫画/.test(t)) s+=aR(-4,-39,7,8,2,A_SKY)+aR(5,-39,7,8,2,A_PINK)+aR(-4,-29,16,8,2,A_YELLOW);
    else if(/小説/.test(t)) s+=aC(3,-33,5,A_YELLOW)+aL("M-4 -22 Q3 -27 12 -22",A_TEAL,3);
    else if(/詩集/.test(t)) s+=petals(3,-30,8,A_PINK,A_YELLOW,5);
    else if(/楽譜/.test(t)) s+=aL("M-4 -36 L12 -36 M-4 -30 L12 -30 M-4 -24 L12 -24",A_GREY,2.2)+
      aC(0,-27,3,A_GREY)+aL("M3 -27 L3 -38",A_GREY,2.4)+aC(9,-33,3,A_GREY)+aL("M12 -33 L12 -44",A_GREY,2.4);
    else if(/地図帳/.test(t)) s+=aE(0,-32,8,6,A_LEAF,-18)+aE(9,-25,6,5,A_SKY,16);
    else if(/連絡帳/.test(t)) s+=aL("M-4 -36 L12 -36 M-4 -29 L12 -29 M-4 -22 L6 -22",A_GREY,2.6)+aStar(9,-14,5,A_YELLOW);
    else s+=aStar(3,-30,7,A_YELLOW);
    return s;
  }
  function giftShape(t,c){
    if(/プレゼント袋/.test(t)) return aL("M-9 -36 Q-9 -52 0 -52 Q9 -52 9 -36",A_ROSE,4)+
      aD("M-19 -36 L19 -36 L16 -3 L-16 -3Z",c)+aHeart(0,-19,1.4,A_WHITE)+aL("M-19 -36 L19 -36",A_WHITE,4);
    return aR(-19,-32,38,30,4,c)+aR(-22,-40,44,10,4,A_WHITE)+aL("M0 -40 L0 -3",A_ROSE,6)+
      aE(-8,-46,8,5,A_ROSE,-28)+aE(8,-46,8,5,A_ROSE,28);
  }
  function plushShape(t,c){
    if(/ハグするぬいぐるみ/.test(t)) return '<g transform="translate(-11 0) scale(.82)">'+plushShape("テディベア",A_PEACH)+'</g>'+
      '<g transform="translate(12 0) scale(.82)">'+plushShape("テディベア",A_SKY)+'</g>'+aHeart(0,-42,1.2,A_ROSE);
    if(/謝罪のぬいぐるみ/.test(t)) return plushShape("テディベア",c)+aR(-13,-16,26,13,4,A_WHITE)+aHeart(0,-10,.8,A_ROSE);
    if(t==="ぬいぐるみ") return quad({body:c,ear:"pointy",tail:"up",belly:A_WHITE,cheek:1})+aHeart(0,-24,1.1,A_ROSE);
    if(/テディベア/.test(t)) return aC(-13,-42,7.6,c)+aC(13,-42,7.6,c)+aC(-13,-42,3.6,A_PEACH)+aC(13,-42,3.6,A_PEACH)+
      aE(0,-17,16,15,c)+aE(0,-14,9.6,10,A_CREAM)+aC(0,-36,13,c)+aE(0,-31,7,5.4,A_CREAM)+
      eye(-5,-38)+eye(5,-38)+aC(0,-33,2.4,A_BROWN)+smile(0,-29)+
      aE(-17,-22,6,10,c,28)+aE(17,-22,6,10,c,-28)+aE(-11,-3,8,5,c)+aE(11,-3,8,5,c);
    return null;
  }
  function feelingsTitle(t,c){
    if(/手紙|封筒|伝言|付箋|掲示板|寄せ書き|いってらっしゃい|おかえり/.test(t)) return letterShape(t,c);
    if(/絵はがき立て|はがき立て/.test(t)) return aL("M-20 0 L20 0 M-14 0 L-14 -30 M14 0 L14 -30",A_WOOD2,4)+
      aR(-19,-48,17,24,3,A_WHITE)+aR(2,-44,17,24,3,A_CREAM)+aC(-11,-40,4,A_YELLOW)+aP("-18,-27 -10,-36 -3,-27",A_LEAF)+
      petals(10,-34,6,A_PINK,A_YELLOW,5)+(/セット/.test(t)?aR(-24,-30,15,20,3,A_CREAM)+aHeart(-16,-20,.8,A_ROSE):"");
    if(/花束|ドライフラワー束/.test(t)) return (/置物/.test(t)?basePlinth(A_WOOD):"")+bouquetShape(t,c,/ドライ/.test(t));
    if(/交換日記|アルバム|日記帳|スクラップブック|連絡帳/.test(t)) return bookShape(t,c);
    if(/写真立て|家族写真|集合写真|写真額|似顔絵額|押し花額/.test(t)) return photoFrameShape(t,c);
    if(/誕生日ケーキ/.test(t)) return birthdayCakeShape(/ろうそく/.test(t));
    if(/招待状/.test(t)) return aR(-22,-38,44,34,5,A_WHITE)+aP("-22,-38 22,-38 0,-18",A_ROSE)+
      aHeart(0,-25,1.2,A_WHITE)+aC(-15,-12,3,A_GOLD)+aC(15,-12,3,A_GOLD);
    if(/干支/.test(t)) return quad({body:A_PEACH,ear:"pointy",tail:"up",belly:A_WHITE,cheek:1})+aC(0,-56,9,A_RED)+aStar(0,-56,5.4,A_YELLOW);
    if(/風鈴/.test(t)) return aL("M0 -58 L0 -46",A_GREY,2.6)+aD("M-14 -30 A14 15 0 0 1 14 -30 L14 -26 L-14 -26Z",A_SKY)+
      aL("M-14 -26 L14 -26",A_WHITE,3.4)+aL("M0 -26 L0 -16",A_GREY,2.4)+aR(-7,-16,14,16,3,A_WHITE)+
      aHeart(0,-8,.8,A_ROSE)+aC(-8,-36,3,A_WHITE)+(/置物/.test(t)?basePlinth(A_WOOD):"");
    if(/ハート型の小物入れ/.test(t)) return aHeart(0,-24,2.2,c)+aL("M-18 -30 Q0 -22 18 -30",A_WHITE,3.4)+aC(0,-27,3.4,A_GOLD);
    if(/リボン付きギフト箱|プレゼント袋/.test(t)) return giftShape(t,c);
    var p=plushShape(t,c); if(p) return p;
    if(/花かんむり/.test(t)) return natureTitle(t,c);
    if(/バースデーバルーン|ハート型風船/.test(t)) return /ハート/.test(t)?
      aHeart(0,-40,1.9,A_ROSE)+aL("M0 -22 Q-6 -10 1 2",A_GREY,2.4) : balloonShape(A_ROSE)+aStar(0,-40,7,A_YELLOW);
    if(/パーティー帽子/.test(t)) return hatShape(t,c);
    if(/クラッカー/.test(t)) return '<g transform="rotate(24)">'+aP("-9,-34 9,-34 13,0 -13,0",A_ROSE)+
      aL("M-11 -22 L11 -22 M-12 -12 L12 -12",A_YELLOW,4)+'</g>'+
      aStar(-18,-44,6,A_YELLOW)+aStar(16,-50,5,A_SKY)+aC(24,-36,3.4,A_ROSE)+aC(-24,-30,3.2,A_TEAL)+
      aL("M-8 -40 q-6 -8 -13 -8 M8 -44 q6 -8 13 -7",A_GOLD,2.6);
    if(/紙吹雪/.test(t)){ var s="",cols=[A_ROSE,A_YELLOW,A_SKY,A_MINT,A_LILAC],i;
      for(i=0;i<14;i++){ var x=-22+(i*37)%45, y=-52+(i*23)%46;
        s+=aR(x,y,7,4,2,cols[i%5]); } return s; }
    if(/ガーランド/.test(t)){ var s2=aL("M-28 -50 Q0 -34 28 -50",A_GREY,2.6),cols2=[A_ROSE,A_YELLOW,A_SKY,A_MINT],j;
      for(j=0;j<5;j++){ var x2=-22+j*11, y2=-46+Math.sin(j/4*Math.PI)*7;
        s2+=aP(x2+","+f1(y2)+" "+(x2+10)+","+f1(y2-1)+" "+(x2+5)+","+f1(y2+13),cols2[j%4]); } return s2; }
    if(/提灯|ちょうちん/.test(t)) return aL("M0 -58 L0 -48",A_GREY,2.6)+aR(-8,-50,16,6,3,A_BROWN)+
      aE(0,-28,17,19,/ちょうちん/.test(t)?A_ROSE:A_YELLOW)+
      aL("M-16 -36 Q0 -30 16 -36 M-17 -27 Q0 -21 17 -27 M-15 -18 Q0 -13 15 -18",A_ORANGE,2.6)+
      aR(-8,-10,16,6,3,A_BROWN)+aL("M0 -4 L0 3",A_RED,3);
    if(/クリスマスリース|紅葉のリース/.test(t)) return wreathShape(t,c);
    if(/クリスマスツリー飾り/.test(t)) return aR(-5,-8,10,8,3,A_BROWN)+aP("-20,-8 20,-8 0,-34",A_DGREEN)+
      aP("-15,-26 15,-26 0,-48",A_LEAF)+aStar(0,-52,7,A_YELLOW)+aC(-9,-20,3.4,A_RED)+aC(8,-28,3.4,A_GOLD)+aC(-4,-36,3,A_ROSE);
    if(/七夕飾り/.test(t)) return aL("M0 0 L0 -56",A_DGREEN,4)+leafAt(-12,-50,11,5,-34)+leafAt(12,-54,11,5,30,A_MINT)+
      aR(-20,-44,9,20,3,A_ROSE)+aR(11,-40,9,20,3,A_SKY)+aStar(0,-34,7,A_YELLOW)+aL("M-15 -24 L-15 -14 M15 -20 L15 -10",A_GREY,2);
    if(/ひな人形/.test(t)) return aR(-26,-6,52,6,3,A_RED)+
      aD("M-20 -6 L-14 -34 L-4 -34 L2 -6Z",A_TEAL)+aC(-9,-40,7,A_PEACH)+aP("-15,-45 -3,-45 -9,-53",A_GREY)+
      aD("M4 -6 L10 -34 L20 -34 L26 -6Z",A_ROSE)+aC(15,-40,7,A_PEACH)+aC(15,-48,4,A_GOLD)+
      eye(-11,-41)+eye(-7,-41)+eye(13,-41)+eye(17,-41);
    if(/こいのぼり/.test(t)) return aL("M-24 2 L-24 -56",A_GREY,4)+
      aD("M-24 -52 Q2 -60 24 -48 Q10 -40 -2 -43 Q8 -36 22 -38 Q2 -26 -24 -34Z",A_BLUE)+
      aC(-16,-47,4,A_WHITE)+eye(-16,-47)+aL("M-8 -52 Q-4 -44 -8 -37 M4 -50 Q8 -43 4 -37",A_WHITE,2.8)+
      aD("M-24 -30 Q-4 -36 14 -28 Q2 -22 -8 -24 Q2 -18 12 -20 Q-6 -10 -24 -18Z",A_ROSE)+aC(-17,-26,3.2,A_WHITE);
    if(/抱き枕/.test(t)) return aR(-13,-52,26,52,13,c)+aC(0,-40,8,A_WHITE)+eye(-3,-41)+eye(3,-41)+smile(0,-36)+
      aC(-6,-36,2.6,A_ROSE)+aC(6,-36,2.6,A_ROSE)+aHeart(0,-18,1.2,A_WHITE);
    if(/ビーズクッション/.test(t)) return chairShape(c,"beanbag");
    if(/クッション/.test(t)) return cushionShape(/休息/.test(t)?A_MINT:c,/ハート/.test(t)?"heart":"plain");
    if(/電気ひざ掛け|電気毛布/.test(t)) return aR(-22,-32,44,30,9,/ひざ/.test(t)?A_ROSE:c)+aL("M-22 -22 L22 -22 M-22 -13 L22 -13",A_WHITE,3)+aL("M14 -6 Q24 -2 22 4",A_GREY,3)+aP("22,4 27,-2 29,6",A_GOLD);
    if(/毛布|ひざ掛け/.test(t)) return aR(-22,-30,44,28,/ひざ/.test(t)?9:9,/ひざ/.test(t)?A_ROSE:c)+aR(-22,-30,44,10,5,A_WHITE)+
      aL("M-22 -14 L22 -14",A_WHITE,3.4)+aStar(0,-22,6,A_YELLOW)+aL("M-16 -2 L-16 4 M-6 -2 L-6 4 M5 -2 L5 4 M15 -2 L15 4",c,3);
    if(/こたつ/.test(t)) return aD("M-26 -22 L26 -22 L20 -2 L-20 -2Z",A_ROSE)+aR(-28,-30,56,9,4,A_WOOD)+
      aL("M-20 -14 Q0 -8 20 -14",A_WHITE,3.4)+aC(-10,-36,5,A_PEACH)+aC(11,-36,5,A_PEACH);
    if(/湯たんぽ/.test(t)) return aR(-16,-36,32,34,13,c)+aR(-8,-44,16,10,5,A_GREY)+
      aHeart(0,-19,1.3,A_WHITE)+steam(-18,-40)+steam(18,-40);
    if(/お茶セット|ティーポットセット|ハーブティーセット/.test(t))
      return teapotShape(c)+aD("M14 -14 L27 -14 L25 -3 Q20 0 16 -3Z",A_WHITE)+aE(20.5,-14,6.5,2.4,"#c98a5f")+
        (/ハーブ/.test(t)? leafAt(-18,-8,8,4,-28,A_LEAF):/お茶セット/.test(t)? aD("M-28 -12 L-16 -12 L-18 -3 L-26 -3Z",A_WHITE)+aE(-22,-12,6,2.2,"#c98a5f"):"");
    if(/クッキー缶/.test(t)) return aR(-20,-34,40,32,6,c)+aR(-22,-41,44,10,5,A_WHITE)+
      aC(0,-19,9,"#e8c49a")+aC(-3,-22,2,A_BROWN)+aC(4,-16,2,A_BROWN);
    if(/キャンディ瓶/.test(t)) return aR(-15,-38,30,38,8,"#dcefe8")+aR(-16,-45,32,9,4,A_ROSE)+
      aC(-7,-26,6,A_ROSE)+aC(7,-29,6,A_SKY)+aC(0,-15,6.4,A_YELLOW)+aC(-9,-11,5,A_MINT)+aC(9,-12,5,A_LILAC);
    if(/はちみつレモン/.test(t)) return aC(-9,-18,13,A_YELLOW)+aC(12,-24,11,"#f6e3a1")+
      aL("M-16 -24 Q-9 -18 -2 -24 M5 -30 Q12 -24 19 -30",A_WHITE,2.8)+honeyJarShape().replace(/translate/g,"");
    if(/りんごのコンポート/.test(t)) return bowlFood(A_ROSE,aE(-9,-29,8,6,A_RED,-18)+aE(7,-30,8,6,A_ROSE,16)+
      leafAt(0,-36,7,3.6,-20,A_DGREEN),A_WHITE);
    if(/スープジャー/.test(t)) return aR(-14,-42,28,42,9,c)+aR(-15,-50,30,11,5,A_WHITE)+
      aL("M-14 -28 L14 -28",A_WHITE,3.6)+aHeart(0,-17,1,A_WHITE)+steam(0,-56);
    if(/花見弁当/.test(t)) return bentoShape(t,c)+petals(-20,-44,7,A_PINK,A_YELLOW,5)+petals(20,-48,6,A_ROSE,A_YELLOW,5);
    if(/弁当/.test(t)) return bentoShape(t,c);
    if(/ピクニックバスケット/.test(t)) return aL("M-15 -30 Q0 -54 15 -30",A_BROWN,4.4)+
      aD("M-23 -30 L23 -30 L18 -3 L-18 -3Z",A_WOOD)+aL("M-21 -20 L21 -20 M-19 -11 L19 -11",A_WOOD2,3)+
      aP("-23,-30 23,-30 18,-38 -18,-38",A_ROSE)+aC(-8,-40,4.6,A_RED)+aE(8,-41,7,4.4,A_SAND,-16);
    if(/レジャーシート/.test(t)) return natureTitle(t,c);
    if(/ベンチ/.test(t)) return benchShape(c);
    if(/水筒型マグカップ/.test(t)) return bottleShape(c,"heart");
    if(/椅子|ロッキングチェア|ハンモックチェア/.test(t)){
      var ch=chairShape(/子ども/.test(t)?A_YELLOW:c,/ロッキング/.test(t)?"rocking":/ハンモック/.test(t)?"hammock":"plain");
      if(/窓辺/.test(t)) ch=aR(-26,-58,30,42,4,"#cfe8ef")+aL("M-11 -58 L-11 -16 M-26 -37 L4 -37",A_WHITE,3)+aC(-19,-50,4,A_YELLOW)+ch;
      if(/読み聞かせ/.test(t)) ch+=bookShape("絵本",A_ROSE);
      return ch;
    }
    if(/座布団/.test(t)) return (/縁側/.test(t)?aR(-28,-6,56,7,3,A_WOOD)+aL("M-20 -6 L-20 1 M0 -6 L0 1 M20 -6 L20 1",A_WOOD2,2.6):"")+aP("-26,-8 0,-18 26,-8 0,3",/縁側/.test(t)?A_TEAL:c)+aP("-18,-9 0,-15 18,-9 0,-1",A_WHITE)+aC(0,-8,3.4,A_ROSE);
    if(/畳型ラグ|ただいまマット|玄関マット|石畳柄の玄関マット/.test(t)) return rugShape(t,/玄関/.test(t)?A_TEAL:c)+
      (/ただいま/.test(t)? aHeart(0,-16,1,A_ROSE):"");
    if(/暖炉/.test(t)) return aR(-24,-48,48,46,5,"#c98b8b")+aD("M-14 -4 L-14 -28 A14 14 0 0 1 14 -28 L14 -4Z","#8a6a6a")+
      aL("M-9 -8 L8 -13 M8 -8 L-7 -14",A_BROWN,4.6)+aD("M0 -34 Q10 -22 5 -13 Q2 -9 0 -12 Q-3 -9 -6 -14 Q-10 -24 0 -34Z",A_ORANGE)+
      aR(-27,-54,54,8,4,A_WOOD)+aC(-16,-58,4,A_RED)+aC(16,-58,4,A_LEAF);
    if(/ストーブ/.test(t)) return stoveShape(t,c);
    if(/電気ひざ掛け|電気毛布/.test(t)) return aR(-22,-32,44,30,9,c)+aL("M-22 -22 L22 -22 M-22 -13 L22 -13",A_WHITE,3)+
      aL("M14 -6 Q24 -2 22 4",A_GREY,3)+aP("22,4 27,-2 29,6",A_GOLD);
    if(/アイマスク/.test(t)) return aL("M-24 -34 Q0 -44 24 -34",A_GREY,3.4)+
      aD("M-22 -36 Q-11 -44 0 -36 Q11 -44 22 -36 Q20 -20 9 -19 Q0 -24 -9 -19 Q-20 -20 -22 -36Z",c)+
      aStar(-11,-30,5,A_YELLOW)+aStar(11,-30,5,A_YELLOW);
    if(/耳栓ケース/.test(t)) return aR(-16,-28,32,24,10,c)+aL("M-16 -20 L16 -20",A_WHITE,3)+
      aD("M-9 -34 Q-4 -42 1 -34 L0 -27 L-8 -27Z",A_YELLOW)+aD("M5 -34 Q10 -42 15 -34 L14 -27 L6 -27Z",A_SKY);
    if(/バスボム/.test(t)) return aC(0,-18,16,A_LILAC)+aC(-6,-24,3.4,A_WHITE)+aC(7,-14,2.8,A_WHITE)+
      aC(-16,-36,5,"#e6f3f7")+aC(14,-40,6,"#dcefe8")+aC(2,-48,4.4,"#f6e8ee");
    if(/アロマキャンドル|ろうそく/.test(t)) return candleShape(c);
    if(/お香立て/.test(t)) return aE(0,-6,20,6,A_WOOD)+aL("M0 -8 L10 -44",A_BROWN,3.4)+aC(10,-45,3,A_ORANGE)+
      aL("M12 -50 q6 -6 1 -12 q-4 -5 1 -10",A_GREY,2.6);
    if(/足湯桶/.test(t)) return aD("M-22 -26 L22 -26 L17 -2 L-17 -2Z",A_WOOD)+aE(0,-26,22,6,"#cfe8ef")+
      aE(-8,-30,6,4,A_PEACH,-18)+aE(8,-30,6,4,A_PEACH,18)+steam(-13,-36)+steam(13,-36);
    if(/結婚指輪|指輪ケース/.test(t)){
      if(/ケース/.test(t)) return aR(-18,-22,36,20,6,A_ROSE)+aD("M-18 -22 L18 -22 L14 -40 L-14 -40Z",A_PINK)+
        '<circle cx="0" cy="-30" r="9" fill="none" stroke="'+A_GOLD+'" stroke-width="3.6"/>'+aP("-5,-42 0,-50 5,-42 0,-38",A_SKY);
      return '<circle cx="-8" cy="-20" r="14" fill="none" stroke="'+A_GOLD+'" stroke-width="5"/>'+
        '<circle cx="10" cy="-16" r="12" fill="none" stroke="#e8c96b" stroke-width="5"/>'+
        aP("-13,-38 -8,-47 -3,-38 -8,-34",A_SKY);
    }
    if(/ネックレス/.test(t)) return aL("M-18 -52 Q0 -14 18 -52",A_GOLD,3)+aHeart(0,-22,1.5,A_ROSE)+aC(-13,-40,2.6,A_GOLD)+aC(13,-40,2.6,A_GOLD);
    if(/ブレスレット|ミサンガ/.test(t)) return '<circle cx="0" cy="-24" r="18" fill="none" stroke="'+c+'" stroke-width="6"/>'+
      aC(-13,-37,4,A_ROSE)+aC(13,-37,4,A_SKY)+aC(0,-6,4.4,A_YELLOW)+(/ミサンガ/.test(t)?aL("M-16 -34 Q0 -24 16 -34 M-18 -24 Q0 -14 18 -24",A_WHITE,2.6):aStar(0,-24,6,A_WHITE));
    if(/イヤリング/.test(t)) return aC(-12,-46,4,A_GOLD)+aC(12,-46,4,A_GOLD)+
      aL("M-12 -42 L-12 -34 M12 -42 L12 -34",A_GOLD,2.6)+aHeart(-12,-24,1.3,A_ROSE)+aHeart(12,-24,1.3,A_ROSE);
    if(/ヘアピン/.test(t)) return aL("M-18 -14 L14 -40 M-12 -8 L20 -34",A_GOLD,4.4)+
      petals(16,-42,8,A_PINK,A_YELLOW,5)+aC(-19,-12,3.6,A_ROSE);
    if(/リボンヘアゴム/.test(t)) return '<circle cx="0" cy="-18" r="13" fill="none" stroke="'+A_ROSE+'" stroke-width="5"/>'+
      aE(-11,-38,10,6,A_PINK,-28)+aE(11,-38,10,6,A_PINK,28)+aC(0,-36,5,A_ROSE);
    if(/帽子掛け|コート掛け|コートフック/.test(t)) return aL("M0 0 L0 -54",A_WOOD2,5)+
      aL("M0 -48 L-18 -40 M0 -48 L18 -40 M0 -36 L-16 -29 M0 -36 L16 -29",A_WOOD2,4)+
      hatShape("帽子",A_SAND)+(/コート/.test(t)? '<g transform="translate(14 6) scale(.72)">'+garmentShape("coat",A_TEAL)+'</g>':"");
    if(/傘立て/.test(t)) return gearTitle(t,c);
    if(/ドアベル/.test(t)) return aR(-13,-48,26,42,7,A_CREAM)+aC(0,-34,7,A_GOLD)+aL("M-5 -20 L5 -20",A_GREY,3.4)+aHeart(0,-13,.8,A_ROSE);
    if(/表札/.test(t)) return aR(-22,-42,44,30,6,A_WOOD)+aL("M-14 -32 L14 -32 M-10 -23 L10 -23",A_WHITE,3.6)+petals(16,-38,5.4,A_PINK,A_YELLOW,5);
    if(/郵便受け/.test(t)) return aL("M0 0 L0 -18",A_GREY,5)+aR(-21,-46,42,29,8,A_RED)+aR(-14,-40,28,6,3,A_GREY)+
      aR(-10,-30,20,12,3,A_WHITE)+aHeart(0,-24,.8,A_ROSE);
    if(/鍵束|キーホルダー/.test(t)) return keysShape(t);
    if(/財布/.test(t)) return aR(-21,-34,42,30,8,c)+aL("M-21 -24 L21 -24",A_WHITE,3)+aC(13,-15,4.6,A_GOLD)+aR(-16,-42,24,10,4,"#f6e3a1");
    if(/ハンドバッグ|トートバッグ|ポーチ/.test(t)) return bagShape(t,c);
    if(/赤ちゃんの靴/.test(t)) return shoePair(A_ROSE,A_WHITE);
    if(/ベビー服/.test(t)) return garmentShape("baby",c);
    if(/哺乳瓶/.test(t)) return aD("M-6 -48 Q0 -58 6 -48 L7 -40 L-7 -40Z",A_PEACH)+aR(-9,-41,18,8,3.6,A_SKY)+
      aD("M-11 -34 L11 -34 L13 -4 Q13 0 8 0 L-8 0 Q-13 0 -13 -4Z",A_WHITE)+aL("M-13 -24 L13 -24 M-13 -15 L13 -15","#dcefe8",3);
    if(/おしゃぶり/.test(t)) return aE(0,-34,15,10,A_SKY)+aD("M-6 -26 Q0 -12 6 -26Z",A_PEACH)+
      '<circle cx="0" cy="-12" r="9" fill="none" stroke="'+A_ROSE+'" stroke-width="4.4"/>';
    if(/よだれかけ/.test(t)) return aD("M-18 -46 Q0 -34 18 -46 L14 -14 Q0 -4 -14 -14Z",c)+
      aD("M-10 -43 Q0 -37 10 -43 Q8 -34 0 -33 Q-8 -34 -10 -43Z",A_WHITE)+aHeart(0,-20,1.1,A_WHITE);
    if(/ベビーベッド/.test(t)) return aR(-26,-30,52,8,4,A_WHITE)+aL("M-22 -22 L-22 0 M22 -22 L22 0",A_WOOD2,4.6)+
      aL("M-22 -44 L22 -44 M-22 -44 L-22 -30 M22 -44 L22 -30 M-11 -44 L-11 -30 M0 -44 L0 -30 M11 -44 L11 -30",A_WOOD,3.6)+
      aC(-12,-34,6,A_PEACH)+aD("M-18 -30 Q-6 -38 8 -30 L8 -26 L-18 -26Z",A_SKY);
    if(/木馬/.test(t)) return aL("M-24 -4 Q0 4 24 -4",A_WOOD2,5)+
      quad({body:A_WOOD,ear:"pointy",tail:"fluffy",accent:A_BROWN,snout:A_SAND})+aR(-6,-34,15,9,4,A_ROSE);
    if(/積み木/.test(t)) return blocksShape(t,c);
    if(/ランドセル/.test(t)) return bagShape(t,c);
    if(/通学帽子/.test(t)) return hatShape(t,c);
    if(/上履き袋|給食袋/.test(t)) return bagShape(t,c);
    if(/卒業証書筒/.test(t)) return '<g transform="rotate(24)">'+aR(-9,-52,18,52,8,A_NAVY)+
      aR(-9,-38,18,8,3,A_GOLD)+aC(0,-12,5,A_GOLD)+'</g>';
    if(/卒業アルバム/.test(t)) return bookShape("アルバム",c);
    if(/トロフィー/.test(t)) return aD("M-16 -52 L16 -52 Q15 -30 0 -27 Q-15 -30 -16 -52Z",A_GOLD)+
      aL("M-16 -48 Q-27 -46 -24 -36 Q-21 -29 -13 -31 M16 -48 Q27 -46 24 -36 Q21 -29 13 -31",A_GOLD,4.4)+
      aR(-4,-27,8,12,3,A_GOLD)+aR(-14,-15,28,8,3,A_BROWN)+aStar(0,-40,7,A_WHITE);
    if(/メダル/.test(t)) return aP("-12,-56 -3,-56 0,-34 -9,-30",A_BLUE)+aP("12,-56 3,-56 0,-34 9,-30",A_RED)+
      aC(0,-20,15,A_GOLD)+aStar(0,-20,8,A_YELLOW);
    if(/応援旗/.test(t)) return aL("M-18 2 L-18 -56",A_WOOD2,4.4)+aD("M-18 -56 Q2 -62 24 -52 Q4 -44 -18 -42Z",c)+aStar(2,-51,7,A_WHITE);
    if(/応援うちわ|うちわ/.test(t)) return aL("M0 -18 L0 2",A_WOOD2,5)+aC(0,-36,19,c)+(/応援/.test(t)?aStar(0,-36,8,A_YELLOW):aHeart(0,-36,1.4,A_WHITE));
    if(/メガホン/.test(t)) return '<g transform="rotate(-18)">'+aP("-24,-42 20,-54 20,-14 -24,-24",c)+
      aE(20,-34,6,20,A_WHITE)+aR(-18,-24,10,18,4,A_GREY)+'</g>'+aL("M24 -48 q7 6 0 12 M30 -54 q10 10 0 22",A_GOLD,3);
    if(/横断幕/.test(t)) return aL("M-28 -52 L-28 -6 M28 -52 L28 -6",A_WOOD2,4)+
      aR(-28,-52,56,30,4,A_WHITE)+aL("M-20 -42 L20 -42 M-14 -32 L14 -32",c,5)+aStar(0,-47,5,A_YELLOW);
    if(/拍手型|ハイタッチ型|握手型/.test(t)) return handsShape(t,c);
    if(/肩たたき棒/.test(t)) return aL("M-6 0 L10 -38",A_WOOD2,5)+aC(14,-44,10,c)+aC(10,-48,3.4,A_WHITE)+
      aL("M-18 -44 q-5 6 0 12 M24 -30 q6 5 2 12",A_GOLD,3);
    if(/お手伝いエプロン/.test(t)) return garmentShape("apron",A_ROSE);
    if(/応援タオル|バスタオル|ハンドタオル/.test(t)) return aR(-22,-44,44,38,7,/応援/.test(t)?A_ROSE:/バス/.test(t)?A_SKY:A_MINT)+
      aL("M-22 -34 L22 -34 M-22 -14 L22 -14",A_WHITE,4)+aStar(0,-24,7,A_WHITE);
    if(/星空観察用シート/.test(t)) return rugShape("ラグ",A_NAVY)+aStar(-12,-22,6,A_YELLOW)+aStar(10,-28,5,A_WHITE)+aStar(16,-14,4.4,A_YELLOW);
    if(/月見団子/.test(t)) return aP("-20,-6 20,-6 14,0 -14,0",A_WOOD)+
      aC(-11,-13,7.6,A_WHITE)+aC(0,-14,7.6,A_WHITE)+aC(11,-13,7.6,A_WHITE)+aC(-6,-25,7.2,A_WHITE)+aC(6,-25,7.2,A_WHITE)+aC(0,-36,7.2,A_WHITE)+
      aD("M16 -52 A13 13 0 1 0 16 -28 A10 10 0 1 1 16 -52Z",A_YELLOW);
    if(/花見弁当/.test(t)) return bentoShape(t,c)+petals(-20,-44,7,A_PINK,A_YELLOW,5)+petals(20,-48,6,A_ROSE,A_YELLOW,5);
    if(/雪景色のスノードーム/.test(t)) return aD("M-20 -12 A20 22 0 0 1 20 -12Z","#dcefe8")+
      aP("-12,-12 12,-12 0,-34",A_DGREEN)+aC(0,-37,3.4,A_YELLOW)+aC(-12,-28,2.4,A_WHITE)+aC(11,-24,2.4,A_WHITE)+aC(4,-18,2,A_WHITE)+
      aR(-22,-13,44,11,4,A_POT);
    if(/大きな傘/.test(t)) return '<g transform="scale(1.18)">'+umbrellaShape(c,false)+'</g>';
    if(/貝殻入りの瓶|どんぐり入りの瓶/.test(t)) return aR(-6,-54,12,8,3,A_WOOD2)+
      aD("M-6 -47 L6 -47 L14 -36 L14 -4 Q14 0 9 0 L-9 0 Q-14 0 -14 -4 L-14 -36Z","#dcefe8")+
      (/貝殻/.test(t)? aD("M-9 -8 L-12 -24 A12 12 0 0 1 8 -24 L4 -8Z",A_PEACH)+aC(7,-12,4.6,A_ROSE)
                     : aC(-6,-14,6.4,"#e0b184")+aC(6,-12,6,"#e8c49a")+aD("M-12 -18 Q-6 -26 0 -18Z",A_BROWN)+aD("M0 -16 Q6 -24 12 -16Z",A_BROWN));
    if(/山登り記念バッジ/.test(t)) return aC(0,-26,20,c)+aP("-14,-18 -4,-36 3,-26 8,-33 15,-18",A_WHITE)+aC(9,-38,4,A_YELLOW)+
      aL("M-8 -8 L-13 4 M8 -8 L13 4",A_ROSE,5);
    if(/水切り石/.test(t)) return aE(-8,-8,16,7,A_GREY,-8)+aE(10,-20,13,6,"#c9d4da",10)+aE(-4,-32,10,5,A_GREY,-6)+
      aL("M-24 0 q7 -5 14 0 q7 5 14 0 q7 -5 14 0",A_SKY,3);
    if(/猫の首輪/.test(t)) return '<circle cx="0" cy="-24" r="18" fill="none" stroke="'+A_ROSE+'" stroke-width="7"/>'+
      aC(0,-5,6,A_GOLD)+aL("M-4 -5 L4 -5",A_BROWN,2.4)+aHeart(0,-42,1,A_WHITE);
    if(/犬のリード/.test(t)) return aL("M-16 -48 Q18 -52 14 -28 Q11 -8 -8 -12",A_BLUE,5)+
      aR(-22,-54,15,10,5,A_GREY)+aC(-8,-12,5,A_GOLD)+aL("M-8 -12 L-2 -2",A_GREY,3.4);
    if(/鳥の羽根ペン/.test(t)) return aD("M8 -58 Q26 -44 18 -20 Q12 -4 -8 0 Q-2 -18 2 -34 Q4 -48 8 -58Z",A_WHITE)+
      aL("M8 -56 Q2 -28 -8 0",A_GREY,2.8)+aR(-18,-10,22,10,4,A_NAVY);
    if(/朝日の目覚ましランプ/.test(t)) return sunClockShape(t);
    if(/思い出箱|宝箱/.test(t)) return chestShape(t,c);
    if(/タイムカプセル/.test(t)) return '<g transform="rotate(24)">'+aR(-13,-50,26,50,13,A_GREY)+
      aL("M-13 -34 L13 -34 M-13 -16 L13 -16",A_WHITE,4)+aHeart(0,-25,1,A_ROSE)+'</g>';
    if(/押し花しおり/.test(t)) return natureTitle(t,c);
    if(/お守り/.test(t)) return aL("M0 -56 L0 -44",A_RED,3)+aD("M-14 -44 L14 -44 L17 -8 Q0 1 -17 -8Z",A_ROSE)+
      aL("M-14 -36 L14 -36",A_GOLD,4)+aStar(0,-22,7,A_WHITE)+aL("M0 -6 L0 4",A_RED,3.4);
    if(/絵馬/.test(t)) return aP("-22,-44 22,-44 22,-12 0,-2 -22,-12",A_WOOD)+
      animalTitle("うまの置物",c).replace(/translate/g,"")+aL("M-8 -44 Q0 -56 8 -44",A_RED,3);
    if(/願い事の星型飾り|星型ランプ/.test(t)) return aStar(0,-28,23,A_YELLOW)+eye(-4,-29)+eye(4,-29)+smile(0,-24)+
      (/ランプ/.test(t)? aR(-12,-6,24,5,2.5,A_WOOD):aL("M0 -51 L0 -58",A_GREY,2.6));
    if(/ハート型クッション/.test(t)) return cushionShape(c,"heart");
    if(/ハート型クッキー型/.test(t)) return aHeart(0,-24,2.1,A_GREY)+aHeart(0,-24,1.55,A_WHITE);
    if(/笑顔マグカップ/.test(t)) return drinkTitle(t,c);
    if(/泣き顔ティッシュケース|ティッシュケース/.test(t)) return tissueShape(t,c);
    return null;
  }
  function bentoShape(t,c){
    var s=aR(-24,-28,48,26,6,c)+aR(-26,-36,52,10,5,A_WHITE)+
      aL("M0 -26 L0 -4 M-24 -15 L24 -15",A_WHITE,3);
    if(/おにぎり/.test(t)) s+=aP("-17,-16 -6,-16 -11.5,-26",A_WHITE)+aC(11,-21,5.4,A_RED)+aC(12,-9,4.6,A_YELLOW);
    else if(/サンドイッチ/.test(t)) s+=aP("-20,-17 -4,-17 -20,-27",A_CREAM)+aP("4,-17 20,-17 4,-27",A_CREAM)+aC(0,-9,4.6,A_ROSE);
    else if(/フルーツ|花見/.test(t)) s+=aC(-12,-21,5.4,A_RED)+aC(11,-21,5.4,A_ORANGE)+aC(-11,-9,4.6,A_YELLOW)+aC(12,-9,4.6,A_LEAF);
    else s+=aC(-12,-21,5.6,A_YELLOW)+aC(11,-21,5.6,A_ROSE)+aC(-11,-9,4.8,A_LEAF)+aC(12,-9,4.8,A_ORANGE);
    return s;
  }
  function benchShape(c){
    return aL("M-20 -18 L-20 0 M20 -18 L20 0",A_WOOD2,5.4)+aR(-26,-26,52,9,4,c)+
      aL("M-20 -26 L-20 -48 M20 -26 L20 -48",A_WOOD2,4.6)+aR(-24,-52,48,8,4,c)+aR(-22,-40,44,7,3.4,A_WOOD);
  }
  function stoveShape(t,c){
    if(/電気ストーブ|ヒーター/.test(t)) return aR(-18,-44,36,40,8,/ヒーター/.test(t)?A_WHITE:A_GREY)+aR(-13,-39,26,26,6,"#f6d9c9")+
      aL("M-9 -34 L9 -34 M-9 -26 L9 -26 M-9 -18 L9 -18",A_ORANGE,4)+aL("M-12 -4 L-14 2 M12 -4 L14 2",A_GREY,4);
    return aR(-17,-38,34,34,8,c)+aR(-12,-33,24,20,6,"#f6d9c9")+
      aD("M0 -31 Q8 -22 4 -15 Q1 -12 0 -15 Q-2 -12 -5 -16 Q-8 -24 0 -31Z",A_ORANGE)+
      aL("M8 -38 L14 -50",A_GREY,4.6)+aL("M-12 -4 L-14 2 M12 -4 L14 2",A_GREY,4);
  }
  function candleShape(c){
    return aE(0,-4,19,5.4,A_GOLD)+aR(-11,-34,22,30,6,c)+aL("M-11 -26 Q-5 -20 0 -26 Q5 -32 11 -26",A_WHITE,4)+
      aL("M0 -34 L0 -40",A_BROWN,2.6)+aD("M0 -54 Q8 -44 0 -38 Q-8 -44 0 -54Z",A_YELLOW)+aC(0,-46,3,A_WHITE);
  }
  function blocksShape(t,c){
    var s=aR(-24,-20,21,20,3,A_ROSE)+aR(-2,-20,21,20,3,A_SKY)+aR(-13,-41,21,20,3,A_YELLOW)+
      aStar(-13.5,-10,6,A_WHITE)+aC(8.5,-10,5.4,A_WHITE)+aP("-2.5,-36 8,-36 2.5,-27",A_WHITE);
    if(/タワー/.test(t)) s+=aR(-8,-61,17,20,3,A_MINT)+aC(0.5,-51,4.6,A_WHITE);
    return s;
  }
  function handsShape(t,c){
    function hand(x,flip,col){ return '<g transform="translate('+x+' 0) scale('+flip+' 1)">'+
      aD("M-8 -6 L-8 -34 Q-8 -44 0 -44 Q8 -44 8 -34 L8 -22 Q16 -28 17 -19 Q18 -10 8 -12 L8 -6Z",col)+
      aL("M-3 -42 L-3 -30 M3 -42 L3 -30",A_WHITE,2.4)+'</g>'; }
    if(/握手/.test(t)) return aD("M-28 -34 L-8 -26 L-12 -12 L-28 -18Z",A_BLUE)+aD("M28 -34 L8 -26 L12 -12 L28 -18Z",A_ROSE)+
      aE(0,-20,13,9,A_PEACH,-14)+aL("M-8 -26 Q0 -18 8 -26",A_WHITE,3);
    return hand(-13,1,A_PEACH)+hand(13,-1,A_PEACH)+
      (/拍手/.test(t)? aL("M-24 -48 l-5 -7 M0 -52 L0 -60 M24 -48 l5 -7",A_GOLD,3.4)
                     : aStar(0,-54,7,A_YELLOW));
  }
  function chestShape(t,c){
    var col=/宝箱/.test(t)?A_BROWN:c;
    return aR(-23,-30,46,28,5,col)+aD("M-23 -30 A23 16 0 0 1 23 -30Z",col)+
      aL("M-23 -30 L23 -30 M-12 -44 L-12 -3 M12 -44 L12 -3",A_GOLD,4)+aR(-6,-27,12,13,4,A_GOLD)+aC(0,-20,3,A_BROWN)+
      (/宝箱/.test(t)? aC(-14,-44,4,A_YELLOW)+aC(13,-46,4.4,A_ROSE)+aStar(0,-50,6,A_YELLOW):aHeart(0,-38,1,A_WHITE));
  }
  function tissueShape(t,c){
    return aR(-23,-26,46,24,7,c)+aE(0,-26,11,4,A_GREY)+
      aD("M-9 -27 Q-12 -46 -2 -50 Q4 -42 2 -34 Q8 -44 13 -40 Q12 -30 7 -27Z",A_WHITE)+
      (/泣き顔/.test(t)? eye(-9,-16)+eye(9,-16)+aL("M-5 -8 Q0 -13 5 -8",A_GREY,2.6)+
        aD("M-13 -12 Q-16 -6 -13 -4 Q-10 -6 -13 -12Z",A_SKY)+aD("M13 -12 Q16 -6 13 -4 Q10 -6 13 -12Z",A_SKY)
       : aHeart(0,-14,1,A_WHITE));
  }
  /* ---- making / thinking ---- */
  function pencilShape(t,c){
    if(/色鉛筆|クレヨン/.test(t)){
      var cols=[A_RED,A_YELLOW,A_LEAF,A_BLUE,A_PURPLE],s=aD("M-17 -24 L17 -24 L13 0 L-13 0Z",A_WOOD)+
        aL("M-15 -14 L15 -14",A_WOOD2,3);
      cols.forEach(function(col,i){ var x=-13+i*6.5;
        s+=aR(x,-48-(i%2)*5,5.4,26,2.4,col)+(/クレヨン/.test(t)?aP(x+","+(-48-(i%2)*5)+" "+(x+5.4)+","+(-48-(i%2)*5)+" "+(x+2.7)+","+(-54-(i%2)*5),col)
          :aP(x+","+(-48-(i%2)*5)+" "+(x+5.4)+","+(-48-(i%2)*5)+" "+(x+2.7)+","+(-56-(i%2)*5),A_SAND)); });
      return s;
    }
    return '<g transform="rotate(24)">'+aR(-5,-52,10,40,3,c)+aP("-5,-12 5,-12 0,2",A_SAND)+
      aP("-2,-4 2,-4 0,2",A_GREY)+aR(-5,-58,10,7,3,A_ROSE)+'</g>';
  }
  function penShape(t,c){
    if(/万年筆/.test(t)) return '<g transform="rotate(24)">'+aR(-6,-54,12,38,6,A_NAVY)+
      aP("-6,-16 6,-16 0,4",A_GOLD)+aL("M0 -14 L0 -2",A_BROWN,2.2)+aR(-6,-44,12,6,3,A_GOLD)+'</g>';
    if(/筆ペン|書道筆/.test(t)) return '<g transform="rotate(20)">'+aR(-4.4,-56,8.8,36,4,A_BROWN)+
      aD("M-6 -20 L6 -20 L2 -2 Q0 3 -2 -2Z",A_GREY)+'</g>'+(/書道/.test(t)?aE(14,-8,12,5,A_GREY):aR(8,-16,14,14,4,A_NAVY));
    if(/蛍光ペン|マーカー/.test(t)){
      var cols=[A_YELLOW,A_ROSE,A_MINT],s="";
      cols.forEach(function(col,i){ s+='<g transform="translate('+(-14+i*14)+' 0) rotate('+(i*8-8)+')">'+
        aR(-6,-48,12,42,5,col)+aR(-6,-48,12,/マーカー/.test(t)?16:11,5,A_WHITE)+'</g>'; });
      return s;
    }
    return '<g transform="rotate(24)">'+aR(-5,-54,10,42,5,c)+aP("-5,-12 5,-12 0,2",A_GREY)+
      aR(-5,-54,10,9,4,A_WHITE)+aL("M5 -48 L11 -40",A_GREY,3)+(/シャープ/.test(t)?aL("M0 2 L0 8",A_GREY,2):"")+'</g>';
  }
  function paperShape(t,c){
    if(/画用紙|半紙|設計図|青写真/.test(t)){
      var bg=/青写真/.test(t)?A_BLUE:A_WHITE, fg=/青写真/.test(t)?A_WHITE:A_GREY;
      return aR(-19,-52,38,50,3,bg)+
        (/設計図|青写真/.test(t)? aL("M-12 -14 L-12 -34 L12 -34 L12 -14 M-12 -24 L12 -24 M0 -34 L0 -14",fg,2.6)+aP("-14,-34 0,-44 14,-34",fg)
                               :/半紙/.test(t)? aL("M-8 -42 Q2 -36 -4 -26 Q-10 -18 4 -12",A_GREY,5)+aC(11,-14,3.6,A_RED) : aC(7,-40,5.4,A_YELLOW)+aP("-15,-10 -4,-28 6,-10",A_LEAF)+aP("0,-10 9,-22 15,-10",A_DEEP));
    }
    if(/スケッチブック|方眼ノート|ルーズリーフ|手帳|日記帳メモ帳/.test(t)||t==="ノート"){
      var s=aR(-18,-50,36,48,5,c)+aR(-18,-50,36,48,5,A_WHITE).replace('fill="#ffffff"','fill="#ffffff" opacity=".25"');
      if(/スケッチ|方眼|ルーズ/.test(t)) s+=aL("M-18 -42 L18 -42 M-18 -32 L18 -32 M-18 -22 L18 -22 M-18 -12 L18 -12 M-8 -50 L-8 -2 M4 -50 L4 -2","#dce8e2",2);
      if(/スケッチ/.test(t)) s+=aC(4,-34,5,A_YELLOW)+aP("-12,-8 -2,-24 9,-8",A_LEAF);
      if(/手帳/.test(t)) s+=aR(10,-50,6,48,3,A_ROSE)+aHeart(-2,-28,1.2,A_WHITE);
      if(t==="ノート") s+=aL("M-10 -38 L10 -38 M-10 -29 L10 -29 M-10 -20 L4 -20",A_GREY,2.6);
      if(/日記帳メモ帳/.test(t)) s+=aStar(0,-30,7,A_YELLOW);
      if(/ルーズ/.test(t)) s+=aC(-14,-42,2.6,A_GREY)+aC(-14,-30,2.6,A_GREY)+aC(-14,-18,2.6,A_GREY);
      return s;
    }
    if(/バインダー|クリップボード/.test(t)) return aR(-18,-50,36,48,5,c)+aR(-13,-42,26,36,3,A_WHITE)+
      (/クリップボード/.test(t)?aR(-8,-54,16,10,4,A_GREY)+aC(0,-49,3,A_WHITE):aL("M-18 -44 L-18 -8 M18 -44 L18 -8",A_GREY,3.4)+aC(-18,-38,3,A_GOLD)+aC(18,-38,3,A_GOLD))+aL("M-8 -32 L8 -32 M-8 -24 L8 -24 M-8 -16 L3 -16",A_GREY,2.6);
    if(/付箋パッド/.test(t)) return aR(-17,-34,34,32,4,A_YELLOW)+aR(-13,-40,34,32,4,A_PINK)+
      aL("M-7 -30 L15 -30 M-7 -22 L10 -22",A_WHITE,3);
    if(/インデックスシール|シールシート|ラベルシール|切手シート/.test(t)){
      var s2=aR(-18,-50,36,48,4,A_WHITE),cols=[A_ROSE,A_YELLOW,A_SKY,A_MINT,A_LILAC,A_PEACH],i;
      for(i=0;i<6;i++){ var x=-12+(i%3)*12, y=-40+Math.floor(i/3)*20;
        s2+= /切手/.test(t)? aR(x-5,y-7,10,14,2,cols[i])+aC(x,y,2.6,A_WHITE) : /ラベル/.test(t)? aR(x-6,y-5,12,10,3,cols[i])+aL('M'+(x-3)+' '+y+' L'+(x+3)+' '+y,A_WHITE,2.2)
             : aC(x,y,6,cols[i])+aStar(x,y,3.6,A_WHITE); }
      if(/インデックス/.test(t)) s2+=aR(18,-44,7,10,3,A_ROSE)+aR(18,-30,7,10,3,A_YELLOW)+aR(18,-16,7,10,3,A_SKY);
      return s2;
    }
    if(/便箋セット/.test(t)) return aR(-19,-50,38,46,4,A_WHITE)+aR(-15,-46,38,46,4,A_CREAM)+aL("M-8 -36 L16 -36 M-8 -28 L16 -28 M-8 -20 L8 -20",A_GREY,2.6)+aHeart(12,-12,1,A_ROSE);
    if(/封筒セット/.test(t)) return aR(-22,-34,44,30,5,A_CREAM)+aP("-22,-34 22,-34 0,-14",A_WHITE)+
      aR(-18,-44,40,28,5,A_WHITE)+aL("M-12 -36 L14 -36 M-12 -29 L8 -29",A_GREY,2.6)+aHeart(14,-20,.9,A_ROSE);
    return null;
  }
  function makingTitle(t,c){
    if(/鉛筆|クレヨン/.test(t)) return pencilShape(t,c);
    if(/絵の具パレット/.test(t)) return aD("M-24 -14 Q-26 -38 -4 -42 Q20 -44 24 -28 Q26 -12 8 -10 Q0 -16 -6 -10 Q-18 -4 -24 -14Z",A_WOOD)+
      aC(-14,-32,5.4,A_RED)+aC(0,-37,5.4,A_YELLOW)+aC(14,-32,5.4,A_BLUE)+aC(-8,-18,5,A_LEAF)+aC(10,-17,5,A_PURPLE)+aC(-17,-15,4,A_WHITE);
    if(/水彩絵の具セット|アクリル絵の具/.test(t)){
      var cols=[A_RED,A_YELLOW,A_LEAF,A_BLUE],s=aR(-24,-26,48,22,6,A_WHITE);
      cols.forEach(function(col,i){ s+=aC(-16+i*10.6,-15,4.6,col)+aR(-20+i*10.6,-42,9,17,4,/アクリル/.test(t)?A_WHITE:col)+aR(-18+i*10.6,-47,5,6,2.4,A_GREY)+(/アクリル/.test(t)?aR(-20+i*10.6,-36,9,6,2,col):""); });
      return s+aL("M14 -8 L26 -30",A_WOOD2,3.6)+aD("M26 -30 L31 -38 L27 -26Z",A_BLUE);
    }
    if(/筆洗いバケツ/.test(t)) return aD("M-17 -30 L17 -30 L13 0 L-13 0Z",A_SKY)+aE(0,-30,17,5,"#cfe8ef")+
      aL("M-8 -30 L-16 -52 M4 -30 L8 -54",A_WOOD2,3.6)+aD("M-20 -58 L-12 -54 L-15 -46Z",A_BLUE)+aD("M5 -60 L13 -56 L9 -48Z",A_ROSE);
    var pp=paperShape(t,c); if(pp) return pp;
    if(t==="キャンバス") return aR(-21,-54,42,50,3,A_WOOD)+aR(-17,-50,34,42,2,A_WHITE)+aC(8,-41,5.4,A_YELLOW)+aP("-15,-12 -4,-32 6,-12",A_LEAF)+aP("0,-12 9,-26 15,-12",A_DEEP);
    if(/イーゼル/.test(t)) return aL("M0 -52 L-20 2 M0 -52 L20 2 M0 -30 L0 2",A_WOOD2,4.4)+
      aR(-19,-52,38,36,3,A_WHITE)+aC(8,-42,5.4,A_YELLOW)+aP("-16,-18 -5,-34 5,-18",A_LEAF)+aP("0,-18 9,-29 16,-18",A_DEEP)+
      aL("M-22 -14 L22 -14",A_WOOD2,4);
    if(/パレットナイフ/.test(t)) return '<g transform="rotate(28)">'+aR(-4,-58,8,30,4,A_BROWN)+
      aD("M-8 -28 L8 -28 L5 -2 Q0 4 -5 -2Z",A_GREY)+aC(0,-16,4,A_ROSE)+'</g>';
    if(/マスキングテープ/.test(t)) return aC(-8,-18,16,c)+aC(-8,-18,8,A_WHITE)+
      aD("M6 -28 L28 -20 L26 -8 L8 -12Z",A_WHITE)+aC(-13,-26,2.6,A_WHITE)+aC(-2,-12,2.6,A_WHITE);
    if(t==="のり"||/木工用ボンド/.test(t)) return aP("-6,-44 6,-44 3,-34 -3,-34",A_ORANGE)+
      aD("M-11 -34 L11 -34 L13 -4 Q13 0 8 0 L-8 0 Q-13 0 -13 -4Z",/ボンド/.test(t)?A_YELLOW:A_WHITE)+aR(-13,-26,26,14,4,c)+aHeart(0,-19,.9,A_WHITE);
    if(/はさみ/.test(t)) return aL("M-4 -28 L14 -54 M6 -28 L-12 -52",A_GREY,4.4)+
      '<circle cx="-9" cy="-16" r="8" fill="none" stroke="'+c+'" stroke-width="4.6"/>'+
      '<circle cx="10" cy="-15" r="8" fill="none" stroke="'+c+'" stroke-width="4.6"/>'+aC(1,-29,3,A_GOLD);
    if(/カッター/.test(t)) return '<g transform="rotate(24)">'+aR(-7,-54,14,48,6,c)+
      aP("-7,-54 7,-54 7,-66 -2,-60",A_GREY)+aR(-4,-44,8,12,3,A_WHITE)+'</g>';
    if(/定規/.test(t)) return '<g transform="rotate(-18)">'+aR(-28,-34,56,15,3,"#f6e3a1")+
      aL("M-20 -34 L-20 -27 M-10 -34 L-10 -25 M0 -34 L0 -27 M10 -34 L10 -25 M20 -34 L20 -27",A_BROWN,2.4)+'</g>'+
      (/セット/.test(t)? '<g transform="translate(6 8) rotate(14)">'+aP("-24,-20 24,-20 0,4","#dcefe8")+'</g>':"");
    if(/コンパス型製図具/.test(t)) return aC(0,-52,5,A_GREY)+aL("M0 -48 L-18 -2 M0 -48 L18 -2",A_GREY,4.4)+
      aL("M-10 -28 L10 -28",A_GREY,2.8)+aP("14,-8 20,-8 18,2",A_ROSE)+aC(0,-20,16,"#dcefe8").replace('fill="#dcefe8"','fill="#dcefe8" opacity=".5"');
    if(/分度器/.test(t)) return aD("M-24 -14 A24 24 0 0 1 24 -14Z","#dcefe8")+
      aL("M-24 -14 L24 -14 M0 -38 L0 -14 M-17 -31 L-8 -14 M17 -31 L8 -14",A_GREY,2.4)+aC(0,-14,3,A_ROSE);
    if(/消しゴム/.test(t)) return '<g transform="rotate(-14)">'+aR(-22,-30,44,20,6,A_WHITE)+
      aR(-22,-30,26,20,6,A_BLUE)+aL("M-16 -20 L-2 -20",A_WHITE,3.4)+'</g>';
    if(/ブックスタンド/.test(t)) return aL("M-20 0 L20 0 M-20 0 L-20 -34 M20 0 L20 -34",A_GREY,4.6)+
      aR(-16,-42,10,42,3,A_RED)+aR(-5,-46,10,46,3,A_BLUE)+aR(6,-40,10,40,3,A_YELLOW);
    if(/ブックカート/.test(t)) return aR(-24,-48,48,40,5,c)+aL("M-24 -28 L24 -28",A_WHITE,4)+
      aR(-19,-44,8,16,2,A_RED)+aR(-9,-44,8,16,2,A_YELLOW)+aR(1,-44,8,16,2,A_LEAF)+
      aR(-16,-24,9,16,2,A_BLUE)+aR(-4,-24,9,16,2,A_ROSE)+aC(-16,-2,5,A_GREY)+aC(16,-2,5,A_GREY);
    if(/辞書|図鑑|絵本|漫画本|小説本|詩集|楽譜集|地図帳|写真集/.test(t)) return bookShape(t,c);
    if(/万年筆|ボールペン|シャープペンシル|蛍光ペン|マーカーセット|筆ペン|書道筆/.test(t)) return penShape(t,c);
    if(/墨汁/.test(t)) return aR(-13,-36,26,36,7,A_GREY)+aR(-8,-44,16,10,4,A_BROWN)+aR(-13,-28,26,15,4,A_WHITE)+aC(0,-20,4.6,A_GREY);
    if(/硯/.test(t)) return aE(0,-12,24,13,A_GREY)+aE(-6,-14,13,8,"#9fb2ba")+aE(11,-10,8,5,A_WHITE)+
      '<g transform="translate(14 -18) rotate(24)">'+aR(-3.4,-34,6.8,26,3.4,A_BROWN)+aD("M-5 -8 L5 -8 L2 4 Q0 7 -2 4Z",A_GREY)+'</g>';
    if(/印鑑/.test(t)) return aR(-8,-46,16,34,7,A_WOOD)+aC(0,-50,8,A_WOOD2)+aC(0,-8,11,A_RED)+aStar(0,-8,6,A_WHITE);
    if(/朱肉/.test(t)) return aC(0,-14,19,A_GREY)+aC(0,-17,15,A_RED)+aC(-5,-20,3.4,"#e3a7a7");
    if(/スタンプ台/.test(t)) return aR(-23,-22,46,18,6,A_GREY)+aE(0,-22,19,6,A_BLUE)+aL("M-14 -13 L14 -13",A_WHITE,3);
    if(/スタンプセット/.test(t)) return aR(-22,-16,44,13,5,A_GREY)+aE(0,-16,18,5,A_BLUE)+
      aR(-16,-38,13,18,5,A_WOOD)+aC(-9.5,-42,6,A_WOOD2)+aStar(-9.5,-29,4.6,A_WHITE)+
      aR(4,-36,13,16,5,A_ROSE)+aHeart(10.5,-28,.9,A_WHITE);
    if(t==="毛糸") return aD("M-18 -8 Q-22 -40 -6 -48 Q14 -52 18 -34 Q21 -14 6 -6 Q-8 0 -18 -8Z",c)+aL("M-16 -34 Q0 -26 16 -34 M-17 -20 Q0 -12 17 -20",A_WHITE,3)+aL("M10 -8 Q22 -4 20 4",c,3.4);
    if(/毛糸玉/.test(t)) return aC(-4,-22,19,c)+
      aL("M-20 -32 Q-4 -22 12 -32 M-22 -20 Q-4 -12 14 -20 M-16 -38 Q-8 -20 -14 -6 M6 -40 Q12 -22 6 -5",A_WHITE,2.8)+
      aL("M12 -10 Q24 -6 22 3",c,3.4)+aL("M6 -38 L22 -54 M12 -34 L28 -46",A_GREY,3);
    if(/かぎ針/.test(t)) return aL("M-6 0 L14 -50",A_GREY,4)+aL("M14 -50 q10 -2 8 7",A_GREY,3.6)+aC(-12,-14,12,A_PINK)+aL("M-22 -20 Q-12 -13 -2 -20",A_WHITE,2.6);
    if(/編み針/.test(t)) return aL("M-16 0 L10 -52 M2 0 L24 -44",A_GREY,3.6)+aC(11,-54,4,A_ROSE)+aC(25,-46,4,A_SKY)+
      aC(-12,-14,12,A_PINK)+aL("M-22 -20 Q-12 -13 -2 -20",A_WHITE,2.6);
    if(/刺繍枠/.test(t)) return '<circle cx="0" cy="-28" r="21" fill="#fdf8ec"/>'+
      '<circle cx="0" cy="-28" r="21" fill="none" stroke="'+A_WOOD2+'" stroke-width="4.6"/>'+
      aR(-5,-54,10,8,3,A_GREY)+petals(0,-30,9,A_PINK,A_YELLOW,6)+aL("M0 -22 L0 -14",A_DGREEN,2.8)+leafAt(-6,-17,7,3.4,-30);
    if(/刺繍糸/.test(t)){ var cols2=[A_ROSE,A_YELLOW,A_SKY],s3="";
      cols2.forEach(function(col,i){ s3+=aR(-20+i*14,-42,11,36,5,col)+aL("M"+(-20+i*14)+" -32 L"+(-9+i*14)+" -32 M"+(-20+i*14)+" -22 L"+(-9+i*14)+" -22",A_WHITE,2.6); });
      return s3; }
    if(/布地|ハギレ|フェルトシート/.test(t)) return aD("M-22 -44 Q-8 -52 4 -44 Q16 -52 22 -42 L20 -8 Q8 -2 -4 -8 Q-16 -2 -21 -10Z",c)+
      (/フェルト/.test(t)?aL("M-16 -36 L16 -36 M-16 -24 L16 -24 M-16 -12 L16 -12",A_WHITE,2.4):aC(-10,-32,3.4,A_WHITE)+aC(8,-28,3.4,A_WHITE)+aC(-2,-16,3.4,A_WHITE))+
      (/ハギレ/.test(t)? aD("M4 -30 L24 -24 L20 -4 L6 -8Z",A_YELLOW):"");
    if(/ミシン/.test(t)) return aR(-24,-12,48,10,4,A_WHITE)+aD("M-20 -12 L-20 -38 Q-20 -46 -10 -46 L16 -46 Q24 -46 24 -36 L24 -24 L12 -24 L12 -34 L-8 -34 L-8 -12Z",c)+
      aL("M18 -24 L18 -12",A_GREY,3.4)+aC(18,-10,2.6,A_RED)+aC(-14,-40,4.6,A_GOLD);
    if(/糸巻き|リボン巻き/.test(t)) return aR(-11,-44,22,8,3,A_WOOD)+aR(-11,-10,22,8,3,A_WOOD)+
      aR(-9,-38,18,30,5,c)+aL("M-9 -30 L9 -30 M-9 -21 L9 -21 M-9 -13 L9 -13",A_WHITE,2.8)+
      aL("M9 -16 Q22 -12 20 -2",c,3.4)+(/リボン/.test(t)?aE(-13,-48,9,5.4,A_ROSE,-28)+aE(13,-48,9,5.4,A_ROSE,28)+aC(0,-46,4.6,A_ROSE):"");
    if(/針山/.test(t)) return aD("M-19 -8 A19 16 0 0 1 19 -8Z",A_ROSE)+aE(0,-7,20,5,A_WOOD)+
      aL("M-10 -20 L-18 -38 M0 -24 L0 -44 M10 -20 L18 -36",A_GREY,2.6)+aC(-19,-40,3.6,A_YELLOW)+aC(0,-46,3.6,A_SKY)+aC(19,-38,3.6,A_MINT);
    if(/ボタン瓶|ビーズケース|スパンコールケース/.test(t)) return aR(-16,-40,32,40,8,"#dcefe8")+
      aR(-17,-47,34,9,4,c)+(/ボタン/.test(t)?aC(-8,-27,5.4,A_ROSE)+aC(7,-30,5.4,A_YELLOW)+aC(-3,-15,5.8,A_SKY)+aL("M-10 -29 L-6 -25 M5 -32 L9 -28",A_WHITE,2):/スパンコール/.test(t)?aStar(-8,-27,6,A_GOLD)+aStar(8,-29,6,A_ROSE)+aStar(0,-14,6.4,A_SKY):aC(-8,-27,5,A_ROSE)+aC(7,-30,5,A_YELLOW)+aC(-3,-16,5.4,A_SKY)+aC(9,-13,4.6,A_MINT)+aC(-10,-10,4.4,A_LILAC));
    if(/レース編み/.test(t)) return aC(0,-24,20,A_WHITE)+'<circle cx="0" cy="-24" r="20" fill="none" stroke="'+A_PINK+'" stroke-width="3.4"/>'+
      petals(0,-24,11,A_PINK,A_YELLOW,6)+aC(-14,-38,3,A_PINK)+aC(14,-38,3,A_PINK)+aC(-14,-10,3,A_PINK)+aC(14,-10,3,A_PINK);
    if(/羊毛フェルト/.test(t)) return animalTitle("うさぎの置物",A_WHITE)+aL("M16 -36 L28 -52",A_GREY,3)+aC(29,-54,3.4,A_ROSE);
    if(t==="粘土") return aE(-10,-14,15,12,A_ROSE,-14)+aE(11,-20,13,11,A_SKY,16)+aE(0,-32,11,9,A_YELLOW)+aC(-14,-20,3,A_WHITE);
    if(/陶芸ろくろ/.test(t)) return aE(0,-14,24,8,A_GREY)+aR(-6,-12,12,12,4,A_GREY)+
      aD("M-13 -16 Q-14 -36 -5 -42 L5 -42 Q14 -36 13 -16Z",A_POT)+aE(0,-42,7,3.4,A_BROWN)+aL("M-11 -28 Q0 -23 11 -28",A_WHITE,3);
    if(/木材板/.test(t)) return aR(-24,-38,48,15,4,A_WOOD)+aR(-20,-21,44,15,4,A_SAND)+
      aL("M-18 -31 Q0 -35 18 -31 M-14 -14 Q4 -18 20 -14",A_WOOD2,2.6)+aC(16,-31,3,A_WOOD2);
    if(/のこぎり/.test(t)) return aP("-26,-36 18,-44 22,-30 -20,-20",A_GREY)+
      aL("M-20 -20 l5 5 l5 -6 l5 5 l5 -6 l5 5 l5 -6",A_GREY,2.6)+aD("M18 -44 L30 -40 L28 -20 L20 -24Z",A_WOOD2)+aE(24,-32,4,7,A_CREAM);
    if(/かなづち/.test(t)) return '<g transform="rotate(24)">'+aR(-4,-34,8,36,4,A_WOOD2)+
      aR(-16,-52,32,17,5,A_GREY)+aP("-16,-52 -26,-44 -16,-38",A_GREY)+'</g>';
    if(/釘箱|ねじ箱/.test(t)) return aR(-21,-28,42,26,5,c)+aP("-21,-28 21,-28 15,-38 -15,-38",A_WHITE)+
      (/ねじ/.test(t)?aL("M-12 -36 L-8 -46 M0 -37 L2 -48 M11 -36 L16 -45",A_GREY,4.4)+aL("M-11 -42 L-6 -40 M0 -43 L5 -41 M13 -41 L18 -39",A_WHITE,2):aL("M-12 -36 L-8 -44 M0 -37 L2 -46 M11 -36 L16 -43",A_GREY,3.4)+aC(-8,-45,3,A_GREY)+aC(16,-44,3,A_GREY));
    if(/ドライバー/.test(t)) return '<g transform="rotate(28)">'+aR(-7,-30,14,30,7,A_RED)+
      aR(-3,-56,6,27,3,A_GREY)+aP("-3,-56 3,-56 0,-64",A_GREY)+'</g>';
    if(/ペンチ/.test(t)) return aL("M-6 -30 L-16 0 M6 -30 L16 0",A_BLUE,7)+
      aD("M-7 -30 L-4 -54 Q0 -58 3 -50 L4 -30Z",A_GREY)+aD("M7 -30 L4 -54 Q0 -58 -3 -50 L-4 -30Z","#c9d4da")+aC(0,-31,4.4,A_GOLD);
    if(/レンチ/.test(t)) return '<g transform="rotate(28)">'+aR(-5,-34,10,38,5,A_GREY)+
      aD("M-11 -34 A12 12 0 1 1 11 -34 L5 -40 L-5 -40Z",A_GREY)+'</g>';
    if(/巻尺/.test(t)) return aR(-18,-36,34,34,11,A_YELLOW)+aC(-1,-19,9,A_WHITE)+
      aD("M14 -14 L30 -8 L28 1 L14 -3Z",A_CREAM)+aL("M19 -11 L20 -5 M25 -9 L26 -3",A_GREY,2.2);
    if(/水平器/.test(t)) return aR(-27,-32,54,16,6,A_YELLOW)+aR(-9,-29,18,10,5,"#cfe8ef")+
      aC(0,-24,3.6,A_LEAF)+aR(-23,-29,10,10,4,"#cfe8ef")+aR(13,-29,10,10,4,"#cfe8ef");
    if(/サンドペーパー/.test(t)) return aR(-20,-42,40,38,4,"#d9b48f")+aR(-14,-48,40,38,4,"#e8c9a8")+
      aC(-6,-34,2,A_BROWN)+aC(8,-26,2,A_BROWN)+aC(-2,-16,2,A_BROWN)+aR(-8,-30,18,10,3,A_WHITE);
    if(/塗料缶|ペンキ刷毛|ローラー刷毛/.test(t)){
      if(/ローラー/.test(t)) return aR(-22,-52,38,15,7,A_WHITE)+aL("M16 -44 L24 -44 L24 -28 L8 -28 L8 -2",A_GREY,4.4)+
        aR(2,-16,12,17,5,A_ROSE)+aL("M-18 -45 L12 -45",A_ROSE,4);
      if(/刷毛/.test(t)) return '<g transform="rotate(20)">'+aR(-6,-56,12,30,5,A_WOOD)+
        aR(-10,-28,20,9,3,A_GREY)+aD("M-10 -19 L10 -19 L7 2 L-7 2Z",A_SAND)+aD("M-10 -19 L10 -19 L8 -8 L-8 -8Z",A_BLUE)+'</g>';
      return aR(-17,-38,34,36,6,A_GREY)+aE(0,-38,17,5.4,c)+aD("M-17 -36 Q-10 -26 -4 -34 L-4 -38Z",c)+
        aR(-12,-26,24,13,4,A_WHITE)+aC(0,-19.5,4.4,c)+aL("M14 -34 L26 -52",A_WOOD2,4)+aD("M22 -58 L31 -52 L25 -44Z",c);
    }
    if(/作業台/.test(t)) return tableShape(c,"work");
    if(/工具箱/.test(t)) return aL("M-11 -36 Q-11 -50 0 -50 Q11 -50 11 -36",A_GREY,4.4)+
      aR(-23,-36,46,34,7,c)+aL("M-23 -24 L23 -24",A_WHITE,3.6)+aR(-6,-29,12,10,3,A_GOLD);
    if(/作業手袋|園芸手袋/.test(t)) return mittenPair(/園芸/.test(t)?A_LEAF:A_SAND);
    if(/安全ゴーグル/.test(t)) return gearTitle(t,c);
    if(/作業エプロン/.test(t)) return garmentShape("apron",A_TEAL);
    var ins=instrumentTitle(t,c); if(ins) return ins;
    var sci=scienceTitle(t,c); if(sci) return sci;
    return null;
  }
  function tableShape(c,kind){
    if(kind==="low") return aP("-28,-24 28,-24 20,-12 -20,-12",A_WOOD)+
      aL("M-18 -12 L-18 0 M18 -12 L18 0",A_WOOD2,5)+aC(-8,-28,4.6,A_ROSE)+aR(4,-31,13,7,3,A_WHITE);
    if(kind==="side") return aE(0,-38,20,6.4,c)+aL("M0 -32 L0 -6",A_WOOD2,5.4)+aE(0,-4,14,4.6,A_WOOD2)+
      aR(-8,-50,16,11,3,A_WHITE)+aHeart(0,-44,.8,A_ROSE);
    if(kind==="dining") return aP("-29,-30 29,-30 21,-17 -21,-17",A_WOOD)+
      aL("M-19 -17 L-19 0 M19 -17 L19 0",A_WOOD2,5.4)+aE(-10,-33,8,3.4,A_WHITE)+aE(11,-33,8,3.4,A_WHITE)+
      petals(0,-40,6.4,A_PINK,A_YELLOW,5);
    if(kind==="work") return aR(-27,-34,54,9,4,A_WOOD)+aL("M-21 -25 L-21 0 M21 -25 L21 0",A_WOOD2,5.4)+
      aR(-21,-14,42,6,3,A_SAND)+aR(-16,-46,14,12,3,A_GREY)+aL("M6 -34 L18 -48",A_BROWN,4)+aC(20,-50,4.4,A_GREY);
    if(kind==="desk") return aR(-27,-36,54,8,4,A_WOOD)+aL("M-22 -28 L-22 0",A_WOOD2,5.4)+
      aR(8,-28,17,28,4,A_SAND)+aL("M8 -18 L25 -18 M8 -9 L25 -9",A_WOOD2,3)+aC(16,-23,2.6,A_BROWN)+aC(16,-13,2.6,A_BROWN)+
      aR(-18,-48,20,12,3,A_WHITE)+aL("M-14 -42 L-2 -42",A_GREY,2.6);
    return tableShape(c,"low");
  }
  function instrumentTitle(t,c){
    if(/ギター|ウクレレ/.test(t)){
      var sc=/ウクレレ/.test(t)?.82:1;
      return '<g transform="rotate(24) scale('+sc+')">'+aC(0,-16,16,c)+aC(0,-30,12,c)+aC(0,-24,6,A_BROWN)+
        aR(-4,-62,8,34,3.6,A_BROWN)+aR(-6,-68,12,10,4,A_WOOD2)+
        aL("M-3 -60 L-3 -12 M3 -60 L3 -12",A_WHITE,1.8)+'</g>';
    }
    if(/バイオリン|チェロ/.test(t)){
      var sc2=/チェロ/.test(t)?1:.86;
      return '<g transform="rotate(20) scale('+sc2+')">'+
        aD("M0 -6 Q17 -8 15 -22 Q20 -30 12 -36 Q16 -48 4 -50 L-4 -50 Q-16 -48 -12 -36 Q-20 -30 -15 -22 Q-17 -8 0 -6Z","#d9a86b")+
        aR(-3.4,-76,6.8,28,3,A_BROWN)+aC(0,-78,5,A_BROWN)+aL("M-2 -72 L-2 -16 M2 -72 L2 -16",A_WHITE,1.8)+
        aL("M-9 -30 q3 5 0 10 M9 -30 q-3 5 0 10",A_BROWN,2.4)+'</g>'+
        aL("M18 -52 L30 -14",A_BROWN,3);
    }
    if(/フルート|リコーダー/.test(t)) return '<g transform="rotate(32)">'+
      aR(-5,-58,10,58,5,/リコーダー/.test(t)?A_SAND:A_GREY)+
      aC(0,-44,2.4,A_WHITE)+aC(0,-34,2.4,A_WHITE)+aC(0,-24,2.4,A_WHITE)+aC(0,-14,2.4,A_WHITE)+'</g>';
    if(/クラリネット/.test(t)) return '<g transform="rotate(18)">'+aR(-5,-58,10,44,5,A_GREY)+
      aP("-9,-14 9,-14 13,2 -13,2",A_GREY)+aC(0,-46,2.4,A_GOLD)+aC(0,-36,2.4,A_GOLD)+aC(0,-26,2.4,A_GOLD)+'</g>';
    if(/トランペット|ホルン/.test(t)){
      if(/ホルン/.test(t)) return '<circle cx="0" cy="-26" r="19" fill="none" stroke="'+A_GOLD+'" stroke-width="6"/>'+
        '<circle cx="0" cy="-26" r="10" fill="none" stroke="#e8c96b" stroke-width="4.6"/>'+
        aP("14,-40 30,-48 30,-28 16,-30",A_GOLD)+aL("M-14 -40 L-24 -50",A_GOLD,4);
      return aL("M-24 -30 L14 -30",A_GOLD,6)+aP("12,-42 30,-48 30,-14 12,-20",A_GOLD)+
        aR(-16,-44,7,16,3,A_GOLD)+aR(-6,-44,7,16,3,A_GOLD)+aR(4,-44,7,16,3,A_GOLD)+
        aL("M-24 -30 L-30 -24",A_GOLD,5)+aC(-31,-23,4,A_GOLD);
    }
    if(/ピアノ|電子キーボード/.test(t)){
      if(/キーボード/.test(t)&&!/パソコン/.test(t)) return aR(-27,-26,54,20,6,A_GREY)+
        aR(-23,-22,46,12,3,A_WHITE)+aL("M-15 -22 L-15 -11 M-5 -22 L-5 -11 M5 -22 L5 -11 M15 -22 L15 -11",A_GREY,3.4)+
        aL("M-18 -6 L-22 2 M18 -6 L22 2",A_GREY,3.6);
      return aD("M-26 -34 L14 -34 Q27 -32 26 -20 L20 -12 L-26 -12Z",A_GREY)+
        aR(-26,-20,42,9,3,A_WHITE)+aL("M-18 -20 L-18 -12 M-9 -20 L-9 -12 M0 -20 L0 -12 M9 -20 L9 -12",A_GREY,3)+
        aL("M-20 -12 L-20 0 M16 -12 L16 0",A_GREY,5)+aD("M-26 -34 L8 -52 L24 -34Z","#9fb2ba");
    }
    if(/ドラム/.test(t)) return aE(0,-34,21,7,A_WHITE)+aD("M-21 -34 L21 -34 L18 -10 L-18 -10Z",c)+
      aL("M-19 -24 L19 -24",A_WHITE,3.4)+aL("M-14 -40 L-26 -56 M14 -40 L26 -56",A_WOOD2,3.6)+
      aC(-27,-58,3.6,A_WOOD)+aC(27,-58,3.6,A_WOOD)+aL("M-13 -10 L-17 0 M13 -10 L17 0",A_GREY,3.6);
    if(/タンバリン/.test(t)) return '<circle cx="0" cy="-26" r="20" fill="#fdf8ec"/>'+
      '<circle cx="0" cy="-26" r="20" fill="none" stroke="'+c+'" stroke-width="6"/>'+
      aC(-19,-36,4.4,A_GOLD)+aC(19,-36,4.4,A_GOLD)+aC(-19,-16,4.4,A_GOLD)+aC(19,-16,4.4,A_GOLD)+aStar(0,-26,7,A_ROSE);
    if(/カスタネット/.test(t)) return aC(-11,-24,13,A_WOOD2)+aC(12,-28,13,A_WOOD)+aL("M-11 -37 Q0 -48 12 -41",A_RED,3)+
      aC(-14,-28,3,A_SAND)+aC(9,-32,3,A_CREAM);
    if(/ハーモニカ/.test(t)) return aR(-25,-34,50,17,6,A_GREY)+aR(-25,-34,50,7,3.4,A_WOOD)+
      aL("M-17 -27 L-17 -19 M-8 -27 L-8 -19 M1 -27 L1 -19 M10 -27 L10 -19 M18 -27 L18 -19",A_WHITE,3);
    if(/オカリナ/.test(t)) return aE(0,-24,20,14,c,-12)+aP("12,-34 24,-40 20,-26",c)+
      aC(-8,-27,3,A_WHITE)+aC(2,-31,3,A_WHITE)+aC(8,-21,3,A_WHITE)+aC(-3,-18,2.6,A_WHITE);
    if(/木琴|鉄琴/.test(t)){
      var cols=/鉄琴/.test(t)?[A_GREY,A_SKY,A_GREY,A_SKY,A_GREY]:[A_ROSE,A_YELLOW,A_LEAF,A_SKY,A_PURPLE],s="";
      cols.forEach(function(col,i){ s+=aR(-25+i*10.4,-44+i*3,9,34-i*5,3.4,col); });
      return s+aL("M-14 -14 L-24 -34 M14 -14 L24 -34",A_WOOD2,3.4)+aC(-25,-36,4.4,A_RED)+aC(25,-36,4.4,A_RED);
    }
    if(/マラカス/.test(t)) return aL("M-10 -22 L-16 0 M12 -24 L18 0",A_WOOD2,5.4)+
      aE(-8,-36,12,15,A_ROSE,-14)+aE(14,-38,12,15,A_YELLOW,14)+aL("M-17 -40 Q-8 -34 1 -40 M5 -42 Q14 -36 23 -42",A_WHITE,3);
    if(t==="鈴") return aC(0,-24,17,A_GOLD)+aL("M-15 -18 Q0 -12 15 -18",A_BROWN,3.4)+aC(0,-12,3.4,A_BROWN)+
      aL("M0 -41 L0 -50",A_RED,4)+aC(-6,-32,3.4,A_WHITE);
    return null;
  }
  function scienceTitle(t,c){
    if(/顕微鏡/.test(t)) return aD("M-18 -4 L18 -4 L14 0 L-14 0Z",A_GREY)+aL("M-6 -6 L-6 -30",A_GREY,6)+
      '<g transform="rotate(24)">'+aR(-6,-58,12,34,5,A_GREY)+aR(-8,-62,16,9,4,A_BLUE)+'</g>'+
      aR(-16,-28,30,6,3,A_GREY)+aC(2,-18,5,A_YELLOW)+aC(12,-38,5,A_GOLD);
    if(/望遠鏡型天体観測具/.test(t)) return telescopeShape(A_NAVY)+aStar(-24,-34,5,A_YELLOW)+aC(24,-20,6,A_YELLOW);
    if(/虫眼鏡/.test(t)) return aC(-6,-36,18,"#dcefe8")+'<circle cx="-6" cy="-36" r="18" fill="none" stroke="'+A_GREY+'" stroke-width="4.6"/>'+
      aL("M7 -23 L22 -4",A_BROWN,7)+aL("M-16 -44 Q-10 -50 -3 -48",A_WHITE,3.4)+insect("ladybug",A_RED,A_GREY).replace(/translate/g,"");
    if(/試験管/.test(t)) return aR(-20,-16,40,7,3,A_WOOD)+aL("M-16 -9 L-16 0 M16 -9 L16 0",A_WOOD2,4)+
      aD("M-14 -48 L-4 -48 L-4 -18 Q-9 -12 -14 -18Z","#dcefe8")+aD("M-14 -30 L-4 -30 L-4 -18 Q-9 -12 -14 -18Z",A_ROSE)+
      aD("M4 -52 L14 -52 L14 -20 Q9 -14 4 -20Z","#dcefe8")+aD("M4 -36 L14 -36 L14 -20 Q9 -14 4 -20Z",A_SKY)+
      aC(-9,-36,2.4,A_WHITE)+aC(9,-42,2.4,A_WHITE);
    if(/フラスコ/.test(t)) return aR(-6,-54,12,16,4,"#dcefe8")+aD("M-6 -40 L6 -40 L19 -8 Q20 0 12 0 L-12 0 Q-20 0 -19 -8Z","#dcefe8")+
      aD("M-13 -18 L13 -18 L17 -8 Q18 0 11 0 L-11 0 Q-18 0 -17 -8Z",A_TEAL)+aC(-5,-10,3,A_WHITE)+aC(6,-14,2.6,A_WHITE);
    if(/ビーカー/.test(t)) return aD("M-16 -44 L16 -44 L13 -3 Q12 0 8 0 L-8 0 Q-12 0 -13 -3Z","#dcefe8")+
      aD("M-14 -26 L14 -26 L13 -3 Q12 0 8 0 L-8 0 Q-12 0 -13 -3Z",A_LILAC)+
      aL("M6 -38 L13 -38 M6 -31 L13 -31",A_GREY,2.4)+aC(-5,-14,3,A_WHITE);
    if(/アルコールランプ/.test(t)) return aD("M-15 -8 Q-17 -28 -7 -34 L7 -34 Q17 -28 15 -8 Q0 -2 -15 -8Z","#dcefe8")+
      aD("M-13 -16 L13 -16 L14 -9 Q0 -4 -14 -9Z",A_SKY)+aR(-5,-40,10,8,3,A_GREY)+
      aD("M0 -58 Q8 -48 0 -41 Q-8 -48 0 -58Z",A_ORANGE);
    if(/温度計|温度湿度計/.test(t)) return aR(-8,-56,16,50,8,A_WHITE)+aR(-3,-40,6,28,3,A_ROSE)+aC(0,-11,7,A_RED)+
      aL("M4 -48 L8 -48 M4 -38 L8 -38 M4 -28 L8 -28",A_GREY,2.2)+
      (/湿度/.test(t)? aC(16,-34,11,A_WHITE)+aL("M16 -34 L21 -40",A_BLUE,3):"");
    if(/気圧計/.test(t)) return aC(0,-28,21,A_WHITE)+'<circle cx="0" cy="-28" r="21" fill="none" stroke="'+A_WOOD2+'" stroke-width="5"/>'+
      aL("M0 -28 L11 -39",A_RED,3.6)+aC(0,-28,3.4,A_BROWN)+aC(-11,-38,3,A_SKY)+aC(12,-18,3,A_YELLOW)+(/時計/.test(t)?aL("M0 -28 L0 -42 M0 -28 L8 -23",A_BROWN,3):"");
    if(/雨量計/.test(t)) return aP("-16,-52 16,-52 7,-34 -7,-34",A_TEAL)+aR(-8,-34,16,30,5,"#dcefe8")+
      aD("M-8 -20 L8 -20 L8 -6 Q0 -3 -8 -6Z",A_SKY)+aL("M2 -30 L7 -30 M2 -23 L7 -23",A_GREY,2.2);
    if(/風向計/.test(t)) return aL("M0 0 L0 -40",A_GREY,4.4)+aL("M-24 -46 L18 -46",A_GOLD,4)+
      aP("18,-54 32,-46 18,-38",A_GOLD)+aP("-24,-54 -14,-46 -24,-38",A_GOLD)+
      bird({body:A_GOLD,beak:"point",crest:A_RED,tailFeathers:1,accent:A_ORANGE,wing:A_ORANGE});
    if(/地球儀/.test(t)) return aC(0,-34,20,A_SKY)+aE(-9,-40,9,7,A_LEAF,-24)+aE(10,-30,10,8,A_MINT,18)+aE(-4,-22,7,5,A_LEAF,14)+
      aL("M-20 -48 Q-26 -30 -14 -16",A_GOLD,3.4)+aL("M0 -14 L0 -6 M-14 -3 L14 -3",A_WOOD2,4.6);
    if(/世界地図|日本地図/.test(t)) return mapShape(t,c);
    if(/星座早見盤/.test(t)) return aC(0,-27,22,A_NAVY)+aStar(-10,-38,5,A_YELLOW)+aStar(8,-42,4.4,A_WHITE)+
      aStar(12,-24,5,A_YELLOW)+aStar(-6,-18,4,A_WHITE)+aL("M-10 -38 L8 -42 L12 -24 L-6 -18",A_WHITE,1.8)+
      aD("M14 -44 A9 9 0 1 0 14 -28 A7 7 0 1 1 14 -44Z",A_YELLOW);
    if(/砂時計/.test(t)) return aR(-16,-54,32,7,3.4,A_WOOD)+aR(-16,-7,32,7,3.4,A_WOOD)+
      aD("M-13 -47 L13 -47 L3 -27 L13 -7 L-13 -7 L-3 -27Z","#dcefe8")+
      aD("M-10 -44 L10 -44 L2 -30 L-2 -30Z",A_SAND)+aD("M-9 -9 L9 -9 L2 -20 L-2 -20Z",A_SAND);
    if(/ストップウォッチ/.test(t)) return aR(-6,-58,12,8,3.4,A_GREY)+aC(0,-28,21,A_WHITE)+
      '<circle cx="0" cy="-28" r="21" fill="none" stroke="'+A_GREY+'" stroke-width="5"/>'+
      aL("M0 -28 L0 -42 M0 -28 L9 -22",A_RED,3.4)+aC(0,-28,3.2,A_BROWN);
    if(/計算機/.test(t)) return aR(-17,-48,34,46,7,c)+aR(-12,-42,24,11,3,"#dcefe8")+
      aC(-8,-23,3.6,A_WHITE)+aC(0,-23,3.6,A_WHITE)+aC(8,-23,3.6,A_WHITE)+
      aC(-8,-13,3.6,A_WHITE)+aC(0,-13,3.6,A_WHITE)+aC(8,-13,3.6,A_ROSE);
    if(/そろばん/.test(t)){ var s=aR(-26,-40,52,34,5,A_WOOD)+aR(-21,-35,42,24,3,A_CREAM),i;
      for(i=0;i<5;i++){ var x=-16+i*8; s+=aL("M"+x+" -35 L"+x+" -11",A_GREY,2)+
        aE(x,-29+(i%2)*4,3.6,2.8,A_BROWN)+aE(x,-19+(i%3)*2,3.6,2.8,A_WOOD2); }
      return s+aL("M-21 -24 L21 -24",A_WOOD2,2.6); }
    if(t==="パソコン") return aR(-24,-52,48,34,6,A_GREY)+aR(-20,-48,40,26,4,"#cfe8ef")+aC(9,-41,4.6,A_YELLOW)+aP("-17,-24 -5,-37 6,-24",A_LEAF)+aL("M0 -18 L0 -11 M-12 -9 L12 -9",A_GREY,4.4)+aR(-20,-7,40,7,3.4,A_WHITE);
    if(/ノートパソコン/.test(t)) return aR(-22,-46,44,32,5,A_GREY)+aR(-18,-42,36,24,3,"#cfe8ef")+
      aC(8,-36,4.6,A_YELLOW)+aP("-16,-20 -5,-32 5,-20",A_LEAF)+aP("-24,-12 24,-12 28,-2 -28,-2",A_GREY)+
      aL("M-16 -8 L16 -8",A_WHITE,2.6);
    if(/タブレット|スマートフォン/.test(t)){
      var w=/タブレット/.test(t)?36:24, h=/タブレット/.test(t)?46:50;
      return aR(-w/2,-h,w,h,7,A_GREY)+aR(-w/2+4,-h+5,w-8,h-13,4,"#cfe8ef")+
        aC(w/2-10,-h+13,4,A_YELLOW)+aP((-w/2+5)+",-9 "+(-2)+","+(-h+22)+" "+(w/2-6)+",-9",A_LEAF)+aC(0,-4.5,2.4,A_WHITE);
    }
    if(t==="キーボード") return aR(-28,-28,56,22,7,A_WHITE)+
      aR(-23,-23,9,7,2.4,A_GREY)+aR(-11,-23,9,7,2.4,A_GREY)+aR(1,-23,9,7,2.4,A_GREY)+aR(13,-23,9,7,2.4,A_GREY)+
      aR(-16,-13,32,6,3,A_GREY);
    if(t==="マウス") return aE(0,-22,15,21,c)+aL("M0 -43 L0 -28",A_WHITE,3)+aC(0,-33,3,A_WHITE)+
      aL("M0 -43 Q14 -52 22 -46",A_GREY,2.6);
    if(/モニター|テレビ/.test(t)) return aR(-26,-48,52,36,6,A_GREY)+aR(-22,-44,44,28,4,"#cfe8ef")+
      aC(10,-37,5,A_YELLOW)+aP("-20,-18 -7,-32 5,-18",A_LEAF)+aP("0,-18 10,-28 20,-18",A_DEEP)+
      aL("M0 -12 L0 -5 M-13 -2 L13 -2",A_GREY,4.6)+(/テレビ/.test(t)? aL("M-8 -48 L-20 -60 M8 -48 L20 -60",A_GREY,2.8):"");
    if(/プリンター/.test(t)) return aR(-15,-52,30,20,3,A_WHITE)+aL("M-10 -44 L10 -44 M-10 -37 L6 -37",A_GREY,2.6)+
      aR(-24,-34,48,24,7,c)+aR(-14,-16,28,15,3,A_WHITE)+aHeart(0,-9,.9,A_ROSE)+aC(17,-28,3,A_LEAF);
    if(/スキャナー/.test(t)) return aR(-25,-24,50,18,7,c)+aR(-20,-42,40,20,4,A_WHITE)+
      aL("M-14 -34 L14 -34",A_SKY,4)+aC(17,-15,3,A_LEAF);
    if(/カメラ三脚/.test(t)) return cameraShape("カメラ",c)+aL("M0 -4 L-18 4 M0 -4 L0 5 M0 -4 L18 4",A_GREY,4);
    if(/一眼カメラ|フィルムカメラ|ビデオカメラ/.test(t)) return cameraShape(t,c);
    if(/マイク/.test(t)) return '<g transform="rotate(18)">'+aR(-9,-58,18,30,9,A_GREY)+
      aL("M-9 -48 L9 -48 M-9 -40 L9 -40",A_WHITE,2.6)+aR(-5,-30,10,30,5,c)+aC(0,-18,3.4,A_ROSE)+'</g>'+
      aL("M18 -44 q7 8 0 16 M24 -50 q10 14 0 28",A_GOLD,3);
    if(/ヘッドホン/.test(t)) return aL("M-19 -18 A20 22 0 0 1 19 -18",A_GREY,6)+
      aR(-26,-30,13,24,6,c)+aR(13,-30,13,24,6,c)+aHeart(-19.5,-18,.8,A_WHITE)+aHeart(19.5,-18,.8,A_WHITE);
    if(/スピーカー/.test(t)) return aR(-16,-50,32,48,7,c)+aC(0,-18,10,A_GREY)+aC(0,-18,5,A_WHITE)+aC(0,-40,5.4,A_GREY);
    if(/レコードプレーヤー/.test(t)) return aR(-26,-24,52,18,6,A_WOOD)+aC(-7,-27,17,A_GREY)+aC(-7,-27,6,A_ROSE)+
      aL("M18 -40 L6 -24",A_GREY,3.6)+aC(19,-42,4.6,A_GOLD);
    if(/カセットテープ/.test(t)) return aR(-25,-38,50,32,6,c)+aR(-18,-32,36,14,4,A_WHITE)+
      aC(-10,-25,5.4,A_GREY)+aC(10,-25,5.4,A_GREY)+aL("M-16 -12 L16 -12",A_WHITE,3.4);
    if(/ラジオ/.test(t)) return aL("M12 -36 L28 -58",A_GREY,3.4)+aC(29,-59,3.4,A_GREY)+
      aR(-24,-38,48,34,8,c)+aC(-11,-21,9,A_WHITE)+aC(-11,-21,4.6,A_GREY)+
      aR(3,-32,16,9,3,"#f6e3a1")+aC(7,-14,3.6,A_WHITE)+aC(16,-14,3.6,A_WHITE);
    if(/設計図|青写真/.test(t)) return paperShape(t,c);
    if(/家の模型|ジオラマ模型/.test(t)) return aR(-27,-8,54,7,3,A_LEAF)+
      aR(-16,-32,32,25,3,A_CREAM)+aP("-21,-32 21,-32 0,-50",A_POT)+aR(-5,-22,10,15,4,A_BROWN)+
      aR(-13,-28,7,8,2,"#cfe8ef")+aR(7,-28,7,8,2,"#cfe8ef")+aC(21,-18,7,A_LEAF)+aL("M21 -12 L21 -6",A_BROWN,3.4)+(/ジオラマ/.test(t)?aL("M-27 -4 Q0 -10 27 -4",A_GREY,4)+aC(-22,-16,6,A_MINT)+aL("M-22 -11 L-22 -6",A_BROWN,3):"");
    if(/模型飛行機/.test(t)) return airShape("飛行機",c)+aL("M0 -14 L0 -4 M-12 -2 L12 -2",A_WOOD2,4);
    if(/プラモデル/.test(t)) return aR(-24,-42,48,38,5,A_WHITE)+aR(-24,-42,48,12,5,c)+
      '<g transform="translate(0 16) scale(.72)">'+carShape("自動車",A_ROSE)+'</g>'+aStar(16,-36,5,A_YELLOW);
    if(/レゴブロック|積み木タワー/.test(t)) return blocksShape(t,c)+aC(-18,-24,4,A_ROSE)+aC(-8,-24,4,A_ROSE)+aC(4,-45,4,A_YELLOW)+aC(14,-45,4,A_YELLOW);
    if(t==="パズル") return aR(-22,-44,44,40,6,A_WHITE)+aR(-19,-41,13,17,3,A_ROSE)+aR(-4,-41,13,17,3,A_YELLOW)+aR(11,-41,9,17,3,A_SKY)+aR(-19,-21,13,15,3,A_MINT)+aR(-4,-21,13,15,3,A_LILAC)+aStar(15,-14,5,A_GOLD);
    if(/ジグソーパズル/.test(t)) return aR(-22,-44,44,40,5,"#cfe8ef")+
      aD("M-22 -44 L-4 -44 Q-8 -36 0 -34 Q8 -36 4 -44 L22 -44 L22 -24 Q14 -28 12 -20 Q14 -12 22 -16 L22 -4 L-22 -4Z",A_MINT)+
      aC(9,-35,4.6,A_YELLOW)+aP("-18,-8 -8,-22 2,-8",A_LEAF)+aD("M12 -16 Q20 -20 24 -12 Q20 -4 12 -8Z",A_ROSE);
    if(/ルービックキューブ/.test(t)){
      var cols3=[A_RED,A_YELLOW,A_LEAF,A_BLUE,A_WHITE,A_ORANGE],s2="",i2;
      for(i2=0;i2<9;i2++) s2+=aR(-21+(i2%3)*14.5,-46+Math.floor(i2/3)*14.5,13,13,3,cols3[(i2*2)%6]);
      return s2;
    }
    if(/チェス盤|将棋盤|囲碁盤/.test(t)){
      var s3=aR(-24,-42,48,40,4,A_WOOD)+aR(-20,-38,40,32,3,/囲碁|将棋/.test(t)?A_SAND:A_CREAM),i3;
      if(/チェス/.test(t)){ for(i3=0;i3<8;i3++) s3+=aR(-20+(i3%4)*20+(Math.floor(i3/4)%2)*10,-38+Math.floor(i3/4)*16,10,16,1,A_GREY);
        s3+=aP("-14,-14 -8,-30 -2,-14",A_WHITE)+aC(10,-24,6,A_GREY); }
      else { s3+=aL("M-10 -38 L-10 -6 M0 -38 L0 -6 M10 -38 L10 -6 M-20 -27 L20 -27 M-20 -16 L20 -16",A_WOOD2,2);
        if(/囲碁/.test(t)) s3+=aC(-10,-27,4.6,A_WHITE)+aC(0,-16,4.6,A_GREY)+aC(10,-27,4.6,A_WHITE)+aC(0,-32,4.2,A_GREY);
        else s3+=aP("-14,-12 -8,-26 -2,-12",A_SAND)+aP("4,-22 10,-34 16,-22",A_WOOD); }
      return s3;
    }
    if(/かるた|トランプ/.test(t)) return aR(-20,-44,26,38,5,A_WHITE)+aR(-6,-48,26,38,5,A_CREAM)+
      (/トランプ/.test(t)? aHeart(7,-30,1.5,A_RED)+aC(-13,-28,5,A_GREY)
                          : petals(7,-30,8,A_PINK,A_YELLOW,5)+aL("M-16 -36 L-8 -36 M-16 -28 L-8 -28",A_GREY,2.6));
    if(/サイコロ/.test(t)) return aR(-19,-42,38,38,8,A_WHITE)+aC(0,-23,6,A_RED)+
      aC(-11,-34,3.6,A_GREY)+aC(11,-34,3.6,A_GREY)+aC(-11,-12,3.6,A_GREY)+aC(11,-12,3.6,A_GREY);
    return null;
  }
  /* ---- other / daily life ---- */
  function lampShape(t,c){
    if(/ペンダントライト|玄関灯|門柱灯/.test(t)) return aL("M0 -60 L0 -42",A_GREY,3)+
      aD("M-19 -22 A19 19 0 0 1 19 -22Z",c)+aC(0,-20,7,A_YELLOW)+aL("M-14 -12 l-4 6 M0 -10 L0 -2 M14 -12 l4 6",A_GOLD,2.8)+
      (/門柱/.test(t)? aR(-5,-12,10,14,3,A_GREY):/玄関灯/.test(t)? aR(-24,-46,8,30,3,A_GREY)+aL("M-16 -42 L-8 -38",A_GREY,3.6):"");
    if(/スタンドライト/.test(t)) return aL("M0 -34 L0 -4",A_GREY,4.6)+aE(0,-3,14,4.6,A_GREY)+
      aP("-16,-34 16,-34 11,-54 -11,-54",c)+aC(0,-38,6,A_YELLOW);
    if(/星型ランプ/.test(t)) return feelingsTitle(t,c);
    if(/三日月/.test(t)) return natureTitle(t,c);
    return aP("-17,-28 17,-28 12,-50 -12,-50",c)+aC(0,-32,7,A_YELLOW)+
      aL("M0 -28 L0 -8",A_GREY,4.6)+aE(0,-5,14,4.6,A_WOOD);
  }
  function shelfShape(t,c){
    if(/本棚|食器棚|調味料棚|ネット棚|出窓型の棚|棚$/.test(t)){
      var s=aR(-22,-54,44,52,5,A_WOOD)+aR(-18,-50,36,44,3,A_CREAM)+
        aL("M-18 -35 L18 -35 M-18 -20 L18 -20",A_WOOD,4);
      if(/本棚/.test(t)) s+=aR(-15,-48,7,13,2,A_RED)+aR(-7,-48,7,13,2,A_BLUE)+aR(1,-48,7,13,2,A_YELLOW)+
        aR(-14,-33,8,13,2,A_TEAL)+aR(-4,-33,8,13,2,A_ROSE)+aC(11,-27,5,A_LEAF)+
        aR(-15,-18,9,12,2,A_PURPLE)+aC(8,-12,6,A_GOLD);
      else if(/食器棚/.test(t)) s+=aE(-9,-42,7,4.6,A_WHITE)+aE(9,-42,7,4.6,A_SKY)+
        aD("M-15 -27 L-3 -27 L-5 -21 L-13 -21Z",A_WHITE)+aC(9,-27,5.4,A_ROSE)+aR(-12,-17,9,11,3,A_TEAL)+aR(3,-17,9,11,3,A_YELLOW);
      else if(/調味料/.test(t)) s+=aR(-15,-47,8,12,3,A_RED)+aR(-5,-47,8,12,3,A_YELLOW)+aR(5,-47,8,12,3,A_LEAF)+
        aR(-13,-32,9,12,3,A_SKY)+aR(1,-32,9,12,3,A_ROSE)+aC(0,-12,5.4,A_GOLD);
      else if(/ネット棚/.test(t)) s+=aL("M-18 -50 L18 -6 M18 -50 L-18 -6 M-18 -35 L18 -35 M-18 -20 L18 -20",A_GREY,1.8)+aC(-9,-42,5,A_LEAF)+aC(10,-26,5,A_GOLD);
      else if(/出窓/.test(t)) s+=aR(-14,-48,28,20,4,"#cfe8ef")+aL("M0 -48 L0 -28 M-14 -38 L14 -38",A_WHITE,3)+petals(-8,-16,6,A_PINK,A_YELLOW,5)+aC(10,-15,5.4,A_LEAF);
      else s+=petals(-9,-42,6.4,A_PINK,A_YELLOW,5)+aC(10,-42,6,A_LEAF)+aR(-14,-32,11,12,3,c)+aC(9,-26,6,A_GOLD)+aR(-8,-17,16,11,3,A_WHITE);
      return s;
    }
    if(/引き出し箪笥|衣装ケース|靴箱|ファイルボックス|書類トレー/.test(t)){
      var s2=aR(-23,-48,46,46,6,c);
      if(/書類トレー/.test(t)) return aR(-24,-20,48,9,4,c)+aR(-20,-32,44,9,4,A_WHITE)+aR(-16,-44,40,9,4,c)+
        aL("M-12 -40 L12 -40",A_GREY,2.6);
      s2+=aL("M-23 -33 L23 -33 M-23 -18 L23 -18",A_WHITE,3.6)+(/衣装ケース/.test(t)?aR(-14,-44,28,7,3,"#dcefe8")+aR(-14,-29,28,7,3,"#dcefe8"):aR(-7,-28,14,5,2.5,A_GREY))+
        aR(-7,-13,14,5,2.5,A_GREY)+(/ファイル/.test(t)?aR(-16,-46,9,14,2,A_RED)+aR(-5,-46,9,14,2,A_BLUE)+aR(6,-46,9,14,2,A_YELLOW):aR(-7,-43,14,5,2.5,A_GREY));
      if(/靴箱/.test(t)) s2+=shoePair(A_ROSE,A_WHITE).replace(/translate/g,"");
      return s2;
    }
    if(/ハンガーラック|室内物干し|物干し竿/.test(t)){
      var rack=aL("M-24 0 L-24 -52 M24 0 L24 -52 M-26 -52 L26 -52",A_GREY,4.4);
      if(/物干し竿/.test(t)) return aL("M-30 -50 L30 -50",A_GREY,4.6)+aR(-22,-50,17,28,4,A_WHITE)+aR(2,-50,18,24,4,A_SKY)+aC(-18,-52,3,A_ROSE)+aC(16,-52,3,A_YELLOW);
      if(/室内物干し/.test(t)) return rack+aR(-20,-52,16,26,4,A_WHITE)+aR(3,-52,17,22,4,A_MINT)+aC(-16,-54,3,A_ROSE)+aC(16,-54,3,A_SKY);
      return rack+'<g transform="translate(-12 8) scale(.78)">'+garmentShape("tshirt",A_SKY)+'</g>'+
      '<g transform="translate(13 8) scale(.78)">'+garmentShape("dress",A_ROSE)+'</g>';
    }
    if(/鏡台|姿見|鏡キャビネット/.test(t)){
      if(/姿見/.test(t)) return aR(-16,-58,32,54,13,A_WOOD)+aR(-12,-54,24,46,10,"#dcefe8")+
        aL("M-7 -48 L5 -20 M2 -50 L12 -28",A_WHITE,3.6)+aL("M-12 0 L12 0",A_WOOD2,5);
      if(/鏡キャビネット/.test(t)) return aR(-18,-56,36,48,7,A_WHITE)+aR(-14,-52,28,40,5,"#dcefe8")+aL("M0 -52 L0 -12",A_WHITE,3.4)+aC(5,-32,3,A_GREY)+aL("M-8 -46 L3 -24",A_WHITE,3.4);
      return aC(0,-42,16,A_WOOD)+aC(0,-42,12.6,"#dcefe8")+aL("M-7 -50 L4 -34",A_WHITE,3.4)+
        aR(-23,-26,46,9,4,A_WOOD)+aL("M-18 -17 L-18 0 M18 -17 L18 0",A_WOOD2,4.6)+
        aR(-8,-21,16,6,3,A_ROSE)+aC(-15,-30,3.6,A_GOLD);
    }
    return null;
  }
  function applianceShape(t,c){
    if(/冷蔵庫/.test(t)) return aR(-18,-56,36,54,7,A_WHITE)+aL("M-18 -38 L18 -38",A_GREY,3.4)+
      aL("M12 -50 L12 -42 M12 -32 L12 -14",A_GREY,3.6)+aC(-9,-47,3.4,A_ROSE)+aR(-13,-30,10,8,3,A_YELLOW);
    if(/電子レンジ|オーブントースター/.test(t)) return aR(-25,-38,50,34,7,A_WHITE)+
      aR(-20,-33,30,24,4,"#cfe8ef")+aC(17,-28,4.4,A_GREY)+aC(17,-17,4.4,A_ROSE)+
      (/トースター/.test(t)? aD("M-12 -38 Q-12 -50 -2 -50 L6 -50 Q14 -50 13 -38Z","#f0d0a0"):"");
    if(/炊飯器/.test(t)) return aD("M-20 -8 Q-22 -34 -8 -40 L10 -40 Q22 -34 20 -8 Q0 -2 -20 -8Z",A_WHITE)+
      aE(0,-40,15,5.4,c)+aR(-8,-26,16,10,4,"#dcefe8")+aC(0,-21,3,A_RED)+steam(0,-48);
    if(/コーヒーメーカー/.test(t)) return aR(-18,-52,24,48,7,c)+aR(-13,-44,14,10,3,A_WHITE)+
      aD("M6 -34 L22 -34 L19 -8 L8 -8Z","#dcefe8")+aD("M8 -24 L20 -24 L19 -9 L9 -9Z","#a97c6b")+aC(-6,-18,3.6,A_RED);
    if(/ミキサー|フードプロセッサー/.test(t)) return aP("-14,-52 14,-52 10,-24 -10,-24","#dcefe8")+
      aR(-15,-56,30,7,3.4,c)+aD("M-13 -24 L13 -24 L16 -4 L-16 -4Z",c)+aC(0,-14,4.6,A_WHITE)+
      aC(-6,-38,4.6,A_ROSE)+aC(5,-42,4.2,A_YELLOW)+aL("M14 -46 Q24 -42 20 -32",A_GREY,3.6)+(/フード/.test(t)?aR(-17,-56,34,7,3.4,A_GREY):"");
    if(/食器洗いかご/.test(t)) return aD("M-23 -28 L23 -28 L18 -3 L-18 -3Z",A_SKY)+
      aL("M-20 -18 L20 -18 M-12 -28 L-10 -4 M0 -28 L0 -4 M12 -28 L10 -4",A_WHITE,2.8)+
      aE(-10,-33,9,5.4,A_WHITE,-18)+aE(9,-35,9,5.4,A_ROSE,16);
    if(/ゴミ箱/.test(t)) return aD("M-16 -40 L16 -40 L13 -3 Q12 0 8 0 L-8 0 Q-12 0 -13 -3Z",c)+
      aR(-18,-47,36,9,4.4,A_GREY)+aL("M-7 -32 L-6 -10 M7 -32 L6 -10",A_WHITE,3);
    if(/洗濯かご/.test(t)) return aD("M-23 -32 L23 -32 L18 -3 L-18 -3Z",A_WHITE)+
      aL("M-21 -21 L21 -21 M-19 -11 L19 -11 M-10 -32 L-8 -3 M10 -32 L8 -3",A_GREY,2.6)+
      aE(-9,-36,10,6,A_SKY,-16)+aE(9,-37,10,6,A_ROSE,14);
    if(/洗濯機|乾燥機/.test(t)) return aR(-20,-50,40,48,8,A_WHITE)+aC(0,-24,14,A_GREY)+aC(0,-24,10,"#cfe8ef")+
      aD("M-9 -20 Q0 -30 9 -20 Q4 -13 -4 -15Z",/乾燥機/.test(t)?A_PEACH:A_SKY)+aC(-13,-43,3.4,A_TEAL)+aR(2,-46,13,6,3,"#dcefe8")+(/乾燥機/.test(t)?steam(14,-52):aC(14,-40,2.6,A_SKY));
    if(/アイロン台/.test(t)) return aP("-28,-34 22,-34 28,-26 -20,-26",A_SKY)+
      aL("M-16 -26 L12 0 M14 -26 L-14 0",A_GREY,4.4)+garmentShape("tshirt",A_WHITE).replace(/translate/g,"");
    if(t==="アイロン") return aD("M-24 -8 Q-20 -26 -2 -28 L18 -26 Q27 -24 26 -14 L24 -8Z",A_WHITE)+
      aL("M-12 -27 Q0 -40 14 -27",c,6)+aR(-24,-11,50,6,3,A_GREY)+steam(16,-36);
    if(/掃除機/.test(t)) return aE(-12,-14,16,12,c)+aC(-16,-8,7,A_GREY)+aC(-16,-8,3,A_WHITE)+
      aL("M0 -22 L24 -48",A_GREY,4.6)+aR(14,-54,17,9,4,A_GREY)+aL("M-24 -24 Q-30 -38 -18 -42",A_GREY,3.4);
    if(/ほうき/.test(t)) return aL("M8 -56 L-4 -24",A_WOOD2,4.6)+aP("-16,-24 8,-24 14,0 -22,0","#e8d9a8")+
      aL("M-12 -22 L-16 -2 M-4 -22 L-5 -2 M4 -22 L6 -2",A_WOOD2,2.6)+aL("M-15 -18 L9 -18",A_RED,3.6);
    if(/ちりとり/.test(t)) return aP("-24,-6 24,-6 14,-26 -14,-26",A_TEAL)+aL("M0 -26 L0 -44",A_GREY,4.6)+
      aR(-9,-52,18,10,5,A_TEAL)+aC(-8,-14,3,A_SAND)+aC(6,-16,2.6,A_SAND);
    if(/モップ|フロアワイパー|雑巾掛け/.test(t)){
      if(/雑巾/.test(t)) return aL("M-22 0 L-22 -48 M22 0 L22 -48 M-24 -48 L24 -48",A_WOOD2,4.4)+
        aR(-18,-48,15,26,4,A_WHITE)+aR(3,-48,15,26,4,A_SKY)+aL("M-18 -36 L-3 -36 M3 -36 L18 -36",A_GREY,2.6);
      return aL("M10 -56 L-4 -22",A_GREY,4.6)+
        (/ワイパー/.test(t)? aR(-24,-22,42,11,5,A_WHITE)+aL("M-20 -16 L14 -16",A_SKY,3)
                          : aL("M-4 -22 L-18 -2 M-4 -22 L-8 0 M-4 -22 L2 0 M-4 -22 L12 -4",A_SKY,5.4));
    }
    if(/空気清浄機|除湿機/.test(t)) return aR(-17,-52,34,50,9,A_WHITE)+
      aL("M-11 -42 L11 -42 M-11 -34 L11 -34 M-11 -26 L11 -26",A_GREY,3)+aC(0,-14,5,A_TEAL)+
      (/除湿/.test(t)? aD("M0 -54 Q7 -44 0 -40 Q-7 -44 0 -54Z",A_SKY):leafAt(0,-56,9,4.6,-20,A_LEAF));
    if(/加湿器/.test(t)) return aR(-16,-38,32,36,9,A_WHITE)+aE(0,-38,10,4.4,A_SKY)+aC(-7,-50,5,"#dcefe8")+aC(6,-56,6,"#e6f3f7")+aC(0,-20,5,A_TEAL);
    if(/扇風機/.test(t)) return aC(0,-38,20,"#dcefe8")+'<circle cx="0" cy="-38" r="20" fill="none" stroke="'+A_GREY+'" stroke-width="3.6"/>'+
      aE(-8,-44,9,5.4,A_SKY,-34)+aE(9,-43,9,5.4,A_SKY,30)+aE(0,-29,9,5.4,A_BLUE,90)+aC(0,-38,4.4,A_WHITE)+
      aL("M0 -18 L0 -6",A_GREY,5)+aE(0,-4,15,4.6,A_GREY);
    if(/壁掛けエアコン/.test(t)) return aR(-27,-48,54,20,8,A_WHITE)+aL("M-20 -34 L20 -34",A_GREY,3.4)+
      aL("M-16 -24 q-3 8 1 14 M0 -24 q-3 8 1 14 M16 -24 q-3 8 1 14",A_SKY,3);
    if(/ヒーター|電気ストーブ/.test(t)) return stoveShape(t,c);
    if(/キッチンワゴン/.test(t)) return aR(-22,-44,44,8,4,A_WOOD)+aR(-22,-26,44,8,4,A_WOOD)+
      aL("M-19 -36 L-19 -4 M19 -36 L19 -4",A_GREY,4.4)+aC(-16,-2,4.6,A_GREY)+aC(16,-2,4.6,A_GREY)+
      aR(-15,-56,12,12,4,A_TEAL)+aC(9,-50,6,A_ROSE)+aR(-12,-38,15,11,3,A_WHITE);
    return null;
  }
  function bathroomTitle(t,c){
    if(/歯ブラシ立て/.test(t)) return aR(-14,-28,28,28,7,c)+
      aL("M-7 -28 L-13 -52 M6 -28 L12 -50",A_ROSE,4.4)+aR(-19,-58,11,9,3,A_WHITE)+aR(7,-56,11,9,3,A_SKY);
    if(/コップスタンド/.test(t)) return aL("M0 0 L0 -30 M-18 -30 L18 -30",A_GREY,4.4)+
      aD("M-20 -30 L-6 -30 L-8 -14 L-18 -14Z",A_SKY)+aD("M6 -30 L20 -30 L18 -14 L8 -14Z",A_ROSE);
    if(/タオル掛け/.test(t)) return aL("M-24 -48 L24 -48",A_GREY,4.6)+aR(-17,-48,15,34,5,A_SKY)+
      aR(3,-48,15,30,5,A_ROSE)+aL("M-17 -38 L-2 -38 M3 -38 L18 -38",A_WHITE,3.4);
    if(/石鹸置き/.test(t)) return aE(0,-8,22,7,A_SKY)+aR(-15,-22,30,14,7,A_ROSE)+aC(-6,-26,4.4,A_WHITE)+aC(7,-28,5.4,"#e6f3f7")+aC(14,-20,3.6,A_WHITE);
    if(/シャンプーボトル|リンスボトル|ボディソープポンプ/.test(t)){
      var col=/シャンプー/.test(t)?A_ROSE:/リンス/.test(t)?A_LILAC:A_TEAL;
      return aL("M0 -44 L0 -52 L13 -52",A_GREY,4.4)+aR(-7,-46,14,8,3.4,A_GREY)+
        aD("M-13 -38 L13 -38 L15 -4 Q15 0 10 0 L-10 0 Q-15 0 -15 -4Z",col)+
        aR(-10,-29,20,16,4,A_WHITE)+aC(0,-21,4.4,col);
    }
    if(/バスマット/.test(t)) return rugShape("ラグ",A_SKY)+aC(-10,-18,3.4,A_WHITE)+aC(10,-20,3,A_WHITE);
    if(/風呂椅子/.test(t)) return chairShape(c,"bath");
    if(/風呂桶/.test(t)) return aD("M-21 -30 L21 -30 L16 -3 L-16 -3Z",A_WOOD)+aE(0,-30,21,6,"#cfe8ef")+
      aL("M-19 -19 L19 -19",A_WOOD2,3.4)+aC(-7,-33,3.6,A_WHITE)+aC(8,-34,4.2,A_WHITE);
    if(/シャワーヘッド/.test(t)) return aL("M8 -52 Q22 -44 18 -28 Q15 -14 24 -4",A_GREY,4)+
      aD("M-16 -44 L10 -52 L14 -38 L-10 -30Z",A_GREY)+aL("M-12 -32 L-20 -16 M-4 -30 L-9 -13 M4 -31 L3 -14",A_SKY,3);
    if(/洗面台/.test(t)) return aR(-20,-30,40,28,6,A_WHITE)+aE(0,-31,19,6,"#dcefe8")+
      aL("M0 -36 L0 -46 L10 -46",A_GREY,4.4)+aL("M-20 -16 L20 -16",A_GREY,3)+aC(-10,-9,3,A_GREY)+aC(10,-9,3,A_GREY)+
      aR(-14,-56,28,14,6,"#dcefe8");
    if(/ドライヤー/.test(t)) return aD("M-24 -40 L8 -40 Q20 -38 20 -28 Q20 -18 8 -17 L-10 -17 L-14 -4 L-24 -4Z",c)+
      aC(-16,-28,7,A_WHITE)+aL("M8 -36 L24 -32 L24 -24 L10 -22",A_GREY,4)+
      aL("M28 -34 q8 4 12 0 M28 -26 q8 2 12 6",A_SKY,3);
    if(/ヘアブラシ|櫛/.test(t)){
      if(/櫛/.test(t)) return aR(-24,-38,48,10,5,c)+aL("M-19 -28 L-19 -10 M-11 -28 L-11 -10 M-3 -28 L-3 -10 M5 -28 L5 -10 M13 -28 L13 -10 M20 -28 L20 -12",c,4.4);
      return aE(0,-36,15,19,c)+aC(-6,-42,2.4,A_WHITE)+aC(5,-36,2.4,A_WHITE)+aC(-4,-29,2.4,A_WHITE)+
        aR(-5,-20,10,20,5,A_WOOD2);
    }
    if(/爪切りケース/.test(t)) return aR(-18,-30,36,26,9,c)+aL("M-18 -21 L18 -21",A_WHITE,3)+
      aL("M-8 -36 L8 -44 M-6 -31 L10 -36",A_GREY,4)+aC(12,-38,3.6,A_ROSE);
    if(/救急箱/.test(t)) return aL("M-10 -38 Q-10 -50 0 -50 Q10 -50 10 -38",A_GREY,4.4)+
      aR(-23,-38,46,34,7,A_WHITE)+aL("M0 -30 L0 -12 M-9 -21 L9 -21",A_RED,7);
    return null;
  }
  function clothingTitle(t,c){
    if(t==="Tシャツ") return garmentShape("tshirt",c);
    if(/ワンピース/.test(t)) return garmentShape("dress",c);
    if(/スカート/.test(t)) return garmentShape("skirt",c);
    if(/ズボン|ジーンズ/.test(t)) return garmentShape("pants",/ジーンズ/.test(t)?A_BLUE:c);
    if(/セーター|カーディガン/.test(t)) return garmentShape("sweater",c)+
      (/カーディガン/.test(t)? aL("M0 -44 L0 -8",A_WHITE,3.4)+aC(0,-36,2.4,A_GOLD)+aC(0,-27,2.4,A_GOLD)+aC(0,-18,2.4,A_GOLD):"");
    if(/ジャケット/.test(t)) return '<g transform="translate(0 8) scale(1 .82)">'+garmentShape("coat",A_TEAL)+'</g>';
    if(t==="コート") return garmentShape("coat",c);
    if(/パーカー/.test(t)) return garmentShape("hoodie",c);
    if(/帽子|キャップ|ニット帽/.test(t)) return hatShape(t,c);
    if(/マフラー/.test(t)) return aD("M-18 -48 Q0 -38 18 -48 L16 -34 Q0 -26 -16 -34Z",c)+
      aR(-16,-36,13,32,6,c)+aR(4,-34,13,26,6,A_WHITE)+aL("M-16 -24 L-3 -24 M4 -22 L17 -22",A_WHITE,3.4)+
      aL("M-14 -4 L-14 3 M-8 -4 L-8 3 M7 -8 L7 -1 M13 -8 L13 -1",c,3);
    if(/手袋/.test(t)&&!/園芸|作業/.test(t)) return mittenPair(A_ROSE);
    if(/靴下/.test(t)){
      function sock(x,col){ return '<g transform="translate('+x+' 0)">'+
        aD("M-8 -48 L8 -48 L8 -20 Q20 -16 19 -7 Q18 0 8 0 L-8 0Z",col)+aR(-8,-48,16,8,3.4,A_WHITE)+
        aL("M-8 -34 L8 -34",A_WHITE,3.4)+'</g>'; }
      return sock(-12,c)+sock(13,A_ROSE);
    }
    if(/スニーカー|ブーツ|サンダル|長靴/.test(t)){
      if(/サンダル/.test(t)) return natureTitle("ビーチサンダル",A_ROSE);
      if(/ブーツ|長靴/.test(t)){
        function boot(x,col){ return '<g transform="translate('+x+' 0)">'+
          aD("M-10 -48 L9 -48 L9 -16 Q22 -13 22 -5 L22 0 L-10 0Z",col)+aR(-11,-52,21,7,3.4,A_WHITE)+
          aR(-11,-5,34,5,2.5,A_GREY)+'</g>'; }
        return boot(-14,/長靴/.test(t)?A_YELLOW:c)+boot(15,/長靴/.test(t)?A_YELLOW:c);
      }
      return shoePair(c,A_WHITE);
    }
    if(/腕時計/.test(t)) return aR(-8,-56,16,18,6,c)+aR(-8,-20,16,18,6,c)+aC(0,-28,15,A_WHITE)+
      '<circle cx="0" cy="-28" r="15" fill="none" stroke="'+A_GOLD+'" stroke-width="4.6"/>'+
      aL("M0 -28 L0 -37 M0 -28 L7 -24",A_BROWN,3);
    if(/サングラス/.test(t)) return sunglassesShape(c);
    if(/財布型ポーチ|リュック型バッグ|ショルダーバッグ|エコバッグ/.test(t))
      return /リュック/.test(t)? backpackShape(A_TEAL,false) : bagShape(t,c);
    if(/日傘/.test(t)) return umbrellaShape(A_ROSE,false)+aL("M-28 -27 q5 6 10 0 q5 6 10 0 q5 6 10 0 q5 6 10 0 q5 6 10 0",A_WHITE,3.4);
    if(t==="傘") return umbrellaShape(c,false);
    if(t==="杖") return aL("M6 -50 L-8 2",A_WOOD2,5.4)+aL("M6 -50 Q16 -56 18 -46",A_WOOD2,5.4)+aC(-8,2,3.6,A_GREY);
    if(/レインコート/.test(t)) return garmentShape("coat",A_YELLOW);
    if(/扇子/.test(t)) return aP("0,0 -26,-34 -13,-48 0,-52 13,-48 26,-34",A_CREAM)+
      aL("M0 0 L-20 -38 M0 0 L-9 -48 M0 0 L0 -52 M0 0 L9 -48 M0 0 L20 -38",A_WOOD2,2.6)+petals(0,-34,7,A_PINK,A_YELLOW,5);
    if(/うちわ/.test(t)) return feelingsTitle(t,c);
    if(/ハンカチ/.test(t)) return aP("-20,-44 16,-50 22,-12 -14,-6",A_WHITE)+
      aP("-20,-44 -14,-6 4,-10",c)+aHeart(6,-30,1.1,A_ROSE)+aL("M-18 -38 L18 -44",A_GREY,2.4);
    if(/ティッシュケース|ポケットティッシュ/.test(t)){
      if(/ポケット/.test(t)) return aR(-20,-34,40,28,7,c)+aE(0,-24,12,5,A_WHITE)+
        aD("M-7 -25 Q-9 -40 0 -43 Q7 -36 5 -28 Q10 -36 14 -33 Q12 -26 7 -24Z",A_WHITE);
      return tissueShape(t,c);
    }
    if(/マスクケース/.test(t)) return aR(-23,-32,46,28,9,c)+aD("M-15 -24 Q0 -30 15 -24 L12 -12 Q0 -7 -12 -12Z",A_WHITE)+
      aL("M-15 -24 Q-22 -20 -18 -13 M15 -24 Q22 -20 18 -13",A_WHITE,2.8);
    if(/除菌シート/.test(t)) return aR(-20,-34,40,30,8,A_TEAL)+aE(0,-24,12,5,A_WHITE)+
      aD("M-8 -25 Q-10 -42 0 -45 Q7 -38 5 -29 Q11 -37 15 -34 Q13 -26 8 -24Z",A_WHITE)+aL("M0 -16 L0 -9 M-3.5 -12.5 L3.5 -12.5",A_WHITE,3.4);
    if(/ハンドクリーム|リップクリーム/.test(t)){
      if(/リップ/.test(t)) return aR(-8,-30,16,28,5,A_ROSE)+aR(-8,-42,16,13,5,A_WHITE)+aHeart(0,-16,1,A_WHITE);
      return aR(-7,-52,14,9,3.4,A_WHITE)+aD("M-13 -43 L13 -43 L10 -4 Q9 0 5 0 L-5 0 Q-9 0 -10 -4Z",c)+
        aHeart(0,-24,1.2,A_WHITE);
    }
    return null;
  }
  function gardenTitle(t,c){
    if(/植木鉢|プランター|苗ポット/.test(t)) return natureTitle(t,c);
    if(t==="花瓶") return aD("M-12 0 Q-16 -20 -6 -30 L6 -30 Q16 -20 12 0 Q0 3 -12 0Z",c)+aE(0,-30,7,3,"#cfe8ef")+aL("M-9 -16 Q0 -11 9 -16",A_WHITE,3);
    if(/水差し|ジョウロ|霧吹き/.test(t)){
      if(/霧吹き/.test(t)) return aL("M0 -42 L0 -52 L14 -52",A_GREY,4.4)+aR(-7,-46,14,9,3.4,A_TEAL)+
        aD("M-12 -37 L12 -37 L14 -4 Q14 0 9 0 L-9 0 Q-14 0 -14 -4Z",A_SKY)+
        aL("M18 -54 l7 -4 M19 -48 l8 0 M18 -42 l7 4",A_SKY,2.8);
      return natureTitle(t,c);
    }
    if(/園芸スコップ/.test(t)) return aL("M4 -40 L-4 -18",A_LEAF,5)+aR(-3,-47,13,9,4,A_LEAF)+aD("M-13 -20 L2 -25 L7 -7 Q-2 2 -9 -3Z",A_GREY);
    if(/園芸手袋/.test(t)) return mittenPair(A_LEAF);
    if(/肥料袋|種袋/.test(t)) return aD("M-17 -42 L17 -42 L20 -4 Q0 2 -20 -4Z",/肥料/.test(t)?A_TEAL:A_SAND)+
      aR(-17,-48,34,9,4,A_WHITE)+sprig(0,-28)+aC(0,-14,4.6,A_YELLOW);
    if(/支柱/.test(t)) return aL("M-16 0 L-10 -52 M16 0 L10 -52 M-13 -36 L13 -36 M-11 -20 L11 -20",A_DGREEN,4)+
      aL("M0 0 Q-8 -24 2 -40 Q8 -50 2 -56",A_LEAF,3.6)+leafAt(-8,-34,9,4.6,-32)+leafAt(10,-44,9,4.6,28,A_MINT)+
      aC(-4,-24,4,A_RED)+aC(8,-30,3.6,A_RED);
    if(/ネット棚/.test(t)) return shelfShape("ネット棚",c);
    if(/ミニ温室/.test(t)) return aD("M-24 -4 L-24 -30 A24 24 0 0 1 24 -30 L24 -4Z","#dcefe8")+
      aL("M0 -54 L0 -4 M-24 -30 L24 -30",A_WHITE,3.4)+aPot(24,13)+sprig(0,-14)+aR(-26,-6,52,6,3,A_WOOD);
    if(/鳥かご/.test(t)) return aL("M0 -58 L0 -50",A_GREY,3)+aD("M-20 -8 L-20 -34 A20 20 0 0 1 20 -34 L20 -8Z","#e6f3f7")+
      aL("M-12 -48 L-12 -8 M0 -54 L0 -8 M12 -48 L12 -8 M-20 -28 L20 -28",A_GREY,2.6)+
      bird({body:A_SKY,beak:"point",wing:A_BLUE,belly:A_WHITE,cheek:1})+aR(-22,-9,44,7,3.4,A_WOOD);
    if(/金魚鉢/.test(t)) return aC(0,-20,20,"#cfe8ef")+aE(0,-39,11,3.4,A_WHITE)+aL("M-10 -6 q-3 -12 1 -22 M10 -6 q3 -10 -1 -18",A_LEAF,4)+aE(0,-6,12,3.4,A_SAND);
    if(t==="水槽") return tank(fishShape(-5,-25,1,A_ORANGE,A_GOLD)+fishShape(11,-35,.6,A_SKY,A_BLUE)+
      aL("M-17 -5 q-3 -12 1 -22",A_LEAF,4)+aE(8,-7,10,3.6,A_SAND));
    if(/犬小屋/.test(t)) return aR(-20,-30,40,28,4,A_WOOD)+aP("-25,-30 25,-30 0,-50",A_POT)+
      aD("M-9 -3 L-9 -20 A9 9 0 0 1 9 -20 L9 -3Z",A_BROWN)+aC(0,-36,4.6,A_WHITE)+
      animalTitle("犬の置物",c).replace(/translate/g,"");
    if(/キャットタワー/.test(t)) return aR(-20,-8,40,8,4,A_SAND)+aL("M-8 -8 L-8 -34 M12 -8 L12 -24",A_WOOD2,7)+
      aE(-8,-38,16,6.4,A_ROSE)+aE(12,-28,13,5.6,A_SKY)+animalTitle("猫の置物",c).replace(/translate/g,"");
    if(/ペットベッド/.test(t)) return aE(0,-12,25,13,c)+aE(0,-16,18,9,A_WHITE)+
      animalTitle("猫の置物",A_PEACH).replace(/translate/g,"");
    return null;
  }
  function houseTitle(t,c){
    if(/ドア型の写真立て|窓枠型の写真立て/.test(t)) return photoFrameShape(t,c);
    if(/ドアノブ/.test(t)) return aR(-10,-50,20,48,8,A_WOOD)+aC(0,-28,8,A_GOLD)+aL("M0 -28 L17 -24",A_GOLD,6)+aC(18,-24,4.4,A_GOLD);
    if(/出窓型の棚/.test(t)) return shelfShape(t,c);
    if(/室内物干し|物干し竿|洗濯ばさみかご/.test(t)){
      if(/洗濯ばさみ/.test(t)) return aD("M-21 -28 L21 -28 L16 -3 L-16 -3Z",A_SKY)+
        aL("M-19 -18 L19 -18 M-9 -28 L-7 -3 M9 -28 L7 -3",A_WHITE,2.8)+
        aR(-16,-44,8,18,3.4,A_ROSE)+aR(-4,-47,8,20,3.4,A_YELLOW)+aR(8,-44,8,18,3.4,A_TEAL);
      return shelfShape(t,c);
    }
    if(/宅配ボックス/.test(t)) return aR(-21,-48,42,46,6,c)+aR(-15,-41,30,12,4,A_WHITE)+
      aL("M-10 -35 L10 -35",A_GREY,3)+aC(0,-18,6,A_GOLD)+aR(-12,-12,24,7,3,A_WHITE);
    if(/門柱灯|インターホン|玄関灯/.test(t)){
      if(/インターホン/.test(t)) return aR(-15,-50,30,46,7,A_WHITE)+aC(0,-39,7,"#cfe8ef")+
        aC(0,-24,5.4,A_TEAL)+aL("M-8 -14 L8 -14",A_GREY,3.4)+aL("M20 -42 q7 7 0 14",A_GOLD,3);
      return lampShape(t,c);
    }
    if(/門型の置物|フェンス型|塀型|生け垣型/.test(t)){
      if(/生け垣/.test(t)) return aC(-16,-18,13,A_DGREEN)+aC(0,-24,15,A_LEAF)+aC(16,-18,13,A_DGREEN)+
        aC(-8,-28,3.4,A_ROSE)+aC(9,-32,3.4,A_YELLOW)+aR(-24,-8,48,7,3,A_WOOD);
      if(/塀/.test(t)) return aR(-25,-38,50,34,4,A_SAND)+aL("M-25 -27 L25 -27 M-25 -16 L25 -16 M-12 -38 L-12 -27 M6 -38 L6 -27 M-4 -27 L-4 -16 M14 -27 L14 -16",A_WOOD2,2.6)+
        aR(-27,-44,54,8,4,A_GREY);
      if(/フェンス/.test(t)) return aL("M-22 -4 L-22 -40 M-8 -4 L-8 -44 M7 -4 L7 -44 M21 -4 L21 -40",A_WHITE,7)+
        aP("-26,-40 -22,-48 -18,-40 -12,-44 -8,-52 -4,-44 3,-44 7,-52 11,-44 17,-40 21,-48 25,-40 25,-34 -26,-34",A_WHITE)+
        aL("M-26 -26 L26 -26 M-26 -13 L26 -13",A_WHITE,5);
      return aL("M-18 0 L-18 -44 M18 0 L18 -44",A_WOOD2,7)+aP("-26,-44 26,-44 18,-56 -18,-56",A_POT)+
        aL("M-18 -30 L18 -30",A_WOOD,5)+aC(0,-50,4,A_GOLD);
    }
    if(/玄関ベンチ/.test(t)) return benchShape(c)+shoePair(A_SKY,A_WHITE).replace(/translate/g,"");
    if(/コートフック|鍵掛けボード/.test(t)) return aR(-24,-44,48,26,6,A_WOOD)+
      aL("M-15 -30 q0 8 7 6 M0 -30 q0 8 7 6 M15 -30 q0 8 7 6",A_GOLD,3.6)+
      (/鍵/.test(t)? keysShape(t) : hatShape("帽子",A_SAND));
    if(/予定表ボード|メモボード|ホワイトボード|コルクボード|マグネットボード|黒板/.test(t)){
      var bg=/黒板/.test(t)?A_DEEP:/コルク/.test(t)?A_SAND:A_WHITE;
      var s=aR(-25,-50,50,44,5,A_WOOD)+aR(-21,-46,42,36,4,bg);
      if(/予定表/.test(t)) s+=aL("M-21 -34 L21 -34 M-7 -46 L-7 -10 M7 -46 L7 -10 M-21 -22 L21 -22",A_GREY,2.4)+
        aC(-14,-40,3,A_ROSE)+aC(14,-28,3,A_SKY)+aStar(0,-16,4.6,A_YELLOW);
      else if(/コルク|マグネット/.test(t)) s+=aR(-16,-42,14,14,2,A_YELLOW)+aR(3,-40,14,14,2,A_PINK)+aR(-7,-24,14,14,2,A_MINT)+
        aC(-9,-42,2.8,A_RED)+aC(10,-40,2.8,A_BLUE);
      else if(/メモボード/.test(t)) s+=aR(-15,-42,14,14,2,A_YELLOW)+aR(3,-40,14,14,2,A_PINK)+aHeart(0,-16,1,A_ROSE);
      else s+=aL("M-14 -38 L12 -38 M-14 -29 L8 -29 M-14 -20 L13 -20",/黒板/.test(t)?A_WHITE:A_GREY,3)+
        aHeart(13,-14,.9,A_ROSE);
      return s+aL("M-14 -6 L-18 2 M14 -6 L18 2",A_WOOD2,4);
    }
    if(/壁掛けカレンダー|卓上カレンダー/.test(t)){
      var s2=aR(-19,-50,38,46,5,A_WHITE)+aR(-19,-50,38,12,5,A_ROSE)+
        aC(-11,-52,3.4,A_GREY)+aC(11,-52,3.4,A_GREY)+aC(0,-44,3.4,A_WHITE);
      var i; for(i=0;i<12;i++) s2+=aC(-12+(i%4)*8,-30+Math.floor(i/4)*9,2.6,i===5?A_RED:A_GREY);
      if(/卓上/.test(t)) s2+=aP("-19,-4 19,-4 25,2 -25,2",A_WOOD);
      return s2;
    }
    if(/キッチンタイマー/.test(t)) return aC(0,-24,20,c)+aC(0,-24,14.6,A_WHITE)+
      aL("M0 -24 L0 -35 M0 -24 L8 -19",A_RED,3.6)+aR(-7,-50,14,8,3.4,A_GREY);
    if(/温度湿度計|気圧計付き時計/.test(t)) return scienceTitle(t,c);
    if(/振り子時計/.test(t)) return aR(-17,-56,34,54,9,A_WOOD)+aC(0,-42,12,A_WHITE)+
      aL("M0 -42 L0 -50 M0 -42 L6 -38",A_BROWN,2.8)+aL("M0 -30 L7 -14",A_GOLD,3)+aC(8,-11,6,A_GOLD);
    if(/チョークケース/.test(t)) return aR(-20,-28,40,24,7,c)+aL("M-20 -20 L20 -20",A_WHITE,3)+
      aR(-14,-44,8,20,3.6,A_WHITE)+aR(-3,-47,8,23,3.6,A_ROSE)+aR(8,-44,8,20,3.6,A_SKY);
    if(/ペン立て/.test(t)) return aD("M-15 -30 L15 -30 L12 0 L-12 0Z",c)+
      aL("M-8 -30 L-15 -52 M1 -30 L1 -56 M9 -30 L16 -50",A_GREY,4)+
      aP("-19,-52 -11,-52 -15,-60",A_ROSE)+aP("-3,-56 5,-56 1,-64",A_BLUE)+aP("12,-50 20,-50 16,-58",A_YELLOW)+
      aHeart(0,-15,1,A_WHITE);
    if(/書類トレー|ファイルボックス/.test(t)) return shelfShape(t,c);
    return null;
  }
  function otherTitle(t,c){
    if(t==="バケツ") return aL("M-16 -36 Q0 -54 16 -36",A_GREY,3.6)+aD("M-18 -36 L18 -36 L14 -2 Q0 2 -14 -2Z",A_SKY)+aE(0,-36,18,4.6,"#cfe8ef");
    if(/タイヤ型の浮き輪/.test(t)) return aC(0,-22,21,A_GREY)+aC(0,-22,11,A_WHITE)+aL("M-15 -37 L-8 -30 M15 -37 L8 -30 M-15 -7 L-8 -14 M15 -7 L8 -14",A_WHITE,5);
    if(t==="ベッド") return aR(-27,-30,12,30,4,A_WOOD)+aR(-27,-18,54,13,5,A_WHITE)+
      aR(-23,-27,17,11,5,A_WHITE)+aD("M-4 -18 L27 -18 L27 -5 L-4 -5Z",A_MINT)+aL("M-22 -5 L-22 2 M22 -5 L22 2",A_WOOD2,4.6);
    if(t==="ソファ") return aR(-26,-24,52,20,9,c)+aR(-26,-44,52,24,10,c)+
      aR(-29,-36,11,28,6,c)+aR(18,-36,11,28,6,c)+aL("M0 -42 L0 -24 M-17 -24 L17 -24",A_WHITE,3.4)+
      aR(-13,-36,15,13,5,A_YELLOW)+aL("M-20 -4 L-20 2 M20 -4 L20 2",A_WOOD2,4.6);
    if(/風呂椅子/.test(t)) return chairShape(c,"bath");
    if(/椅子|座椅子|スツール|オットマン|リクライニングチェア/.test(t)){
      if(/オットマン/.test(t)) return aR(-22,-24,44,20,9,c)+aL("M-16 -4 L-16 2 M16 -4 L16 2",A_WOOD2,4.6)+aC(0,-14,4,A_WHITE);
      if(/リクライニング/.test(t)) return aD("M-24 -6 L-10 -44 Q2 -50 8 -40 L16 -18 L26 -14 L24 -4Z",c)+
        aR(-24,-14,34,11,5,A_WHITE)+aL("M-16 -4 L-18 2 M18 -4 L20 2",A_WOOD2,4.6);
      return chairShape(c,/座椅子/.test(t)?"floor":/スツール/.test(t)?"stool":"plain");
    }
    if(t==="机") return tableShape(c,"desk");
    var sh=shelfShape(t,c); if(sh) return sh;
    if(/腕時計/.test(t)) return clothingTitle(t,c);
    if(/振り子時計|気圧計付き時計/.test(t)) return houseTitle(t,c);
    if(/時計/.test(t)){
      if(/壁掛け/.test(t)) return aC(0,-30,21,A_WHITE)+'<circle cx="0" cy="-30" r="21" fill="none" stroke="'+c+'" stroke-width="5.4"/>'+
        aL("M0 -30 L0 -42 M0 -30 L9 -25",A_BROWN,3.4)+aC(0,-30,3,A_BROWN);
      if(/目覚まし/.test(t)) return aC(-14,-48,7,A_GOLD)+aC(14,-48,7,A_GOLD)+aL("M-11 -42 L-6 -36 M11 -42 L6 -36",A_GREY,3.4)+
        aC(0,-26,20,A_WHITE)+'<circle cx="0" cy="-26" r="20" fill="none" stroke="'+c+'" stroke-width="5.4"/>'+
        aL("M0 -26 L0 -37 M0 -26 L8 -21",A_BROWN,3.4)+aL("M-13 -10 L-17 0 M13 -10 L17 0",A_GREY,4);
      return aC(0,-28,20,A_WHITE)+'<circle cx="0" cy="-28" r="20" fill="none" stroke="'+c+'" stroke-width="5.4"/>'+
        aL("M0 -28 L0 -40 M0 -28 L9 -23",A_BROWN,3.4)+aL("M-12 -12 L-15 0 M12 -12 L15 0",A_GREY,4);
    }
    if(/ランプ|スタンドライト|ペンダントライト/.test(t)) return lampShape(t,c);
    if(/カーテン/.test(t)) return aL("M-27 -54 L27 -54",A_WOOD2,4.4)+aC(-28,-54,4,A_GOLD)+aC(28,-54,4,A_GOLD)+
      aD("M-24 -52 L-6 -52 L-10 -4 Q-18 1 -23 -4Z",c)+aD("M24 -52 L6 -52 L10 -4 Q18 1 23 -4Z",c)+
      aL("M-17 -50 L-16 -8 M17 -50 L16 -8",A_WHITE,3)+aL("M-10 -30 L-24 -26 M10 -30 L24 -26",A_ROSE,4);
    if(/ブラインド/.test(t)){ var s=aR(-24,-54,48,8,3.6,A_GREY),i;
      for(i=0;i<6;i++) s+=aR(-23,-44+i*7.4,46,5.4,2.6,i%2?A_WHITE:A_CREAM);
      return s+aL("M19 -46 L19 -2",A_GREY,2.4)+aC(19,-1,3,A_GREY); }
    if(/ラグ/.test(t)) return rugShape(t,c);
    if(/ローテーブル|サイドテーブル|ダイニングテーブル|座卓/.test(t)){
      if(/座卓/.test(t)) return aP("-28,-20 28,-20 21,-9 -21,-9",A_WOOD)+aL("M-16 -9 L-18 0 M16 -9 L18 0",A_WOOD2,6)+aE(0,-24,9,3.6,A_WHITE)+aC(0,-25,3,A_TEAL);
      return tableShape(c,/サイド/.test(t)?"side":/ダイニング/.test(t)?"dining":"low");
    }
    var ap=applianceShape(t,c); if(ap) return ap;
    var ba=bathroomTitle(t,c); if(ba) return ba;
    var cl=clothingTitle(t,c); if(cl) return cl;
    var ga=gardenTitle(t,c); if(ga) return ga;
    var ho=houseTitle(t,c); if(ho) return ho;
    return null;
  }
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
     family, so the same word always brings the same
     thing and the connection can be read off the tap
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
      var namedTitle = RAILWAY_NAME_TITLES[repWord.w];
      if (namedTitle)
        return { variant:variantOf(titleEntry(namedTitle)),
                 category:category };
      if (!railwayFallbackEntries)
        railwayFallbackEntries = poolEntries(poolName)
          .filter(function(entry){
            return !RAILWAY_NAME_TITLE_SET[entry.title];
          });
      var fallbackTrain = railwayFallbackEntries[
        hashStr("railway|" + repWord.w) %
        railwayFallbackEntries.length];
      return { variant:variantOf(fallbackTrain),
               category:category };
    }
    var exact = titleEntry(TITLE_ALIASES[repWord.w] || repWord.w);
    if (exact) return { variant:variantOf(exact), category:category };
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
      return { variant:variantOf(chosen), category:category };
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
      category:null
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

  /* ---------- fit the room to the screen ----------
     Like the garden, the room fills the whole frame: the
     core rect below is the smallest view that holds all the
     furniture (shelf to desk, windows to the floor in front
     of the low table), and it is expanded to the screen's
     aspect — wider screens see more wall and floor to the
     sides, taller screens more wall above and floor in
     front — so the room is as large as it can be without
     cropping any furniture, and wall/floor meet every edge. */
  function mapX(x){ return x; }
  function mapY(y){ return y; }
  var currentRect = null, rectAnim = null;
  function baseRect(total){
    return [50, -30, 800, 880];
  }
  function fitRoom(total, instant){
    var wrap = document.getElementById("roomWrap");
    var W = wrap.clientWidth, H = wrap.clientHeight;
    if (!W || !H) return;
    var A = W / H, base = baseRect(total || 0), r = base.slice(0, 4);
    if (r[2] / r[3] < A){
      var w = r[3] * A; r[0] = 450 - w / 2; r[2] = w;
    } else {
      var h = r[2] / A; r[1] -= (h - r[3]) * .52; r[3] = h;
    }
    var svg = document.getElementById("roomSvg");
    function apply(rect){
      svg.setAttribute("viewBox", rect.map(function(n){ return f1(n); }).join(" "));
    }
    if (!currentRect || instant || window.matchMedia("(prefers-reduced-motion: reduce)").matches){
      currentRect = r; apply(r); return;
    }
    var from = currentRect.slice(), to = r, start = null;
    if (rectAnim) cancelAnimationFrame(rectAnim);
    function step(ts){
      if (!start) start = ts;
      var t = Math.min(1, (ts - start) / 750);
      var e = 1 - Math.pow(1 - t, 3);
      currentRect = from.map(function(v, i){ return v + (to[i] - v) * e; });
      apply(currentRect);
      if (t < 1) rectAnim = requestAnimationFrame(step);
    }
    rectAnim = requestAnimationFrame(step);
  }

  /* ---------- render ---------- */
  /* why each item was chosen, by item key, rebuilt on
     every render for the tap card (see showItemWhy):
     the item's name, its representative word if one hit,
     and the group's kind shares. Memo text itself is
     never put here — only the whole, as in the room. */
  var itemWhy = {};
  function renderRoom(newIndex){
    /* the rug, bed throw and skirting follow the room
       colours: the chosen theme leaned a little toward all
       the memos' kinds together (see roomTheme). The page
       background follows the same leaned wall colour, so it
       is re-applied here, where the memos are known */
    var tint = roomTheme().tint;
    var total = memos.length;
    applyThemeVars();
    /* the count reflects the same memos list before any
       drawing happens, so it can never sit at a stale 0
       while storage and import see hundreds */
    document.getElementById("totalCount").textContent = total;

    fitRoom(total);
    document.getElementById("built").innerHTML = building(tint, total);
    document.getElementById("sunlight").innerHTML = sunlight();
    document.getElementById("falling").innerHTML = fallingParticles();

    /* one small item per settings.perItem memos (5 unless
       changed in the settings). The group's majority kind
       picks the genre; the group's memos together hash to
       the variant, color and place — same group, same item.
       The shape itself is chosen by the representative
       word that hit in the group (see
       groupRepresentativeWord), falling back to the melted
       shape when no word hit; the colour melts across
       the group's kinds (see blendKindColor / meltedKind),
       and the group's average feeling tints the drawing's
       hue, saturation and lightness (see memoValence /
       tintItemColors), while the place, size and count
       stay exactly as worked out here. Items never move
       as the room grows, unless dragged by hand (itemPos).
       The
       variant choice prefers shapes not yet in the room:
       within a kind, a shape only repeats once every shape
       of that kind has appeared, and repeats then go to the
       least-shown shapes first, so the room fills with
       different things instead of many of the same. */
    var perItem = settings.perItem;
    itemWhy = {};
    var occupied = {}, items = [], newPos = null, usedShapes = {},
        drawnShapes = {};
    var itemCount = Math.floor(total / perItem);
    var limit = Math.min(itemCount, MAX_RENDERED);
    for (var g=0;g<limit;g++){
      var group = memos.slice(g*perItem, g*perItem + perItem);
      var gCounts = {}, gLast = {}, gValence = 0;
      group.forEach(function(m, gi){
        var shares = roomMemoKindShares(m);
        KIND_ORDER.forEach(function(k){
          if (!shares[k]) return;
          gCounts[k] = (gCounts[k] || 0) + shares[k];
          gLast[k] = gi;
        });
        gValence += memoValence(m.text);
      });
      var kind = "other", kindBest = -1, kindLast = -1;
      Object.keys(gCounts).forEach(function(k){
        var diff = gCounts[k] - kindBest;
        var tieWin = Math.abs(diff) <= 1e-12 &&
          (gLast[k] || 0) > kindLast;
        if (diff > 1e-12 || tieWin){
          kind = k; kindBest = gCounts[k]; kindLast = gLast[k] || 0;
        }
      });
      var seedStr = group.map(function(m){ return m.date + "|" + m.text; }).join("||");
      var seed = hashStr(seedStr);
      var itemKey = seed.toString(16);
      var rand = rng(seed);
      var pool = VARIANTS_BY_KIND[kind];
      var leastUsed = Infinity;
      pool.names.forEach(function(name){
        var n = usedShapes[name] || 0;
        if (n < leastUsed) leastUsed = n;
      });
      var freshNames = pool.names.filter(function(name){
        return (usedShapes[name] || 0) === leastUsed;
      });
      var shapeName = freshNames[Math.floor(rand()*freshNames.length)];
      usedShapes[shapeName] = (usedShapes[shapeName] || 0) + 1;
      var shapeEntries = pool.byName[shapeName];
      var variant = shapeEntries[Math.floor(rand()*shapeEntries.length)];
      var colorIndex = Math.floor(rand()*PALETTES[kind].length);
      var color = PALETTES[kind][colorIndex];
      /* The shape is chosen by the words that actually hit
         in this group: its representative word, through
         that word's Bunrui Goihyo category, picks the
         item (see groupRepresentativeWord /
         wordDrivenVariant), so the same word always
         brings the same thing into the room. Only the
         shape follows the word — the spot, jitter, scale
         and colour below are worked out exactly as before
         from the group's hash and its melted kind
         proportions, so an item already placed keeps its
         place (and any place it was dragged to) and only
         becomes the thing its word's category names. A
         group where no word hit keeps the melted shape
         choice as before. */
      var drawVariant = variant, repCategory = null;
      color = blendKindColor(gCounts, group.length, colorIndex);
      var repWord = groupRepresentativeWord(group);
      if (repWord){
        var driven = wordDrivenVariant(repWord);
        if (driven && driven.variant){
          drawVariant = driven.variant;
          repCategory = driven.category;
        }
      } else {
        var meltKind = meltedKind(gCounts, group.length, seedStr);
        if (meltKind !== kind)
          drawVariant = meltedVariant(meltKind, variant[1],
                                      seedStr, drawnShapes) || variant;
      }
      drawnShapes[drawVariant[0]] = (drawnShapes[drawVariant[0]] || 0) + 1;
      /* the tap card's facts for this item: kind shares of
         the group as whole percents summing to 100
         (largest remainder), biggest first */
      var shareRows = KIND_ORDER
        .map(function(k){
          return { kind:k, pct:(gCounts[k] || 0) / group.length * 100 };
        })
        .filter(function(r){ return r.pct > 0; })
        .sort(function(a, b){ return b.pct - a.pct; });
      var floored = 0;
      shareRows.forEach(function(r){
        r.whole = Math.floor(r.pct); floored += r.whole;
      });
      shareRows.slice()
        .sort(function(a, b){ return (b.pct - b.whole) - (a.pct - a.whole); })
        .forEach(function(r){ if (floored < 100){ r.whole++; floored++; } });
      itemWhy[itemKey] = {
        title:itemTitle(drawVariant[0]),
        rep:repWord ? { w:repWord.w, kind:repWord.kind,
                        display:repWord.display || repWord.w,
                        category:repCategory } : null,
        shares:shareRows.filter(function(r){ return r.whole > 0; })
      };
      var allowedTypes = SPOT_TYPES[variant[1]];
      var allowed = [];
      for (var s=0;s<SPOTS.length;s++){
        if (allowedTypes.indexOf(SPOTS[s].type) !== -1 && SPOTS[s].min <= (g+1)*perItem) allowed.push(s);
      }
      var start = allowed.length ? (seed >>> 8) % allowed.length : 0;
      var chosen = -1, layer = 0;
      for (var probe=0; probe<allowed.length; probe++){
        var idx = allowed[(start+probe) % allowed.length];
        if (!occupied[idx]){ chosen = idx; break; }
      }
      if (chosen === -1 && allowed.length){
        chosen = allowed[start];
        layer = 1 + (occupied[chosen] || 1);
      }
      if (chosen === -1) continue;
      occupied[chosen] = (occupied[chosen] || 0) + 1;
      var spot = SPOTS[chosen];
      var onFurniture = spot.type === "desk" || spot.type === "shelf" ||
                        spot.type === "lowtable";
      var jx = (rand()-.5)*10 + (layer ? ((layer%3)-1)*16 : 0);
      var jy = (rand()-.5)*6 + (layer ? Math.floor(layer/3)*10 - (layer%2)*5 : 0);
      if (onFurniture && !layer){ jx *= .35; jy *= .35; }
      var x = spot.x + jx, y = spot.y + jy;
      var custom = itemPos[itemKey];
      if (custom){ x = custom.x; y = custom.y; }
      var scale = spot.scale * (.92 + rand()*.16) * (layer ? Math.max(.66, 1-layer*.1) : 1);
      var isWall = spot.type === "wallL" || spot.type === "wallR";
      var meta = { side: spot.side || "R", wall: isWall };
      /* one bad drawing must never blank the whole room:
         butterfly/bee once returned undefined (a line break
         right after `return`), which threw here and left
         the count at 0 with no items at all */
      var inner = "";
      try{
        inner = tintItemColors(
          softenItemColors(drawItem(drawVariant[0], rand, color, meta)),
          gValence / group.length) || "";
      }
      catch(e){ inner = ""; }
      var scaleStr = f1(scale*100)/100;
      items.push({
        depth: y - (isWall && !custom ? 200 : 0),
        /* the hit circle sits OUTSIDE the scaled drawing, so it is
           always 152 units across — about 68px on a phone screen —
           however small the item itself is drawn */
        svg: '<g class="drag-item" tabindex="0" role="button" aria-label="' + itemTitle(drawVariant[0]) + t("dragSuffix") + '"' +
             ' data-key="' + itemKey + '" data-x="' + f1(x) + '" data-y="' + f1(y) +
             '" data-scale="' + scaleStr + '"' +
             ' transform="translate(' + f1(mapX(x)) + ' ' + f1(mapY(y)) + ')">' +
             '<circle class="hit" cx="0" cy="-22" r="76" fill="transparent" fill-opacity="0" opacity="0"/>' +
             '<g class="item-visual" transform="scale(' + scaleStr + ')">' +
             (g === newIndex ? '<g class="obj-new">' + inner + '</g>' : inner) + '</g></g>'
      });
      if (g === newIndex) newPos = { x:x, y:y };
    }
    items.sort(function(a,b){ return a.depth - b.depth; });
    document.getElementById("objects").innerHTML = items.map(function(it){ return it.svg; }).join("");

    if (newPos){
      document.getElementById("ripples").innerHTML =
        '<ellipse class="ripple-ring" cx="' + f1(mapX(newPos.x)) + '" cy="' + f1(mapY(newPos.y)-8) +
        '" rx="28" ry="12" fill="none" stroke="#ffffff" stroke-width="3.5"/>';
      setTimeout(function(){ document.getElementById("ripples").innerHTML = ""; }, 2200);
    }

    /* メイスター: saved drag position, or the bed to start.
       The copied PNG clones the whole SVG, so it follows. */
    var meister = document.getElementById("meisterPos");
    var mp = itemPos["meister"] || { x:452, y:448 };
    meister.setAttribute("transform", "translate(" + f1(mp.x) + " " + f1(mp.y) + ")");
    meister.setAttribute("data-x", f1(mp.x));
    meister.setAttribute("data-y", f1(mp.y));
    var mVisual = meister.querySelector(".item-visual");
    if (mVisual) mVisual.setAttribute("transform", "scale(1)");

    document.getElementById("totalCount").textContent = total;
  }

  /* ---------- toast ----------
     The memo input is gone — posts arrive through the
     Mastodon link (or a JSON import). The saved memos,
     the JSON shape and every storage key are exactly
     as before; only the input and its button went. */
  var wrapEl = document.getElementById("roomWrap");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function showToast(text){
    var toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = text;
    wrapEl.appendChild(toast);
    if (!reduced){
      toast.animate([
        { opacity:0, transform:"translateX(-50%) translateY(8px)" },
        { opacity:1, transform:"translateX(-50%) translateY(0)", offset:.18 },
        { opacity:1, transform:"translateX(-50%) translateY(0)", offset:.82 },
        { opacity:0, transform:"translateX(-50%) translateY(-6px)" }
      ], { duration:2800, easing:"ease-out" });
    }
    setTimeout(function(){ if (toast.parentNode) toast.remove(); }, 2900);
  }

  /* ---------- drag earned items by hand ---------- */
  var svgEl = document.getElementById("roomSvg");
  function svgPoint(ev){
    var pt = svgEl.createSVGPoint();
    pt.x = ev.clientX; pt.y = ev.clientY;
    var m = svgEl.getScreenCTM();
    if (!m) return { x:0, y:0 };
    var p = pt.matrixTransform(m.inverse());
    return { x:p.x, y:p.y };
  }
  function clampItem(x, y){
    /* items and メイスター can be put anywhere in the visible
       room, including the foreground floor at the bottom of
       the screen that taller screens reveal: the lower bound
       is the bottom of the visible room itself (which ends
       just above the input bar), with a small margin so the
       item's base stays in view and is never hidden behind
       the bar. The other sides keep to the core room, so
       nothing is lost on a differently shaped screen. */
    var r = currentRect || baseRect(0);
    return {
      x:Math.max(Math.max(56, r[0] + 36), Math.min(Math.min(844, r[0] + r[2] - 36), x)),
      y:Math.max(Math.max(36, r[1] + 44), Math.min(r[1] + r[3] - 16, y))
    };
  }
  /* ---------- why this item: tap card ----------
     A tap (press without dragging) on an item shows a
     small card by it: the item's name, the representative
     word that chose it with its Bunrui Goihyo category
     and the item family that category brought — or that
     no word hit and it came from the kind shares — and
     the group's kind shares. The memo text itself is
     never shown. Tapping the item again, tapping
     elsewhere in the room, the ×, or Escape closes it;
     dragging closes it too. */
  var whyCard = null, whyOpenKey = null;
  function closeItemWhy(){
    whyOpenKey = null;
    if (whyCard) whyCard.hidden = true;
  }
  function showItemWhy(key){
    var info = itemWhy[key];
    var g = svgEl.querySelector('[data-key="' + key + '"]');
    if (!info || !g){ closeItemWhy(); return; }
    if (!whyCard){
      whyCard = document.createElement("div");
      whyCard.className = "item-why";
      whyCard.setAttribute("role", "status");
      wrapEl.appendChild(whyCard);
    }
    whyCard.textContent = "";
    var head = document.createElement("h2");
    head.textContent = info.title;
    var why = document.createElement("p");
    why.textContent = info.rep
      ? (info.rep.category
          ? t("whyRepCat", info.rep.display || info.rep.w,
              lang === "en"
                ? (info.rep.category.nameEn ||
                   info.rep.category.name)
                : info.rep.category.name,
              lang === "en" ? info.rep.category.poolEn
                            : info.rep.category.poolJa)
          : t("whyRep", info.rep.display || info.rep.w,
              STR[lang].kindNames[info.rep.kind]))
      : t("whyNoWord");
    var kinds = document.createElement("p");
    kinds.className = "why-kinds";
    kinds.textContent = t("whyKinds") + info.shares.map(function(r){
      return STR[lang].kindNames[r.kind] + " " + r.whole + "%";
    }).join(t("whyJoin"));
    var closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "why-close";
    closeBtn.textContent = "×";
    closeBtn.setAttribute("aria-label", t("close"));
    closeBtn.addEventListener("click", closeItemWhy);
    whyCard.appendChild(head);
    whyCard.appendChild(why);
    whyCard.appendChild(kinds);
    whyCard.appendChild(closeBtn);
    whyCard.hidden = false;
    whyOpenKey = key;
    /* by the item, above it unless that runs off the top,
       and kept inside the room on both sides */
    var pt = svgEl.createSVGPoint();
    pt.x = parseFloat(g.getAttribute("data-x"));
    pt.y = parseFloat(g.getAttribute("data-y")) - 22;
    var m = svgEl.getScreenCTM();
    var wrapRect = wrapEl.getBoundingClientRect();
    var px = wrapRect.width / 2, py = wrapRect.height / 2;
    if (m){
      var sp = pt.matrixTransform(m);
      px = sp.x - wrapRect.left; py = sp.y - wrapRect.top;
    }
    var w = whyCard.offsetWidth, h = whyCard.offsetHeight;
    var left = Math.max(8, Math.min(wrapRect.width - w - 8, px - w / 2));
    var top = py - h - 40;
    if (top < 8) top = Math.min(wrapRect.height - h - 8, py + 40);
    whyCard.style.left = Math.round(left) + "px";
    whyCard.style.top = Math.round(top) + "px";
  }
  document.addEventListener("keydown", function(ev){
    if (ev.key === "Escape") closeItemWhy();
  });

  var drag = null;
  /* Listen on the whole room, capture the pointer on the room
     itself (a stable element that is never re-rendered), and
     keep touch-action:none on the room (see CSS) so the browser
     never takes the gesture over as a scroll. */
  svgEl.addEventListener("pointerdown", function(ev){
    if (drag) return;
    var g = ev.target.closest ? ev.target.closest(".drag-item") : null;
    if (!g){ closeItemWhy(); return; }
    ev.preventDefault();
    var p = svgPoint(ev);
    var visual = g.querySelector(".item-visual");
    drag = {
      g:g, visual:visual, key:g.getAttribute("data-key"),
      scale:parseFloat(g.getAttribute("data-scale")),
      x:parseFloat(g.getAttribute("data-x")), y:parseFloat(g.getAttribute("data-y")),
      startX:p.x, startY:p.y, nx:null, ny:null, moved:false, pointerId:ev.pointerId
    };
    if (svgEl.setPointerCapture){
      try{ svgEl.setPointerCapture(ev.pointerId); }catch(e){}
    }
    if (g.parentNode) g.parentNode.appendChild(g);
    g.classList.add("dragging");
    if (visual) visual.setAttribute("transform", "scale(" + f1(drag.scale * 112) / 100 + ")");
  });
  svgEl.addEventListener("pointermove", function(ev){
    if (!drag || ev.pointerId !== drag.pointerId) return;
    ev.preventDefault();
    var p = svgPoint(ev);
    var pos = clampItem(drag.x + p.x - drag.startX, drag.y + p.y - drag.startY);
    if (Math.abs(pos.x - drag.x) + Math.abs(pos.y - drag.y) > 2){
      if (!drag.moved) closeItemWhy();
      drag.moved = true;
    }
    drag.nx = pos.x; drag.ny = pos.y;
    drag.g.setAttribute("transform",
      "translate(" + f1(pos.x) + " " + f1(pos.y) + ")");
    drag.g.setAttribute("data-x", f1(pos.x));
    drag.g.setAttribute("data-y", f1(pos.y));
  });
  /* belt and braces: while dragging, no touch scrolling at all */
  svgEl.addEventListener("touchmove", function(ev){
    if (drag) ev.preventDefault();
  }, { passive:false });
  svgEl.addEventListener("contextmenu", function(ev){ ev.preventDefault(); });
  function endDrag(ev, isTap){
    if (!drag || ev.pointerId !== drag.pointerId) return;
    var finished = drag;
    drag = null;
    if (finished.moved && finished.nx !== null){
      itemPos[finished.key] = { x:Math.round(finished.nx), y:Math.round(finished.ny) };
      saveItemPos();
    }
    renderRoom();
    /* a press that never moved is a tap, not a drag: it
       toggles the why card for that item (メイスター has
       none, so tapping there just closes) */
    if (isTap && !finished.moved){
      if (whyOpenKey === finished.key) closeItemWhy();
      else showItemWhy(finished.key);
    }
  }
  svgEl.addEventListener("pointerup", function(ev){ endDrag(ev, true); });
  svgEl.addEventListener("pointercancel", endDrag);
  svgEl.addEventListener("lostpointercapture", endDrag);
  svgEl.addEventListener("keydown", function(ev){
    var g = ev.target.closest ? ev.target.closest(".drag-item") : null;
    if (!g) return;
    if (ev.key === "Enter" || ev.key === " "){
      ev.preventDefault();
      var tapKey = g.getAttribute("data-key");
      if (whyOpenKey === tapKey) closeItemWhy();
      else showItemWhy(tapKey);
      return;
    }
    var step = ev.shiftKey ? 24 : 8, dx = 0, dy = 0;
    if (ev.key === "ArrowLeft") dx = -step;
    else if (ev.key === "ArrowRight") dx = step;
    else if (ev.key === "ArrowUp") dy = -step;
    else if (ev.key === "ArrowDown") dy = step;
    else return;
    ev.preventDefault();
    var pos = clampItem(parseFloat(g.getAttribute("data-x")) + dx,
                        parseFloat(g.getAttribute("data-y")) + dy);
    var key = g.getAttribute("data-key");
    itemPos[key] = { x:Math.round(pos.x), y:Math.round(pos.y) };
    saveItemPos();
    renderRoom();
    var again = svgEl.querySelector('[data-key="' + key + '"]');
    if (again && again.focus) again.focus();
  });

  /* ---------- room as a PNG, for sharing ---------- */
  /* done is called exactly once, whatever happens: a
     render that throws or never finishes must still
     settle, or the clipboard write waiting on it hangs
     and the tap looks like it did nothing at all */
  function pngDoneOnce(done){
    var finished = false;
    var timer = setTimeout(function(){ finish(null); }, 15000);
    function finish(blob){
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      done(blob || null);
    }
    return finish;
  }
  function roomPngBlob(done0){
    var done = pngDoneOnce(done0);
    var svg = document.getElementById("roomSvg");
    var clone = svg.cloneNode(true);
    var vb = (svg.getAttribute("viewBox") || "0 0 800 680").split(/\s+/).map(Number);
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    clone.setAttribute("width", Math.round(vb[2] * 2));
    clone.setAttribute("height", Math.round(vb[3] * 2));
    /* the invisible drag hit areas are only hidden by page CSS,
       which does not travel with the serialized SVG — left in,
       they render as black circles in the copied PNG, so the
       clone drops them (the live room keeps them for dragging) */
    var hits = clone.querySelectorAll(".hit");
    for (var i = hits.length - 1; i >= 0; i--) hits[i].remove();
    var xml = new XMLSerializer().serializeToString(clone);
    var url = URL.createObjectURL(new Blob([xml], { type:"image/svg+xml;charset=utf-8" }));
    var img = new Image();
    img.onload = function(){
     try{
      /* full-bleed, like the garden: the room as it fills the
         screen, with a small label pill in the corner */
      var W = 1170, H = Math.round(W * vb[3] / vb[2]);
      var canvas = document.createElement("canvas");
      canvas.width = W; canvas.height = H;
      var ctx = canvas.getContext("2d");
      ctx.fillStyle = "#d9eaf8";
      ctx.fillRect(0, 0, W, H);
      ctx.drawImage(img, 0, 0, W, H);
      URL.revokeObjectURL(url);
      var sansFont = "'Noto Sans JP','Hiragino Sans',sans-serif";
      var d = new Date();
      var label = t("pngLabel", memos.length,
        d.getFullYear() + "." + (d.getMonth()+1) + "." + d.getDate());
      ctx.font = "500 30px " + sansFont;
      var tw = ctx.measureText(label).width;
      ctx.fillStyle = "rgba(255,255,255,.82)";
      var px = 28, py = H - 84, pw = tw + 44, ph = 56, pr2 = 28;
      ctx.beginPath();
      ctx.moveTo(px+pr2, py);
      ctx.arcTo(px+pw, py, px+pw, py+ph, pr2);
      ctx.arcTo(px+pw, py+ph, px, py+ph, pr2);
      ctx.arcTo(px, py+ph, px, py, pr2);
      ctx.arcTo(px, py, px+pw, py, pr2);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#3d4a56";
      ctx.fillText(label, px + 22, py + 39);
      canvas.toBlob(function(blob){ done(blob); }, "image/png");
     }catch(e){ URL.revokeObjectURL(url); done(null); }
    };
    img.onerror = function(){ URL.revokeObjectURL(url); done(null); };
    img.src = url;
  }
  /* One dashboard graph as a PNG, for sharing the same
     way: the heading, the period line, the coloured panel
     with the picture, the numbers under it and its legend
     (and, for the wave, the coverage dots; for the stream,
     the kind shares under the panel), then the source line
     that sits under that graph on screen — so the picture
     still says what it counts once it leaves the page.
     Everything is read from the section as it stands, so
     a readout the reader tapped out is the one copied.
     Nothing is stored or changed by copying. */
  function dashGraphPngBlob(sec, done0){
    var done = pngDoneOnce(done0);
    var panel = sec.querySelector(".dash-panel");
    var svg = panel ? panel.querySelector("svg.dash-svg") : null;
    if (!panel || !svg){ done(null); return; }
    var titleEl = sec.querySelector("h3");
    var title = titleEl ? titleEl.textContent : "";
    /* the period line above the picture, minus the tap
       instruction, which means nothing in a still picture */
    var summaryEl = document.querySelector(".dash-summary");
    var summary = summaryEl ? summaryEl.textContent
      .replace(/ ・ 図をタップするとその時期の数字が出ます$/, "")
      .replace(/ · tap a picture for that period's numbers$/, "")
      : "";
    var readoutEl = panel.querySelector(".dash-readout");
    var readout = readoutEl ? readoutEl.textContent : "";
    function dotColor(item){
      var dot = item.querySelector(".dash-dot,.genre-dot");
      return dot ? getComputedStyle(dot).backgroundColor : "#8494a0";
    }
    /* the wave's legend is the tone scale itself; the star
       field's is a row of coloured dots */
    var toneEl = panel.querySelector(".dash-tone-legend");
    var toneLabels = [], toneItem = null, legendItems = [];
    if (toneEl){
      Array.prototype.forEach.call(
        toneEl.querySelectorAll(".dash-tone-labels span"),
        function(span){ toneLabels.push(span.textContent); });
      var toneItemEl = toneEl.querySelector(".dash-legend-item");
      if (toneItemEl) toneItem = {
        text:toneItemEl.textContent.trim(), color:dotColor(toneItemEl) };
    } else {
      Array.prototype.forEach.call(
        panel.querySelectorAll(".dash-legend-item"),
        function(item){
          legendItems.push({ text:item.textContent.trim(),
                             color:dotColor(item) });
        });
    }
    /* the wave panel also carries the coverage dots */
    var covEl = panel.querySelector(".cov-line");
    var cov = null;
    if (covEl){
      var covDots = covEl.querySelectorAll(".cov-dot");
      var covOn = covEl.querySelector(".cov-dot.on");
      var covOff = covEl.querySelector(".cov-dot:not(.on)");
      cov = {
        name:covEl.querySelector(".cov-name").textContent,
        pct:covEl.querySelector("b").textContent,
        note:covEl.querySelector(".cov-note-text").textContent,
        dots:covDots.length,
        on:covEl.querySelectorAll(".cov-dot.on").length,
        onColor:covOn ? getComputedStyle(covOn).backgroundColor
                      : "#5f8fb4",
        offColor:covOff ? getComputedStyle(covOff).backgroundColor
                        : "#d3dde0"
      };
    }
    /* the stream's kind shares sit under its panel */
    var genreRows = [];
    Array.prototype.forEach.call(
      sec.querySelectorAll(".genre-row"), function(row){
        genreRows.push({
          name:row.querySelector(".g-name").textContent,
          pct:row.querySelector(".g-pct").textContent,
          n:row.querySelector(".g-n").textContent,
          color:dotColor(row)
        });
      });
    var credits = [];
    Array.prototype.forEach.call(
      sec.querySelectorAll(".dash-credit"),
      function(credit){ credits.push(credit.textContent); });
    var panelBg = getComputedStyle(panel).backgroundColor;
    var readoutColor = readoutEl
      ? getComputedStyle(readoutEl).color : "#3d4a56";
    var legendEl = panel.querySelector(".dash-legend");
    var legendColor = legendEl
      ? getComputedStyle(legendEl).color : "#8494a0";

    var clone = svg.cloneNode(true);
    var vb = (svg.getAttribute("viewBox") || "0 0 480 168")
      .split(/\s+/).map(Number);
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    clone.setAttribute("width", Math.round(vb[2] * 3));
    clone.setAttribute("height", Math.round(vb[3] * 3));
    /* the axis labels inherit the page font on screen;
       the serialized picture needs it named */
    clone.setAttribute("font-family",
      "'Noto Sans JP','Hiragino Sans','Yu Gothic UI',sans-serif");
    /* the invisible tap areas are only hidden by their
       opacity, and they carry the readouts as attributes —
       the copied picture drops them, like the room drops
       its drag hit areas */
    var taps = clone.querySelectorAll(".dash-tap");
    for (var ti = taps.length - 1; ti >= 0; ti--) taps[ti].remove();
    var xml = new XMLSerializer().serializeToString(clone);
    var url = URL.createObjectURL(
      new Blob([xml], { type:"image/svg+xml;charset=utf-8" }));

    var sansFont = "'Noto Sans JP','Hiragino Sans','Yu Gothic UI',sans-serif";
    var ink = "#3d4a56", muted = "#8494a0";
    var W = 1170, PAD = 56, CW = W - PAD * 2;
    var panelPad = 28, innerW = CW - panelPad * 2;
    var svgH = innerW * vb[3] / vb[2];
    var measure = document.createElement("canvas").getContext("2d");
    /* wrap by character (Japanese has no spaces to break
       on), backing up to the last space when there is one
       nearby so English words stay whole */
    function wrap(text, font, maxW){
      measure.font = font;
      var lines = [], line = "";
      for (var i = 0; i < text.length; i++){
        var ch = text[i];
        if (line && measure.measureText(line + ch).width > maxW){
          var sp = line.lastIndexOf(" ");
          /* a run of letters/digits (a year, ver.1.0) is
             not split across lines either */
          var run = /[A-Za-z0-9][A-Za-z0-9._%/-]*$/.exec(line);
          if (sp > line.length - 14 && sp > 0){
            lines.push(line.slice(0, sp));
            line = line.slice(sp + 1);
          } else if (run && /[A-Za-z0-9]/.test(ch) &&
                     run.index > 0 && run[0].length < 24){
            lines.push(line.slice(0, run.index));
            line = run[0];
          } else {
            lines.push(line);
            line = "";
          }
          if (ch === " " && !line) continue;
        }
        line += ch;
      }
      if (line) lines.push(line);
      return lines;
    }
    var summaryLines = summary
      ? wrap(summary, "500 30px " + sansFont, CW) : [];
    var readoutLines = readout
      ? wrap(readout, "34px " + sansFont, innerW - 8) : [];
    var covNoteLines = cov
      ? wrap(cov.note, "30px " + sansFont, innerW - 8) : [];
    var creditLines = credits.map(function(credit){
      return wrap(credit, "26px " + sansFont, CW);
    });
    /* the star legend flows onto a second row if the
       counts ever grow long */
    var legendRows = 0;
    if (legendItems.length){
      measure.font = "32px " + sansFont;
      var rowW = 0;
      legendRows = 1;
      legendItems.forEach(function(item){
        var itemW = 24 + 12 + measure.measureText(item.text).width;
        if (rowW && rowW + 40 + itemW > innerW){
          legendRows++;
          rowW = itemW;
        } else {
          rowW += (rowW ? 40 : 0) + itemW;
        }
      });
    }
    var legendH = toneEl ? 18 + 24 + 12 + 40 + (toneItem ? 14 + 42 : 0)
      : legendRows ? 18 + legendRows * 44 : 0;
    var covH = cov ? 22 + 46 + covNoteLines.length * 42 : 0;
    var panelH = panelPad + svgH + 22 + readoutLines.length * 50 +
      legendH + covH + panelPad;
    var genreH = genreRows.length
      ? 28 + Math.ceil(genreRows.length / 2) * 50 : 0;
    var creditH = 0;
    creditLines.forEach(function(lines){
      creditH += 22 + lines.length * 40;
    });
    var H = Math.round(48 + 58 +
      (summaryLines.length ? 12 + summaryLines.length * 44 : 0) +
      28 + panelH + genreH + creditH + 48);

    var img = new Image();
    img.onload = function(){
     try{
      var canvas = document.createElement("canvas");
      canvas.width = W; canvas.height = H;
      var ctx = canvas.getContext("2d");
      function rr(x, y, w, h, r){
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
      }
      function dot(x, y, r, color){
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      function drawLines(lines, x, y, font, color, lh){
        ctx.font = font;
        ctx.fillStyle = color;
        ctx.textAlign = "left";
        lines.forEach(function(line, i){
          ctx.fillText(line, x, y + i * lh);
        });
        return y + lines.length * lh;
      }
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, W, H);
      var y = 48;
      ctx.font = "700 46px " + sansFont;
      ctx.fillStyle = ink;
      ctx.textAlign = "left";
      ctx.fillText(title, PAD, y + 46);
      ctx.font = "500 28px " + sansFont;
      ctx.fillStyle = muted;
      ctx.textAlign = "right";
      ctx.fillText("InnerRoom", PAD + CW, y + 46);
      y += 58;
      if (summaryLines.length)
        y = drawLines(summaryLines, PAD, y + 12 + 32,
          "500 30px " + sansFont, muted, 44) - 32;
      y += 28;
      var panelY = y;
      rr(PAD, panelY, CW, panelH, 36);
      ctx.fillStyle = panelBg;
      ctx.fill();
      ctx.drawImage(img, PAD + panelPad, panelY + panelPad,
        innerW, svgH);
      URL.revokeObjectURL(url);
      y = panelY + panelPad + svgH + 22;
      y = drawLines(readoutLines, PAD + panelPad + 4, y + 36,
        "34px " + sansFont, readoutColor, 50) - 36;
      if (toneEl){
        y += 18;
        /* the same scale as .dash-tone-bar on screen */
        var grad = ctx.createLinearGradient(
          PAD + panelPad, 0, PAD + panelPad + innerW, 0);
        grad.addColorStop(0, "#477fb5");
        grad.addColorStop(.5, "#b7bfc1");
        grad.addColorStop(1, "#de8433");
        rr(PAD + panelPad, y, innerW, 24, 12);
        ctx.fillStyle = grad;
        ctx.fill();
        y += 24 + 12;
        ctx.font = "30px " + sansFont;
        ctx.fillStyle = legendColor;
        if (toneLabels[0]){
          ctx.textAlign = "left";
          ctx.fillText(toneLabels[0], PAD + panelPad, y + 30);
        }
        if (toneLabels[1]){
          ctx.textAlign = "center";
          ctx.fillText(toneLabels[1], PAD + CW / 2, y + 30);
        }
        if (toneLabels[2]){
          ctx.textAlign = "right";
          ctx.fillText(toneLabels[2], PAD + panelPad + innerW, y + 30);
        }
        y += 40;
        if (toneItem){
          y += 14;
          dot(PAD + panelPad + 12, y + 20, 12, toneItem.color);
          ctx.font = "32px " + sansFont;
          ctx.fillStyle = legendColor;
          ctx.textAlign = "left";
          ctx.fillText(toneItem.text, PAD + panelPad + 36, y + 32);
          y += 42;
        }
      } else if (legendItems.length){
        y += 18;
        ctx.font = "32px " + sansFont;
        var lx = PAD + panelPad;
        legendItems.forEach(function(item){
          var itemW = 24 + 12 + ctx.measureText(item.text).width;
          if (lx > PAD + panelPad && lx + itemW > PAD + panelPad + innerW){
            lx = PAD + panelPad;
            y += 44;
          }
          dot(lx + 12, y + 20, 12, item.color);
          ctx.fillStyle = legendColor;
          ctx.textAlign = "left";
          ctx.fillText(item.text, lx + 36, y + 32);
          lx += itemW + 40;
        });
        y += 44;
      }
      if (cov){
        y += 22;
        ctx.font = "32px " + sansFont;
        ctx.fillStyle = muted;
        ctx.textAlign = "left";
        ctx.fillText(cov.name, PAD + panelPad, y + 34);
        var covX = PAD + panelPad +
          ctx.measureText(cov.name).width + 22;
        for (var di = 0; di < cov.dots; di++)
          dot(covX + di * 30 + 10, y + 22, 10,
            di < cov.on ? cov.onColor : cov.offColor);
        ctx.font = "700 34px " + sansFont;
        ctx.fillStyle = ink;
        ctx.fillText(cov.pct, covX + cov.dots * 30 + 14, y + 34);
        y += 46;
        y = drawLines(covNoteLines, PAD + panelPad + 4, y + 30,
          "30px " + sansFont, muted, 42) - 30;
      }
      y = panelY + panelH;
      if (genreRows.length){
        y += 28;
        var colW = (CW - 48) / 2;
        genreRows.forEach(function(row, i){
          var gx = PAD + (i % 2) * (colW + 48);
          var gy = y + Math.floor(i / 2) * 50;
          rr(gx, gy + 8, 28, 28, 9);
          ctx.fillStyle = row.color;
          ctx.fill();
          ctx.font = "34px " + sansFont;
          ctx.fillStyle = ink;
          ctx.textAlign = "left";
          ctx.fillText(row.name, gx + 44, gy + 36);
          ctx.font = "32px " + sansFont;
          ctx.fillStyle = muted;
          ctx.textAlign = "right";
          ctx.fillText(row.n, gx + colW, gy + 36);
          var nW = ctx.measureText(row.n).width;
          ctx.font = "700 34px " + sansFont;
          ctx.fillStyle = ink;
          ctx.fillText(row.pct, gx + colW - nW - 22, gy + 36);
        });
        y += Math.ceil(genreRows.length / 2) * 50;
      }
      creditLines.forEach(function(lines){
        y = drawLines(lines, PAD, y + 22 + 28,
          "26px " + sansFont, muted, 40) - 28;
      });
      canvas.toBlob(function(blob){ done(blob); }, "image/png");
     }catch(e){ URL.revokeObjectURL(url); done(null); }
    };
    img.onerror = function(){ URL.revokeObjectURL(url); done(null); };
    img.src = url;
  }
  /* Copying an image is finicky, especially on iOS Safari and
     in webviews: the ClipboardItem has to be handed to the
     clipboard synchronously inside the tap, with a Promise for
     the PNG that is still being rendered — waiting for the
     render first loses the tap's permission and the write is
     refused, so nothing lands on the clipboard to paste.
     If the clipboard still refuses (or does not exist here),
     the finished PNG is shown in an overlay instead, where it
     can be long-pressed to save/share or downloaded. The
     toast only claims success when a write actually resolves. */
  var pngOverlay = document.getElementById("pngOverlay");
  var pngImg = document.getElementById("pngImg");
  var pngNote = document.getElementById("pngNote");
  var pngDownload = document.getElementById("pngDownload");
  var pngShareBtn = document.getElementById("pngShare");
  var pngObjectUrl = null, pngBlob = null;
  var pngFilename = "inner-room.png";
  function roomPngPromise(){
    return new Promise(function(resolve, reject){
      roomPngBlob(function(blob){
        if (blob) resolve(blob);
        else reject(new Error("png render failed"));
      });
    });
  }
  function showPngOverlay(blob, filename, label){
    pngBlob = blob;
    pngFilename = filename || "inner-room.png";
    if (label){
      pngOverlay.setAttribute("aria-label", label);
      pngImg.alt = label;
    }
    if (pngObjectUrl) URL.revokeObjectURL(pngObjectUrl);
    pngObjectUrl = URL.createObjectURL(blob);
    pngImg.src = pngObjectUrl;
    pngDownload.href = pngObjectUrl;
    pngDownload.download = pngFilename;
    pngNote.textContent = t("pngNoteFail");
    var canShareFile = false;
    try{
      canShareFile = !!(navigator.canShare && navigator.share &&
        navigator.canShare({ files:[new File([blob], pngFilename, { type:"image/png" })] }));
    }catch(e){ canShareFile = false; }
    pngShareBtn.hidden = !canShareFile;
    pngOverlay.hidden = false;
    document.getElementById("pngClose").focus();
  }
  function hidePngOverlay(){ pngOverlay.hidden = true; }
  document.getElementById("pngClose").addEventListener("click", hidePngOverlay);
  pngOverlay.addEventListener("click", function(ev){
    if (ev.target === pngOverlay) hidePngOverlay();
  });
  document.addEventListener("keydown", function(ev){
    if (ev.key === "Escape" && !pngOverlay.hidden) hidePngOverlay();
  });
  pngShareBtn.addEventListener("click", function(){
    if (!pngBlob || !navigator.share) return;
    var file = new File([pngBlob], pngFilename, { type:"image/png" });
    navigator.share({ files:[file], title:"InnerRoom" }).then(
      function(){ showToast(t("shared")); },
      function(err){
        if (err && err.name === "AbortError") return;
        showToast(t("shareFail"));
      }
    );
  });
  /* the one copy path, for the room and for each graph:
     the ClipboardItem is handed over synchronously inside
     the tap, carrying the still-rendering PNG as a Promise.
     On success the tapped icon itself turns into a check
     for a few seconds, beside the toast */
  var COPY_CHECK_SVG = '<svg viewBox="0 0 24 24" fill="none"' +
    ' stroke="currentColor" stroke-width="2.4"' +
    ' stroke-linecap="round" stroke-linejoin="round"' +
    ' aria-hidden="true"><path d="M4 12.5 9.5 18 20 6.5"/></svg>';
  function showCopiedCheck(btn){
    if (!btn) return;
    if (!btn._copyIconHtml) btn._copyIconHtml = btn.innerHTML;
    btn.innerHTML = COPY_CHECK_SVG;
    btn.classList.add("copied");
    if (btn._copyCheckTimer) clearTimeout(btn._copyCheckTimer);
    btn._copyCheckTimer = setTimeout(function(){
      btn._copyCheckTimer = null;
      btn.innerHTML = btn._copyIconHtml;
      btn.classList.remove("copied");
    }, 2400);
  }
  function copyPngBlob(blobPromise, filename, label, btn){
    blobPromise.catch(function(){}); /* handled on every path below */
    var settled = false;
    function copied(){
      if (settled) return; settled = true;
      showToast(t("copied"));
      showCopiedCheck(btn);
    }
    function fallback(){
      if (settled) return; settled = true;
      blobPromise.then(function(blob){
        /* one more try with the finished Blob, for browsers
           whose ClipboardItem does not accept a Promise */
        if (navigator.clipboard && window.ClipboardItem){
          var item;
          try{ item = new ClipboardItem({ "image/png": blob }); }
          catch(e){ showPngOverlay(blob, filename, label); return; }
          var write;
          try{ write = navigator.clipboard.write([item]); }
          catch(e){
            showToast(t("copyFail"));
            showPngOverlay(blob, filename, label);
            return;
          }
          write.then(
            function(){
              showToast(t("copied"));
              showCopiedCheck(btn);
            },
            function(){
              showToast(t("copyFail"));
              showPngOverlay(blob, filename, label);
            }
          );
        } else {
          showToast(t("copyUnsupported"));
          showPngOverlay(blob, filename, label);
        }
      }, function(){ showToast(t("pngFail")); });
    }
    if (navigator.clipboard && window.ClipboardItem){
      try{
        var item = new ClipboardItem({ "image/png": blobPromise });
        navigator.clipboard.write([item]).then(copied, fallback);
      }catch(e){ fallback(); }
    } else {
      fallback();
    }
  }
  document.getElementById("pngCopyBtn").addEventListener("click", function(){
    copyPngBlob(roomPngPromise(), "inner-room.png", t("roomImage"), this);
  });
  /* a graph's copy icon: render that section and copy it
     through the same path as the room, still inside the
     tap so the clipboard accepts the Promise */
  function copyDashGraph(btn){
    var sec = btn.closest ? btn.closest(".dash-sec") : null;
    if (!sec) return;
    var titleEl = sec.querySelector("h3");
    var blobPromise = new Promise(function(resolve, reject){
      dashGraphPngBlob(sec, function(blob){
        if (blob) resolve(blob);
        else reject(new Error("png render failed"));
      });
    });
    copyPngBlob(blobPromise,
      "inner-room-" + btn.getAttribute("data-dash-copy") + ".png",
      titleEl ? titleEl.textContent : t("dashboard"), btn);
  }

  /* ---------- JSON: dig the memos back up ---------- */
  var statusEl = document.getElementById("status");
  function setStatus(msg){ statusEl.textContent = msg; }
  /* A real button opens the file picker: tapping a <label>
     for a hidden input does not reliably open it inside
     every in-app browser. The input carries no accept
     filter either — with one, some phones grey the JSON
     file out so it cannot be chosen at all; the parse
     below is what checks the shape. The JSON format
     itself is unchanged: an array of {date, text, kind},
     or {app, memos:[{date, text, kind}]} as before. */
  document.getElementById("importBtn").addEventListener("click", function(){
    document.getElementById("importFile").click();
  });
  document.getElementById("importFile").addEventListener("change", function(ev){
    var file = ev.target.files && ev.target.files[0];
    ev.target.value = "";
    if (!file) return;
    function fail(msg){
      setStatus(msg);
      showToast(msg);
    }
    function handleText(raw){
      var list;
      try{
        var data = JSON.parse(String(raw).replace(/^\uFEFF/, ""));
        list = Array.isArray(data) ? data : (data && Array.isArray(data.memos) ? data.memos : null);
        if (!list) throw new Error("format");
      }catch(e){
        fail(t("importBadFormat"));
        return;
      }
      memos = dedupeMemos(memos);
      var seenKeys = {};
      memos.forEach(function(m){ seenKeys[memoKey(m)] = true; });
      var added = 0, duplicates = 0, valid = 0;
      list.forEach(function(m){
        if (!m || typeof m.text !== "string" || !m.text.trim()) return;
        valid++;
        var date = typeof m.date === "string" && m.date ? m.date : new Date().toISOString();
        var key = memoKey({ date:date, text:m.text });
        if (seenKeys[key]){ duplicates++; return; }
        seenKeys[key] = true;
        /* no origin is recorded for a JSON-read memo:
           it counts as unknown in the time-of-day colours */
        memos.push({
          date: date, text: m.text.trim(),
          /* an imported "other" is reclassified with the
             current keywords, like a stored one on load */
          kind: (KINDS[m.kind] && m.kind !== "other")
            ? m.kind : detectKind(m.text)
        });
        added++;
      });
      if (!valid){
        fail(t("importNoMemos"));
        return;
      }
      memos.sort(function(a,b){ return String(a.date) < String(b.date) ? -1 : 1; });
      var savedOk = save();
      /* re-render from the same list the message counts,
         immediately — no silent catch hiding a stale room */
      renderRoom();
      var msg = t("importResult", added, duplicates, valid, memos.length);
      if (!savedOk) msg += t("saveFailNote");
      setStatus(msg);
      showToast(msg);
    }
    if (file.text){
      file.text().then(handleText, function(){
        fail(t("fileReadFail"));
      });
    } else {
      var reader = new FileReader();
      reader.onload = function(){ handleText(reader.result); };
      reader.onerror = reader.onabort = function(){
        fail(t("fileReadFail"));
      };
      reader.readAsText(file);
    }
  });

  /* Writing the memos back out, as a download or a copy.
     The passphrase check means nobody else's posts can be
     imported any more, so handing your own memos out is
     safe again. The shape is the one the import above
     reads — {app, memos:[{date, text, kind}]} — so a
     written-out file reads straight back in. Nothing is
     stored or changed by writing out. */
  function memosJson(){
    return JSON.stringify({
      app: "InnerRoom",
      memos: memos.map(function(m){
        return { date:m.date, text:m.text, kind:m.kind };
      })
    }, null, 2);
  }
  document.getElementById("exportBtn").addEventListener("click", function(){
    var blob = new Blob([memosJson()], { type:"application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "inner-room-memos.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function(){ URL.revokeObjectURL(url); }, 1000);
    var msg = t("exported", memos.length);
    setStatus(msg);
    showToast(msg);
  });
  document.getElementById("copyJsonBtn").addEventListener("click", function(){
    var text = memosJson();
    function done(){
      setStatus(t("copied"));
      showToast(t("copied"));
    }
    function fallback(){
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.focus(); ta.select();
      var ok = false;
      try{ ok = document.execCommand("copy"); }catch(e){}
      ta.remove();
      if (ok) done();
      else {
        setStatus(t("copyFail"));
        showToast(t("copyFail"));
      }
    }
    if (navigator.clipboard && navigator.clipboard.writeText)
      navigator.clipboard.writeText(text).then(done, fallback);
    else fallback();
  });

  /* ---------- SNS: Mastodon public + unlisted posts ----------
     Each visitor links their own account, and only their
     own: a new (or switched) link first proves ownership
     with a one-time passphrase — the page shows a random
     code, the visitor puts it in their profile bio or
     fields for a moment, and the page reads the public
     profile (accounts/lookup, no token) to check it is
     there. Typing someone else's handle alone never
     imports their posts. Only the instance and handle
     are saved, never the passphrase; an already-linked
     account keeps syncing with no re-check. Only public
     and unlisted (「ひかえめ」) posts are read, through the
     instance's public API — no login, no token; private
     (followers-only) and direct posts never land.
     Imported posts become ordinary
     memos {date, text, kind} merged into the existing
     list (dedupe by date+text, as everywhere else), so
     the JSON shape, the saved memos and the dragged
     item positions are all untouched. The linked handle
     and the newest imported post id are remembered on
     this browser only: the first sync takes the latest
     40 posts, later syncs fetch only posts newer than
     that id (min_id, paging forward 40 at a time so a
     burst of more than 40 is not skipped). Opening the
     page with a linked account runs that differential
     sync automatically, after the room is drawn; a
     failure there stays quiet and never blocks the room. */
  var SNS_KEY = STORAGE_KEY + "-mastodon-v1";
  var snsInput = document.getElementById("snsAccount");
  var snsSyncBtn = document.getElementById("snsSyncBtn");
  var snsUnlinkBtn = document.getElementById("snsUnlinkBtn");
  var snsLinkedEl = document.getElementById("snsLinked");
  var snsStatusEl = document.getElementById("snsStatus");
  var snsLeadMain = document.getElementById("snsLeadMain");
  var snsLeadAction = document.getElementById("snsLeadAction");
  var snsLeadTitleEl = document.getElementById("snsLeadTitle");
  var snsLeadSubEl = document.getElementById("snsLeadSub");
  var snsChallengeEl = document.getElementById("snsChallenge");
  var snsChallengeNoteEl = document.getElementById("snsChallengeNote");
  var snsPassEl = document.getElementById("snsPass");
  var snsPassCopy = document.getElementById("snsPassCopy");
  var snsVerifyBtn = document.getElementById("snsVerifyBtn");
  var snsCancelBtn = document.getElementById("snsCancelBtn");
  function setSnsStatus(msg){ snsStatusEl.textContent = msg; }
  /* "@user@instance.example" (the leading @ and a profile
     URL are also accepted) -> {user, instance, handle} */
  function parseHandle(raw){
    var s = String(raw || "").trim();
    var urlMatch = s.match(/^https?:\/\/([^\/\s]+)\/@([A-Za-z0-9_.-]+)\/?$/);
    if (urlMatch) s = urlMatch[2] + "@" + urlMatch[1];
    s = s.replace(/^@+/, "");
    var parts = s.split("@");
    if (parts.length !== 2) return null;
    var user = parts[0];
    var instance = parts[1].toLowerCase().replace(/\.$/, "");
    if (!/^[A-Za-z0-9_][A-Za-z0-9_.-]*$/.test(user)) return null;
    if (!/^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/.test(instance))
      return null;
    return { user:user, instance:instance, handle:"@" + user + "@" + instance };
  }
  var snsAccount = "", snsLastId = "";
  /* a pending passphrase check {handle, code}, held in
     memory only — reloading drops it and a fresh code is
     shown next time. snsVerifiedPending marks that the
     running sync follows a passed check, so its result
     can say the code may come off the profile */
  var snsChallenge = null, snsVerifying = false,
      snsVerifiedPending = false;
  /* whether unlisted posts are already covered: a link
     saved before they were included has no flag, so its
     next sync re-reads the latest 40 once (below) to pick
     up unlisted posts the advanced cursor already passed */
  var snsUnlistedReady = false;
  try{
    /* stored as {handle, lastId, unlisted}; the earlier
       plain-handle form still reads, with no lastId yet —
       its next sync takes the latest 40 once and sets
       the cursor */
    var rawSns = localStorage.getItem(SNS_KEY);
    var savedHandle = null;
    if (rawSns){
      try{
        var savedSns = JSON.parse(rawSns);
        if (savedSns && typeof savedSns === "object"){
          savedHandle = parseHandle(savedSns.handle);
          if (savedHandle && typeof savedSns.lastId === "string" &&
              /^[A-Za-z0-9_-]+$/.test(savedSns.lastId))
            snsLastId = savedSns.lastId;
          if (savedHandle && savedSns.unlisted === true)
            snsUnlistedReady = true;
        }
      }catch(e){}
      if (!savedHandle) savedHandle = parseHandle(rawSns);
    }
    if (savedHandle) snsAccount = savedHandle.handle;
    else { snsLastId = ""; snsUnlistedReady = false; }
  }catch(e){}
  function refreshSnsUi(){
    var linked = !!snsAccount;
    snsLinkedEl.hidden = !linked;
    if (linked) snsLinkedEl.textContent = t("linked", snsAccount);
    snsUnlinkBtn.hidden = !linked;
    var current = parseHandle(snsInput.value);
    var busy = snsBusy || snsVerifying;
    /* while a passphrase check is pending the handle is
       fixed (cancel to change it) and the main button
       gives way to the check's own buttons */
    snsInput.disabled = !!snsChallenge;
    snsSyncBtn.hidden = !!snsChallenge;
    snsSyncBtn.disabled = busy;
    snsUnlinkBtn.disabled = busy;
    snsVerifyBtn.disabled = busy;
    snsCancelBtn.disabled = busy;
    snsSyncBtn.textContent = snsBusy ? t("importing") :
      linked && current &&
      current.handle.toLowerCase() === snsAccount.toLowerCase()
        ? t("resync") : t("showPassphrase");
    snsChallengeEl.hidden = !snsChallenge;
    if (snsChallenge){
      snsChallengeNoteEl.textContent =
        t("snsChallengeNote", snsChallenge.handle);
      if (snsPassEl.value !== snsChallenge.code)
        snsPassEl.value = snsChallenge.code;
    }
    snsVerifyBtn.textContent =
      snsVerifying ? t("verifying") : t("verifyPassphrase");
    snsCancelBtn.textContent = t("cancelChallenge");
    /* the lead in the bottom bar mirrors the state:
       unlinked it invites linking, linked it names the
       account and its button syncs again */
    snsLeadTitleEl.textContent =
      linked ? t("linked", snsAccount) : t("snsLeadTitle");
    snsLeadSubEl.textContent =
      linked ? t("snsLeadLinkedSub") : t("snsLeadSub");
    if (typeof snsBusy === "undefined" || !snsBusy)
      snsLeadAction.textContent =
        linked ? t("resync") : t("snsLeadLink");
  }
  if (snsAccount) snsInput.value = snsAccount;
  refreshSnsUi();
  /* the lead on the top page: the main part opens the
     menu straight at the SNS section (account field
     focused while unlinked); the action button does the
     same to link, or syncs again on the spot once
     linked. stopPropagation keeps the menu's
     tap-elsewhere-to-close from shutting what we opened */
  function openSnsSection(focusInput){
    var panel = el("menuPanel");
    panel.hidden = false;
    el("menuBtn").setAttribute("aria-expanded", "true");
    var details = panel.querySelector(".sns-details");
    if (details) details.open = true;
    if (focusInput) snsInput.focus();
  }
  snsLeadMain.addEventListener("click", function(ev){
    ev.stopPropagation();
    openSnsSection(!snsAccount);
  });
  snsLeadAction.addEventListener("click", function(ev){
    ev.stopPropagation();
    if (snsAccount) syncMastodon();
    else openSnsSection(true);
  });
  snsInput.addEventListener("input", refreshSnsUi);
  snsInput.addEventListener("keydown", function(ev){
    if (ev.key === "Enter" && !ev.isComposing){
      ev.preventDefault();
      syncMastodon();
    }
  });
  /* post HTML -> plain text: paragraphs and line breaks
     survive, links keep their visible text (a shortened
     URL's hidden parts join back into the full URL) */
  function htmlToText(html){
    if (!html) return "";
    var doc = new DOMParser().parseFromString(String(html), "text/html");
    if (!doc.body) return "";
    Array.prototype.forEach.call(
      doc.body.querySelectorAll("script,style"),
      function(el){ el.remove(); });
    Array.prototype.forEach.call(
      doc.body.querySelectorAll("br"),
      function(el){ el.replaceWith(doc.createTextNode("\n")); });
    Array.prototype.forEach.call(
      doc.body.querySelectorAll("p,div,li,blockquote"),
      function(el){ el.appendChild(doc.createTextNode("\n\n")); });
    return doc.body.textContent
      .replace(/\u00a0/g, " ")
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }
  function fetchJson(url){
    var controller = window.AbortController ? new AbortController() : null;
    var timer = controller
      ? setTimeout(function(){ controller.abort(); }, 20000) : null;
    function settle(){ if (timer) clearTimeout(timer); }
    var options = { headers:{ "Accept":"application/json" } };
    if (controller) options.signal = controller.signal;
    return fetch(url, options).then(function(res){
      settle();
      if (!res.ok){
        var err = new Error("http " + res.status);
        err.status = res.status;
        throw err;
      }
      return res.json();
    }, function(err){ settle(); throw err; });
  }
  function snsErrorMessage(err, stage, parsed){
    if (err && err.name === "AbortError")
      return t("errTimeout");
    if (err && err.shape)
      return t("errShape");
    if (err && err.status === 404 && stage === "lookup")
      return t("errNotFound", parsed.handle);
    if (err && (err.status === 401 || err.status === 403))
      return t("errNoLogin");
    if (err && err.status === 429)
      return t("errRate");
    if (err && err.status)
      return t("errHttp", err.status);
    return t("errConnect");
  }
  /* post ids grow with time; compare numeric ids by value
     (they can exceed Number's safe range), others as text */
  function compareIds(a, b){
    a = String(a); b = String(b);
    if (/^\d+$/.test(a) && /^\d+$/.test(b)){
      a = a.replace(/^0+(?=\d)/, ""); b = b.replace(/^0+(?=\d)/, "");
      if (a.length !== b.length) return a.length < b.length ? -1 : 1;
    }
    return a < b ? -1 : a > b ? 1 : 0;
  }
  function maxStatusId(statuses){
    var max = "";
    statuses.forEach(function(st){
      if (st && st.id != null && String(st.id) &&
          (!max || compareIds(st.id, max) > 0))
        max = String(st.id);
    });
    return max;
  }
  /* a one-time passphrase: 12 random characters from an
     alphabet without look-alikes (no 0/o, 1/l/i), grouped
     for copying — about 60 bits, so it cannot be guessed
     or found already sitting in a stranger's profile */
  function makePassphrase(){
    var alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
    var chars = "";
    while (chars.length < 12){
      var bytes = new Uint8Array(16);
      if (window.crypto && crypto.getRandomValues)
        crypto.getRandomValues(bytes);
      else
        for (var i = 0; i < bytes.length; i++)
          bytes[i] = Math.floor(Math.random() * 256);
      for (var j = 0; j < bytes.length && chars.length < 12; j++)
        if (bytes[j] < 248) /* 248 = 8 * 31, no modulo bias */
          chars += alphabet[bytes[j] % alphabet.length];
    }
    return "innerroom-" + chars.slice(0, 4) + "-" +
      chars.slice(4, 8) + "-" + chars.slice(8, 12);
  }
  /* show the passphrase for this handle. Asking again for
     the same handle keeps the same code, in case it is
     already pasted into the profile */
  function startChallenge(parsed){
    if (!snsChallenge ||
        snsChallenge.handle.toLowerCase() !==
          parsed.handle.toLowerCase())
      snsChallenge = { handle:parsed.handle, code:makePassphrase() };
    snsInput.value = snsChallenge.handle;
    setSnsStatus("");
    refreshSnsUi();
  }
  /* letters and digits only, so the check still passes if
     the profile wraps the code or the hyphens are dropped */
  function passNorm(s){
    return String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  }
  /* read the public profile (no token) and look for the
     passphrase in the display name, bio and profile
     fields. Found: the account is the visitor's own, so
     syncing starts at once and only the handle is saved.
     Not found: nothing is linked, and the same code stays
     up for another try */
  function verifyPassphrase(){
    if (!snsChallenge || snsBusy || snsVerifying) return;
    var parsed = parseHandle(snsChallenge.handle);
    if (!parsed) return;
    snsVerifying = true;
    refreshSnsUi();
    setSnsStatus(t("snsVerifyingStatus", parsed.handle));
    fetchJson("https://" + parsed.instance +
              "/api/v1/accounts/lookup?acct=" +
              encodeURIComponent(parsed.user))
    .then(function(account){
      if (!account || !account.id){
        var err = new Error("shape"); err.shape = true; throw err;
      }
      /* the profile that answered must be the account
         asked for, not some other one */
      var acct = String(account.acct || "").toLowerCase();
      if (acct !== parsed.user.toLowerCase() &&
          acct !== (parsed.user + "@" + parsed.instance).toLowerCase()){
        var nf = new Error("http 404"); nf.status = 404; throw nf;
      }
      var hay = passNorm(account.display_name) +
        passNorm(htmlToText(account.note));
      if (Array.isArray(account.fields))
        account.fields.forEach(function(f){
          if (f) hay += passNorm(htmlToText(f.name)) +
                         passNorm(htmlToText(f.value));
        });
      if (hay.indexOf(passNorm(snsChallenge.code)) < 0){
        setSnsStatus(t("snsPassNotFound"));
        return;
      }
      snsVerifiedPending = true;
      snsInput.value = parsed.handle;
      syncMastodon({ verified:true });
    })
    .catch(function(err){
      setSnsStatus(snsErrorMessage(err, "lookup", parsed));
    })
    .then(function(){
      snsVerifying = false;
      refreshSnsUi();
    });
  }
  var snsBusy = false;
  var snsCheckingHandle = "";
  function syncMastodon(opts){
    if (snsBusy) return;
    var auto = !!(opts && opts.auto);
    var parsed = parseHandle(auto ? snsAccount : snsInput.value);
    if (!parsed){
      if (!auto){
        setSnsStatus(t("snsBadHandle"));
        snsInput.focus();
      }
      return;
    }
    /* differential only for the already-linked account with
       a cursor; a new (or switched) account starts from its
       latest 40 */
    var sameAccount = !!snsAccount &&
      parsed.handle.toLowerCase() === snsAccount.toLowerCase();
    /* a new (or switched) account links only after the
       passphrase check — typing someone else's handle
       alone never imports their posts. The already-linked
       account, and the automatic sync on open, go straight
       through with no re-check */
    if (!auto && !(opts && opts.verified) && !sameAccount){
      startChallenge(parsed);
      return;
    }
    var sinceId = sameAccount ? snsLastId : "";
    /* one-time migration: a link from before unlisted
       posts were included may have a cursor already past
       unlisted posts that were skipped, so this sync also
       re-reads the latest 40 and lets dedupe fill the gap.
       A fresh link needs none of this — its first latest
       40 already includes unlisted posts. */
    var needsBackfill = sameAccount && !!sinceId && !snsUnlistedReady;
    var differentialMax = "";
    snsBusy = true;
    snsSyncBtn.disabled = true;
    snsUnlinkBtn.disabled = true;
    snsLeadAction.disabled = true;
    snsLeadAction.textContent = t("importing");
    snsCheckingHandle = parsed.handle;
    snsSyncBtn.textContent = t("importing");
    setSnsStatus(t("checking", parsed.handle));
    var stage = "lookup";
    var base = "https://" + parsed.instance;
    fetchJson(base + "/api/v1/accounts/lookup?acct=" +
              encodeURIComponent(parsed.user))
    .then(function(account){
      if (!account || !account.id){
        var err = new Error("shape"); err.shape = true; throw err;
      }
      stage = "statuses";
      var collected = [], cursor = sinceId;
      /* min_id returns the posts immediately newer than the
         cursor, so paging forward from each batch's newest
         id walks through a burst of more than 40 with no
         gap (since_id would jump straight to the newest 40
         and skip the middle). The page cap only pauses the
         walk: the cursor saved below stops at the newest
         fetched post, so the next sync resumes from there. */
      function fetchPage(){
        var url = base + "/api/v1/accounts/" +
          encodeURIComponent(account.id) +
          "/statuses?limit=40&exclude_replies=true&exclude_reblogs=true";
        if (cursor) url += "&min_id=" + encodeURIComponent(cursor);
        return fetchJson(url).then(function(batch){
          if (!Array.isArray(batch)){
            var err = new Error("shape"); err.shape = true; throw err;
          }
          collected = collected.concat(batch);
          if (!sinceId || batch.length < 40 ||
              collected.length >= 2000) return collected;
          var next = maxStatusId(batch);
          if (!next || compareIds(next, cursor) <= 0) return collected;
          cursor = next;
          return fetchPage();
        });
      }
      return fetchPage().then(function(){
        /* the cursor may only advance over this contiguous
           differential walk — never over the backfill batch
           below, which could jump a capped walk's gap */
        differentialMax = maxStatusId(collected);
        if (!needsBackfill) return collected;
        var url = base + "/api/v1/accounts/" +
          encodeURIComponent(account.id) +
          "/statuses?limit=40&exclude_replies=true&exclude_reblogs=true";
        return fetchJson(url).then(function(batch){
          if (!Array.isArray(batch)){
            var err = new Error("shape"); err.shape = true; throw err;
          }
          var seenIds = {};
          collected.forEach(function(st){
            if (st && st.id != null) seenIds[String(st.id)] = true;
          });
          batch.forEach(function(st){
            if (st && st.id != null && seenIds[String(st.id)]) return;
            if (st && st.id != null) seenIds[String(st.id)] = true;
            collected.push(st);
          });
          return collected;
        });
      });
    })
    .then(function(statuses){
      memos = dedupeMemos(memos);
      var seenKeys = {};
      memos.forEach(function(m){ seenKeys[memoKey(m)] = true; });
      var added = 0, duplicates = 0, excluded = 0;
      statuses.forEach(function(st){
        /* boosts and replies are already excluded by the
           request; checked again here, along with the
           visibility, so only public and unlisted
           (「ひかえめ」) posts land — private and direct
           posts stay out */
        if (!st || st.reblog || st.in_reply_to_id ||
            (st.visibility !== "public" &&
             st.visibility !== "unlisted")){ excluded++; return; }
        var text = htmlToText(st.content);
        var spoiler = String(st.spoiler_text || "").trim();
        if (spoiler) text = text ? spoiler + "\n" + text : spoiler;
        var date = typeof st.created_at === "string" ? st.created_at : "";
        if (!text || !date || isNaN(Date.parse(date))){ excluded++; return; }
        var key = memoKey({ date:date, text:text });
        /* recorded even when the post is already in the
           room, so an older import gains its colour the
           next time a sync meets it */
        recordMemoOrigin({ date:date, text:text }, "mastodon");
        if (seenKeys[key]){ duplicates++; return; }
        seenKeys[key] = true;
        memos.push({ date:date, text:text, kind:detectKind(text) });
        added++;
      });
      memos.sort(function(a,b){
        return String(a.date) < String(b.date) ? -1 :
               String(a.date) > String(b.date) ? 1 : 0;
      });
      var savedOk = save();
      saveMemoOrigins();
      /* remember the account only once a sync has actually
         worked, so a typo never becomes the linked account.
         The cursor advances to the newest fetched post —
         excluded posts included, so they are not refetched
         forever — but only once the memos are saved (or
         there was nothing new to save); if saving failed,
         the old cursor stays and the next sync refetches
         the same posts instead of skipping past them */
      /* with a backfill batch merged in, only the
         differential walk's newest post may move the
         cursor (see differentialMax above) */
      var fetchedMax = needsBackfill
        ? differentialMax : maxStatusId(statuses);
      var newLastId = sinceId;
      if (fetchedMax && (!sinceId || compareIds(fetchedMax, sinceId) > 0))
        newLastId = fetchedMax;
      snsAccount = parsed.handle;
      snsLastId = (savedOk || (added === 0 && duplicates === 0))
        ? newLastId : sinceId;
      /* unlisted coverage is settled once this sync's
         posts are saved (or there was nothing new to
         save); if saving failed with new posts in hand,
         the flag stays unset so the next sync re-reads
         the latest 40 instead of skipping past them */
      snsUnlistedReady = (sameAccount && snsUnlistedReady) ||
        savedOk || added === 0;
      try{
        localStorage.setItem(SNS_KEY,
          JSON.stringify({ handle:snsAccount, lastId:snsLastId,
                           unlisted:snsUnlistedReady }));
      }catch(e){}
      snsInput.value = snsAccount;
      renderRoom();
      var msg = t("snsResult", {
        isNew: !!(sinceId && !needsBackfill),
        checked: statuses.length, added: added,
        duplicates: duplicates, excluded: excluded,
        sinceId: sinceId, total: memos.length
      });
      if (snsVerifiedPending){
        /* the passphrase has done its job — it can come
           off the profile now, and the check closes */
        msg = t("snsVerifiedNote") + msg;
        snsVerifiedPending = false;
        snsChallenge = null;
      }
      if (!savedOk) msg += t("saveFailNote");
      setSnsStatus(msg);
      if (added) showToast(t("importedToast", added));
    })
    .catch(function(err){
      /* an automatic sync on open fails quietly: no toast,
         the room is already drawn and untouched — the
         reason only waits inside the SNS box */
      setSnsStatus(snsErrorMessage(err, stage, parsed));
    })
    .then(function(){
      snsBusy = false;
      snsSyncBtn.disabled = false;
      snsUnlinkBtn.disabled = false;
      snsLeadAction.disabled = false;
      refreshSnsUi();
    });
  }
  snsSyncBtn.addEventListener("click", function(){ syncMastodon(); });
  snsVerifyBtn.addEventListener("click", verifyPassphrase);
  snsCancelBtn.addEventListener("click", function(){
    snsChallenge = null; snsVerifiedPending = false;
    setSnsStatus("");
    refreshSnsUi();
    snsInput.focus();
  });
  snsPassEl.addEventListener("click", function(){ snsPassEl.select(); });
  snsPassCopy.addEventListener("click", function(){
    if (!snsPassEl.value) return;
    function fallback(){
      snsPassEl.focus(); snsPassEl.select();
      setSnsStatus(t("snsPassSelectHint"));
    }
    if (navigator.clipboard && navigator.clipboard.writeText)
      navigator.clipboard.writeText(snsPassEl.value).then(
        function(){ setSnsStatus(t("copied")); }, fallback);
    else fallback();
  });
  snsUnlinkBtn.addEventListener("click", function(){
    snsAccount = ""; snsLastId = ""; snsUnlistedReady = false;
    snsChallenge = null; snsVerifiedPending = false;
    try{ localStorage.removeItem(SNS_KEY); }catch(e){}
    snsInput.value = "";
    refreshSnsUi();
    setSnsStatus(t("unlinked"));
  });
  /* the two menu sections never open at once; the
     picture guide nested inside SNS is not one of them */
  Array.prototype.forEach.call(
    document.querySelectorAll(".menu-panel>details"), function(d){
      d.addEventListener("toggle", function(){
        if (!d.open) return;
        Array.prototype.forEach.call(
          document.querySelectorAll(".menu-panel>details"), function(other){
            if (other !== d) other.open = false;
          });
      });
    });

  var clearBtn = document.getElementById("clearBtn");
  var clearArmed = false, clearTimer = null;
  clearBtn.addEventListener("click", function(){
    if (!clearArmed){
      clearArmed = true;
      clearBtn.textContent = t("clearConfirm");
      setStatus(t("clearWarning"));
      clearTimer = setTimeout(function(){
        clearArmed = false; clearBtn.textContent = t("clearRoom");
      }, 4000);
      return;
    }
    clearTimeout(clearTimer);
    clearArmed = false;
    clearBtn.textContent = t("clearRoom");
    memos = []; itemPos = {};
    clearMemoOrigins();
    /* the SNS link and its cursor stay, so the next open
       does not resurrect the cleared posts */
    save(true); /* the one explicit way to empty the room */
    saveItemPos(true);
    renderRoom();
    setStatus(t("cleared"));
  });

  fitRoom(memos.length, true);
  renderRoom();
  /* linked account: differential sync on open, after the
     room is drawn — it only ever adds newer posts */
  if (snsAccount) syncMastodon({ auto:true });
  /* the corner plant becomes a tree on Dec 1 and back on
     Dec 26 even if the page stays open across midnight */
  (function scheduleMidnight(){
    var now = new Date();
    var next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 5);
    setTimeout(function(){ renderRoom(); scheduleMidnight(); }, next - now);
  })();
  /* the sky outside follows the clock while the page stays
     open — dawn, day, dusk and night melt into each other
     a half-minute step at a time, recoloured in place so
     nothing else in the room moves (see refreshSky) */
  setInterval(refreshSky, 30000);
  document.addEventListener("visibilitychange", function(){
    if (!document.hidden) refreshSky();
  });
  var resizeTimer = null;
  window.addEventListener("resize", function(){
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function(){ fitRoom(memos.length, true); renderRoom(); }, 150);
  });
})();
