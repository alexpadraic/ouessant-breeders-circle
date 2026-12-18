// Demo mode for the public prototype. Outside Claude there is no shared database, so this
// file stands in for one: sample farms, sheep and events kept in this browser only, plus a
// bar for seeing the site as a visitor, a member or the keeper. Inside Claude it does nothing.
(() => {
  if (window.claude) return;

  const DB_KEY = 'ouessant-demo-db';
  const ROLE_KEY = 'ouessant-demo-role';
  const PHOTO_KEY = 'ouessant-demo-photo-';
  const ROLES = {
    visitor: {
      label: 'Visitor', uid: 'u_visitor', write: false, owner: false,
      about: 'You see what anyone invited to look around sees. Switch to Member or Keeper to post, register sheep and run the site.',
    },
    member: {
      label: 'Member', uid: 'u_willow', write: true, owner: false,
      about: 'You are Pat at Willow Creek Ranch, a member. Post a listing, edit the farm or register a lamb.',
    },
    keeper: {
      label: 'Keeper', uid: 'u_keeper', write: true, owner: true,
      about: "You are the keeper. Open the Keeper's Desk to approve sheep, post events and hand the keys on.",
    },
  };

  const asked = new URLSearchParams(location.search).get('as');
  let role = ROLES[asked] ? asked : null;
  try {
    if (role) localStorage.setItem(ROLE_KEY, role);
    else role = localStorage.getItem(ROLE_KEY);
  } catch {}
  if (!ROLES[role]) role = 'visitor';
  const R = ROLES[role];

  // ---------- storage ----------
  let memory = null;
  function load() {
    try {
      const saved = localStorage.getItem(DB_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return memory;
  }
  function store(d) {
    memory = d;
    try { localStorage.setItem(DB_KEY, JSON.stringify(d)); } catch {}
  }
  if (!load()) store(sample());

  // ---------- sample data ----------
  function sample() {
    const day = 864e5;
    const now = Date.now();
    const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const t = new Date();
    const shearYear = t > new Date(t.getFullYear(), 3, 18) ? t.getFullYear() + 1 : t.getFullYear();
    const d = {};

    const outside = (name, pct) => ({ name, pct });
    const reg = (no, owner, id, name, sex, color, born, pct, sire, dam) => {
      const key = `${owner}~${id}`;
      d[`keeper/u_keeper/registry/${key}`] = { key, owner, no, approved: now - (90 - no * 8) * day, name, sex, color, born, sire, dam, pct };
      return { key, name, pct };
    };
    const bramble = reg(1, 'u_hollow', 'bramble', 'Bramble', 'ram', 'Black', '2023-04-02', 100, outside('Imported AI sire', 100), outside('Juniper', 100));
    const heather = reg(2, 'u_hollow', 'heather', 'Heather', 'ewe', 'Brown', '2022-03-15', 50, outside('Moorit AI sire', 100), outside('Shetland ewe', 0));
    const rowan = reg(3, 'u_willow', 'rowan', 'Rowan', 'ram', 'Brown', '2022-05-10', 100, outside('Imported AI sire', 100), outside('Wren', 100));
    const clover = reg(4, 'u_willow', 'clover', 'Clover', 'ewe', 'Black', '2021-05-01', 100, outside('', 100), outside('', 100));
    const thistle = reg(5, 'u_hollow', 'thistle', 'Thistle', 'ewe', 'Black', '2024-04-20', 75, bramble, heather);
    const mist = reg(6, 'u_fog', 'mist', 'Mist', 'ewe', 'White', '2022-06-01', 100, outside('Imported AI sire', 100), outside('Snowdrop', 100));
    reg(7, 'u_willow', 'pip', 'Pip', 'ewe', 'Black', '2025-04-08', 87.5, rowan, thistle);
    const sloe = reg(8, 'u_fog', 'sloe', 'Sloe', 'ram', 'Black', '2024-03-30', 100, bramble, clover);

    const sent = (id, name, sex, color, born, sire, dam, pct, daysAgo) => ({ id, name, sex, color, born, sire, dam, pct, submitted: now - daysAgo * day });
    d['sheep/u_willow'] = { items: [
      sent('rowan', 'Rowan', 'ram', 'Brown', '2022-05-10', outside('Imported AI sire', 100), outside('Wren', 100), 100, 80),
      sent('clover', 'Clover', 'ewe', 'Black', '2021-05-01', outside('', 100), outside('', 100), 100, 70),
      sent('pip', 'Pip', 'ewe', 'Black', '2025-04-08', rowan, thistle, 87.5, 40),
      sent('bracken', 'Bracken', 'ram', 'Black', '2026-04-15', rowan, clover, 100, 1),
    ] };
    d['sheep/u_hollow'] = { items: [sent('sorrel', 'Sorrel', 'ewe', 'Brown', '2026-04-02', rowan, heather, 75, 2)] };
    d['sheep/u_fog'] = { items: [sent('fennel', 'Fennel', 'ram', 'Black', '2026-03-28', sloe, mist, 100, 5)] };

    d['farms/u_hollow'] = { name: 'Hollow Oak Farm', person: 'Sam', location: 'Sonoma County, CA', colors: ['Black', 'Brown'], offers: ['stock', 'fleece'],
      about: 'A small flock on twenty acres of oak savanna. We breed for a gentle temperament and dense black fleece.', contact: 'hollowoak@example.com', updated: now - 20 * day };
    d['farms/u_willow'] = { name: 'Willow Creek Ranch', person: 'Pat', location: 'Mendocino County, CA', colors: ['Black', 'Brown'], offers: ['grazing', 'rams', 'stock'],
      about: 'Our flock grazes vineyards and fire breaks from spring through fall. Rowan is available to member flocks for the breeding season.', contact: '(707) 555-0142', updated: now - 12 * day };
    d['farms/u_fog'] = { name: 'Little Fog Farm', person: 'Robin', location: 'Humboldt County, CA', colors: ['Black', 'White'], offers: ['fleece'],
      about: 'A coastal flock kept mostly for fleece. Handspun yarn at the Saturday market.', contact: 'littlefog@example.com', updated: now - 30 * day };

    d['listings/u_hollow'] = { items: [{ id: 'lambs', kind: 'sale', title: 'Two black ewe lambs', details: 'Spring lambs, 75% Ouessant. Halter-started and friendly.',
      location: 'Sonoma County, CA', farm: 'Hollow Oak Farm', contact: 'hollowoak@example.com', posted: now - 2 * day }] };
    d['listings/u_willow'] = { items: [{ id: 'rowan', kind: 'ram', title: 'Brown ram for the breeding season', details: 'Rowan, No. 0003, purebred and easy to handle. Available September through November.',
      location: 'Mendocino County, CA', farm: 'Willow Creek Ranch', contact: '(707) 555-0142', posted: now - 4 * day }] };
    d['listings/u_fog'] = { items: [{ id: 'wanted', kind: 'wanted', title: 'Wanted: a registered black ewe lamb', details: 'To join a small fleece flock on the coast. Happy to drive.',
      location: 'Humboldt County, CA', farm: 'Little Fog Farm', contact: 'littlefog@example.com', posted: now - 6 * day }] };

    d['settings/keeper'] = { uid: 'u_keeper', past: [] };
    d['keeper/u_keeper'] = {
      site: { email: 'hello@example.org' },
      events: [
        { id: 'meeting', title: 'Winter flock meeting', date: iso(new Date(now + 24 * day)), place: 'Hollow Oak Farm, Sonoma County',
          details: 'Potluck lunch, then a walk through the flock and a talk on the breed standard.', posted: now - 5 * day },
        { id: 'shearing', title: 'Spring shearing day', date: `${shearYear}-04-18`, place: 'Willow Creek Ranch, Mendocino County',
          details: 'Bring a lunch and fleece bags. Our shearer starts at 9.', posted: now - 4 * day },
        { id: 'welcome', title: "Welcome to the new members' pages", date: '', place: '',
          details: 'Add your farm and register your sheep. The keeper approves each registration.', posted: now - 3 * day },
      ],
      hidden: [],
      declined: [],
    };
    return d;
  }

  // ---------- stand-in for the Claude runtime ----------
  const SEGMENT = /^[A-Za-z0-9_\-.~:@+]{1,200}$/;
  function checkPath(p, isDoc) {
    const parts = p.split('/');
    if (!parts.every((s) => SEGMENT.test(s)) || (parts.length % 2 === 0) !== isDoc) throw new TypeError('Bad path: ' + p);
  }
  // The same rules the Claude version declares: each member writes only their own documents,
  // and only the page owner (the keeper role here) writes the shared settings or anyone else's.
  function allowed(p) {
    if (!R.write) return false;
    const [top, who] = p.split('/');
    if (top === 'settings') return R.owner;
    if (['listings', 'farms', 'sheep', 'keeper'].includes(top)) return R.owner || who === R.uid;
    return true;
  }
  const refuse = () => Promise.reject({ code: 'invalid_argument', message: 'Not allowed for this role.' });
  const freeze = (o) => {
    if (o && typeof o === 'object') {
      Object.values(o).forEach(freeze);
      Object.freeze(o);
    }
    return o;
  };
  const snap = (d, p) => ({
    id: p.split('/').pop(),
    exists: p in d,
    data: () => (p in d ? freeze(structuredClone(d[p])) : undefined),
    metadata: { fromCache: false, hasPendingWrites: false },
  });
  const listeners = new Set();
  const notify = () => {
    const d = load() || {};
    for (const l of listeners) l(d);
  };
  window.addEventListener('storage', (e) => { if (e.key === DB_KEY) notify(); });
  const watch = (fire) => {
    listeners.add(fire);
    setTimeout(() => fire(load() || {}), 0);
    return () => listeners.delete(fire);
  };
  function write(p, body) {
    const d = load() || {};
    if (body === undefined) delete d[p];
    else d[p] = JSON.parse(JSON.stringify(body));
    store(d);
    notify();
  }
  const db = {
    doc(p) {
      checkPath(p, true);
      return {
        get: async () => snap(load() || {}, p),
        set: async (body) => (allowed(p) ? write(p, body) : refuse()),
        delete: async () => (allowed(p) ? write(p) : refuse()),
        onSnapshot: (next) => watch((d) => next(snap(d, p))),
      };
    },
    collection(p) {
      checkPath(p, false);
      const depth = p.split('/').length + 1;
      return {
        onSnapshot: (next) => watch((d) => {
          const docs = Object.keys(d).filter((k) => k.startsWith(p + '/') && k.split('/').length === depth).sort().map((k) => snap(d, k));
          next({ docs, size: docs.length, empty: !docs.length, docChanges: () => [], metadata: { fromCache: false, hasPendingWrites: false } });
        }),
      };
    },
  };
  const user = {
    id: async () => R.uid,
    isOwner: async () => R.owner,
    canEdit: async () => R.write,
    can: async () => R.write,
  };
  const assets = {
    async upload(blob) {
      const url = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(blob);
      });
      const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
      try {
        localStorage.setItem(PHOTO_KEY + id, url);
      } catch {
        throw { code: 'quota_or_state', message: 'No room for more photos in this browser.' };
      }
      return { id, url, sizeBytes: blob.size, contentType: blob.type };
    },
    async delete(id) {
      try { localStorage.removeItem(PHOTO_KEY + id); } catch {}
      return { deleted: true };
    },
  };
  const downloads = {
    async save({ filename, data }) {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([data], { type: 'text/csv' }));
      a.download = filename;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      return { status: 'saved' };
    },
  };
  const capabilities = { db, user, assets: R.write ? assets : null, downloads };
  window.claude = { use: async (name) => capabilities[name] ?? null };
  window.__photoUrl = (id) => {
    try { return localStorage.getItem(PHOTO_KEY + id) || ''; } catch { return ''; }
  };

  // ---------- the demo bar ----------
  const style = document.createElement('style');
  style.textContent = `
.demo-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: .5rem 1.25rem; max-width: 60rem; margin: .75rem auto 0; padding: .75rem 1rem; border: 1px dashed var(--moss); border-radius: 6px; background: var(--card); font-size: .93rem; text-align: center; }
.demo-bar p { max-width: none; }
.demo-what b { font-weight: 500; }
.demo-controls { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: .35rem .9rem; }
.demo-label { color: var(--muted); font-family: var(--caps); letter-spacing: .04em; }
.demo-roles { display: inline-flex; gap: .35rem; }
.demo-roles button { min-height: 2.25rem; padding: .1rem .95rem; border: 1px solid var(--stitch); border-radius: 999px; background: none; color: var(--peat); font: inherit; cursor: pointer; }
.demo-roles button:hover { border-color: var(--moss); }
.demo-roles button[aria-pressed="true"] { border-color: var(--peat); background: var(--peat); color: var(--oat); }
.demo-who { flex-basis: 100%; color: var(--muted); font-style: italic; }
.demo-reset { min-height: 2.25rem; padding: 0; border: 0; background: none; color: var(--muted); font: italic .93rem var(--body); text-decoration: underline; cursor: pointer; }
.demo-reset:hover { color: var(--peat); }
@media (max-width: 560px) {
  .demo-bar { gap: .45rem; padding: .7rem .75rem; font-size: .9rem; }
  .demo-label { flex-basis: 100%; }
  .demo-roles button { padding: .1rem .75rem; }
}`;
  document.head.append(style);

  const bar = document.createElement('div');
  bar.className = 'demo-bar';
  bar.innerHTML = `
    <p class="demo-what"><b>A working demo</b> with sample farms and sheep. What you change stays in this browser.</p>
    <div class="demo-controls">
      <span class="demo-label" id="demo-label">See it as</span>
      <div class="demo-roles" role="group" aria-labelledby="demo-label">
        <button type="button" data-role="visitor">Visitor</button>
        <button type="button" data-role="member">Member</button>
        <button type="button" data-role="keeper">Keeper</button>
      </div>
      <button type="button" class="demo-reset">Start over</button>
    </div>
    <p class="demo-who"></p>`;
  bar.querySelector('.demo-who').textContent = R.about;
  for (const b of bar.querySelectorAll('[data-role]')) {
    b.setAttribute('aria-pressed', String(b.dataset.role === role));
    b.addEventListener('click', () => {
      if (b.dataset.role === role) return;
      const url = new URL(location.href);
      url.searchParams.set('as', b.dataset.role);
      location.href = url.href;
    });
  }
  const reset = bar.querySelector('.demo-reset');
  reset.addEventListener('click', () => {
    if (!reset.dataset.armed) {
      reset.dataset.armed = '1';
      reset.textContent = 'Yes, put the sample data back';
      return;
    }
    try {
      for (const k of Object.keys(localStorage)) if (k.startsWith('ouessant-')) localStorage.removeItem(k);
    } catch {}
    location.reload();
  });
  document.body.prepend(bar);
})();
