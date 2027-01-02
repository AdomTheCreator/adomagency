(() => {
  'use strict';
  // Access is enforced by the database (owner role, RLS). This page only shows what the server allows.
  const API = 'https://jehmqvuynolptqcipcgl.supabase.co';
  const KEY = 'sb_publishable_yGijAvbtRwXInyNfcSylRA_X_d6ZlYK';
  const QR_BASE = 'https://www.adomagency.it/go/?s=';
  const STORE = 'adom-gestione';
  const $ = s => document.querySelector(s);
  const views = ['#login', '#reset', '#app'];
  // shortcut: no token refresh, the session lasts 1 hour and ends with the tab; add refresh if that gets annoying
  let token = sessionStorage.getItem(STORE), orgId;

  const show = view => { views.forEach(v => { $(v).hidden = v !== view; }); $('#logout').hidden = view !== '#app'; };
  const say = (text, error = false) => { const m = $('#message'); m.textContent = text; m.hidden = !text; m.classList.toggle('error', error); if (text) m.scrollIntoView({ block: 'nearest' }); };

  async function call(path, { method = 'GET', body, headers = {} } = {}) {
    let res;
    try {
      res = await fetch(API + path, {
        method, body: body && JSON.stringify(body), cache: 'no-store',
        headers: { apikey: KEY, 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }), ...headers }
      });
    } catch { throw new Error('Il database non risponde. Controlla la connessione o se Supabase è in pausa.'); }
    const data = await res.json().catch(() => null);
    if (res.ok) return data;
    if (res.status === 401 && token) { leave(); throw new Error('Sessione scaduta. Accedi di nuovo.'); }
    const err = new Error(data?.message || data?.msg || data?.error_description || 'Operazione non riuscita.');
    err.code = data?.error_code || data?.code;
    throw err;
  }

  function leave() { token = null; orgId = null; sessionStorage.removeItem(STORE); $('#list').replaceChildren(); show('#login'); }

  async function enter() {
    // Only the owner can read this row: an empty answer means no access.
    const orgs = await call('/rest/v1/qr_organizations?slug=eq.adom-agency&select=id');
    if (!orgs.length) { leave(); throw new Error('Questo account non può gestire i QR.'); }
    orgId = orgs[0].id;
    sessionStorage.setItem(STORE, token);
    await load();
    show('#app');
  }

  async function load() {
    const [codes, scans] = await Promise.all([
      call('/rest/v1/qr_codes?select=id,name,slug,status,destination:qr_destinations!qr_codes_current_destination_fkey(url)&order=created_at.desc'),
      call('/rest/v1/rpc/qr_admin_scan_summary', { method: 'POST', body: {} })
    ]);
    const byId = new Map(scans.map(s => [s.qr_code_id, s]));
    $('#empty').hidden = codes.length > 0;
    $('#list').replaceChildren(...codes.map(c => row(c, byId.get(c.id))));
  }

  function row(code, scan) {
    const li = $('#row').content.cloneNode(true).firstElementChild;
    const active = code.status === 'active';
    li.querySelector('h3').textContent = code.name;
    const state = li.querySelector('.state');
    state.textContent = active ? 'Attivo' : 'In pausa';
    state.classList.toggle('off', !active);
    li.querySelector('.meta').textContent = `Codice ${code.slug} · ${scan?.scans_total || 0} scansioni, ${scan?.scans_month || 0} questo mese`;
    li.querySelector('input').value = code.destination?.url || '';
    li.querySelector('form').addEventListener('submit', e => run(e, async () => {
      await call('/rest/v1/rpc/qr_set_destination', { method: 'POST', body: { p_qr_code_id: code.id, p_url: cleanUrl(e.target.elements.url.value) } });
      await load();
      return `Link di "${code.name}" aggiornato. Il QR stampato resta lo stesso.`;
    }));
    li.querySelector('[data-do=png]').addEventListener('click', () => png(code.slug));
    const toggle = li.querySelector('[data-do=toggle]');
    toggle.textContent = active ? 'Metti in pausa' : 'Riattiva';
    toggle.addEventListener('click', e => {
      if (active && !confirm(`Mettere in pausa "${code.name}"? Chi inquadra il QR non arriverà più al link.`)) return;
      run(e, async () => {
        await call('/rest/v1/qr_codes?id=eq.' + code.id, { method: 'PATCH', body: { status: active ? 'paused' : 'active' } });
        await load();
        return active ? `"${code.name}" è in pausa.` : `"${code.name}" è di nuovo attivo.`;
      });
    });
    li.querySelector('[data-do=delete]').addEventListener('click', e => {
      if (!confirm(`Eliminare per sempre "${code.name}" e le sue scansioni?\n\nI QR già stampati smetteranno di funzionare. Non si può annullare: se vuoi solo fermarlo, usa la pausa.`)) return;
      run(e, async () => {
        // The cascade also removes its links and scans.
        const deleted = await call('/rest/v1/qr_codes?id=eq.' + code.id, { method: 'DELETE', headers: { Prefer: 'return=representation' } });
        await load();
        if (!deleted?.length) throw new Error('QR non eliminato. Ricarica la pagina e riprova.');
        return `"${code.name}" eliminato.`;
      });
    });
    return li;
  }

  function cleanUrl(value) {
    let v = value.trim();
    if (!/^[a-z][a-z0-9+.-]*:/i.test(v)) v = 'https://' + v;
    let url;
    try { url = new URL(v); } catch { throw new Error('Il link non è valido.'); }
    if (!/^https?:$/.test(url.protocol) || !url.hostname.includes('.')) throw new Error('Il link deve essere un indirizzo web, per esempio https://www.sito.it');
    return url.href;
  }

  function png(slug) {
    const qr = qrcode(0, 'M');
    qr.addData(QR_BASE + slug);
    qr.make();
    const n = qr.getModuleCount(), size = Math.floor(1600 / (n + 8)), canvas = document.createElement('canvas');
    canvas.width = canvas.height = size * (n + 8);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#11110f';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) ctx.fillRect((x + 4) * size, (y + 4) * size, size, size);
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png'); a.download = `qr-${slug}.png`; a.click();
  }

  async function run(event, task) {
    event.preventDefault();
    const button = event.submitter || event.currentTarget;
    button.disabled = true; say('');
    try { say(await task() || ''); }
    catch (err) { say(err.code === '23505' ? 'Questo codice esiste già: scegline un altro.' : err.code === 'invalid_credentials' ? 'Email o password non corretti.' : err.message, true); }
    finally { button.disabled = false; }
  }

  $('#login').addEventListener('submit', e => run(e, async () => {
    const f = e.target.elements;
    const session = await call('/auth/v1/token?grant_type=password', { method: 'POST', body: { email: f.email.value.trim(), password: f.password.value } });
    f.password.value = '';
    token = session.access_token;
    await enter();
  }));
  $('#forgot').addEventListener('click', e => run(e, async () => {
    const email = $('#login').elements.email;
    if (!email.reportValidity()) return;
    await call('/auth/v1/recover', { method: 'POST', body: { email: email.value.trim() } });
    return 'Se l’indirizzo è quello giusto, riceverai un’email con il link per scegliere una nuova password.';
  }));
  $('#reset').addEventListener('submit', e => run(e, async () => {
    await call('/auth/v1/user', { method: 'PUT', body: { password: e.target.elements.password.value } });
    e.target.reset();
    await enter();
    return 'Password aggiornata.';
  }));
  $('#logout').addEventListener('click', e => run(e, async () => { await call('/auth/v1/logout', { method: 'POST' }).catch(() => {}); leave(); return 'Sei uscito.'; }));

  const create = $('#create').elements;
  let slugEdited = false;
  create.slug.addEventListener('input', () => { slugEdited = create.slug.value !== ''; });
  create.name.addEventListener('input', () => {
    if (!slugEdited) create.slug.value = create.name.value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 64);
  });
  $('#create').addEventListener('submit', e => run(e, async () => {
    const name = create.name.value.trim();
    await call('/rest/v1/rpc/qr_create_code', { method: 'POST', body: { p_organization_id: orgId, p_name: name, p_slug: create.slug.value, p_url: cleanUrl(create.url.value) } });
    e.target.reset(); slugEdited = false;
    await load();
    return `"${name}" creato. Scarica il PNG e provalo con il telefono prima di stampare.`;
  }));

  const hash = new URLSearchParams(location.hash.slice(1));
  if (location.hash) history.replaceState(null, '', location.pathname);
  if (hash.get('type') === 'recovery' && hash.get('access_token')) { token = hash.get('access_token'); show('#reset'); }
  else if (token) enter().catch(err => { show('#login'); say(err.message, true); });
  else { show('#login'); if (hash.get('error')) say('Il link dell’email è scaduto o già usato. Richiedine un altro.', true); }
})();
