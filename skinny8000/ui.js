// ===================================
// UI.JS : pages, feuilles et petits utilitaires d'affichage
// ===================================

// ---------- Utilitaires ----------
export function esc(v) {
    return String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
// Jour en heure locale (toISOString décale d'un jour entre minuit et 1-2 h)
export function dayKey(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export function toJsDate(v) {
    if (!v) return new Date(NaN);
    if (typeof v.toDate === 'function') return v.toDate();
    if (typeof v.seconds === 'number') return new Date(v.seconds * 1000);
    return new Date(v);
}
export const kg = (n) => String(Math.round(Number(n) * 100) / 100).replace('.', ',');
export const fmtRest = (s) => (!s ? 'Aucun' : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);
export const REST_PRESETS = [0, 30, 45, 60, 75, 90, 120, 150, 180, 240, 300];
export const RPE = [['facile', 'Facile'], ['modere', 'Modéré'], ['dur', 'Dur'], ['echec', 'Échec'], ['mauvaise-exe', 'Mauvaise exé']];
export const rpeLabel = (k) => (RPE.find(([v]) => v === k) || [k, k])[1];

const fmt = (d, o) => d.toLocaleDateString('fr-FR', o);
export function daysAgo(d) {
    const a = new Date(); a.setHours(0, 0, 0, 0);
    const b = new Date(d); b.setHours(0, 0, 0, 0);
    const n = Math.round((a - b) / 86400000);
    return n <= 0 ? "aujourd'hui" : n === 1 ? 'hier' : `il y a ${n} j`;
}
// "60×10 · 60×9 · ↘48×8"
export function setsLine(sets) {
    return (sets || []).map((s) => `${s.isDrop ? '↘' : ''}${kg(s.weight)}×${s.reps}`).join(' · ');
}

export const ICON = {
    back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
    chev: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
    dots: '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    up: '<svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg>',
    down: '<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
};

// ---------- Toast ----------
let toastTimer = null;
export function toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg; el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2600);
}

// ---------- Feuille en bas d'écran ----------
let sheetOnClose = null;
export function openSheet(html, onClose) {
    const sheet = document.getElementById('sheet');
    const bd = document.getElementById('sheet-backdrop');
    sheet.innerHTML = `<div class="grab"></div>${html}`;
    sheet.hidden = false; bd.hidden = false;
    sheetOnClose = onClose || null;
    bd.onclick = closeSheet;
    return sheet;
}
export function closeSheet() {
    document.getElementById('sheet').hidden = true;
    document.getElementById('sheet-backdrop').hidden = true;
    const cb = sheetOnClose; sheetOnClose = null;
    if (cb) cb();
}
// Petite liste d'actions (menu ⋯)
export function actionSheet(title, items) {
    const sheet = openSheet(`<h2>${esc(title)}</h2><div class="list">${items.map((it, i) =>
        `<button class="row ${it.danger ? 'row-danger' : ''}" data-i="${i}"><div class="row-main"><div class="row-title">${esc(it.label)}</div></div></button>`).join('')}</div>
        <div class="actions"><button class="btn btn-block" data-close>Annuler</button></div>`);
    sheet.querySelector('[data-close]').onclick = closeSheet;
    sheet.querySelectorAll('[data-i]').forEach((b) => b.onclick = () => { closeSheet(); items[+b.dataset.i].run(); });
}
// Choix d'une durée de repos
export function pickRest(current, onPick) {
    const sheet = openSheet(`<h2>Temps de repos</h2><div class="grid-opts">${REST_PRESETS.map((s) =>
        `<button class="chip ${s === current ? 'on' : ''}" data-s="${s}">${fmtRest(s)}</button>`).join('')}</div>
        <div class="actions"><button class="btn btn-block" data-close>Annuler</button></div>`);
    sheet.querySelector('[data-close]').onclick = closeSheet;
    sheet.querySelectorAll('[data-s]').forEach((b) => b.onclick = () => { closeSheet(); onPick(+b.dataset.s); });
}

// Choix d'un exercice : recherche + filtre par groupe, création si absent
export function pickExercise(exercises, title, onPick, onCreate) {
    const groups = Object.keys(exercises).sort((a, b) => a.localeCompare(b));
    let group = '';
    const sheet = openSheet(`<h2>${esc(title)}</h2>
        <input class="search" type="search" placeholder="Rechercher un exercice" autocomplete="off">
        <div class="chips"><button class="chip on" data-g="">Tous</button>${groups.map((g) => `<button class="chip" data-g="${esc(g)}">${esc(g)}</button>`).join('')}</div>
        <div class="scroll"></div>`);
    const input = sheet.querySelector('.search');
    const list = sheet.querySelector('.scroll');
    const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const draw = () => {
        const q = norm(input.value.trim());
        let html = '';
        let exact = false;
        (group ? [group] : groups).forEach((g) => {
            const items = exercises[g].filter((e) => !q || norm(e.name).includes(q)).sort((a, b) => a.name.localeCompare(b.name));
            if (!items.length) return;
            if (items.some((e) => norm(e.name) === q)) exact = true;
            html += `<div class="pick-group">${esc(g)}</div>` + items.map((e) => `<button class="pick" data-n="${esc(e.name)}"><span>${esc(e.name)}</span></button>`).join('');
        });
        if (q && !exact && onCreate) {
            html += `<div class="pick-group">Nouvel exercice</div>
                <div class="inline" style="padding:4px 0 8px"><select class="input" data-newg>${groups.map((g) => `<option ${g === group ? 'selected' : ''}>${esc(g)}</option>`).join('')}<option value="Autre">Autre</option></select>
                <button class="btn btn-primary" data-create>Créer</button></div>`;
        }
        list.innerHTML = html || '<p class="empty">Aucun exercice.</p>';
        list.querySelectorAll('[data-n]').forEach((b) => b.onclick = () => { closeSheet(); onPick(b.dataset.n); });
        const c = list.querySelector('[data-create]');
        if (c) c.onclick = () => {
            const name = input.value.trim();
            const g = list.querySelector('[data-newg]').value;
            closeSheet(); onCreate(name, g); onPick(name);
        };
    };
    input.oninput = draw;
    sheet.querySelectorAll('[data-g]').forEach((b) => b.onclick = () => {
        group = b.dataset.g;
        sheet.querySelectorAll('[data-g]').forEach((x) => x.classList.toggle('on', x === b));
        draw();
    });
    draw();
}

// ---------- En-tête de page ----------
function head(title, backTo) {
    return `<div class="page-head">${backTo ? `<button class="icon-btn back" data-go="${backTo}" aria-label="Retour">${ICON.back}</button>` : ''}<h1>${esc(title)}</h1></div>`;
}
function bindGo(el, A) { el.querySelectorAll('[data-go]').forEach((b) => b.onclick = () => A.go(b.dataset.go)); }

// Dernière date à laquelle une séance type a été faite
function lastDoneByTemplate(S) {
    const m = {};
    S.sessions.forEach((s) => { if (s.templateId && !m[s.templateId]) m[s.templateId] = toJsDate(s.date); });
    return m;
}
export function sessionTitle(S, s) {
    if (s.templateName) return s.templateName;
    const t = S.templates.find((x) => x.id === s.templateId);
    return t ? t.name : 'Séance libre';
}

// ===================================
// ACCUEIL
// ===================================
export function renderHome(el, S, A) {
    const active = A.getActive();
    const today = new Date();
    let html = `<div class="home-date">${fmt(today, { weekday: 'long', day: 'numeric', month: 'long' })}</div>
        <div class="page-head" style="margin-top:0"><h1>Petit Muscle</h1></div>`;

    if (active) {
        const min = Math.floor((Date.now() - new Date(active.startTime)) / 60000);
        const done = active.exercises.reduce((n, e) => n + e.sets.filter((s) => s.done).length, 0);
        html += `<div class="card active-card"><h2>${esc(active.templateName || 'Séance libre')}</h2>
            <div class="meta">En cours · ${min} min · ${done} série${done > 1 ? 's' : ''} validée${done > 1 ? 's' : ''}</div>
            <div class="actions"><button class="btn btn-primary btn-lg" id="resume">Reprendre</button><button class="btn btn-lg btn-danger" id="discard">Abandonner</button></div></div>`;
    } else {
        const last = lastDoneByTemplate(S);
        const tpls = [...S.templates].sort((a, b) => (last[a.id] || 0) - (last[b.id] || 0));
        html += `<div class="section-title">Démarrer une séance</div><div class="list">`;
        tpls.forEach((t, i) => {
            const sub = `${t.exercises.length} exercice${t.exercises.length > 1 ? 's' : ''} · ${last[t.id] ? daysAgo(last[t.id]) : 'jamais faite'}`;
            html += `<button class="row" data-start="${esc(t.id)}"><div class="row-main"><div class="row-title">${esc(t.name)}</div><div class="row-sub">${esc(sub)}</div></div>${i === 0 && tpls.length > 1 ? '<span class="tag">À faire</span>' : ''}<span class="row-chev">${ICON.chev}</span></button>`;
        });
        html += `<button class="row" data-start=""><div class="row-main"><div class="row-title">Séance libre</div><div class="row-sub">Ajoute les exercices au fur et à mesure</div></div><span class="row-chev">${ICON.chev}</span></button></div>`;
        if (!S.templates.length) html += `<p class="muted small" style="margin:8px 4px">Astuce : crée tes séances types dans Plus › Mes séances.</p>`;
    }

    // Semaine
    html += `<div class="section-title">7 derniers jours</div><div class="card"><div class="week">`;
    let count = 0;
    for (let i = 6; i >= 0; i--) {
        const d = new Date(); d.setDate(today.getDate() - i);
        const k = dayKey(d);
        const w = S.sessions.some((s) => dayKey(toJsDate(s.date)) === k);
        const r = !w && S.restDays.some((x) => dayKey(toJsDate(x.date)) === k);
        if (w) count++;
        html += `<div class="d ${i === 0 ? 'today' : ''}"><div class="dn">${fmt(d, { weekday: 'short' }).slice(0, 3)}</div><div class="dd">${d.getDate()}</div><div class="dot ${w ? 'w' : r ? 'r' : ''}"></div></div>`;
    }
    const restToday = S.restDays.some((x) => dayKey(toJsDate(x.date)) === dayKey(today));
    html += `</div><div class="week-foot"><span>${count} séance${count > 1 ? 's' : ''}</span>${restToday ? '<span>Repos noté aujourd’hui</span>' : '<button class="btn btn-sm" id="rest-day">Jour de repos</button>'}</div></div>`;

    // Dernière séance
    const lastS = S.sessions[0];
    if (lastS) {
        html += `<div class="section-title">Dernière séance</div><div class="card hist">${histCardInner(S, lastS, false)}</div>`;
    }
    el.innerHTML = html;

    el.querySelectorAll('[data-start]').forEach((b) => b.onclick = () => A.startSession(b.dataset.start || null));
    const r = el.querySelector('#resume'); if (r) r.onclick = () => A.resumeSession();
    const d = el.querySelector('#discard'); if (d) d.onclick = () => A.discardSession();
    const rd = el.querySelector('#rest-day'); if (rd) rd.onclick = () => A.addRestDay();
}

// ===================================
// HISTORIQUE
// ===================================
function histCardInner(S, s, withMenu) {
    const d = toJsDate(s.date);
    const sets = s.exercises.reduce((n, e) => n + (e.sets || []).length, 0);
    const meta = [sessionTitle(S, s), s.duration ? `${s.duration} min` : null, `${sets} séries`].filter(Boolean).join(' · ');
    return `<div class="hist-head"><div class="row-main"><b>${fmt(d, { weekday: 'long', day: 'numeric', month: 'long' })}</b><span>${esc(meta)}</span></div>
        ${withMenu ? `<button class="icon-btn" data-menu="${esc(s.id)}" aria-label="Options">${ICON.dots}</button>` : ''}</div>
        ${s.exercises.map((e) => `<div class="hist-ex"><b>${esc(e.name)}</b><span>${esc(setsLine(e.sets))}</span></div>`).join('')}`;
}

export function renderHistory(el, S, A) {
    let html = head('Historique');
    if (!S.sessions.length) { el.innerHTML = html + '<p class="empty">Aucune séance enregistrée pour l’instant.</p>'; return; }
    let month = '';
    S.sessions.forEach((s) => {
        const m = fmt(toJsDate(s.date), { month: 'long', year: 'numeric' });
        if (m !== month) { month = m; html += `<div class="month">${esc(m)}</div>`; }
        html += `<div class="card hist">${histCardInner(S, s, true)}</div>`;
    });
    el.innerHTML = html;
    el.querySelectorAll('[data-menu]').forEach((b) => b.onclick = () => {
        actionSheet('Séance', [{ label: 'Supprimer cette séance', danger: true, run: () => { if (confirm('Supprimer définitivement cette séance ?')) A.deleteSession(b.dataset.menu); } }]);
    });
}

// ===================================
// PROGRÈS
// ===================================
let exChart = null, weightChart = null;
const chartColors = () => {
    const cs = getComputedStyle(document.body);
    return { accent: cs.getPropertyValue('--accent').trim(), muted: cs.getPropertyValue('--muted').trim(), border: cs.getPropertyValue('--border').trim() };
};

export function renderProgress(el, S, A, weights) {
    const now = new Date();
    const monday = new Date(now); monday.setHours(0, 0, 0, 0); monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const week = S.sessions.filter((s) => toJsDate(s.date) >= monday).length;
    const month = S.sessions.filter((s) => toJsDate(s.date) >= monthStart).length;

    // Exercices triés par fréquence
    const freq = {};
    S.sessions.forEach((s) => s.exercises.forEach((e) => { freq[e.name] = (freq[e.name] || 0) + 1; }));
    const exNames = Object.keys(freq).sort((a, b) => freq[b] - freq[a] || a.localeCompare(b));

    // Séries par groupe musculaire sur 30 jours
    const groupOf = {};
    Object.entries(S.exercises).forEach(([g, list]) => list.forEach((e) => { groupOf[e.name] = g; }));
    const since = new Date(); since.setDate(since.getDate() - 30);
    const byGroup = {};
    S.sessions.filter((s) => toJsDate(s.date) >= since).forEach((s) => s.exercises.forEach((e) => {
        const g = groupOf[e.name] || 'Autre';
        byGroup[g] = (byGroup[g] || 0) + (e.sets || []).filter((x) => !x.isDrop).length;
    }));
    const groups = Object.entries(byGroup).sort((a, b) => b[1] - a[1]);
    const maxG = Math.max(1, ...groups.map((g) => g[1]));

    el.innerHTML = head('Progrès') + `
        <div class="kpis"><div><b>${week}</b><span>cette semaine</span></div><div><b>${month}</b><span>ce mois-ci</span></div><div><b>${S.sessions.length}</b><span>au total</span></div></div>
        <div class="section-title">Par exercice</div>
        <div class="card">
            ${exNames.length ? `<select class="input" id="ex-select">${exNames.map((n) => `<option value="${esc(n)}">${esc(n)}</option>`).join('')}</select>
            <div id="ex-detail"></div>` : '<p class="empty">Les courbes apparaîtront après ta première séance.</p>'}
        </div>
        <div class="section-title">Séries par muscle · 30 jours</div>
        <div class="card bars">${groups.length ? groups.map(([g, n]) => `<div class="b"><span>${esc(g)}</span><i style="width:${(n / maxG) * 100}%"></i><em>${n}</em></div>`).join('') : '<p class="empty">Rien sur les 30 derniers jours.</p>'}</div>
        <div class="section-title">Poids du corps</div>
        <div class="card">
            <div class="inline"><input class="input" id="bw" type="text" inputmode="decimal" placeholder="Poids du jour (kg)"><button class="btn btn-primary" id="bw-save">Noter</button></div>
            <div id="bw-detail"></div>
        </div>`;

    const sel = el.querySelector('#ex-select');
    if (sel) { sel.onchange = () => drawExercise(el, S, sel.value); drawExercise(el, S, sel.value); }
    el.querySelector('#bw-save').onclick = () => {
        const v = parseFloat(el.querySelector('#bw').value.replace(',', '.'));
        if (!(v > 20 && v < 400)) { el.querySelector('#bw').classList.add('shake'); setTimeout(() => el.querySelector('#bw')?.classList.remove('shake'), 400); return; }
        A.saveWeight(v);
    };
    drawWeight(el, weights || []);
}

function drawExercise(el, S, name) {
    const pts = [];
    S.sessions.forEach((s) => {
        const e = s.exercises.find((x) => x.name === name);
        if (!e || !e.sets || !e.sets.length) return;
        const max = Math.max(...e.sets.map((x) => Number(x.weight) || 0));
        const best = e.sets.reduce((b, x) => (x.weight * x.reps > b.weight * b.reps ? x : b), e.sets[0]);
        const orm = Math.max(...e.sets.map((x) => (Number(x.weight) || 0) * (1 + (Number(x.reps) || 0) / 30)));
        pts.push({ date: toJsDate(s.date), max, best, orm, sets: e.sets });
    });
    pts.sort((a, b) => a.date - b.date);
    const rMax = Math.max(...pts.map((p) => p.max));
    const rOrm = Math.max(...pts.map((p) => p.orm));
    const rBest = pts.reduce((b, p) => (p.best.weight * p.best.reps > b.weight * b.reps ? p.best : b), pts[0].best);
    const recent = [...pts].reverse().slice(0, 5);
    el.querySelector('#ex-detail').innerHTML = `
        <div class="records"><div><b>${kg(rMax)} kg</b><span>charge max</span></div><div><b>${kg(rBest.weight)}×${rBest.reps}</b><span>meilleure série</span></div><div><b>${kg(Math.round(rOrm))} kg</b><span>1RM estimé</span></div></div>
        ${pts.length > 1 ? '<div class="chart-box"><canvas id="ex-chart"></canvas></div>' : ''}
        <div style="margin-top:10px">${recent.map((p) => `<div class="hist-ex"><b>${fmt(p.date, { weekday: 'short', day: 'numeric', month: 'short' })}</b><span>${esc(setsLine(p.sets))}</span></div>`).join('')}</div>`;
    if (exChart) { exChart.destroy(); exChart = null; }
    if (pts.length > 1 && typeof Chart !== 'undefined') {
        const c = chartColors();
        exChart = new Chart(el.querySelector('#ex-chart'), {
            type: 'line',
            data: { labels: pts.map((p) => fmt(p.date, { day: 'numeric', month: 'short' })), datasets: [{ label: 'Charge max (kg)', data: pts.map((p) => p.max), borderColor: c.accent, backgroundColor: c.accent, tension: 0.25, pointRadius: 3 }] },
            options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { ticks: { color: c.muted, maxTicksLimit: 6 }, grid: { display: false } }, y: { ticks: { color: c.muted }, grid: { color: c.border } } } }
        });
    }
}

function drawWeight(el, weights) {
    const box = el.querySelector('#bw-detail');
    if (!weights.length) { box.innerHTML = ''; return; }
    const last = weights[weights.length - 1];
    box.innerHTML = `<p class="muted small" style="margin-top:10px">Dernier : <b style="color:var(--text)">${kg(last.weight)} kg</b> · ${fmt(toJsDate(last.date), { day: 'numeric', month: 'short' })}</p>${weights.length > 1 ? '<div class="chart-box"><canvas id="bw-chart"></canvas></div>' : ''}`;
    if (weightChart) { weightChart.destroy(); weightChart = null; }
    if (weights.length > 1 && typeof Chart !== 'undefined') {
        const c = chartColors();
        weightChart = new Chart(el.querySelector('#bw-chart'), {
            type: 'line',
            data: { labels: weights.map((w) => fmt(toJsDate(w.date), { day: 'numeric', month: 'short' })), datasets: [{ data: weights.map((w) => w.weight), borderColor: c.accent, backgroundColor: c.accent, tension: 0.25, pointRadius: 3 }] },
            options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { ticks: { color: c.muted, maxTicksLimit: 6 }, grid: { display: false } }, y: { ticks: { color: c.muted }, grid: { color: c.border } } } }
        });
    }
}

// ===================================
// PLUS
// ===================================
export function renderMore(el, S, A) {
    const row = (go, title, sub) => `<button class="row" data-go="${go}"><div class="row-main"><div class="row-title">${title}</div>${sub ? `<div class="row-sub">${sub}</div>` : ''}</div><span class="row-chev">${ICON.chev}</span></button>`;
    el.innerHTML = head('Plus') + `<div class="list">
        ${row('templates', 'Mes séances', `${S.templates.length} séance${S.templates.length > 1 ? 's' : ''} type`)}
        ${row('exercises', 'Exercices', 'Ajouter ou retirer des exercices')}
        ${row('settings', 'Réglages', 'Thème, séries, repos, ressenti, données')}
        </div>
        <div class="list" style="margin-top:12px"><button class="row row-danger" id="logout"><div class="row-main"><div class="row-title">Déconnexion</div><div class="row-sub">${esc(S.email || '')}</div></div></button></div>
        <p class="muted small" style="text-align:center;margin-top:16px">Petit Muscle · v2.0</p>`;
    bindGo(el, A);
    el.querySelector('#logout').onclick = () => A.logout();
}

// ===================================
// SÉANCES TYPES
// ===================================
export function renderTemplates(el, S, A) {
    const tpls = [...S.templates].sort((a, b) => a.name.localeCompare(b.name));
    el.innerHTML = head('Mes séances', 'more') + (tpls.length ? `<div class="list">${tpls.map((t) =>
        `<button class="row" data-edit="${esc(t.id)}"><div class="row-main"><div class="row-title">${esc(t.name)}</div><div class="row-sub">${esc(t.exercises.join(', '))}</div></div><span class="row-chev">${ICON.chev}</span></button>`).join('')}</div>`
        : '<p class="empty">Aucune séance type. Crée la première : tu la lanceras en un geste depuis l’accueil.</p>')
        + `<button class="btn btn-primary btn-block btn-lg" id="new-tpl" style="margin-top:16px">Nouvelle séance</button>`;
    bindGo(el, A);
    el.querySelectorAll('[data-edit]').forEach((b) => b.onclick = () => A.go('template-edit', b.dataset.edit));
    el.querySelector('#new-tpl').onclick = () => A.go('template-edit', null);
}

export function renderTemplateEdit(el, S, A, id) {
    const tpl = id ? S.templates.find((t) => t.id === id) : null;
    const defSets = S.settings.defaultSets || 3;
    const defRest = S.settings.defaultRest ?? 90;
    const draft = {
        name: tpl ? tpl.name : '',
        items: tpl ? tpl.exercises.map((n) => ({ name: n, sets: (tpl.setsByEx || {})[n] || defSets, rest: (tpl.restByEx || {})[n] ?? defRest })) : []
    };

    const draw = () => {
        el.innerHTML = head(tpl ? 'Modifier la séance' : 'Nouvelle séance', 'templates') + `
            <label class="field"><span>Nom</span><input class="input" id="tpl-name" placeholder="Ex. Push, Jambes, Haut du corps" value="${esc(draft.name)}"></label>
            <div class="section-title" style="margin-top:8px">Exercices</div>
            <div class="list">${draft.items.length ? draft.items.map((it, i) => `
                <div class="tpl-ex" data-i="${i}"><div class="row-main"><div class="row-title">${esc(it.name)}</div>
                    <div class="cfg"><select data-k="sets">${[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `<option value="${n}" ${n === it.sets ? 'selected' : ''}>${n} série${n > 1 ? 's' : ''}</option>`).join('')}</select>
                    <select data-k="rest">${REST_PRESETS.map((s) => `<option value="${s}" ${s === it.rest ? 'selected' : ''}>Repos ${fmtRest(s)}</option>`).join('')}</select></div></div>
                    <button class="icon-btn" data-mv="-1" aria-label="Monter" ${i === 0 ? 'disabled style="opacity:.3"' : ''}>${ICON.up}</button>
                    <button class="icon-btn" data-mv="1" aria-label="Descendre" ${i === draft.items.length - 1 ? 'disabled style="opacity:.3"' : ''}>${ICON.down}</button>
                    <button class="icon-btn" data-rm aria-label="Retirer">${ICON.x}</button></div>`).join('') : '<p class="empty">Aucun exercice.</p>'}</div>
            <button class="btn btn-block" id="tpl-add" style="margin-top:10px">${'+ Ajouter un exercice'}</button>
            <button class="btn btn-primary btn-block btn-lg" id="tpl-save" style="margin-top:20px">Enregistrer</button>
            ${tpl ? '<button class="btn btn-danger btn-block" id="tpl-del" style="margin-top:10px">Supprimer cette séance</button>' : ''}`;
        bindGo(el, A);
        const nameIn = el.querySelector('#tpl-name');
        nameIn.oninput = () => { draft.name = nameIn.value; };
        el.querySelectorAll('.tpl-ex').forEach((row) => {
            const i = +row.dataset.i;
            row.querySelectorAll('select').forEach((s) => s.onchange = () => { draft.items[i][s.dataset.k] = +s.value; });
            row.querySelectorAll('[data-mv]').forEach((b) => b.onclick = () => {
                const j = i + +b.dataset.mv;
                [draft.items[i], draft.items[j]] = [draft.items[j], draft.items[i]]; draw();
            });
            row.querySelector('[data-rm]').onclick = () => { draft.items.splice(i, 1); draw(); };
        });
        el.querySelector('#tpl-add').onclick = () => pickExercise(S.exercises, 'Ajouter un exercice', (name) => {
            if (!draft.items.some((x) => x.name === name)) draft.items.push({ name, sets: defSets, rest: defRest });
            draw();
        }, (name, g) => A.addExercise(name, g, true));
        el.querySelector('#tpl-save').onclick = () => {
            const name = draft.name.trim();
            if (!name) { nameIn.classList.add('shake'); nameIn.focus(); setTimeout(() => nameIn.classList.remove('shake'), 400); return; }
            if (!draft.items.length) { toast('Ajoute au moins un exercice'); return; }
            const groupOf = {};
            Object.entries(S.exercises).forEach(([g, l]) => l.forEach((e) => { groupOf[e.name] = g; }));
            A.saveTemplate(id, {
                name,
                exercises: draft.items.map((x) => x.name),
                muscleGroups: [...new Set(draft.items.map((x) => groupOf[x.name]).filter(Boolean))],
                setsByEx: Object.fromEntries(draft.items.map((x) => [x.name, x.sets])),
                restByEx: Object.fromEntries(draft.items.map((x) => [x.name, x.rest]))
            });
        };
        const del = el.querySelector('#tpl-del');
        if (del) del.onclick = () => { if (confirm(`Supprimer la séance « ${draft.name} » ?`)) A.deleteTemplate(id); };
    };
    draw();
}

// ===================================
// EXERCICES
// ===================================
export function renderExercises(el, S, A) {
    const groups = Object.keys(S.exercises).sort((a, b) => a.localeCompare(b));
    el.innerHTML = head('Exercices', 'more') + `
        <div class="card"><label class="field"><span>Nouvel exercice</span><input class="input" id="nx-name" placeholder="Ex. Hip thrust"></label>
        <div class="inline"><input class="input" id="nx-group" list="nx-groups" placeholder="Groupe (ex. Jambes)"><datalist id="nx-groups">${groups.map((g) => `<option value="${esc(g)}">`).join('')}</datalist>
        <button class="btn btn-primary" id="nx-add">Ajouter</button></div></div>
        <input class="search" id="ex-q" type="search" placeholder="Rechercher" style="margin-top:16px">
        <div id="ex-list"></div>`;
    bindGo(el, A);
    const list = el.querySelector('#ex-list');
    const q = el.querySelector('#ex-q');
    const draw = () => {
        const s = q.value.trim().toLowerCase();
        list.innerHTML = groups.map((g) => {
            const items = S.exercises[g].filter((e) => !s || e.name.toLowerCase().includes(s)).sort((a, b) => a.name.localeCompare(b.name));
            if (!items.length) return '';
            return `<div class="section-title">${esc(g)}</div><div class="list">${items.map((e) =>
                `<div class="row" style="min-height:50px;padding:4px 6px 4px 14px"><div class="row-main"><div class="row-title" style="font-weight:500">${esc(e.name)}</div></div>
                <button class="icon-btn" data-del="${esc(e.id)}" data-name="${esc(e.name)}" aria-label="Supprimer">${ICON.x}</button></div>`).join('')}</div>`;
        }).join('') || '<p class="empty">Aucun exercice.</p>';
        list.querySelectorAll('[data-del]').forEach((b) => b.onclick = () => {
            if (confirm(`Supprimer « ${b.dataset.name} » de la liste ? (l’historique est conservé)`)) A.deleteExercise(b.dataset.del);
        });
    };
    q.oninput = draw;
    draw();
    el.querySelector('#nx-add').onclick = () => {
        const n = el.querySelector('#nx-name').value.trim();
        let g = el.querySelector('#nx-group').value.trim();
        if (!n || !g) { toast('Indique le nom et le groupe'); return; }
        g = g.charAt(0).toUpperCase() + g.slice(1);
        A.addExercise(n, g);
    };
}

// ===================================
// RÉGLAGES
// ===================================
export function renderSettings(el, S, A) {
    const st = S.settings;
    const light = st.theme === 'theme-light';
    el.innerHTML = head('Réglages', 'more') + `
        <div class="section-title">Affichage</div>
        <div class="list"><div class="setting"><span>Thème</span><div class="seg"><button data-theme="theme-marine" class="${light ? '' : 'on'}">Sombre</button><button data-theme="theme-light" class="${light ? 'on' : ''}">Clair</button></div></div></div>
        <div class="section-title">Pendant la séance</div>
        <div class="list">
            <div class="setting"><span>Séries par défaut</span><select id="st-sets">${[1, 2, 3, 4, 5, 6].map((n) => `<option value="${n}" ${n === (st.defaultSets || 3) ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
            <div class="setting"><span>Repos par défaut</span><select id="st-rest">${REST_PRESETS.map((s) => `<option value="${s}" ${s === (st.defaultRest ?? 90) ? 'selected' : ''}>${fmtRest(s)}</option>`).join('')}</select></div>
            <div class="setting"><span>Objectif de répétitions</span><select id="st-reps">${['6-8', '8-10', '10-12', '12-15'].map((r) => `<option ${r === (st.repTarget || '8-10') ? 'selected' : ''}>${r}</option>`).join('')}</select></div>
            <div class="setting"><span>Noter le ressenti</span><label class="switch"><input type="checkbox" id="st-rpe" ${st.showRPE !== false ? 'checked' : ''}><i></i></label></div>
            <div class="setting"><span>Son en fin de repos</span><label class="switch"><input type="checkbox" id="st-sound" ${st.sound !== false ? 'checked' : ''}><i></i></label></div>
        </div>
        <div class="section-title">Données</div>
        <div class="list">
            <button class="row" id="st-export"><div class="row-main"><div class="row-title">Exporter mes données</div><div class="row-sub">Fichier JSON</div></div></button>
            <button class="row row-danger" id="st-delete"><div class="row-main"><div class="row-title">Supprimer toutes mes données</div><div class="row-sub">Irréversible</div></div></button>
        </div>`;
    bindGo(el, A);
    el.querySelectorAll('[data-theme]').forEach((b) => b.onclick = () => {
        A.saveSettings({ theme: b.dataset.theme });
        el.querySelectorAll('[data-theme]').forEach((x) => x.classList.toggle('on', x === b));
    });
    el.querySelector('#st-sets').onchange = (e) => A.saveSettings({ defaultSets: +e.target.value });
    el.querySelector('#st-rest').onchange = (e) => A.saveSettings({ defaultRest: +e.target.value });
    el.querySelector('#st-reps').onchange = (e) => A.saveSettings({ repTarget: e.target.value });
    el.querySelector('#st-rpe').onchange = (e) => A.saveSettings({ showRPE: e.target.checked });
    el.querySelector('#st-sound').onchange = (e) => A.saveSettings({ sound: e.target.checked });
    el.querySelector('#st-export').onclick = () => A.exportData();
    el.querySelector('#st-delete').onclick = () => A.deleteAll();
}
