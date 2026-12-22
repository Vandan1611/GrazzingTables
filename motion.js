/* ==================================================================
   MOTION — platters fill in the menu, then settle on the risers
   Plain JavaScript, no libraries. Styles are in motion.css.
   Mobile first: the same story on every screen, desktop scales up.

   1. MENU: each dish tile shows an empty platter (3/4 view). As you
      scroll, its pieces drop in one by one, row by row (back row first).
   2. FOOTER: filled platters fly in from the sides and settle onto
      the tiered risers. Then your final display photo fades in.

   Scroll position drives everything, so scrolling back up plays it
   in reverse.

   CONTENTS
    1. CONFIG       <- dishes, piece counts, risers, timing
    2. Helpers
    3. Images       (real photo if it exists, SVG placeholder if not)
    4. Platters     (builds one platter with its pieces)
    5. Build        (menu tiles and footer platters)
    6. Measure      (where everything is on this screen size)
    7. Render       (runs on scroll, inside requestAnimationFrame)
    8. Start
   ================================================================== */
(function () {
  'use strict';


  /* ----------------------------------------------------------------
     1. CONFIG — every setting lives here
     ---------------------------------------------------------------- */
  var CONFIG = {

    // Pieces on one platter, and how many rows they sit in.
    // Change it for every dish here, or for one dish below.
    pieces: 9,
    rows: 3,

    // Per-dish settings. The name matches data-dish in index.html and
    // the photo file: images/motion/piece-<name>.png
    // Example: 'lassi': { pieces: 6, rows: 2 }
    dishes: {
      'vada-pav': {}, 'dabeli': {}, 'puff': {}, 'veggie-puff': {},
      'manchurian': {}, 'noodles': {}, 'pasta': {},
      'gulab-jamun': {}, 'cupcake': {},
      'lassi': {}, 'chaas': {}
    },

    // When a menu platter fills: it starts when the top of the platter
    // reaches 90% down the screen and is full when it reaches 35%.
    fill: { from: 0.9, to: 0.35 },
    pieceShare: 0.3, // how much of the fill each piece takes (rest = gap between drops)

    // The footer display (portrait 4:5): three risers, top to bottom.
    //   y:        where the platters sit, as a share of the display height
    //   from, to: the width of that riser, as shares of the display width
    //   dishes:   which platters sit on it, left to right
    // These match the placeholder risers. When your real risers or
    // final photo are in place, nudge y/from/to so the platters line up.
    display: {
      platterWidth: 0.3, // one platter, as a share of the display width
      risers: [
        { y: 0.30, from: 0.30, to: 0.70, dishes: ['gulab-jamun'] },
        { y: 0.56, from: 0.14, to: 0.86, dishes: ['vada-pav', 'dabeli'] },
        { y: 0.83, from: 0.04, to: 0.96, dishes: ['manchurian', 'noodles', 'cupcake'] }
      ],

      // A neat garland along the front edge of every riser, filling the gap
      // between the levels: leaves lie flat along the edge, pointing out from
      // the middle, with a flower at every other gap. Made automatically:
      //   spacing:     gap between leaves (share of the display width); smaller = fuller
      //   drop:        how far below the riser edge it sits (share of the display height)
      //   leafSize / flowerSize: width, as a share of the display width
      //   flowerEvery: a flower at every Nth gap (1 = every gap)
      //   leaf / flower: file names, images/motion/decor-<name>.png
      // Set garland: null to turn it off.
      garland: {
        spacing: 0.085, drop: 0.025,
        leafSize: 0.11, flowerSize: 0.06, flowerEvery: 2,
        leaf: 'leaf', flower: 'flower'
      },

      // Extra flowers or leaves placed by hand, if you want any. Each one:
      //   { type: 'flower', x: 0.5, y: 0.3, size: 0.07, turn: 0, flip: false, front: true }
      //   type: file name (decor-<type>.png); x, y: centre (shares of the display);
      //   size: share of the display width; turn: degrees; flip: mirror it;
      //   front: true = in front of the platters, false = behind them
      decor: []
    },

    // Footer landing: starts when the footer top enters the screen and
    // ends when the whole display is on screen.
    land: { from: { el: '#site-footer', at: 1 }, to: 'display' },
    landShare: 0.5,

    // Fly-in style: '3d-tilt' (tilted, slightly larger, long shadow while
    // flying) or 'flat' (no tilt, same size, only the shadow moves).
    flyStyle: '3d-tilt',

    // images/motion/table-final.jpg fades in once every platter has
    // settled. hideObjects: true also fades the platters out, so only
    // your real photo shows.
    finalPhoto: { hideObjects: true },

    // File locations
    folder: 'images/motion/',
    placeholderFolder: 'images/motion/placeholders/'
  };


  /* ----------------------------------------------------------------
     2. HELPERS
     ---------------------------------------------------------------- */
  var layer = document.getElementById('motion-layer');
  var display = document.getElementById('footer-display');
  if (!layer || !display) { return; }

  var reduceQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function isReduced() { return !!(reduceQuery && reduceQuery.matches); }

  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOutCubic(t) { var u = 1 - t; return 1 - u * u * u; }
  function progress(p, win) {
    if (win[1] <= win[0]) { return p >= win[1] ? 1 : 0; }
    return clamp01((p - win[0]) / (win[1] - win[0]));
  }
  function staggered(win, i, n, share) {
    var span = win[1] - win[0];
    var d = n > 1 ? span * share : span;
    var s = win[0] + (n > 1 ? (span - d) * i / (n - 1) : 0);
    return [s, s + d];
  }
  function seeded(i) { var x = Math.sin(i * 12.9898 + 4.1414) * 43758.5453; return x - Math.floor(x); }
  function f2(n) { return Math.round(n * 100) / 100; }

  function dishSettings(name) {
    var own = CONFIG.dishes[name] || {};
    return {
      pieces: own.pieces || CONFIG.pieces,
      rows: own.rows || CONFIG.rows
    };
  }


  /* ----------------------------------------------------------------
     3. IMAGES — use the real file if it exists, else the placeholder
     ---------------------------------------------------------------- */
  var imageCache = {};

  function resolveImage(real, placeholder) {
    if (!imageCache[real]) {
      imageCache[real] = new Promise(function (resolve) {
        var probe = new Image();
        probe.onload = function () { resolve(real); };
        probe.onerror = function () { resolve(placeholder); };
        probe.src = real;
      });
    }
    return imageCache[real];
  }

  function setImage(img, real, placeholder) {
    resolveImage(real, placeholder).then(function (src) { img.src = src; });
  }

  var platterFiles = [CONFIG.folder + 'platter.png', CONFIG.placeholderFolder + 'platter.svg'];
  // Garland for every riser, then any hand-placed decor
  function decorList() {
    var list = [];
    var g = CONFIG.display.garland;
    if (g) {
      // The placeholder sprig grows up and to the right at about 26 degrees;
      // turning it 30 degrees lays it flat with a slight droop.
      var LAY_FLAT = 30;
      CONFIG.display.risers.forEach(function (r) {
        var span = r.to - r.from;
        var n = Math.max(2, Math.round(span / g.spacing) + 1);
        var step = span / (n - 1);
        var middle = (n - 2) / 2;
        for (var i = 0; i < n; i++) {
          var x = r.from + step * i;
          var left = x < 0.5 - 1e-6;
          list.push({ type: g.leaf, x: x, y: r.y + g.drop, size: g.leafSize,
            turn: left ? -LAY_FLAT : LAY_FLAT, flip: left, front: false });
          if (i < n - 1 && Math.round(Math.abs(i - middle)) % g.flowerEvery === 0) {
            list.push({ type: g.flower, x: x + step / 2, y: r.y + g.drop * 1.4,
              size: g.flowerSize, turn: 0, front: true });
          }
        }
      });
    }
    return list.concat(CONFIG.display.decor || []);
  }

  function decorFiles(type) {
    return [CONFIG.folder + 'decor-' + type + '.png', CONFIG.placeholderFolder + 'decor-' + type + '.svg'];
  }
  function pieceFiles(name) {
    return [CONFIG.folder + 'piece-' + name + '.png', CONFIG.placeholderFolder + 'piece-' + name + '.svg'];
  }

  // Pieces are below the first screen: load them once the page has
  // loaded, or on the first scroll, whichever comes first.
  var waiting = [];
  var started = false;
  function loadPiece(img, name) {
    var files = pieceFiles(name);
    if (started) { setImage(img, files[0], files[1]); } else { waiting.push([img, files]); }
  }
  function startPieces() {
    if (started) { return; }
    started = true;
    waiting.forEach(function (job) { setImage(job[0], job[1][0], job[1][1]); });
    waiting = [];
  }


  /* ----------------------------------------------------------------
     4. PLATTERS — one platter box (3:2) with its pieces in rows.
     The platter is seen at a 3/4 angle, so back rows sit higher, a
     little closer together and slightly smaller than front rows.
     Positions are percentages, so a platter works at any size.
     ---------------------------------------------------------------- */
  // Piece size: share of the platter width one front-row piece takes, and
  // how much neighbouring pieces may overlap (1 = just touching).
  var PIECE_MAX = 30;
  var PIECE_OVERLAP = 1.25;
  // Rows, back and front. base = where the pieces stand (% of platter height).
  // half = how far the outer pieces sit from the centre (% of platter width):
  // smaller = more empty rim on the sides. Keep half + PIECE_MAX / 2 under
  // about 38 (front) so the pieces stay inside the platter.
  var ROW_BACK = { base: 50, half: 20, scale: 0.84 };
  var ROW_FRONT = { base: 77, half: 24, scale: 1 };

  function pieceSlots(count, rows) {
    var slots = [];
    var perRow = Math.ceil(count / rows);
    var left = count;
    for (var r = 0; r < rows && left > 0; r++) {
      var inRow = Math.min(perRow, left);
      left -= inRow;
      var t = rows > 1 ? r / (rows - 1) : 1;
      var base = lerp(ROW_BACK.base, ROW_FRONT.base, t);
      var half = lerp(ROW_BACK.half, ROW_FRONT.half, t);
      var spacing = perRow > 1 ? (2 * half) / (perRow - 1) : 30;
      var width = Math.min(PIECE_MAX * lerp(ROW_BACK.scale, ROW_FRONT.scale, t), spacing * PIECE_OVERLAP);
      for (var c = 0; c < inRow; c++) {
        slots.push({
          x: 50 + (c - (inRow - 1) / 2) * spacing,
          // the piece's base sits on the row line; its box centre is a bit higher
          y: base - 0.36 * width * 1.5,
          width: width
        });
      }
    }
    return slots;
  }

  // Fills `box` (a .platter element) with the platter and its pieces.
  // filled: true = pieces already in place (no drop animation).
  function buildPlatter(box, name, filled) {
    box.textContent = '';
    box.classList.add('is-built');
    if (filled) { box.classList.add('platter--static'); }

    var base = document.createElement('img');
    base.className = 'platter__base';
    base.alt = '';
    base.decoding = 'async';
    setImage(base, platterFiles[0], platterFiles[1]);
    box.appendChild(base);

    var s = dishSettings(name);
    return pieceSlots(s.pieces, s.rows).map(function (slot) {
      var img = document.createElement('img');
      img.className = 'platter__piece';
      img.alt = '';
      img.decoding = 'async';
      img.style.left = f2(slot.x) + '%';
      img.style.top = f2(slot.y) + '%';
      img.style.width = f2(slot.width) + '%';
      if (!filled) { img.style.opacity = '0'; }
      loadPiece(img, name);
      box.appendChild(img);
      return img;
    });
  }


  /* ----------------------------------------------------------------
     5. BUILD — menu tiles and the footer platters
     ---------------------------------------------------------------- */
  var tiles = [];     // menu platters that fill on scroll
  var flyers = [];    // footer platters that fly onto the risers
  var decors = [];    // flowers and leaves on the risers

  function makeDecorImg(item, className) {
    var img = document.createElement('img');
    img.className = className;
    img.alt = '';
    img.decoding = 'async';
    var files = decorFiles(item.type);
    setImage(img, files[0], files[1]);
    return img;
  }

  // Every platter on the display, with its spot (shares of the display)
  function displaySpots() {
    var spots = [];
    var w = CONFIG.display.platterWidth;
    CONFIG.display.risers.forEach(function (riser, level) {
      var n = riser.dishes.length;
      var span = riser.to - riser.from;
      var width = Math.min(w, (span / n) * 0.95);
      riser.dishes.forEach(function (name, i) {
        spots.push({ name: name, level: level, x: riser.from + (i + 0.5) * span / n, y: riser.y, width: width });
      });
    });
    return spots;
  }

  function buildMenu(filled) {
    tiles = [];
    document.querySelectorAll('.menu-item[data-dish] .platter').forEach(function (box) {
      var name = box.parentNode.getAttribute('data-dish');
      box.classList.remove('platter--static');
      var pieces = buildPlatter(box, name, filled);
      if (!filled) { tiles.push({ box: box, pieces: pieces, top: 0, last: -1 }); }
    });
  }

  function buildFlyers() {
    layer.textContent = '';
    flyers = [];
    displaySpots().forEach(function (spot, i) {
      var el = document.createElement('div');
      el.className = 'm-obj';
      var shadow = document.createElement('div');
      shadow.className = 'm-obj__shadow';
      var body = document.createElement('div');
      body.className = 'm-obj__body';
      var box = document.createElement('div');
      box.className = 'platter';
      body.appendChild(box);
      el.appendChild(shadow);
      el.appendChild(body);
      buildPlatter(box, spot.name, true);
      flyers.push({
        spot: spot, el: el, shadow: shadow, body: body,
        fromLeft: i % 2 === 0,
        tiltX: 14 + seeded(i) * 10,
        tiltY: (i % 2 === 0 ? 1 : -1) * (12 + seeded(i + 3) * 10)
      });
    });
    decors = decorList().map(function (item, i) {
      return { item: item, el: makeDecorImg(item, 'm-decor') };
    });
    // Leaves behind, then platters (upper risers first, so lower ones are
    // drawn in front), then flowers in front
    decors.forEach(function (d) { if (!d.item.front) { layer.appendChild(d.el); } });
    flyers.forEach(function (f) { layer.appendChild(f.el); });
    decors.forEach(function (d) { if (d.item.front) { layer.appendChild(d.el); } });
  }

  function addStaticDecor(holder, front) {
    decorList().forEach(function (item) {
      if (!!item.front !== front) { return; }
      var img = makeDecorImg(item, 'footer-display__decor');
      img.style.width = (item.size * 100) + '%';
      img.style.left = (item.x * 100) + '%';
      img.style.top = (item.y * 100) + '%';
      img.style.transform = 'translate(-50%, -50%) rotate(' + (item.turn || 0) + 'deg)' + (item.flip ? ' scaleX(-1)' : '');
      holder.appendChild(img);
    });
  }

  // Reduced motion: platters placed straight onto the risers
  function buildStaticDisplay() {
    var holder = document.createElement('div');
    holder.className = 'footer-display__platters';
    addStaticDecor(holder, false);
    displaySpots().forEach(function (spot) {
      var box = document.createElement('div');
      box.className = 'platter';
      // platter height = 2/3 of its width; display height = 5/4 of its width
      var heightShare = spot.width * (2 / 3) * (4 / 5);
      box.style.width = (spot.width * 100) + '%';
      box.style.left = (spot.x * 100) + '%';
      box.style.top = ((spot.y - 0.89 * heightShare) * 100) + '%';
      buildPlatter(box, spot.name, true);
      holder.appendChild(box);
    });
    addStaticDecor(holder, true);
    display.insertBefore(holder, document.getElementById('footer-display-final'));
  }


  /* ----------------------------------------------------------------
     6. MEASURE — runs on load, resize, image/font load and page-height
     changes. Never during scrolling (no layout reads while animating).
     ---------------------------------------------------------------- */
  var view = { w: 0, h: 0, scrollMax: 0 };
  var landEnd = 1;

  function anchorProgress(a, box) {
    if (typeof a === 'number') { return clamp01(a); }
    if (a === 'display') {
      return view.scrollMax ? clamp01((box.y + box.h + 24 - view.h) / view.scrollMax) : 1;
    }
    var selector = typeof a === 'string' ? a : a && a.el;
    var at = a && typeof a === 'object' && typeof a.at === 'number' ? a.at : 0.7;
    var el = selector && document.querySelector(selector);
    if (!el || !view.scrollMax) { return 0; }
    return clamp01((el.getBoundingClientRect().top + window.scrollY - view.h * at) / view.scrollMax);
  }

  function measure() {
    var doc = document.documentElement;
    var scrollY = window.scrollY;
    view.w = doc.clientWidth;
    view.h = window.innerHeight;
    view.scrollMax = Math.max(0, doc.scrollHeight - view.h);

    tiles.forEach(function (t) {
      t.top = t.box.getBoundingClientRect().top + scrollY;
      t.last = -1; // force a redraw
    });

    var r = display.getBoundingClientRect();
    var box = { x: r.left, y: r.top + scrollY, w: r.width, h: r.height };

    var win = [anchorProgress(CONFIG.land.from, box), anchorProgress(CONFIG.land.to, box)];
    if (win[1] <= win[0]) { win[1] = Math.min(1, win[0] + 0.02); }
    landEnd = win[1];

    // Settle the lowest riser first, so the display builds upward
    var order = flyers.slice().sort(function (a, b) { return b.spot.level - a.spot.level || a.spot.x - b.spot.x; });
    order.forEach(function (f, i) {
      var w = f.spot.width * box.w;
      var h = w * 2 / 3;
      f.w = w;
      f.h = h;
      f.el.style.width = f2(w) + 'px';
      f.el.style.height = f2(h) + 'px';
      // front edge of the platter on the riser line
      f.target = { x: box.x + f.spot.x * box.w, y: box.y + f.spot.y * box.h - 0.39 * h };
      f.start = { x: f.fromLeft ? -w * 0.7 : view.w + w * 0.7, y: view.h * 0.45 };
      f.win = staggered(win, i, order.length, CONFIG.landShare);
    });

    // Decorations appear over the last part of the landing
    var decorWin = [lerp(win[0], win[1], 0.6), win[1]];
    decors.forEach(function (d, i) {
      d.w = d.item.size * box.w;
      d.el.style.width = f2(d.w) + 'px';
      d.target = { x: box.x + d.item.x * box.w, y: box.y + d.item.y * box.h };
      d.win = staggered(decorWin, i, decors.length, 0.45);
    });
  }


  /* ----------------------------------------------------------------
     7. RENDER — a pure function of the scroll position.
     Only transform and opacity change.
     ---------------------------------------------------------------- */
  var frame = 0;
  var lastComplete = null;
  // One-way: the furthest the page has been scrolled this visit. Pieces that
  // have dropped in and platters that have landed stay put when scrolling
  // back up; only a reload starts the animation again.
  var furthest = 0;
  var finalPhoto = document.getElementById('footer-display-final');

  function renderTile(t, scrollY) {
    var range = view.h * (CONFIG.fill.from - CONFIG.fill.to);
    var p = Math.max(clamp01((view.h * CONFIG.fill.from - (t.top - scrollY)) / range), t.furthest || 0);
    t.furthest = p;
    if (p === t.last) { return; } // nothing changed for this platter
    t.last = p;
    var n = t.pieces.length;
    for (var i = 0; i < n; i++) {
      var d = easeOutCubic(progress(p, staggered([0, 1], i, n, CONFIG.pieceShare)));
      var img = t.pieces[i];
      // drops from about one and a half piece-heights above its spot
      img.style.transform = 'translate(-50%,' + f2(-50 - (1 - d) * 150) + '%) scale(' + f2(1 + 0.15 * (1 - d)) + ')';
      img.style.opacity = f2(clamp01(d * 3));
    }
  }

  function render() {
    frame = 0;
    var scrollY = window.scrollY;
    var p = Math.max(view.scrollMax > 0 ? clamp01(scrollY / view.scrollMax) : 1, furthest);
    furthest = p;
    var tilt = CONFIG.flyStyle !== 'flat';

    for (var i = 0; i < tiles.length; i++) { renderTile(tiles[i], scrollY); }

    for (var j = 0; j < flyers.length; j++) {
      var f = flyers[j];
      if (!f.target) { continue; }
      var l = easeOutCubic(progress(p, f.win));
      if (l <= 0) { f.el.style.opacity = '0'; continue; }
      var lift = Math.sin(Math.PI * l);
      var air = 1 - l;
      var x = lerp(f.start.x, f.target.x, l);
      var y = lerp(f.start.y, f.target.y - scrollY, l) - lift * 40;
      var scale = tilt ? 1 + 0.12 * air : 1;
      var amount = 0.6 * air + 0.4 * lift;
      f.el.style.opacity = f2(clamp01(l * 4));
      f.el.style.transform = 'translate3d(' + f2(x - f.w / 2) + 'px,' + f2(y - f.h / 2) + 'px,0) scale(' + Math.round(scale * 1000) / 1000 + ')';
      f.body.style.transform = tilt
        ? 'rotateX(' + f2(f.tiltX * amount) + 'deg) rotateY(' + f2(f.tiltY * amount) + 'deg)'
        : 'none';
      // Shadow: long and soft while flying, short and tight once settled
      f.shadow.style.transform = 'translate3d(' + f2(f.w * 0.08 * air) + 'px,' + f2(f.h * (0.02 + 0.3 * air)) + 'px,0) scale(' + f2(0.95 + 0.12 * air) + ')';
      f.shadow.style.opacity = f2(0.9 - 0.5 * air);
    }

    for (var k = 0; k < decors.length; k++) {
      var dc = decors[k];
      if (!dc.target) { continue; }
      var e = easeOutCubic(progress(p, dc.win));
      if (e <= 0) { dc.el.style.opacity = '0'; continue; }
      // drops in from a little above
      dc.el.style.opacity = f2(clamp01(e * 2));
      dc.el.style.transform = 'translate3d(' + f2(dc.target.x - dc.w / 2) + 'px,' + f2(dc.target.y - scrollY - dc.w / 2 - (1 - e) * dc.w * 0.8) + 'px,0) rotate(' + f2(dc.item.turn || 0) + 'deg) scale(' + f2(0.7 + 0.3 * e) + ')' + (dc.item.flip ? ' scaleX(-1)' : '');
    }

    // Every platter has settled: show the real display photo, if any
    var complete = p >= landEnd - 0.0005;
    if (complete !== lastComplete) {
      lastComplete = complete;
      display.classList.toggle('is-complete', complete);
      var photoReady = finalPhoto && finalPhoto.isConnected && finalPhoto.complete && finalPhoto.naturalWidth > 0;
      layer.classList.toggle('is-photo-shown', complete && !!CONFIG.finalPhoto.hideObjects && !!photoReady);
    }
  }

  function schedule() {
    if (!frame) { frame = window.requestAnimationFrame(render); }
  }


  /* ----------------------------------------------------------------
     8. START
     ---------------------------------------------------------------- */
  var mode = '';

  function setup() {
    var next = isReduced() ? 'still' : 'moving';
    if (next === mode) { return; }
    mode = next;
    lastComplete = null;
    var old = display.querySelector('.footer-display__platters');
    if (old) { old.remove(); }
    if (mode === 'still') {
      // No flying: filled platters in the menu, finished display in the footer
      layer.textContent = '';
      flyers = [];
      decors = [];
      buildMenu(true);
      buildStaticDisplay();
      display.classList.add('is-complete');
      layer.classList.remove('is-photo-shown');
    } else {
      display.classList.remove('is-complete');
      buildMenu(false);
      buildFlyers();
    }
  }

  var queued = false;
  function refresh() {
    if (queued) { return; }
    queued = true;
    window.requestAnimationFrame(function () {
      queued = false;
      setup();
      if (mode === 'still') { return; }
      measure();
      render();
    });
  }

  setup();
  if (mode === 'moving') { measure(); render(); }

  window.addEventListener('scroll', function () {
    startPieces();
    if (mode === 'moving') { schedule(); }
  }, { passive: true });
  window.addEventListener('resize', refresh, { passive: true });
  window.addEventListener('load', function () { startPieces(); refresh(); });
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(refresh); }
  if ('ResizeObserver' in window) { new ResizeObserver(refresh).observe(document.body); }
  Array.prototype.forEach.call(document.images, function (img) {
    if (!img.complete) { img.addEventListener('load', refresh); }
  });
  if (finalPhoto) { finalPhoto.addEventListener('load', function () { lastComplete = null; schedule(); }); }
  if (reduceQuery) {
    if (reduceQuery.addEventListener) { reduceQuery.addEventListener('change', refresh); }
    else if (reduceQuery.addListener) { reduceQuery.addListener(refresh); }
  }

  // Console handle: SiteMotion.config, SiteMotion.refresh()
  window.SiteMotion = {
    config: CONFIG,
    refresh: function () { mode = ''; refresh(); }
  };
})();
