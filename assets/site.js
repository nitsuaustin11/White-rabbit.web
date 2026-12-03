/* Renders Home "Right now", Mastery "Where it stands" and Portfolio cards from ../data/site.json.
   To update the site, edit data/site.json only (see CONTRIBUTING.md). */
(function () {
  var script = document.currentScript;
  var url = new URL('../data/site.json', script.src);
  var chipClass = {
    'Active': 'chip on', 'Live': 'chip on', 'Done': 'chip on', 'Complete': 'chip on', 'Published': 'chip on',
    'In progress': 'chip red', 'Starting': 'chip red', 'Publishing': 'chip red'
  };
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function chip(status) { return el('span', chipClass[status] || 'chip', status); }

  function renderNow(box, d) {
    d.now.forEach(function (n) {
      var li = el('li');
      li.appendChild(el('b', null, n.title));
      li.appendChild(document.createTextNode(n.text));
      box.appendChild(li);
    });
  }

  function renderProgress(box, d) {
    var order = ['Body', 'Mind', 'Craft and play', 'Structure'];
    order.forEach(function (area, i) {
      var items = d.progress.filter(function (p) { return p.area === area; });
      if (!items.length) return;
      var wrap = el('div', 'pillar');
      var head = el('div');
      head.appendChild(el('span', 'label', '0' + (i + 1)));
      head.appendChild(el('h3', null, area));
      var body = el('div');
      items.forEach(function (p) {
        var g = el('div', 'goal');
        var top = el('div', null);
        top.style.cssText = 'display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap';
        top.appendChild(el('b', null, p.name));
        top.appendChild(chip(p.status));
        g.appendChild(top);
        g.appendChild(el('span', null, p.note));
        body.appendChild(g);
      });
      wrap.appendChild(head); wrap.appendChild(body);
      box.appendChild(wrap);
    });
  }

  function card(p) {
    var c = el('div', p.feature ? 'proj feature' : 'proj');
    if (p.image) {
      var img = el('img');
      img.src = new URL('../assets/' + p.image, script.src).href;
      img.alt = p.name + ' cover';
      c.appendChild(img);
    }
    var inner = el('div');
    var top = el('div', 'top2');
    top.appendChild(el('span', 'label', p.kind));
    top.appendChild(chip(p.status));
    var h = el('h3', null, p.name); h.style.margin = '6px 0';
    inner.appendChild(top); inner.appendChild(h); inner.appendChild(el('p', null, p.text));
    c.appendChild(inner);
    return c;
  }

  function renderPortfolio(box, d) {
    var group = box.getAttribute('data-group');
    var items = d.portfolio.filter(function (p) { return p.group === group; });
    items.forEach(function (p) { box.appendChild(card(p)); });
    if (!items.length) box.closest('section').style.display = 'none';
  }

  fetch(url).then(function (r) { return r.json(); }).then(function (d) {
    document.querySelectorAll('[data-render]').forEach(function (box) {
      var k = box.getAttribute('data-render');
      box.textContent = '';
      if (k === 'now') renderNow(box, d);
      if (k === 'progress') renderProgress(box, d);
      if (k === 'portfolio') renderPortfolio(box, d);
    });
    document.querySelectorAll('[data-updated]').forEach(function (e) { var m = d.updated.split('-'); e.textContent = 'Updated ' + ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][+m[1]-1] + ' ' + m[0]; });
  }).catch(function () { /* leave the fallback text in place */ });
})();
