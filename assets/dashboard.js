/* Private dashboard renderer.
 *
 * Data lives in Firestore under the signed-in owner's account, not in this repo:
 *   users/{uid}/data/projects       one event per project snapshot (latest per id wins)
 *   users/{uid}/data/private-pages  one event per page version (latest per page wins)
 * Both are written by Claude through the WhiteRabbit connector, so updating the
 * dashboard never needs a git push or a Netlify build.
 *
 * window.WRDash.render(projectsHead, pagesHead, rootEl) draws everything.
 * dashboard/index.html handles sign-in and calls it.
 */
(function () {
  const STAGES = [
    ['idea', 'Idea'],
    ['prototype', 'Testing and prototyping'],
    ['market', 'On the market'],
    ['promotion', 'Promotion and marketing'],
  ];
  const DAY = 86400000;

  const esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const stamp = (e) => `${e.date || ''}T${e.time || '00:00'}|${e.id || ''}`;
  const sortEvents = (events) => [...(events || [])].sort((a, b) => (stamp(a) < stamp(b) ? -1 : 1));

  const fmtDate = (iso) => {
    if (!iso) return '';
    const d = new Date(iso + 'T12:00:00');
    if (isNaN(d)) return esc(iso);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  /* ── model ─────────────────────────────────────────────────────────── */

  function buildProjects(head) {
    const byId = new Map();
    for (const e of sortEvents(head && head.events)) {
      const f = e.facets || {};
      if (!f.project) continue;
      const p = byId.get(f.project) || { id: f.project, history: [], f: {} };
      // a snapshot carries its full state, but fall back to earlier values for any facet left out
      p.f = { ...p.f, ...f };
      p.updated = e.date;
      p.history.push({ date: e.date, f: { ...p.f } });
      byId.set(f.project, p);
    }
    const all = [...byId.values()];
    for (const p of all) p.children = all.filter((c) => c.f.parent === p.id);
    const roots = all.filter((p) => !p.f.parent || !byId.has(p.f.parent));
    for (const p of all) computeStages(p);
    return { all, roots };
  }

  function ownStages(f) {
    return STAGES.some(([k]) => typeof f[k] === 'number');
  }

  function overallOf(st) {
    return STAGES.reduce((s, [k]) => s + (st[k] || 0), 0) / STAGES.length;
  }

  function computeStages(p) {
    if (p.stages) return p.stages;
    if (ownStages(p.f) || p.children.length === 0) {
      p.rolled = false;
      p.stages = Object.fromEntries(STAGES.map(([k]) => [k, num(p.f[k])]));
    } else {
      p.rolled = true;
      const kids = p.children.map(computeStages);
      p.stages = Object.fromEntries(
        STAGES.map(([k]) => [k, kids.reduce((s, st) => s + st[k], 0) / kids.length])
      );
    }
    p.overall = overallOf(p.stages);
    p.projection = project(p);
    return p.stages;
  }

  const num = (v) => (typeof v === 'number' && isFinite(v) ? Math.max(0, Math.min(100, v)) : 0);

  /* Projected finish: pace of overall % between the first and latest snapshot. */
  function project(p) {
    if (p.rolled || p.overall >= 100) return null;
    const h = p.history.filter((x) => x.date);
    if (h.length < 2) return null;
    const first = h[0], last = h[h.length - 1];
    const o1 = overallOf(Object.fromEntries(STAGES.map(([k]) => [k, num(first.f[k])])));
    const o2 = overallOf(Object.fromEntries(STAGES.map(([k]) => [k, num(last.f[k])])));
    const days = (new Date(last.date) - new Date(first.date)) / DAY;
    if (days < 1 || o2 <= o1) return null;
    const rate = (o2 - o1) / days;
    const finish = new Date(new Date(last.date).getTime() + ((100 - o2) / rate) * DAY);
    return finish.toISOString().slice(0, 10);
  }

  function parseTasks(text) {
    return String(text || '')
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .map((l) => {
        const m = l.match(/^\[( |x|X)\]\s*(.*)$/);
        return m ? { done: m[1] !== ' ', text: m[2] } : { done: false, text: l };
      });
  }

  /* ── view ──────────────────────────────────────────────────────────── */

  function stageBars(st) {
    return `<div class="dp-stages">${STAGES.map(
      ([k, label]) => `<div class="dp-stage" title="${esc(label)}: ${Math.round(st[k])}%">
        <div class="dp-stage-top"><span>${esc(label)}</span><b>${Math.round(st[k])}%</b></div>
        <div class="dp-meter"><i style="width:${st[k].toFixed(1)}%"></i></div></div>`
    ).join('')}</div>`;
  }

  function whenLine(p) {
    const bits = [];
    if (p.f.target) bits.push(`Target ${fmtDate(p.f.target)}`);
    if (p.projection) bits.push(`On pace for ${fmtDate(p.projection)}`);
    if (p.updated) bits.push(`Updated ${fmtDate(p.updated)}`);
    return bits.length ? `<div class="label dp-when">${bits.join(' · ')}</div>` : '';
  }

  function tasksBlock(p) {
    const tasks = parseTasks(p.f.tasks);
    if (!tasks.length) return '';
    const done = tasks.filter((t) => t.done).length;
    return `<details class="dp-tasks">
      <summary><span class="label">Tasks · ${done} of ${tasks.length} done</span></summary>
      <ul>${tasks
        .map((t) => `<li class="${t.done ? 'done' : ''}"><span class="box" aria-hidden="true">${t.done ? '✓' : ''}</span>${esc(t.text)}</li>`)
        .join('')}</ul></details>`;
  }

  function statusChip(p) {
    const s = String(p.f.status || 'active').toLowerCase();
    if (s === 'active') return '';
    return `<span class="chip">${esc(s)}</span>`;
  }

  function projectCard(p, child) {
    const kids = [...p.children].sort(byOverall);
    return `<article class="dp${child ? ' child' : ''}" id="p-${esc(p.id)}">
      <div class="dp-head">
        <div><h3>${esc(p.f.name || p.id)}</h3>${p.f.note ? `<p class="dp-note">${esc(p.f.note)}</p>` : ''}</div>
        <div class="dp-pct">${statusChip(p)}<b>${Math.round(p.overall)}%</b>${p.rolled ? '<span class="label">avg of parts</span>' : ''}</div>
      </div>
      ${stageBars(p.stages)}
      ${whenLine(p)}
      ${tasksBlock(p)}
      ${kids.length ? `<div class="dp-kids"><div class="label dp-kids-h">${kids.length} parts</div>${kids.map((c) => projectCard(c, true)).join('')}</div>` : ''}
    </article>`;
  }

  const byOverall = (a, b) => b.overall - a.overall || String(a.f.name).localeCompare(String(b.f.name));

  function summary(model) {
    const leaves = model.all.filter((p) => !p.rolled);
    const live = leaves.filter((p) => p.stages.market >= 100).length;
    const active = model.roots.filter((p) => String(p.f.status || 'active') === 'active').length;
    const open = model.all.reduce((s, p) => s + parseTasks(p.f.tasks).filter((t) => !t.done).length, 0);
    return `<div class="dp-stats">
      <div class="dp-stat"><b>${model.roots.length}</b><span class="label">Projects</span></div>
      <div class="dp-stat"><b>${active}</b><span class="label">Active</span></div>
      <div class="dp-stat"><b>${live}</b><span class="label">On the market</span></div>
      <div class="dp-stat"><b>${open}</b><span class="label">Open tasks</span></div>
    </div>`;
  }

  function projectsView(head) {
    const model = buildProjects(head);
    if (!model.all.length) return '<p class="lede">No projects yet. Tell Claude what you are working on.</p>';
    const areas = new Map();
    for (const p of model.roots) {
      const a = p.f.area || 'Other';
      if (!areas.has(a)) areas.set(a, []);
      areas.get(a).push(p);
    }
    const order = ['Golf', 'Books', 'Stories', 'Software', 'Services', 'Building', 'Ventures'];
    const names = [...areas.keys()].sort((a, b) => (order.indexOf(a) + 99) % 99 - (order.indexOf(b) + 99) % 99 || a.localeCompare(b));
    return `${summary(model)}
      <p class="dp-legend label">Four stages, each 0–100%. Overall is their average. A project made of parts shows the average of its parts.</p>
      ${names
        .map(
          (a) => `<section class="dp-area"><div class="sec-head"><h2>${esc(a)}<span class="dot">.</span></h2></div>
          ${areas.get(a).sort(byOverall).map((p) => projectCard(p, false)).join('')}</section>`
        )
        .join('')}`;
  }

  function pagesOf(head) {
    const pages = new Map();
    for (const e of sortEvents(head && head.events)) {
      const f = e.facets || {};
      if (f.page) pages.set(f.page, { title: f.title || f.page, html: f.html || '', date: e.date });
    }
    return pages;
  }

  function render(projectsHead, pagesHead, root) {
    const pages = pagesOf(pagesHead);
    const tabs = [['projects', 'Projects', null], ...[...pages].map(([id, p]) => [id, p.title, p])];
    root.innerHTML = `
      <div class="dp-tabs" role="tablist">${tabs
        .map(([id, label]) => `<button role="tab" data-tab="${esc(id)}">${esc(label)}</button>`)
        .join('')}</div>
      <div id="tab-projects" class="tab">${projectsView(projectsHead)}</div>
      ${[...pages].map(([id, p]) => `<div id="tab-${esc(id)}" class="tab private-page" hidden>${p.html}</div>`).join('')}`;

    const show = (id) => {
      if (!tabs.some(([t]) => t === id)) id = 'projects';
      root.querySelectorAll('.tab').forEach((el) => (el.hidden = el.id !== 'tab-' + id));
      root.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === id)));
      if (location.hash.slice(1) !== id) history.replaceState(null, '', '#' + id);
    };
    root.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => { show(b.dataset.tab); window.scrollTo(0, 0); }));
    show(location.hash.slice(1) || 'projects');
  }

  window.WRDash = { render, buildProjects };
})();
