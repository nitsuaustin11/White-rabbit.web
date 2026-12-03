/* Renders a mastery item page (for example mastery/golf/) from data/modules/<name>.json.
   The page sets <main data-module="golf">. To update a page, edit its JSON file only.
   Section types: terms, stats, chart, table, bars, list, steps, text. */
(function () {
  var script = document.currentScript;
  var main = document.querySelector('[data-module]');
  if (!main) return;
  var name = main.getAttribute('data-module');
  var url = new URL('../data/modules/' + name + '.json', script.src);
  var NS = 'http://www.w3.org/2000/svg';

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function svg(tag, attrs) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }
  function head(s, box) {
    var h = el('div', 'sec-head');
    var t = el('h2', null, s.title); t.appendChild(el('span', 'dot', '.'));
    h.appendChild(t); box.appendChild(h);
    if (s.intro) { var p = el('p', 'intro', s.intro); box.appendChild(p); }
  }

  var render = {
    terms: function (s, box) {
      var g = el('div', 'terms');
      s.items.forEach(function (i) { var d = el('div'); d.appendChild(el('b', null, i.name)); d.appendChild(el('span', null, i.text)); g.appendChild(d); });
      box.appendChild(g);
    },
    stats: function (s, box) {
      var g = el('div', 'tiles');
      s.items.forEach(function (i) {
        var t = el('div', 'tile');
        t.appendChild(el('span', 'label', i.label));
        t.appendChild(el('div', 'big', i.value));
        if (i.note) t.appendChild(el('span', 'note2', i.note));
        g.appendChild(t);
      });
      box.appendChild(g);
    },
    chart: function (s, box) {
      /* One axis, same unit for every series. Series 1 solid ink, series 2 dashed red.
         Legend above, direct labels at the line ends, hover tooltip per round. */
      var W = 720, H = 300, m = { l: 40, r: 120, t: 16, b: 34 };
      var rows = s.rows, n = rows.length;
      var max = 0;
      rows.forEach(function (r) { s.series.forEach(function (se) { max = Math.max(max, r[se.key]); }); });
      max = Math.ceil(max / 10) * 10;
      var x = function (i) { return m.l + (n === 1 ? 0 : i * (W - m.l - m.r) / (n - 1)); };
      var y = function (v) { return m.t + (1 - v / max) * (H - m.t - m.b); };
      var wrap = el('div', 'chart');
      var legend = el('div', 'legend');
      s.series.forEach(function (se, k) { var li = el('span', 'key k' + k); li.appendChild(el('i')); li.appendChild(document.createTextNode(se.name)); legend.appendChild(li); });
      wrap.appendChild(legend);
      var g = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': s.title + ': ' + s.series.map(function (se) { return se.name; }).join(' and ') + ', ' + s.unit + ', by round' });
      for (var v = 0; v <= max; v += 10) {
        g.appendChild(svg('line', { x1: m.l, x2: W - m.r, y1: y(v), y2: y(v), class: v === 0 ? 'base' : 'grid' }));
        var tl = svg('text', { x: m.l - 8, y: y(v) + 4, class: 'tick', 'text-anchor': 'end' }); tl.textContent = v; g.appendChild(tl);
      }
      rows.forEach(function (r, i) {
        if (n > 8 && i % 2 && i !== n - 1) return;
        var t = svg('text', { x: x(i), y: H - 12, class: 'tick', 'text-anchor': 'middle' }); t.textContent = r.x; g.appendChild(t);
      });
      var cross = svg('line', { x1: 0, x2: 0, y1: m.t, y2: H - m.b, class: 'cross' }); g.appendChild(cross);
      s.series.forEach(function (se, k) {
        var d = rows.map(function (r, i) { return (i ? 'L' : 'M') + x(i) + ' ' + y(r[se.key]); }).join(' ');
        g.appendChild(svg('path', { d: d, class: 'line s' + k }));
        rows.forEach(function (r, i) { g.appendChild(svg('circle', { cx: x(i), cy: y(r[se.key]), r: 4, class: 'pt s' + k })); });
        var last = rows[n - 1][se.key];
        var lab = svg('text', { x: x(n - 1) + 10, y: y(last) + 4, class: 'dlabel' }); lab.textContent = se.name; g.appendChild(lab);
      });
      var tip = el('div', 'tip'); tip.hidden = true;
      rows.forEach(function (r, i) {
        var half = (W - m.l - m.r) / Math.max(n - 1, 1) / 2;
        var hit = svg('rect', { x: x(i) - half, y: m.t, width: half * 2, height: H - m.t - m.b, class: 'hit', tabindex: 0 });
        function show() {
          cross.setAttribute('x1', x(i)); cross.setAttribute('x2', x(i)); cross.style.opacity = 1;
          tip.innerHTML = '';
          tip.appendChild(el('b', null, r.x + ' · ' + r.label));
          s.series.forEach(function (se, k) { var row = el('span', 'k' + k); row.appendChild(el('i')); row.appendChild(document.createTextNode(se.name + ': ' + r[se.key])); tip.appendChild(row); });
          tip.hidden = false;
          var px = x(i) / W * 100; tip.style.left = Math.min(Math.max(px, 18), 72) + '%';
        }
        function hide() { tip.hidden = true; cross.style.opacity = 0; }
        hit.addEventListener('mouseenter', show); hit.addEventListener('focus', show);
        hit.addEventListener('mouseleave', hide); hit.addEventListener('blur', hide);
        hit.addEventListener('touchstart', show, { passive: true });
        g.appendChild(hit);
      });
      var holder = el('div', 'plot'); holder.appendChild(g); holder.appendChild(tip);
      wrap.appendChild(holder);
      wrap.appendChild(el('span', 'label axis', s.unit));
      box.appendChild(wrap);
    },
    table: function (s, box) {
      var w = el('div', 'tablewrap'); var t = el('table'); var tr = el('tr');
      s.columns.forEach(function (c) { tr.appendChild(el('th', null, c)); }); t.appendChild(tr);
      s.rows.forEach(function (r) { var row = el('tr'); r.forEach(function (c) { row.appendChild(el('td', null, c)); }); t.appendChild(row); });
      w.appendChild(t); box.appendChild(w);
      if (s.note) box.appendChild(el('p', 'small', s.note));
    },
    bars: function (s, box) {
      var g = el('div', 'hbars');
      s.items.forEach(function (i) {
        var r = el('div', 'hbar');
        r.appendChild(el('span', 'hl', i.label));
        var track = el('span', 'track'); var fill = el('span', 'fill'); fill.style.width = i.value + '%'; track.appendChild(fill);
        r.appendChild(track); r.appendChild(el('span', 'hv', i.value + (s.unit || '')));
        g.appendChild(r);
      });
      box.appendChild(g);
    },
    list: function (s, box) {
      var g = el('div');
      s.items.forEach(function (i) { var d = el('div', 'goal'); d.appendChild(el('b', null, i.name)); d.appendChild(el('span', null, i.text)); g.appendChild(d); });
      box.appendChild(g);
    },
    steps: function (s, box) {
      var g = el('div', 'steps');
      s.items.forEach(function (i) { var d = el('div', 'step'); var c = el('div'); c.appendChild(el('h3', null, i.title)); c.appendChild(el('p', null, i.text)); d.appendChild(c); g.appendChild(d); });
      box.appendChild(g);
    },
    text: function (s, box) { box.appendChild(el('p', 'intro', s.text)); }
  };

  fetch(url).then(function (r) { return r.json(); }).then(function (d) {
    document.title = d.title + ' · Mastery · Austin Bradshaw';
    var hero = main.querySelector('.hero');
    hero.querySelector('.eyebrow').textContent = d.eyebrow;
    var h1 = hero.querySelector('h1'); h1.textContent = d.title; h1.appendChild(el('span', 'dot', '.'));
    hero.querySelector('.lede').textContent = d.lede;
    var m = d.updated.split('-');
    hero.querySelector('[data-updated]').textContent = 'Updated ' + ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][+m[1]-1] + ' ' + (+m[2]) + ', ' + m[0];
    var body = main.querySelector('[data-sections]'); body.textContent = '';
    d.sections.forEach(function (s) {
      var sec = el('section'); head(s, sec);
      if (render[s.type]) render[s.type](s, sec);
      body.appendChild(sec);
    });
  }).catch(function () { /* leave the fallback text in place */ });
})();
