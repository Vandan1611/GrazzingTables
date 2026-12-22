/* ==================================================================
   FLOW — pick a package → pick dishes → send an inquiry
   Plain JavaScript, no libraries. Styles are in flow.css.

   ---- SETTINGS: change these ----------------------------------------
   WEB3FORMS_KEY:   your access key from https://web3forms.com
                    (sign up with the email that should receive inquiries;
                    paste the key between the quotes)
                    Until it is set, "Send" asks visitors to use WhatsApp.
   WHATSAPP_NUMBER: country code + number, digits only (1 = USA)
   ------------------------------------------------------------------

   Package limits come from each package card in index.html:
     data-savory="3" data-desserts="1" data-beverages="1"
   Dish categories come from the menu group ids:
     menu-savory, menu-desserts, menu-beverages
   The selection is saved in the browser, so it survives a refresh.
   ================================================================== */

var FLOW_CONFIG = {
  WEB3FORMS_KEY: 'YOUR_WEB3FORMS_ACCESS_KEY',
  WHATSAPP_NUMBER: '15512637722',
  storageKey: 'mehfil-selection'
};

(function () {
  'use strict';

  var CATEGORIES = ['savory', 'desserts', 'beverages'];
  var LABELS = { savory: 'Savory', desserts: 'Desserts', beverages: 'Beverages' };

  var packages = {};   // id -> { id, name, card, button, limits }
  var dishes = {};     // id -> { id, name, category, tile, button }
  var state = { pkg: null, dishes: [] };   // dishes: ids, in the order picked

  var $ = function (id) { return document.getElementById(id); };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- saving ---------------- */
  function save() {
    try { localStorage.setItem(FLOW_CONFIG.storageKey, JSON.stringify(state)); } catch (e) {}
  }
  function load() {
    try {
      var saved = JSON.parse(localStorage.getItem(FLOW_CONFIG.storageKey) || 'null');
      if (saved && typeof saved === 'object') {
        state.pkg = packages[saved.pkg] ? saved.pkg : null;
        state.dishes = (saved.dishes || []).filter(function (id) { return dishes[id]; });
        if (state.pkg) { state.dishes = fitToPackage(state.dishes, state.pkg).kept; }
        else { state.dishes = []; }
      }
    } catch (e) {}
  }

  /* ---------------- helpers ---------------- */
  function scrollToId(id) {
    var el = $(id);
    if (el) { el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' }); }
  }

  var toastTimer;
  function toast(text) {
    var el = $('pick-toast');
    el.textContent = text;
    el.classList.add('is-shown');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-shown'); }, 3800);
  }

  function countIn(list, category) {
    return list.filter(function (id) { return dishes[id].category === category; }).length;
  }

  // Keep the earliest-picked dishes that fit the package's limits
  function fitToPackage(list, pkgId) {
    var limits = packages[pkgId].limits, used = {}, kept = [], removed = [];
    list.forEach(function (id) {
      var c = dishes[id].category;
      used[c] = used[c] || 0;
      if (used[c] < (limits[c] || 0)) { used[c]++; kept.push(id); } else { removed.push(id); }
    });
    return { kept: kept, removed: removed };
  }

  function names(ids) { return ids.map(function (id) { return dishes[id].name; }); }
  function joinNames(list) {
    if (list.length < 2) { return list.join(''); }
    return list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1];
  }

  /* ---------------- actions ---------------- */
  function choosePackage(id) {
    if (state.pkg === id) { return; }
    state.pkg = id;
    var fit = fitToPackage(state.dishes, id);
    state.dishes = fit.kept;
    save();
    render();
    if (fit.removed.length) {
      toast(packages[id].name + ' allows fewer dishes, so we removed ' + joinNames(names(fit.removed)) + '.');
    } else {
      toast(packages[id].name + ' selected. Now pick your dishes from the menu.');
    }
  }

  function toggleDish(id) {
    var dish = dishes[id];
    if (!state.pkg) { return; }   // checkmarks only show once a package is picked
    var at = state.dishes.indexOf(id);
    if (at !== -1) {
      state.dishes.splice(at, 1);
    } else {
      var limit = packages[state.pkg].limits[dish.category] || 0;
      if (countIn(state.dishes, dish.category) >= limit) {
        toast(LABELS[dish.category] + ' is full (' + limit + '/' + limit + '). Tap a picked dish to swap it out.');
        return;
      }
      state.dishes.push(id);
    }
    save();
    render();
  }

  function clearSelection() {
    state.pkg = null;
    state.dishes = [];
    save();
    render();
  }

  /* ---------------- drawing ---------------- */
  function progressText() {
    var limits = packages[state.pkg].limits;
    return CATEGORIES.map(function (c) {
      return LABELS[c] + ' ' + countIn(state.dishes, c) + '/' + (limits[c] || 0);
    });
  }

  function render() {
    var pkg = state.pkg ? packages[state.pkg] : null;

    // Before a package is picked the menu is a normal menu: no checkmarks
    document.documentElement.classList.toggle('is-building', !!pkg);
    var hint = $('menu-pick-hint');
    if (hint) {
      hint.textContent = pkg
        ? 'Building ' + pkg.name + ': tap dishes to add them to your spread.'
        : 'Pick a package above to build your own spread.';
    }
    var select = $('inq-package');
    if (select) { select.value = state.pkg || ''; }

    Object.keys(packages).forEach(function (id) {
      var on = id === state.pkg;
      packages[id].card.classList.toggle('is-selected', on);
      packages[id].button.setAttribute('aria-pressed', on ? 'true' : 'false');
      packages[id].button.textContent = on ? 'Selected' : 'Choose ' + packages[id].name;
    });

    Object.keys(dishes).forEach(function (id) {
      var d = dishes[id];
      var on = state.dishes.indexOf(id) !== -1;
      var full = pkg && !on && countIn(state.dishes, d.category) >= (pkg.limits[d.category] || 0);
      d.tile.classList.toggle('is-picked', on);
      d.tile.classList.toggle('is-unavailable', !!full);
      d.button.setAttribute('aria-pressed', on ? 'true' : 'false');
      d.button.setAttribute('aria-label', (on ? 'Remove ' : 'Pick ') + d.name + (full ? ' (' + LABELS[d.category] + ' is full)' : ''));
    });

    // bottom bar
    var bar = $('pick-bar');
    bar.hidden = !pkg;
    if (pkg) {
      $('pick-bar-package').textContent = pkg.name;
      $('pick-bar-progress').textContent = progressText().join(' · ');
    }
    updateBarVisibility();

    renderSummary();
  }

  function renderSummary() {
    var box = $('order-summary');
    box.textContent = '';
    var head = document.createElement('div');
    head.className = 'order-summary__head';
    var title = document.createElement('p');
    title.className = 'order-summary__title';
    head.appendChild(title);
    box.appendChild(head);

    box.hidden = !state.pkg || box.classList.contains('is-done');
    if (!state.pkg) { return; }

    var pkg = packages[state.pkg];
    title.textContent = 'Your package: ' + pkg.name;
    var edit = document.createElement('a');
    edit.href = '#menu';
    edit.className = 'order-summary__edit';
    edit.textContent = 'Edit';
    head.appendChild(edit);

    var list = document.createElement('dl');
    list.className = 'order-summary__list';
    CATEGORIES.forEach(function (c) {
      var limit = pkg.limits[c] || 0;
      if (!limit) { return; }
      var picked = names(state.dishes.filter(function (id) { return dishes[id].category === c; }));
      var dt = document.createElement('dt');
      dt.textContent = LABELS[c] + ' ' + picked.length + '/' + limit;
      var dd = document.createElement('dd');
      var open = limit - picked.length;
      dd.textContent = (picked.length ? picked.join(', ') : '—') +
        (open > 0 ? ' (' + open + ' still open)' : '');
      if (open > 0) { dd.className = 'is-open'; }
      list.appendChild(dt);
      list.appendChild(dd);
    });
    box.appendChild(list);
  }

  /* The bar hides once the inquiry section is on screen (it would cover the form) */
  var barTicking = false;
  function updateBarVisibility() {
    var bar = $('pick-bar');
    if (bar.hidden) { return; }
    var inquire = $('inquire');
    var past = inquire && inquire.getBoundingClientRect().top < window.innerHeight * 0.85;
    bar.classList.toggle('is-away', !!past);
  }

  /* ---------------- the inquiry ---------------- */
  function details() {
    var f = $('inquiry-form');
    var d = {
      name: f.name.value.trim(),
      phone: f.phone.value.trim(),
      date: f.event_date.value,
      guests: f.guests.value.trim(),
      message: f.message.value.trim()
    };
    d.dateText = d.date ? niceDate(d.date) : '';
    d.packageName = state.pkg ? packages[state.pkg].name : 'Not sure yet (help me choose)';
    d.dishLines = [];
    if (state.pkg) {
      var limits = packages[state.pkg].limits;
      CATEGORIES.forEach(function (c) {
        if (!limits[c]) { return; }
        var picked = names(state.dishes.filter(function (id) { return dishes[id].category === c; }));
        var open = limits[c] - picked.length;
        d.dishLines.push(LABELS[c] + ' (' + picked.length + '/' + limits[c] + '): ' +
          (picked.length ? picked.join(', ') : 'none yet') + (open > 0 ? ' (' + open + ' still open)' : ''));
      });
    }
    return d;
  }

  function niceDate(value) {
    var p = value.split('-');
    var date = new Date(+p[0], +p[1] - 1, +p[2]);
    if (isNaN(date)) { return value; }
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  }

  function setError(input, text) {
    var err = $(input.id + '-error');
    err.textContent = text || '';
    err.hidden = !text;
    if (text) { input.setAttribute('aria-invalid', 'true'); } else { input.removeAttribute('aria-invalid'); }
  }

  function validate() {
    var f = $('inquiry-form'), firstBad = null;
    function check(input, text) {
      setError(input, text);
      if (text && !firstBad) { firstBad = input; }
    }
    check(f.name, f.name.value.trim() ? '' : 'Please enter your name.');
    var digits = f.phone.value.replace(/\D/g, '');
    check(f.phone, !f.phone.value.trim() ? 'Please enter your phone number.' :
      (digits.length < 10 ? 'Please enter a full phone number, with area code.' : ''));
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var p = f.event_date.value.split('-');
    var date = f.event_date.value ? new Date(+p[0], +p[1] - 1, +p[2]) : null;
    check(f.event_date, !date ? 'Please pick your event date.' :
      (date < today ? 'Please pick a date that has not passed.' : ''));
    var guests = parseInt(f.guests.value, 10);
    check(f.guests, !f.guests.value.trim() ? 'Please enter how many guests.' :
      (!(guests >= 1) ? 'Please enter a number of guests.' : ''));
    if (firstBad) { firstBad.focus(); }
    return !firstBad;
  }

  function status(text, isError) {
    var el = $('inquiry-status');
    el.textContent = text || '';
    el.classList.toggle('is-error', !!isError);
  }

  function whatsappText(d) {
    var lines = [
      'Hi Mehfil! I would like to inquire about a grazing table.',
      '',
      'Name: ' + d.name,
      'Phone: ' + d.phone,
      'Event date: ' + d.dateText,
      'Guests: ' + d.guests,
      'Package: ' + d.packageName
    ];
    if (d.dishLines.length) { lines.push(''); lines = lines.concat(d.dishLines); }
    if (d.message) { lines.push('', 'Message: ' + d.message); }
    return lines.join('\n');
  }

  function hasKey() {
    var key = FLOW_CONFIG.WEB3FORMS_KEY;
    return !!key && key.indexOf('YOUR_') !== 0;
  }

  function subjectFor(d) {
    return 'New Mehfil inquiry – ' + d.packageName + ' – ' + d.dateText;
  }

  function send(event) {
    event.preventDefault();
    status('');
    if (!validate()) { return; }
    if (!hasKey()) {
      status('Online sending is not set up yet. Please use "Send on WhatsApp" for now.', true);
      return;
    }
    var form = $('inquiry-form');
    if (form.botcheck.checked) { return; }
    var d = details();

    var button = $('inquiry-send');
    button.disabled = true;
    button.textContent = 'Sending…';

    fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: FLOW_CONFIG.WEB3FORMS_KEY,
        subject: subjectFor(d),
        from_name: 'Mehfil website',
        Name: d.name,
        Phone: d.phone,
        'Event date': d.dateText,
        Guests: d.guests,
        Package: d.packageName,
        Dishes: d.dishLines.length ? d.dishLines.join('\n') : 'None picked yet',
        Message: d.message || '(none)'
      })
    })
      .then(function (response) { return response.json(); })
      .then(function (result) {
        if (!result || !result.success) { throw new Error((result && result.message) || 'Send failed'); }
        form.reset();
        form.hidden = true;
        $('order-summary').hidden = true;
        $('order-summary').classList.add('is-done');
        var thanks = $('inquiry-thanks');
        thanks.hidden = false;
        thanks.focus();
        clearSelection();
      })
      .catch(function () {
        status('Sorry, that did not go through. Please try again, or use "Send on WhatsApp".', true);
      })
      .then(function () {
        button.disabled = false;
        button.textContent = 'Send';
      });
  }

  function sendWhatsApp() {
    status('');
    if (!validate()) { return; }
    var url = 'https://wa.me/' + FLOW_CONFIG.WHATSAPP_NUMBER.replace(/\D/g, '') +
      '?text=' + encodeURIComponent(whatsappText(details()));
    // a new tab; if the browser blocks it, go there in this tab
    var win = window.open(url, '_blank');
    if (win) { win.opener = null; } else { window.location.href = url; }
  }

  /* ---------------- setup ---------------- */
  function setup() {
    var form = $('inquiry-form');
    if (!form || !$('pick-bar')) { return; }

    document.querySelectorAll('.package-card').forEach(function (card) {
      var button = card.querySelector('.package-card__choose');
      if (!button) { return; }
      var id = card.id;
      var nameEl = card.querySelector('.package-card__name');
      packages[id] = {
        id: id,
        name: nameEl ? nameEl.textContent.trim() : id,
        card: card,
        button: button,
        limits: {
          savory: parseInt(card.getAttribute('data-savory'), 10) || 0,
          desserts: parseInt(card.getAttribute('data-desserts'), 10) || 0,
          beverages: parseInt(card.getAttribute('data-beverages'), 10) || 0
        }
      };
      card.classList.add('is-choosable');
      // the whole card is tappable; the button is there for keyboards and screen readers
      card.addEventListener('click', function () { choosePackage(id); });
    });

    document.querySelectorAll('.menu-group').forEach(function (group) {
      var category = (group.id || '').replace('menu-', '');
      if (CATEGORIES.indexOf(category) === -1) { return; }
      group.querySelectorAll('.menu-item[data-dish]').forEach(function (tile) {
        var id = tile.getAttribute('data-dish');
        var nameEl = tile.querySelector('.menu-item__name');
        var button = document.createElement('button');
        button.type = 'button';
        button.className = 'dish-pick';
        button.setAttribute('aria-pressed', 'false');
        button.innerHTML = '<span class="dish-pick__mark" aria-hidden="true"></span>';
        tile.appendChild(button);
        dishes[id] = { id: id, name: nameEl ? nameEl.textContent.trim() : id, category: category, tile: tile, button: button };
        button.addEventListener('click', function () { toggleDish(id); });
      });
    });

    // Package dropdown in the form: the three packages + "Not sure yet"
    var select = form.package;
    Object.keys(packages).forEach(function (id) {
      var option = document.createElement('option');
      option.value = id;
      option.textContent = packages[id].name;
      select.appendChild(option);
    });
    select.addEventListener('change', function () {
      if (select.value) { choosePackage(select.value); } else { clearSelection(); }
    });

    form.addEventListener('submit', send);
    $('inquiry-whatsapp').addEventListener('click', sendWhatsApp);
    // clear a field's error as soon as they fix it
    form.addEventListener('input', function (e) {
      if (e.target.getAttribute('aria-invalid')) { setError(e.target, ''); }
    });
    var date = form.event_date;
    var t = new Date();
    date.min = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');

    window.addEventListener('scroll', function () {
      if (barTicking) { return; }
      barTicking = true;
      requestAnimationFrame(function () { barTicking = false; updateBarVisibility(); });
    }, { passive: true });
    window.addEventListener('resize', updateBarVisibility);

    load();
    render();

    window.SiteFlow = { config: FLOW_CONFIG, state: state, clear: clearSelection };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setup);
  } else {
    setup();
  }
})();
