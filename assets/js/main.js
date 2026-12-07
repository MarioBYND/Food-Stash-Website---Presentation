(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // Mobile navigation
  var toggle = $('.nav__toggle'), panel = $('.nav__panel');
  if (toggle && panel) {
    toggle.addEventListener('click', function () {
      var open = panel.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    $$('a', panel).forEach(function (a) {
      a.addEventListener('click', function () { panel.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); });
    });
  }

  // Empty searches should not submit
  $$('form.search').forEach(function (f) {
    f.addEventListener('submit', function (ev) { if (!f.q.value.trim()) { ev.preventDefault(); f.q.focus(); } });
  });

  // "What we do" carousel arrows
  var row = $('.what__cards');
  if (row) {
    var prev = $('.arrow--prev'), next = $('.arrow--next');
    var step = function () { var c = row.firstElementChild; return c ? c.getBoundingClientRect().width + 4 : 300; };
    var sync = function () {
      prev.disabled = row.scrollLeft <= 2;
      next.disabled = row.scrollLeft + row.clientWidth >= row.scrollWidth - 2;
    };
    prev.addEventListener('click', function () { row.scrollBy({ left: -step(), behavior: 'smooth' }); });
    next.addEventListener('click', function () { row.scrollBy({ left: step(), behavior: 'smooth' }); });
    row.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    sync();
  }

  // Newsletter form. This is a concept site, so nothing is sent or stored.
  var form = $('.form');
  if (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var msg = $('.form__msg', form), ok = true;
      $$('[required]', form).forEach(function (el) {
        var bad = !el.value.trim() || (el.type === 'email' && !/^\S+@\S+\.\S+$/.test(el.value.trim()));
        el.classList.toggle('is-invalid', bad);
        if (bad) ok = false;
      });
      msg.hidden = false;
      if (!ok) { msg.textContent = 'Please fill in your name and a valid email.'; return; }
      if (!form.consent.checked) { msg.textContent = 'Please tick the box to agree to receive emails.'; return; }
      msg.innerHTML = 'Thank you. This is a concept site, so nothing was sent. To sign up for real, visit <a href="https://www.foodstash.ca" target="_blank" rel="noopener" style="text-decoration:underline">foodstash.ca</a>.';
      form.reset();
    });
  }

  // Recipe tips. This is a concept site, so nothing is sent or stored.
  var tips = $('.tips');
  if (tips) {
    tips.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var msg = $('.form__msg', tips), bad = !tips.tip.value.trim();
      tips.tip.classList.toggle('is-invalid', bad);
      msg.hidden = false;
      if (bad) { msg.textContent = 'Please write your tip first.'; return; }
      msg.textContent = 'Thank you for sharing. This is a concept site, so your tip was not saved.';
      tips.reset();
    });
  }

  // Food Knowledge A to Z: search, category filters and letter jump
  var az = $('.az');
  if (az) {
    var input = $('#food-search'), empty = $('.az__empty', az), cat = 'all';
    var groups = $$('.group', az), letters = $$('.letter', az), filters = $$('.filter', az);
    var apply = function () {
      var q = input.value.trim().toLowerCase(), shown = 0;
      groups.forEach(function (g) {
        var n = 0;
        $$('.card', g).forEach(function (c) {
          var hit = (cat === 'all' || c.dataset.cat === cat) && (!q || c.dataset.name.indexOf(q) !== -1);
          c.hidden = !hit; if (hit) n++;
        });
        g.hidden = n === 0; shown += n;
      });
      empty.hidden = shown > 0;
      if (!shown) empty.textContent = q ? 'No foods match "' + input.value.trim() + '".' : 'No foods in this category yet.';
    };
    input.addEventListener('input', apply);
    filters.forEach(function (b) {
      b.addEventListener('click', function () {
        cat = b.dataset.cat;
        filters.forEach(function (o) { var on = o === b; o.classList.toggle('is-on', on); o.setAttribute('aria-pressed', on ? 'true' : 'false'); });
        apply();
      });
    });
    letters.forEach(function (b) {
      b.addEventListener('click', function () {
        letters.forEach(function (o) { o.classList.toggle('is-current', o === b); });
        var g = document.getElementById('letter-' + b.dataset.letter);
        if (g && !g.hidden) { empty.hidden = true; g.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
        else { empty.hidden = false; empty.textContent = 'No foods under ' + b.dataset.letter + ' yet.'; }
      });
    });
    var pre = new URLSearchParams(location.search).get('q');
    if (pre) { input.value = pre; apply(); }
  }

  // Site search page
  var results = $('#results');
  if (results && window.SEARCH_INDEX) {
    var box = $('#site-search'), count = $('.search-page__count');
    var esc = function (s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var render = function (q) {
      var t = q.trim().toLowerCase();
      var hits = window.SEARCH_INDEX.filter(function (x) { return !t || (x.n + ' ' + x.d + ' ' + x.k).toLowerCase().indexOf(t) !== -1; });
      results.innerHTML = hits.map(function (x) {
        return '<a class="card card--menu" href="' + x.u + '"><div class="card__img">' + (x.i ? '<img src="' + x.i + '" alt="" loading="lazy" width="648" height="486">' : '<div class="blank"><span>' + esc(x.n) + '</span></div>') + '</div>' +
          '<div class="card__text"><span class="card__kind">' + x.t + '</span><h3>' + esc(x.n) + '</h3><p>' + esc(x.d) + '</p></div></a>';
      }).join('');
      count.textContent = !t ? 'Showing all ' + hits.length + ' foods and recipes.' : hits.length ? hits.length + (hits.length === 1 ? ' result' : ' results') + ' for "' + q.trim() + '".' : 'Nothing matches "' + q.trim() + '". Try a food or an ingredient, like "tomato".';
    };
    var q0 = new URLSearchParams(location.search).get('q') || '';
    box.value = q0; render(q0);
    box.addEventListener('input', function () { render(box.value); });
  }
})();
