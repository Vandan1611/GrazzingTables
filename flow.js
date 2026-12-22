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
   The selection lasts for this visit; refreshing the page starts fresh.
   ================================================================== */

var FLOW_CONFIG = {
  WEB3FORMS_KEY: 'YOUR_WEB3FORMS_ACCESS_KEY',
  WHATSAPP_NUMBER: '15512637722',
  storageKey: 'mehfil-selection',

  // ---- SERVICES: the switch above the packages ----------------------
  //   label:     name on the switch, in the form, email and WhatsApp
  //   minGuests: shown as {min} in the note
  //   note:      the line under the package cards
  //   priceLine: extra line under each price ('' = none)
  // The first one is selected when the page opens.
  SERVICES: {
    ready: {
      label: 'Ready-to-Serve',
      minGuests: '[X]',
      note: 'Individual serving cups arranged on long trays, delivered ready to place. Minimum {min} guests.',
      priceLine: ''
    },
    styled: {
      label: 'Styled Table',
      minGuests: '[X]',
      note: 'We come to you and set up a styled grazing table with platters, risers and decor. Styling quoted per event. Minimum {min} guests.',
      priceLine: 'Table styling & decor quoted per event'
    }
  }
};

(function () {
  'use strict';

  var CATEGORIES = ['savory', 'desserts', 'beverages'];
  var LABELS = { savory: 'Savory', desserts: 'Desserts', beverages: 'Beverages' };

  var packages = {};   // id -> { id, name, card, button, limits }
  var dishes = {};     // id -> { id, name, category, tile, button }
  var state = { pkg: null, dishes: [], service: Object.keys(FLOW_CONFIG.SERVICES)[0] };   // dishes: ids, in the order picked

  var $ = function (id) { return document.getElementById(id); };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* The selection lasts for this visit only: a refresh starts fresh.
     (Clears what older versions of the site saved in the browser.) */
  function save() {}
  function load() {
    try { localStorage.removeItem(FLOW_CONFIG.storageKey); } catch (e) {}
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

  function chooseService(key) {
    if (!FLOW_CONFIG.SERVICES[key] || key === state.service) { return; }
    state.service = key;
    render();
  }

  function renderService() {
    var service = FLOW_CONFIG.SERVICES[state.service];
    document.querySelectorAll('.service-toggle__option').forEach(function (b) {
      b.setAttribute('aria-checked', b.getAttribute('data-service') === state.service ? 'true' : 'false');
    });
    document.querySelectorAll('[data-service-extra]').forEach(function (el) {
      el.textContent = service.priceLine;
      el.hidden = !service.priceLine;
    });
    var note = $('packages-note');
    if (note) { note.textContent = service.note.replace('{min}', service.minGuests); }
  }

  function render() {
    var pkg = state.pkg ? packages[state.pkg] : null;
    renderService();

    // Before a package is picked the menu is a normal menu: no checkmarks
    document.documentElement.classList.toggle('is-building', !!pkg);
    var hint = $('menu-pick-hint');
    if (hint) {
      hint.textContent = pkg
        ? 'Building ' + pkg.name + ': tap dishes to add them to your spread.'
        : 'Pick a package above to build your own spread.';
    }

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
      $('pick-bar-package').textContent = pkg.name + ' · ' + FLOW_CONFIG.SERVICES[state.service].label;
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
      location: f.location.value.trim(),
      message: f.message.value.trim()
    };
    d.dateText = d.date ? niceDate(d.date) : '';
    d.service = FLOW_CONFIG.SERVICES[state.service].label;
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
    check(f.location, f.location.value.trim() ? '' : 'Please tell us the city or town of your event.');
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
      'Location: ' + d.location,
      'Service: ' + d.service,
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
    return 'New Mehfil inquiry – ' + d.service + ' – ' + d.packageName + ' – ' + d.dateText;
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
        Location: d.location,
        Service: d.service,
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

    // Service switches (above the packages and in the form) share one state
    document.querySelectorAll('.service-toggle').forEach(function (group) {
      group.addEventListener('click', function (e) {
        var option = e.target.closest('.service-toggle__option');
        if (option) { chooseService(option.getAttribute('data-service')); }
      });
      group.addEventListener('keydown', function (e) {
        if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].indexOf(e.key) === -1) { return; }
        e.preventDefault();
        var keys = Object.keys(FLOW_CONFIG.SERVICES);
        var step = (e.key === 'ArrowLeft' || e.key === 'ArrowUp') ? -1 : 1;
        var next = keys[(keys.indexOf(state.service) + step + keys.length) % keys.length];
        chooseService(next);
        var b = group.querySelector('[data-service="' + next + '"]');
        if (b) { b.focus(); }
      });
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
    // Some phone date pickers ignore min: if a past date is picked anyway,
    // clear it straight away and say why (same-format strings compare by date)
    date.addEventListener('change', function () {
      if (date.value && date.value < date.min) {
        date.value = '';
        setError(date, 'Please pick today or a later date.');
      }
    });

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
