/* ==================================================================
   MOTION — "the table builds as you scroll"
   Plain JavaScript, no libraries. Styles are in motion.css.

   Small objects (cups, fillings, flowers) move across the page as
   the visitor scrolls and assemble into a finished table in the
   footer (#footer-table). Scroll position drives everything, so
   scrolling back up plays it in reverse.

   CONTENTS
    1. CONFIG       <- change the grid, items, flowers, timing here
    2. Helpers
    3. Images       (real photo if it exists, SVG placeholder if not)
    4. Build        (creates the objects)
    5. Measure      (where everything goes on this screen size)
    6. Render       (runs on scroll, inside requestAnimationFrame)
    7. Reduced motion: the finished table, standing still
    8. Start
   ================================================================== */
(function () {
  'use strict';


  /* ----------------------------------------------------------------
     1. CONFIG — every setting lives here
     ---------------------------------------------------------------- */
  var CONFIG = {

    // Table grid (rows x columns) on screens 600px and wider.
    grid: { rows: 4, cols: 4 },

    // Which item sits in each grid cell, row by row (top row first).
    // Names must exist in "items" below. Use '' for an empty cell.
    // If the grid is bigger than this list, the pattern repeats.
    layout: [
      ['vada-pav',    'dabeli',     'lassi',    'puff'],
      ['manchurian',  'gulab-jamun', 'noodles', 'veggie-puff'],
      ['pasta',       'cupcake',    'chaas',    'vada-pav'],
      ['dabeli',      'noodles',    'gulab-jamun', 'manchurian']
    ],

    // The items. By default each name uses these files:
    //   filled cup: images/motion/item-<name>.png  (e.g. item-vada-pav.png)
    //   empty cup:  images/motion/cup-empty.png (shared by all items)
    // To give one item its own empty cup or file, set
    //   { empty: 'images/motion/cup-tall.png', filled: 'images/motion/my-file.png' }
    // Names: lowercase, words joined with "-" (they become file names).
    items: {
      // Savory
      'vada-pav': {}, 'dabeli': {}, 'puff': {}, 'veggie-puff': {},
      'manchurian': {}, 'noodles': {}, 'pasta': {},
      // Desserts
      'gulab-jamun': {}, 'cupcake': {},
      // Beverages
      'lassi': {}, 'chaas': {}
    },

    // Flowers and other decor: images/motion/decor-<name>.png
    decorTypes: {
      flower: {}
    },

    // Where the decor sits on the table, in grid units.
    // row 0.5, col 0.5 = the point between the first four cups.
    decor: [
      { type: 'flower', row: 0.5, col: 0.5 },
      { type: 'flower', row: 0.5, col: 2.5 },
      { type: 'flower', row: 1.5, col: 1.5 },
      { type: 'flower', row: 2.5, col: 0.5 },
      { type: 'flower', row: 2.5, col: 2.5 }
    ],

    // Phones (narrower than 600px): fewer, smaller objects.
    phone: {
      maxWidth: 599,
      grid: { rows: 3, cols: 3 },
      layout: [
        ['vada-pav',   'dabeli',      'lassi'],
        ['manchurian', 'gulab-jamun', 'noodles'],
        ['pasta',      'cupcake',     'chaas']
      ],
      decor: [
        { type: 'flower', row: 0.5, col: 0.5 },
        { type: 'flower', row: 0.5, col: 1.5 },
        { type: 'flower', row: 1.5, col: 1.0 }
      ],
      floaters: [ { x: 0.07, y: 0.18 }, { x: 0.93, y: 0.8 } ],

      // Only this many cups travel down the page; the rest fly in
      // from the sides during the footer landing. null = all of them.
      travellers: 4,

      // While they wait, cups "peek" in from the screen edges, so they
      // stay clear of the text and photos.
      //   visible: share of each cup that shows (0.55 = a bit over half)
      //   tilt:    degrees of tilt, so the cut edge looks intentional
      //   opacity: how solid the waiting cups look (1 = fully solid)
      //   size:    cup size in px while waiting
      peek: { visible: 0.55, tilt: 12, opacity: 0.85, size: 46 }
    },

    // Empty cups that float in the header/hero before any scrolling.
    // x and y are fractions of the screen (0 = left/top, 1 = right/bottom).
    floaters: [
      { x: 0.07, y: 0.28 }, { x: 0.93, y: 0.4 },
      { x: 0.1,  y: 0.74 }, { x: 0.9,  y: 0.82 }
    ],

    // Timing windows for each stage. Each "from"/"to" can be:
    //   '#section-id'          -> when that element's top reaches anchorAt of the screen
    //   { el: '#id', at: 1 }   -> same, with its own screen position (1 = bottom edge)
    //   'table'                -> when the whole footer table is on screen
    //   a number 0..1          -> a fixed share of the total scroll
    timing: {
      arrive: { from: '#packages', to: '#inquire' },               // cups fly in, one by one
      fill:   { from: '#inquire',  to: '#story' },                 // empty -> filled
      decor:  { from: '#story',    to: { el: '#site-footer', at: 1 } }, // flowers drop in
      land:   { from: { el: '#site-footer', at: 1 }, to: 'table' } // everything lands
    },
    anchorAt: 0.7,

    // How much of its stage each object takes (rest = gap between them)
    stagger: { arrive: 0.45, fill: 0.4, decor: 0.5, land: 0.5 },

    // Fly-in style: '3d-tilt' (tilted, bigger, long shadow while flying)
    // or 'flat' (no tilt, same size, only the shadow lifts).
    flyStyle: '3d-tilt',

    // Sizes on the table, as a share of one grid cell
    cupInCell: 0.8,
    decorInCell: 0.42,
    tablePadding: 0.04, // empty border around the grid, as a share of the table width

    // Your real grazing-table photo: images/motion/table-final.jpg.
    // Once every cup has landed, the photo fades in and (hideObjects: true)
    // the landed cups fade out, so the finished table is your real photo.
    // Set hideObjects: false to keep the cups on top of the photo.
    finalPhoto: { hideObjects: true },

    // File locations
    folder: 'images/motion/',
    placeholderFolder: 'images/motion/placeholders/'
  };


  /* ----------------------------------------------------------------
     2. HELPERS
     ---------------------------------------------------------------- */
  var layer = document.getElementById('motion-layer');
  var table = document.getElementById('footer-table');
  if (!layer || !table) { return; }

  var reduceQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOutCubic(t) { var u = 1 - t; return 1 - u * u * u; }
  function easeInOut(t) { return 0.5 - 0.5 * Math.cos(Math.PI * t); }
  function progress(p, win) {
    if (win[1] <= win[0]) { return p >= win[1] ? 1 : 0; }
    return clamp01((p - win[0]) / (win[1] - win[0]));
  }
  // Object i of n gets its own slice of a stage window
  function staggered(win, i, n, share) {
    var span = win[1] - win[0];
    var d = n > 1 ? span * share : span;
    var s = win[0] + (n > 1 ? (span - d) * i / (n - 1) : 0);
    return [s, s + d];
  }
  // Same "random" numbers on every visit
  function seeded(i) { var x = Math.sin(i * 12.9898 + 4.1414) * 43758.5453; return x - Math.floor(x); }

  function isPhone() { return document.documentElement.clientWidth <= CONFIG.phone.maxWidth; }
  function isReduced() { return !!(reduceQuery && reduceQuery.matches); }

  // Settings for the current screen size
  function activeSettings() {
    var phone = isPhone();
    return {
      phone: phone,
      grid: phone ? CONFIG.phone.grid : CONFIG.grid,
      layout: phone && CONFIG.phone.layout ? CONFIG.phone.layout : CONFIG.layout,
      decor: phone && CONFIG.phone.decor ? CONFIG.phone.decor : CONFIG.decor,
      floaters: phone && CONFIG.phone.floaters ? CONFIG.phone.floaters : CONFIG.floaters
    };
  }

  function cellItem(layout, r, c) {
    if (!layout.length) { return ''; }
    var row = layout[r % layout.length] || [];
    return row.length ? row[c % row.length] : '';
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

  function setImage(img, pair) {
    resolveImage(pair[0], pair[1]).then(function (src) { img.src = src; });
  }

  function emptyCupPair(item) {
    if (item.empty) { return [item.empty, CONFIG.placeholderFolder + 'cup-empty.svg']; }
    return [CONFIG.folder + 'cup-empty.png', CONFIG.placeholderFolder + 'cup-empty.svg'];
  }
  function filledPair(name, item) {
    return [item.filled || CONFIG.folder + 'item-' + name + '.png',
            CONFIG.placeholderFolder + 'item-' + name + '.svg'];
  }
  function decorPair(name, type) {
    return [type.src || CONFIG.folder + 'decor-' + name + '.png',
            CONFIG.placeholderFolder + 'decor-' + name + '.svg'];
  }

  // Filled cups and decor are not needed on the first screen:
  // load them once the page has finished loading (or on first scroll).
  var deferred = [];
  var deferredStarted = false;
  function loadLater(img, pair) {
    if (deferredStarted) { setImage(img, pair); } else { deferred.push([img, pair]); }
  }
  function startDeferred() {
    if (deferredStarted) { return; }
    deferredStarted = true;
    deferred.forEach(function (job) { setImage(job[0], job[1]); });
    deferred = [];
  }


  /* ----------------------------------------------------------------
     4. BUILD — one element per cup / flower
     ---------------------------------------------------------------- */
  var objects = [];
  var settings = null;
  var modeKey = '';

  function makeImg(className) {
    var img = document.createElement('img');
    img.className = 'm-obj__img ' + className;
    img.alt = '';
    img.decoding = 'async';
    img.draggable = false;
    return img;
  }

  function makeElement(kind) {
    var el = document.createElement('div');
    el.className = 'm-obj m-obj--' + kind;
    var shadow = document.createElement('div');
    shadow.className = 'm-obj__shadow';
    var body = document.createElement('div');
    body.className = 'm-obj__body';
    el.appendChild(shadow);
    el.appendChild(body);
    return { el: el, shadow: shadow, body: body };
  }

  // The list of cups and decor for the current settings (no DOM yet)
  function plan(s) {
    var list = [];
    var rows = s.grid.rows, cols = s.grid.cols;
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var name = cellItem(s.layout, r, c);
        if (!name) { continue; }
        if (!CONFIG.items[name]) {
          if (window.console) { console.warn('motion.js: unknown item "' + name + '" in layout'); }
          continue;
        }
        list.push({ kind: 'cup', name: name, row: r, col: c });
      }
    }
    s.decor.forEach(function (d) {
      if (!CONFIG.decorTypes[d.type]) {
        if (window.console) { console.warn('motion.js: unknown decor type "' + d.type + '"'); }
        return;
      }
      list.push({ kind: 'decor', name: d.type, row: d.row, col: d.col });
    });
    return list;
  }

  function build() {
    layer.textContent = '';
    objects = [];
    settings = activeSettings();
    table.style.setProperty('--table-aspect', String(settings.grid.cols / settings.grid.rows));

    plan(settings).forEach(function (spec, i) {
      var parts = makeElement(spec.kind);
      var o = {
        kind: spec.kind, name: spec.name, row: spec.row, col: spec.col,
        el: parts.el, shadow: parts.shadow, body: parts.body,
        tiltX: (seeded(i) > 0.5 ? 1 : -1) * (14 + seeded(i + 7) * 12),
        tiltY: (seeded(i + 3) > 0.5 ? 1 : -1) * (10 + seeded(i + 11) * 12),
        phase: seeded(i + 5) * Math.PI * 2
      };
      if (spec.kind === 'cup') {
        var item = CONFIG.items[spec.name];
        o.empty = makeImg('m-obj__img--empty');
        o.filled = makeImg('m-obj__img--filled');
        setImage(o.empty, emptyCupPair(item));
        loadLater(o.filled, filledPair(spec.name, item));
        parts.body.appendChild(o.empty);
        parts.body.appendChild(o.filled);
      } else {
        o.img = makeImg('m-obj__img--decor');
        loadLater(o.img, decorPair(spec.name, CONFIG.decorTypes[spec.name]));
        parts.body.appendChild(o.img);
      }
      objects.push(o);
    });

    // Cups first, decor on top of them
    objects.forEach(function (o) { if (o.kind === 'cup') { layer.appendChild(o.el); } });
    objects.forEach(function (o) { if (o.kind === 'decor') { layer.appendChild(o.el); } });
  }


  /* ----------------------------------------------------------------
     5. MEASURE — positions for this screen size.
     Runs on load, resize, image/font load and page-height changes.
     Never runs during scrolling (no layout reads while animating).
     ---------------------------------------------------------------- */
  var view = { w: 0, h: 0, scrollMax: 0 };
  var landEnd = 1;

  function anchorProgress(a, tableBox) {
    if (typeof a === 'number') { return clamp01(a); }
    if (a === 'table') {
      return view.scrollMax ? clamp01((tableBox.y + tableBox.h + 24 - view.h) / view.scrollMax) : 1;
    }
    var selector = typeof a === 'string' ? a : a && a.el;
    var at = a && typeof a === 'object' && typeof a.at === 'number' ? a.at : CONFIG.anchorAt;
    var el = selector && document.querySelector(selector);
    if (!el || !view.scrollMax) { return 0; }
    var top = el.getBoundingClientRect().top + window.scrollY;
    return clamp01((top - view.h * at) / view.scrollMax);
  }

  function stageWindow(stage, tableBox) {
    var t = CONFIG.timing[stage];
    var w = [anchorProgress(t.from, tableBox), anchorProgress(t.to, tableBox)];
    if (w[1] <= w[0]) { w[1] = Math.min(1, w[0] + 0.02); }
    return w;
  }

  function measure() {
    if (!objects.length) { return; }
    var doc = document.documentElement;
    var scrollY = window.scrollY;
    view.w = doc.clientWidth;
    view.h = window.innerHeight;
    view.scrollMax = Math.max(0, doc.scrollHeight - view.h);

    // Footer table, in page coordinates
    var tr = table.getBoundingClientRect();
    var box = { x: tr.left, y: tr.top + scrollY, w: tr.width, h: tr.height };
    var rows = settings.grid.rows, cols = settings.grid.cols;
    var pad = box.w * CONFIG.tablePadding;
    var cell = Math.min((box.w - 2 * pad) / cols, (box.h - 2 * pad) / rows);
    var gridX = box.x + (box.w - cell * cols) / 2;
    var gridY = box.y + (box.h - cell * rows) / 2;

    // Free space at the screen edges (outside the centered content)
    var header = document.getElementById('site-header');
    var headerH = header ? header.getBoundingClientRect().height : 0;
    var inner = document.getElementById('packages-inner');
    var side = Math.max(0, inner ? inner.getBoundingClientRect().left : view.w * 0.07);

    // Edge lanes: where the cups wait between the hero and the footer.
    // Phones: cups peek in from the edges (see CONFIG.phone.peek).
    var peek = settings.phone ? CONFIG.phone.peek : null;
    var laneCols = !peek && side >= 140 ? 2 : 1;
    var F = peek
      ? peek.size
      : laneCols === 2 ? Math.min(64, (side - 24) / 2.25) : Math.min(60, Math.max(34, side - 16));
    var gap = F * 0.25;
    var laneW = laneCols * F + (laneCols - 1) * gap;
    // Left edge of the left lane (negative on phones: part of the cup is off screen)
    var laneX = peek ? F * (peek.visible - 1) : Math.max(8, (side - laneW) / 2);
    var decorScale = CONFIG.decorInCell / CONFIG.cupInCell;

    // Each cup belongs to the left or right side, by grid column
    var mid = (cols - 1) / 2;
    var bySide = { L: [], R: [] };
    objects.forEach(function (o) {
      if (o.kind !== 'cup') { return; }
      o.side = o.col < mid ? 'L' : o.col > mid ? 'R' : (o.row % 2 ? 'R' : 'L');
      o.form = null;
      o.late = false;
      bySide[o.side].push(o);
    });
    ['L', 'R'].forEach(function (key) {
      bySide[key].sort(function (a, b) { return a.row - b.row || a.col - b.col; });
    });

    // Travellers wait in the lanes; on phones only a few, the rest come late
    var limit = settings.phone && CONFIG.phone.travellers != null ? CONFIG.phone.travellers : Infinity;
    var lanes = { L: [], R: [] };
    var picked = 0, k2 = 0;
    while (picked < limit && (k2 < bySide.L.length || k2 < bySide.R.length)) {
      ['L', 'R'].forEach(function (key) {
        if (picked < limit && bySide[key][k2]) { lanes[key].push(bySide[key][k2]); picked++; }
      });
      k2++;
    }
    objects.forEach(function (o) {
      if (o.kind === 'cup' && lanes[o.side].indexOf(o) === -1) { o.late = true; }
    });

    ['L', 'R'].forEach(function (key) {
      var lane = lanes[key];
      var laneRows = Math.ceil(lane.length / laneCols);
      var step = peek ? F * 2.4 : F + gap;
      var room = view.h - headerH - 32;
      if (laneRows > 1 && (laneRows - 1) * step + F > room) { step = Math.max(F * 0.6, (room - F) / (laneRows - 1)); }
      var total = (laneRows - 1) * step + F;
      var top = headerH + Math.max(16, (view.h - headerH - total) / 2);
      lane.forEach(function (o, k) {
        var lc = k % laneCols, lr = Math.floor(k / laneCols);
        var x0 = key === 'L' ? laneX : view.w - laneX - laneW;
        o.slot = k;
        o.laneRow = lr;
        o.form = { x: x0 + lc * (F + gap) + F / 2, y: top + lr * step + F / 2, size: F };
      });
    });

    // Floaters: a few cups start in the hero, near the edges
    var taken = { L: 0, R: 0 };
    objects.forEach(function (o) { o.floater = null; });
    settings.floaters.forEach(function (f) {
      var key = f.x < 0.5 ? 'L' : 'R';
      var o = lanes[key][taken[key]++];
      if (o) { o.floater = f; }
    });

    var cupSize = cell * CONFIG.cupInCell;
    var decorSize = cell * CONFIG.decorInCell;

    objects.forEach(function (o) {
      // Final spot on the table (page coordinates)
      o.L = o.kind === 'cup' ? cupSize : decorSize;
      o.el.style.width = o.el.style.height = f2(o.L) + 'px';
      o.target = { x: gridX + (o.col + 0.5) * cell, y: gridY + (o.row + 0.5) * cell };

      o.peekOpacity = peek ? peek.opacity : 1;
      o.peekRot = 0;

      if (o.kind === 'cup' && o.late) {
        // Not a traveller: waits just off the side, flies in to land
        o.start = { x: o.side === 'L' ? -F : view.w + F, y: view.h * 0.55, size: F };
        o.form = { x: o.start.x, y: o.start.y, size: F };
      } else if (o.kind === 'cup') {
        if (peek) { o.peekRot = (o.side === 'L' ? -1 : 1) * peek.tilt; }
        if (o.floater) {
          o.start = {
            x: o.floater.x * view.w,
            y: headerH + o.floater.y * (view.h - headerH),
            size: F * 1.2
          };
          o.bobAmp = settings.phone ? 4 : 7;
        } else {
          // Waits just below the screen, then flies up along the edge
          o.start = { x: o.form.x, y: view.h + F, size: F };
        }
      }
    });

    // Decor waits between two neighbouring cups of the same lane
    objects.forEach(function (o) {
      if (o.kind !== 'decor') { return; }
      var best = null, bestD = Infinity;
      objects.forEach(function (c) {
        if (c.kind !== 'cup' || c.late) { return; }
        var d = Math.pow(c.row - (o.row - 0.5), 2) + Math.pow(c.col - (o.col - 0.5), 2);
        if (d < bestD) { bestD = d; best = c; }
      });
      if (!best) { o.form = { x: o.target.x, y: view.h / 2, size: F * decorScale }; return; }
      var lane = lanes[best.side];
      var partner = lane[best.slot + 1] || lane[best.slot - 1] || best;
      if (peek) { o.peekRot = (best.side === 'L' ? -1 : 1) * peek.tilt; }
      o.form = {
        x: (best.form.x + partner.form.x) / 2,
        y: (best.form.y + partner.form.y) / 2,
        size: F * decorScale
      };
    });

    // Timing: stage windows, then one slice per object
    var arrive = stageWindow('arrive', box);
    var fill = stageWindow('fill', box);
    var decor = stageWindow('decor', box);
    var land = stageWindow('land', box);
    landEnd = land[1];

    var cups = objects.filter(function (o) { return o.kind === 'cup'; });
    var decors = objects.filter(function (o) { return o.kind === 'decor'; });

    // Arrive: floaters first, then alternate left/right, top to bottom
    var travellers = cups.filter(function (o) { return !o.late; });
    var arriveOrder = travellers.slice().sort(function (a, b) {
      return (b.floater ? 1 : 0) - (a.floater ? 1 : 0) || a.laneRow - b.laneRow || (a.side === b.side ? 0 : a.side < b.side ? -1 : 1) || a.slot - b.slot;
    });
    arriveOrder.forEach(function (o, i) { o.arriveWin = staggered(arrive, i, travellers.length, CONFIG.stagger.arrive); });

    var gridOrder = cups.slice().sort(function (a, b) { return a.row - b.row || a.col - b.col; });
    var fillOrder = gridOrder.filter(function (o) { return !o.late; });
    fillOrder.forEach(function (o, i) { o.fillWin = staggered(fill, i, fillOrder.length, CONFIG.stagger.fill); });
    // Late cups arrive already filled
    cups.forEach(function (o) { if (o.late) { o.arriveWin = [1, 1]; o.fillWin = [0, 0]; } });
    decors.forEach(function (o, i) { o.decorWin = staggered(decor, i, decors.length, CONFIG.stagger.decor); });

    // Land: row by row, decor last
    var landOrder = gridOrder.concat(decors);
    landOrder.forEach(function (o, i) { o.landWin = staggered(land, i, landOrder.length, CONFIG.stagger.land); });
  }


  /* ----------------------------------------------------------------
     6. RENDER — pure function of the scroll position
     (plus a gentle float for the hero cups). Only transform and
     opacity change.
     ---------------------------------------------------------------- */
  var frame = 0;
  var lastComplete = null;
  var finalPhoto = document.getElementById('footer-table-final');

  function f2(n) { return Math.round(n * 100) / 100; }

  function render(now) {
    frame = 0;
    var scrollY = window.scrollY;
    var p = view.scrollMax > 0 ? clamp01(scrollY / view.scrollMax) : 1;
    var tilt = CONFIG.flyStyle !== 'flat';
    var floating = false;

    for (var i = 0; i < objects.length; i++) {
      var o = objects[i];
      if (!o.target || !o.form) { continue; }
      var x, y, size, rz = 0, move, opacity = 1;

      var wait = 0; // 1 while waiting in the lane (peek look on phones)
      if (o.kind === 'cup') {
        var a = o.late ? 0 : easeInOut(progress(p, o.arriveWin));
        wait = a;
        var sy = o.start.y;
        if (o.floater && a < 1) {
          var bob = Math.sin(now * 0.0011 + o.phase);
          sy += bob * o.bobAmp * (1 - a);
          rz = bob * 3 * (1 - a);
          floating = true;
        }
        x = lerp(o.start.x, o.form.x, a);
        y = lerp(sy, o.form.y, a);
        size = lerp(o.start.size, o.form.size, a);
        move = Math.sin(Math.PI * a);
        o.filled.style.opacity = f2(easeInOut(progress(p, o.fillWin)));
      } else {
        var d = easeOutCubic(progress(p, o.decorWin));
        x = o.form.x;
        y = o.form.y - (1 - d) * o.form.size * 2.2;  // drops in from above
        size = o.form.size * (1 + 0.6 * (1 - d));
        opacity = clamp01(d * 2.5);
        move = 1 - d;
        wait = 1;
      }

      // Landing: blend toward the table spot (which moves with the page)
      var l = easeOutCubic(progress(p, o.landWin));
      var lift = Math.sin(Math.PI * l);
      x = lerp(x, o.target.x, l);
      y = lerp(y, o.target.y - scrollY, l) - lift * 36;
      size = lerp(size, o.L, l);
      move = Math.max(move, lift);
      var air = 1 - l;
      if (o.late && l <= 0) { opacity = 0; } // stays hidden until it flies in
      // Peek look fades away as the object leaves the lane
      var peekAmount = wait * air;
      opacity *= 1 - (1 - o.peekOpacity) * peekAmount;

      var scale = (size / o.L) * (tilt ? 1 + 0.12 * air : 1);
      var amount = 0.5 * air + 0.5 * move;
      var rx = tilt ? o.tiltX * amount : 0;
      var ry = tilt ? o.tiltY * amount : 0;
      if (!tilt) { rz = 0; }
      rz += o.peekRot * peekAmount;

      o.el.style.transform = 'translate3d(' + f2(x - o.L / 2) + 'px,' + f2(y - o.L / 2) + 'px,0) scale(' + Math.round(scale * 1000) / 1000 + ')';
      o.el.style.opacity = f2(opacity);
      o.body.style.transform = 'rotateX(' + f2(rx) + 'deg) rotateY(' + f2(ry) + 'deg) rotateZ(' + f2(rz) + 'deg)';
      // Shadow: long and soft while flying, short and tight once landed
      o.shadow.style.transform = 'translate3d(' + f2(o.L * (0.02 + 0.16 * air)) + 'px,' + f2(o.L * (0.04 + 0.26 * air)) + 'px,0) scale(' + f2(0.96 + 0.1 * air) + ')';
      o.shadow.style.opacity = f2(0.95 - 0.5 * air);
    }

    // Everything has landed: show the real finished-table photo, if any
    var complete = p >= landEnd - 0.0005;
    if (complete !== lastComplete) {
      lastComplete = complete;
      table.classList.toggle('is-complete', complete);
      var photoReady = finalPhoto && finalPhoto.isConnected && finalPhoto.complete && finalPhoto.naturalWidth > 0;
      layer.classList.toggle('is-photo-shown', complete && !!CONFIG.finalPhoto.hideObjects && !!photoReady);
    }

    // Keep the hero cups floating while they are still in the hero
    if (floating && !document.hidden) { schedule(); }
  }

  function schedule() {
    if (!frame) { frame = window.requestAnimationFrame(render); }
  }


  /* ----------------------------------------------------------------
     7. REDUCED MOTION — no flying: the finished table is placed
     straight into the footer, and the final photo (if any) shows.
     ---------------------------------------------------------------- */
  function buildStatic() {
    layer.textContent = '';
    objects = [];
    var old = table.querySelector('.footer-table__objects');
    if (old) { old.remove(); }

    var s = activeSettings();
    var rows = s.grid.rows, cols = s.grid.cols;
    table.style.setProperty('--table-aspect', String(cols / rows));
    var pad = CONFIG.tablePadding;
    var cellW = (1 - 2 * pad) / cols; // share of the table width (cells are square)
    var cellH = cellW * cols / rows;  // the same cell, as a share of the table height

    var box = document.createElement('div');
    box.className = 'footer-table__objects';
    plan(s).forEach(function (spec) {
      var img = document.createElement('img');
      img.className = 'footer-table__object';
      img.alt = '';
      img.decoding = 'async';
      img.loading = 'lazy';
      var share = spec.kind === 'cup' ? CONFIG.cupInCell : CONFIG.decorInCell;
      img.style.width = (cellW * share * 100) + '%';
      img.style.left = ((pad + (spec.col + 0.5) * cellW) * 100) + '%';
      img.style.top = ((pad * cols / rows + (spec.row + 0.5) * cellH) * 100) + '%';
      setImage(img, spec.kind === 'cup'
        ? filledPair(spec.name, CONFIG.items[spec.name])
        : decorPair(spec.name, CONFIG.decorTypes[spec.name]));
      box.appendChild(img);
    });
    table.insertBefore(box, document.getElementById('footer-table-final'));
    table.classList.add('is-complete');
  }


  /* ----------------------------------------------------------------
     8. START
     ---------------------------------------------------------------- */
  function setup() {
    var key = (isReduced() ? 'still' : 'moving') + '-' + (isPhone() ? 'phone' : 'wide');
    if (key === modeKey) { return false; }
    modeKey = key;
    lastComplete = null;
    if (isReduced()) {
      layer.classList.remove('is-ready');
      buildStatic();
      return true;
    }
    var old = table.querySelector('.footer-table__objects');
    if (old) { old.remove(); }
    table.classList.remove('is-complete');
    build();
    return true;
  }

  var measureQueued = false;
  function refresh() {
    if (measureQueued) { return; }
    measureQueued = true;
    window.requestAnimationFrame(function () {
      measureQueued = false;
      setup();
      if (isReduced()) { return; }
      measure();
      render(performance.now());
    });
  }

  setup();
  if (!isReduced()) {
    measure();
    render(performance.now());
    layer.classList.add('is-ready');
  }

  window.addEventListener('scroll', function () {
    if (isReduced()) { return; }
    startDeferred();
    schedule();
  }, { passive: true });

  window.addEventListener('resize', refresh, { passive: true });
  window.addEventListener('load', function () { startDeferred(); refresh(); });
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(refresh); }
  if ('ResizeObserver' in window) { new ResizeObserver(refresh).observe(document.body); }
  Array.prototype.forEach.call(document.images, function (img) {
    if (!img.complete) { img.addEventListener('load', refresh); }
  });
  if (reduceQuery) {
    var onChange = function () {
      refresh();
      if (!isReduced()) { layer.classList.add('is-ready'); }
    };
    if (reduceQuery.addEventListener) { reduceQuery.addEventListener('change', onChange); }
    else if (reduceQuery.addListener) { reduceQuery.addListener(onChange); }
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { schedule(); } });
  // The final photo loads lazily: once it arrives, re-check whether to show it
  if (finalPhoto) { finalPhoto.addEventListener('load', function () { lastComplete = null; schedule(); }); }

  // Console handle: SiteMotion.config, SiteMotion.refresh()
  window.SiteMotion = {
    config: CONFIG,
    refresh: function () { modeKey = ''; refresh(); }
  };
})();
