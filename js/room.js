"use strict";
/* 壁、床の線、空と窓 */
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
     today's real weather for the chosen region (see
     weatherTodaySky in js/weather.js) when it could be
     fetched — rain, snow in any season, cloud, partly
     cloud, clear — and otherwise the sky the room has
     always had, picked from the date, with winter
     precipitation as snow. Cloud and precipitation grey
     the palette toward overcast, hide the stars and dim
     the sun or moon behind the cloud rather than erasing
     it; a clear day thins the drifting clouds out and a
     partly cloudy one greys the sky only a little, so
     the time-of-day sky, the clouds and the snow that
     were already there carry the weather instead of
     competing with it. Everything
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
    /* today's real weather at the hour nearest to now,
       when it was fetched for the chosen region; without
       it — a failed fetch, an older saved entry — the
       date-picked sky the room has always had */
    var real = typeof weatherTodaySky === "function"
      ? weatherTodaySky() : null;
    var kind, precipMm = null;
    if (real){
      kind = real.kind;
      precipMm = real.precip;
    } else {
      var r = hashStr(dateKey) % 9;
      var winter = month === 12 || month === 1 || month === 2;
      kind = r < 2 ? (winter ? "snow" : "rain")
        : r === 2 ? "cloudy" : "clear";
    }
    var precip = kind === "rain" || kind === "snow";
    var cloudy = kind === "cloudy";
    var partly = kind === "partly";
    var sky = skyByTime(now);
    if (precip || cloudy || partly){
      /* overcast greys the whole sky toward the weather's
         own tone — pale by day, deep by night — so a snowy
         dusk is a muted orange under dark grey, not a clear
         sunset with flakes pasted on; partly cloudy only
         greys it a little */
      var grey = mixHex("#b6c7d1", "#465873", sky.dark);
      var f = precip ? .5 : cloudy ? .38 : .12;
      sky.top = mixHex(sky.top, grey, f);
      sky.mid = mixHex(sky.mid, grey, f);
      sky.hor = mixHex(sky.hor, grey, f);
      if (precip || cloudy)
        sky.cloud = mixHex(sky.cloud,
                           mixHex("#eef3f4", "#5d6f8f", sky.dark), .55);
    }
    return { precip:precip, cloudy:cloudy, partly:partly,
             snowy:kind === "snow", kind:kind,
             real:!!real, precipMm:precipMm,
             /* how much of the drifting cloud, the stars
                and the sun/moon the weather lets through:
                a clear day thins the clouds right out, a
                partly cloudy one dims everything a
                little, cloud and precipitation take the
                stars away entirely, as before */
             cloudFactor:kind === "clear" && real ? .35
               : partly ? .75 : 1,
             starFactor:precip || cloudy ? 0
               : partly ? .55 : 1,
             sunDim:precip ? .55 : cloudy ? .7
               : partly ? .85 : 1,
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
    var dim = wx.sunDim;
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
  /* the weather kind the windows currently show, so
     refreshSky can tell when the hour has moved it on */
  var skyKindShown = null;
  function skyScene(wx, x, y, w, h, clipId, showSun, fix, side){
    skyKindShown = wx.kind + (wx.real ? ":real" : ":old");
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
    var starOp = wx.starFactor *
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
      ((1 - .35 * sky.dark) * wx.cloudFactor).toFixed(3) +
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
      /* flat drops and flakes, colour only, no outline:
         a slanted filled ellipse for rain, a white disc
         for snow. With real weather the amount sets how
         many fall; without it, the count is the one the
         room has always had */
      var pr = rng(hashStr(wx.dateKey + "precip" + x));
      var drops = wx.precipMm == null ? 18
        : Math.min(28, Math.max(10,
            10 + Math.round(wx.precipMm * 6)));
      for (var k=0;k<drops;k++){
        var px = x + 6 + pr()*(w-12), py = y + 8 + pr()*(h-30), d = f1(pr()*1.6);
        if (wx.snowy){
          out += '<circle class="flake" cx="' + f1(px) + '" cy="' + f1(py) + '" r="' + f1(1.8 + pr()*2) +
                 '" fill="#ffffff" opacity=".9" style="animation-delay:-' + d + 's"/>';
        } else {
          out += '<g class="drop" opacity=".8" style="animation-delay:-' + d + 's">' +
                 '<ellipse cx="' + f1(px) + '" cy="' + f1(py) +
                 '" rx="1.7" ry="6.5" fill="' +
                 mixHex("#9dbccb", "#c7d6e8", sky.dark) +
                 '" transform="rotate(16 ' + f1(px) + ' ' +
                 f1(py) + ')"/></g>';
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
    /* the hour nearest to now can move the weather on
       while the page stays open — rain starting, cloud
       clearing — and drops and flakes are drawn, not
       recoloured, so a change of kind redraws the room
       once, unless a drag is in progress, in which case
       the next half-minute step tries again */
    var kindKey = wx.kind + (wx.real ? ":real" : ":old");
    if (skyKindShown !== null && kindKey !== skyKindShown &&
        !document.querySelector(".dragging")){
      skyKindShown = kindKey;
      if (typeof renderRoom === "function"){ renderRoom(); return; }
    }
    skyKindShown = kindKey;
    var stops = [sky.top, sky.mid, mixHex(sky.mid, sky.hor, .65), sky.hor];
    WINDOWS.forEach(function(w){
      stops.forEach(function(c, i){
        var el = document.getElementById(w.clip + "Stop" + i);
        if (el) el.setAttribute("stop-color", c);
      });
      var stars = document.getElementById(w.clip + "Stars");
      if (stars) stars.setAttribute("opacity",
        (wx.starFactor *
          Math.min(1, Math.max(0, (sky.dark - .3) / .7))).toFixed(3));
      var clouds = document.getElementById(w.clip + "Clouds");
      if (clouds){
        clouds.setAttribute("opacity",
          ((1 - .35 * sky.dark) * wx.cloudFactor).toFixed(3));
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

