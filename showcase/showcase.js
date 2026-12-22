/* Draws the showcase from data/showcase/. Chats never edit this file (see SHOWCASE.md).
   #<slug> opens a project. ?check on the address shows what each project still needs. */
(function () {
  var root = new URL('../', document.currentScript.src), app = document.getElementById('app');
  var check = /[?&]check\b/.test(location.search), groups = [], order = [], P = {};
  var CHIP = { Live: 'on', Published: 'on', Built: 'on', Complete: 'on', Idea: 'red', 'In progress': 'red', Prototype: 'red' };
  var ROWS = [['problem', 'Problem it solves'], ['solution', 'The solution'], ['who', 'Who it is for'], ['how', 'How it works'], ['built', 'What exists today'], ['needs', 'What it needs next']];
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function add(p) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) p.appendChild(arguments[i]); return p; }
  function get(u) { return fetch(new URL(u, root), { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw Error(u); return r.json(); }); }
  function link(text, href, c) { var a = el('a', c, text); a.href = href; return a; }
  function chip(s) { return s ? el('span', 'chip ' + (CHIP[s] || ''), s) : el('span'); }
  function missing(p) {
    var m = ['tagline', 'status', 'proof', 'next', 'problem', 'solution', 'who', 'how', 'built'].filter(function (k) { return !p[k]; });
    if (!(p.shots || []).length) m.push('screenshots');
    if (!p.ready) m.push('final review by its own chat');
    return m;
  }
  /* A video (.mp4) plays muted on a loop; its poster is the .jpg with the same name. */
  function setVideo(v, src, cap) {
    v.muted = v.loop = v.playsInline = true; v.preload = 'metadata'; v.poster = src.replace(/mp4$/, 'jpg'); v.src = src; v.setAttribute('aria-label', cap || 'Video');
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches) v.autoplay = true;
  }
  function zoomVideo(src, cap) {
    var z = document.getElementById('zoom'), i = z.querySelector('img'), v = el('video'); i.hidden = true; setVideo(v, src, cap); v.controls = true;
    i.after(v); z.querySelector('p').textContent = cap || '';
    z.addEventListener('close', function () { v.remove(); i.hidden = false; }, { once: true }); z.showModal();
  }
  function shot(s, eager) {
    var b = el('button', 'sc-shot'), src = new URL('assets/' + s.src, root).href, vid = /\.mp4$/.test(src), i = el(vid ? 'video' : 'img'); b.type = 'button';
    if (vid) { setVideo(i, src, s.caption); b.onclick = function () { zoomVideo(src, s.caption); }; return add(b, i, s.caption ? el('span', null, s.caption) : null); }
    i.src = src; i.alt = s.caption || ''; if (!eager) i.loading = 'lazy';
    b.onclick = function () { var z = document.getElementById('zoom'); z.querySelector('img').src = i.src; z.querySelector('img').alt = i.alt; z.querySelector('p').textContent = s.caption || ''; z.showModal(); };
    return add(b, i, s.caption ? el('span', null, s.caption) : null);
  }
  function list() {
    document.title = 'Showcase · Austin Bradshaw'; app.textContent = '';
    var q = el('input'); q.type = 'search'; q.placeholder = 'Type to find, Enter to open'; q.setAttribute('aria-label', 'Find a project');
    var box = el('div');
    function draw() {
      box.textContent = ''; var n = q.value.trim().toLowerCase(), first = true;
      groups.forEach(function (g) {
        var items = g.items.filter(function (s) { var p = P[s]; return p && (!n || (p.name + ' ' + p.kind + ' ' + p.tagline + ' ' + (p.keywords || '')).toLowerCase().indexOf(n) > -1); });
        if (!items.length) return;
        var rows = el('div');
        items.forEach(function (s) {
          var p = P[s], a = link('', '#' + s, 'sc-row' + (n && first ? ' first' : '')); first = false;
          add(a, el('b', null, p.name), el('span', null, p.tagline), chip(p.status));
          if (check) add(a, el('span', 'sc-gap', missing(p).length ? 'Needs: ' + missing(p).join(', ') : 'Ready'));
          rows.appendChild(a);
        });
        add(box, add(el('section', 'sc-group'), el('h2', null, g.name), rows));
      });
      if (!box.children.length) box.appendChild(el('p', 'sc-msg', 'Nothing matches “' + q.value + '”.'));
    }
    q.oninput = draw;
    q.onkeydown = function (e) { if (e.key === 'Enter') { var a = box.querySelector('.sc-row'); if (a) location.hash = a.hash; } };
    draw(); add(app, add(el('header', 'sc-head'), el('h1', null, 'Projects'), q), box);
    if (matchMedia('(min-width:801px)').matches) q.focus({ preventScroll: true });
  }
  function page(slug) {
    var p = P[slug], n = order.indexOf(slug), L = order.length; document.title = p.name + ' · Showcase'; app.textContent = '';
    var shots = p.shots || [];
    add(app, add(el('nav', 'sc-bar'), link('← All projects', '#'), add(el('div'), link('Previous', '#' + order[(n + L - 1) % L]), link('Next', '#' + order[(n + 1) % L]))));
    var words = add(el('div'), el('span', 'sc-kind', p.kind), el('h1', null, p.name), el('p', 'sc-tag', p.tagline));
    if ((p.links || []).length) {
      var ls = el('div', 'sc-links');
      p.links.forEach(function (l, i) { var a = link(l.text, /^https?:/.test(l.url) ? l.url : new URL(l.url, root), 'btn' + (i ? '' : ' on')); a.target = '_blank'; a.rel = 'noopener'; ls.appendChild(a); });
      words.appendChild(ls);
    }
    var strip = el('div', 'sc-strip');
    [['Status', p.status], ['Proof', p.proof], ['Next milestone', p.next]].forEach(function (r) { if (r[1]) add(strip, add(el('div'), el('span', 'label', r[0]), el('b', null, r[1]))); });
    add(app, add(el('section', 'sc-front'), add(el('div', 'sc-top' + (shots.length ? '' : ' solo')), words, shots.length ? shot(shots[0], true) : null), strip));
    var dl = el('dl', 'sc-matrix');
    ROWS.forEach(function (r) { if (p[r[0]]) add(dl, add(el('div', r[0] === 'solution' ? 'key' : ''), el('dt', null, r[1]), el('dd', null, p[r[0]]))); });
    if (dl.children.length) app.appendChild(dl);
    if (shots.length > 1) { var g = el('section', 'sc-shots'); shots.slice(1).forEach(function (s) { g.appendChild(shot(s)); }); app.appendChild(g); }
    scrollTo(0, 0);
  }
  function route() { var z = document.getElementById('zoom'); if (z.open) z.close(); var s = location.hash.slice(1); P[s] ? page(s) : list(); }
  var z = document.getElementById('zoom'); z.onclick = function (e) { if (e.target === z || e.target.tagName === 'BUTTON') z.close(); };
  addEventListener('hashchange', route);
  addEventListener('keydown', function (e) {
    var s = location.hash.slice(1); if (!P[s] || z.open || e.metaKey || e.ctrlKey || e.altKey) return;
    var n = order.indexOf(s), L = order.length;
    if (e.key === 'ArrowRight') location.hash = order[(n + 1) % L];
    if (e.key === 'ArrowLeft') location.hash = order[(n + L - 1) % L];
    if (e.key === 'Escape') location.hash = '';
  });
  /* One broken project file only hides that project; the rest still load. */
  get('data/showcase/_list.json').then(function (d) {
    groups = d.groups; var all = [].concat.apply([], groups.map(function (g) { return g.items; }));
    return Promise.all(all.map(function (s) { return get('data/showcase/' + s + '.json').then(function (p) { P[s] = p; }).catch(function () {}); })).then(function () { order = all.filter(function (s) { return P[s]; }); route(); });
  }).catch(function () { app.textContent = ''; app.appendChild(el('p', 'sc-msg', 'The project list could not load. Refresh the page.')); });
})();
