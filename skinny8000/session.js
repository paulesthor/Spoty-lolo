// ===================================
// SESSION.JS : la séance en cours (écran principal à la salle)
// Tout est gardé dans le téléphone (localStorage) à chaque geste.
// ===================================
import { esc, kg, fmtRest, RPE, ICON, toast, openSheet, closeSheet, actionSheet, pickRest, pickExercise, setsLine, toJsDate } from './ui.js';

const KEY = 'skiny8000-active-session';
const REST_KEY = 'skiny8000-rest';

// Pas de progression conseillé par exercice (kg)
const INCREMENT = {
    "Développé couché (Barre)": 2.5, "Développé couché (Haltères)": 2, "Développé incliné (Barre)": 2.5, "Développé incliné (Haltères)": 2,
    "Écartés (Haltères)": 1, "Écartés (Poulie)": 1.25, "Dips (Pectoraux)": 2.5, "Tractions (Pronation)": 2.5, "Tirage vertical (Lat Pulldown)": 2.5,
    "Rowing (Barre)": 2.5, "Rowing (Haltère unilatéral)": 2, "Soulevé de terre (Deadlift)": 5, "Squat (Barre)": 5, "Presse à cuisses (Leg Press)": 10,
    "Fentes (Lunges)": 2, "Leg Extensions": 2.5, "Leg Curls (Ischios)": 2.5, "Développé militaire (Barre)": 2.5, "Développé (Haltères)": 2,
    "Élévations latérales": 1, "Oiseau (Reverse Flys)": 1, "Curl (Barre)": 2.5, "Curl (Haltères)": 1, "Extension poulie (Pushdowns)": 2.5, "Skullcrushers (Barre EZ)": 2.5
};

let st = null;          // état de la séance
let ctx = null;         // { el, S, A }
let tick = null;
let wakeLock = null;
let audio = null;
let restAlerted = false;

const num = (v) => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isNaN(n) ? null : n; };
const save = () => { if (st) localStorage.setItem(KEY, JSON.stringify(st)); };
const restMap = () => { try { return JSON.parse(localStorage.getItem(REST_KEY) || '{}'); } catch (e) { return {}; } };

// ---------- État ----------
export function getActive() {
    if (st) return st;
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    try {
        const p = JSON.parse(raw);
        if (p.v === 2) st = p;
        else if (Array.isArray(p.exercisesQueue)) st = fromOldFormat(p);
        else { localStorage.removeItem(KEY); return null; }
        save();
        return st;
    } catch (e) { localStorage.removeItem(KEY); return null; }
}

// Séance commencée avec l'ancienne version de l'app
function fromOldFormat(p) {
    return {
        v: 2, templateId: p.templateId || 'none', templateName: '', startTime: p.startTime || new Date().toISOString(),
        restEndAt: null, restTotal: 0,
        exercises: p.exercisesQueue.map((ex) => {
            const sets = (ex.currentSetsData || []).map((s) => ({ weight: kg(s.weight), reps: String(s.reps), done: true, isDrop: !!s.isDrop }));
            const real = sets.filter((s) => !s.isDrop).length;
            for (let i = real; i < (ex.plannedSets || 3); i++) sets.push({ weight: '', reps: '', done: false, isDrop: false });
            const lastRpe = (ex.currentSetsData || []).slice(-1)[0]?.rpe || null;
            return { name: ex.name, rest: 90, rpe: lastRpe, collapsed: false, prev: [], lastDate: null, goal: '', sets };
        })
    };
}

export function clearActive() {
    localStorage.removeItem(KEY);
    st = null;
    clearInterval(tick); tick = null;
    renderRestBar();
    releaseWake();
}

function lastPerf(S, name) {
    const n = name.toLowerCase().trim();
    for (const s of S.sessions) {
        const e = (s.exercises || []).find((x) => x.name.toLowerCase().trim() === n);
        if (e && e.sets && e.sets.length) return { date: toJsDate(s.date), ex: e };
    }
    return null;
}

function goalText(S, name, last) {
    if (!last) return '';
    const first = last.ex.sets.find((s) => !s.isDrop) || last.ex.sets[0];
    const rpe = first.rpe || last.ex.notes || 'modere';
    const inc = INCREMENT[name] || 1.25;
    const [minR, maxR] = (S.settings.repTarget || '8-10').split('-').map(Number);
    if (rpe === 'mauvaise-exe') return `−${kg(inc)} kg`;
    if (rpe === 'facile') return `+${kg(inc)} kg`;
    if (rpe === 'echec') return `= ${kg(first.weight)} kg`;
    if (first.reps >= maxR) return `+${kg(inc)} kg`;
    if (first.reps < minR) return `−${kg(inc)} kg`;
    return '+1 rép.';
}

function makeExercise(S, name, sets, rest) {
    const last = lastPerf(S, name);
    const prev = last ? last.ex.sets.filter((s) => !s.isDrop).map((s) => ({ w: Number(s.weight) || 0, r: Number(s.reps) || 0 })) : [];
    const n = sets || S.settings.defaultSets || 3;
    return {
        name,
        rest: rest ?? restMap()[name] ?? (S.settings.defaultRest ?? 90),
        rpe: null, collapsed: false,
        prev, lastDate: last ? last.date.toISOString() : null, goal: goalText(S, name, last),
        sets: Array.from({ length: n }, () => ({ weight: '', reps: '', done: false, isDrop: false }))
    };
}

export function createSession(S, template) {
    st = {
        v: 2, templateId: template ? template.id : 'none', templateName: template ? template.name : '',
        startTime: new Date().toISOString(), restEndAt: null, restTotal: 0,
        exercises: template ? template.exercises.map((n) => makeExercise(S, n, (template.setsByEx || {})[n], (template.restByEx || {})[n])) : []
    };
    save();
}

// Valeurs suggérées (en gris) pour chaque ligne : séance précédente, ou ce qu'on vient de faire
function placeholders(e) {
    const out = [];
    let k = 0;            // numéro de série (hors dégressives)
    let prevEff = null;   // ligne précédente { w, r, done, isDrop }
    let lastReal = null;  // dernière série normale
    e.sets.forEach((s) => {
        let w = '', r = '';
        if (s.isDrop) {
            const base = prevEff ? num(prevEff.w) : null;
            if (base) w = kg(Math.round(base * 0.8 * 2) / 2);
        } else {
            k++;
            const pCur = e.prev[k - 1], pPrev = e.prev[k - 2];
            if (lastReal && lastReal.done && num(lastReal.w) !== null) {
                // Même charge que la dernière fois sur la série d'avant : on suit l'ancien schéma, sinon on garde la charge du jour
                w = (pCur && pPrev && num(lastReal.w) === pPrev.w) ? kg(pCur.w) : kg(num(lastReal.w));
            } else if (pCur) w = kg(pCur.w);
            else if (lastReal && num(lastReal.w) !== null) w = kg(num(lastReal.w));
            if (pCur) r = String(pCur.r);
            else if (lastReal && lastReal.r !== '') r = String(lastReal.r);
        }
        out.push({ w, r, k });
        const eff = { w: s.weight !== '' ? s.weight : w, r: s.reps !== '' ? s.reps : r, done: s.done, isDrop: s.isDrop };
        prevEff = eff;
        if (!s.isDrop) lastReal = eff;
    });
    return out;
}

// ---------- Affichage ----------
export function mount(el, S, A) {
    ctx = { el, S, A };
    getActive();
    if (!st) return;
    document.body.classList.add('in-session');
    el.onclick = onClick;
    el.oninput = onInput;
    render();
    startTick();
    requestWake();
}
export function unmount() {
    document.body.classList.remove('in-session');
    if (ctx) { ctx.el.onclick = null; ctx.el.oninput = null; }
}
export function refreshData(S) { if (ctx) ctx.S = S; }

function elapsed() {
    const s = Math.max(0, Math.floor((Date.now() - new Date(st.startTime)) / 1000));
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
    return (h ? `${h}:${String(m).padStart(2, '0')}` : `${m}`) + `:${String(ss).padStart(2, '0')}`;
}

function render() {
    const { el, S } = ctx;
    const cur = st.exercises.findIndex((e) => e.sets.some((s) => !s.done));
    el.innerHTML = `<div class="session-top">
            <button class="icon-btn" data-act="home" aria-label="Accueil">${ICON.back}</button>
            <div class="t"><b>${esc(st.templateName || 'Séance libre')}</b><span class="num" id="elapsed">${elapsed()}</span></div>
            <button class="btn btn-primary btn-sm" data-act="finish">Terminer</button>
        </div>
        ${st.exercises.map((e, i) => exHtml(S, e, i, i === cur)).join('')}
        ${st.exercises.length ? '' : '<p class="empty">Ajoute ton premier exercice.</p>'}
        <button class="btn btn-block btn-lg" data-act="add">+ Ajouter un exercice</button>
        <button class="btn btn-ghost btn-block" data-act="discard" style="color:var(--danger);margin-top:6px">Abandonner la séance</button>`;
}

function exHtml(S, e, i, isCur) {
    const ph = placeholders(e);
    const done = e.sets.filter((s) => s.done);
    const allDone = e.sets.length > 0 && done.length === e.sets.length;
    const lastDate = e.lastDate ? new Date(e.lastDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) : null;
    const rows = e.sets.map((s, si) => {
        const p = ph[si];
        const pv = !s.isDrop && e.prev[p.k - 1] ? `${kg(e.prev[p.k - 1].w)}×${e.prev[p.k - 1].r}` : '—';
        return `<tr class="${s.done ? 'done' : ''} ${s.isDrop ? 'drop' : ''}">
            <td class="n">${s.isDrop ? '↘' : p.k}</td>
            <td class="prev num">${s.isDrop ? 'dégr.' : pv}</td>
            <td><input type="text" inputmode="decimal" autocomplete="off" data-ei="${i}" data-si="${si}" data-f="weight" value="${esc(s.weight)}" placeholder="${esc(p.w || 'kg')}"></td>
            <td><input type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" data-ei="${i}" data-si="${si}" data-f="reps" value="${esc(s.reps)}" placeholder="${esc(p.r || 'reps')}"></td>
            <td class="ok"><button class="check" data-act="check" data-ei="${i}" data-si="${si}" aria-label="Valider la série">${ICON.check}</button></td></tr>`;
    }).join('');
    const showRpe = S.settings.showRPE !== false;
    return `<div class="ex ${isCur ? 'current' : ''} ${allDone ? 'done' : ''} ${e.collapsed ? 'collapsed' : ''}" id="ex-${i}">
        <div class="ex-head">
            <button class="name" data-act="toggle" data-ei="${i}">${allDone ? `<span class="ex-check">${ICON.check}</span>` : ''}${esc(e.name)}<small>${done.length}/${e.sets.length} série${e.sets.length > 1 ? 's' : ''}</small></button>
            <button class="icon-btn" data-act="menu" data-ei="${i}" aria-label="Options">${ICON.dots}</button>
        </div>
        <div class="ex-info"><button class="rest-chip" data-act="rest" data-ei="${i}">${ICON.clock}${fmtRest(e.rest)}</button>${lastDate ? `<span>Dernière fois le ${lastDate}</span>` : '<span>Première fois</span>'}${e.goal ? `<span class="tag">Objectif ${esc(e.goal)}</span>` : ''}</div>
        <table class="sets"><thead><tr><th>Série</th><th>Préc.</th><th>kg</th><th>Reps</th><th></th></tr></thead><tbody>${rows}</tbody></table>
        ${showRpe ? `<div class="rpe"><span>Ressenti</span>${RPE.map(([v, l]) => `<button class="chip ${e.rpe === v ? 'on' : ''}" data-act="rpe" data-ei="${i}" data-v="${v}">${l}</button>`).join('')}</div>` : ''}
        <div class="ex-foot">
            <button class="btn btn-sm" data-act="addset" data-ei="${i}">+ Série</button>
            ${done.length ? `<button class="btn btn-sm" data-act="drop" data-ei="${i}">Dégressive</button>` : ''}
            <button class="btn btn-sm" data-act="rmset" data-ei="${i}" ${e.sets.length ? '' : 'disabled'}>− Série</button>
        </div>
        <div class="ex-summary num">${done.length ? esc(setsLine(done.map((s) => ({ weight: num(s.weight) ?? 0, reps: s.reps, isDrop: s.isDrop })))) : 'Aucune série validée'}</div>
    </div>`;
}

function scrollToEx(i) {
    const n = document.getElementById(`ex-${i}`);
    if (n) n.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ---------- Gestes ----------
function onInput(ev) {
    const t = ev.target;
    if (!t.dataset || t.dataset.f === undefined) return;
    const s = st.exercises[+t.dataset.ei]?.sets[+t.dataset.si];
    if (!s) return;
    s[t.dataset.f] = t.value.trim();
    save();
}

function onClick(ev) {
    const b = ev.target.closest('[data-act]');
    if (!b) return;
    const act = b.dataset.act;
    const i = b.dataset.ei !== undefined ? +b.dataset.ei : null;
    const e = i !== null ? st.exercises[i] : null;
    const { S, A } = ctx;

    if (act === 'home') return A.go('home');
    if (act === 'finish') return finish();
    if (act === 'discard') {
        if (confirm('Abandonner la séance ? Rien ne sera enregistré.')) { clearActive(); A.sessionEnded(); }
        return;
    }
    if (act === 'add') {
        return pickExercise(S.exercises, 'Ajouter un exercice', (name) => {
            st.exercises.push(makeExercise(ctx.S, name));
            save(); render(); scrollToEx(st.exercises.length - 1);
        }, (name, g) => A.addExercise(name, g, true));
    }
    if (act === 'check') return toggleSet(i, +b.dataset.si);
    if (act === 'toggle') { e.collapsed = !e.collapsed; save(); render(); return; }
    if (act === 'rpe') { e.rpe = e.rpe === b.dataset.v ? null : b.dataset.v; save(); render(); return; }
    if (act === 'rest') return changeRest(i);
    if (act === 'addset') {
        e.sets.push({ weight: '', reps: '', done: false, isDrop: false });
        e.collapsed = false; save(); render(); return;
    }
    if (act === 'drop') {
        // La dégressive suit la dernière série validée
        let at = -1;
        e.sets.forEach((s, k) => { if (s.done) at = k; });
        e.sets.splice(at + 1, 0, { weight: '', reps: '', done: false, isDrop: true });
        save(); render(); return;
    }
    if (act === 'rmset') {
        let k = -1;
        e.sets.forEach((s, j) => { if (!s.done) k = j; });
        if (k === -1) {
            if (!confirm('Toutes les séries sont validées. Retirer la dernière ?')) return;
            k = e.sets.length - 1;
        }
        e.sets.splice(k, 1); save(); render(); return;
    }
    if (act === 'menu') {
        return actionSheet(e.name, [
            { label: `Temps de repos (${fmtRest(e.rest)})`, run: () => changeRest(i) },
            {
                label: 'Remplacer l’exercice', run: () => pickExercise(S.exercises, 'Remplacer par', (name) => {
                    if (e.sets.some((s) => s.done) && !confirm('Les séries déjà validées de cet exercice seront perdues. Continuer ?')) return;
                    st.exercises[i] = makeExercise(ctx.S, name, e.sets.filter((s) => !s.isDrop).length || undefined);
                    save(); render();
                }, (name, g) => A.addExercise(name, g, true))
            },
            ...(i > 0 ? [{ label: 'Monter', run: () => { [st.exercises[i - 1], st.exercises[i]] = [st.exercises[i], st.exercises[i - 1]]; save(); render(); } }] : []),
            ...(i < st.exercises.length - 1 ? [{ label: 'Descendre', run: () => { [st.exercises[i + 1], st.exercises[i]] = [st.exercises[i], st.exercises[i + 1]]; save(); render(); } }] : []),
            {
                label: 'Retirer de la séance', danger: true, run: () => {
                    if (e.sets.some((s) => s.done) && !confirm('Retirer cet exercice et ses séries validées ?')) return;
                    st.exercises.splice(i, 1); save(); render();
                }
            }
        ]);
    }
}

function changeRest(i) {
    const e = st.exercises[i];
    pickRest(e.rest, (sec) => {
        e.rest = sec;
        const m = restMap(); m[e.name] = sec; localStorage.setItem(REST_KEY, JSON.stringify(m));
        save(); render();
    });
}

function shake(input) {
    if (!input) return;
    input.classList.remove('shake'); void input.offsetWidth; input.classList.add('shake');
    input.focus();
    setTimeout(() => input.classList.remove('shake'), 400);
}

function toggleSet(i, si) {
    const e = st.exercises[i];
    const s = e.sets[si];
    unlockAudio();
    if (s.done) { s.done = false; save(); render(); return; }
    const p = placeholders(e)[si];
    const q = (f) => ctx.el.querySelector(`input[data-ei="${i}"][data-si="${si}"][data-f="${f}"]`);
    const r = parseInt(s.reps !== '' ? s.reps : p.r, 10);
    if (!(r > 0)) return shake(q('reps'));
    const wRaw = s.weight !== '' ? s.weight : p.w;
    const w = wRaw === '' ? 0 : num(wRaw);
    if (w === null || w < 0) return shake(q('weight'));
    s.weight = kg(w); s.reps = String(r); s.done = true;
    if (navigator.vibrate) navigator.vibrate(30);

    // Repos automatique (pas entre une série et sa dégressive)
    const next = e.sets[si + 1];
    if (!s.isDrop && !(next && next.isDrop && !next.done) && e.rest > 0) startRest(e.rest, e.name);

    const finished = e.sets.every((x) => x.done);
    if (finished) e.collapsed = true;
    save(); render();
    if (finished) {
        const n = st.exercises.findIndex((x) => x.sets.some((y) => !y.done));
        if (n !== -1) { st.exercises[n].collapsed = false; save(); render(); setTimeout(() => scrollToEx(n), 50); }
    }
}

// ---------- Fin de séance ----------
function finish() {
    const { A } = ctx;
    const doneEx = st.exercises.map((e) => ({ e, sets: e.sets.filter((s) => s.done && num(s.weight) !== null && parseInt(s.reps, 10) > 0) })).filter((x) => x.sets.length);
    if (!doneEx.length) {
        const sh = openSheet(`<h2>Aucune série validée</h2><p class="muted">Valide une série avec la coche pour l’enregistrer.</p>
            <div class="actions"><button class="btn btn-primary btn-lg" data-c>Continuer la séance</button><button class="btn btn-danger" data-d>Abandonner la séance</button></div>`);
        sh.querySelector('[data-c]').onclick = closeSheet;
        sh.querySelector('[data-d]').onclick = () => { closeSheet(); clearActive(); A.sessionEnded(); };
        return;
    }
    const minutes = Math.max(1, Math.round((Date.now() - new Date(st.startTime)) / 60000));
    const nSets = doneEx.reduce((n, x) => n + x.sets.length, 0);
    const volume = doneEx.reduce((v, x) => v + x.sets.reduce((a, s) => a + num(s.weight) * parseInt(s.reps, 10), 0), 0);
    const pending = st.exercises.reduce((n, e) => n + e.sets.filter((s) => !s.done && (s.weight !== '' || s.reps !== '')).length, 0);
    const sh = openSheet(`<h2>Terminer la séance ?</h2>
        <div class="stats3"><div><b>${minutes}</b><span>minutes</span></div><div><b>${nSets}</b><span>séries</span></div><div><b>${volume >= 10000 ? kg(Math.round(volume / 100) / 10) + ' t' : Math.round(volume) + ' kg'}</b><span>soulevés</span></div></div>
        ${pending ? `<p class="muted small" style="margin-top:8px">${pending} série${pending > 1 ? 's' : ''} remplie${pending > 1 ? 's' : ''} mais non validée${pending > 1 ? 's' : ''} : elle${pending > 1 ? 's' : ''} ne ser${pending > 1 ? 'ont' : 'a'} pas enregistrée${pending > 1 ? 's' : ''}.</p>` : ''}
        <div class="actions"><button class="btn btn-primary btn-lg" data-s>Enregistrer</button><button class="btn" data-c>Continuer la séance</button></div>`);
    sh.querySelector('[data-c]').onclick = closeSheet;
    sh.querySelector('[data-s]').onclick = async (ev) => {
        ev.currentTarget.disabled = true;
        const exercises = doneEx.map(({ e, sets }) => {
            let n = 0;
            const rpe = e.rpe || 'modere';
            return {
                name: e.name, notes: rpe,
                sets: sets.map((s) => { if (!s.isDrop) n++; return { setNumber: Math.max(n, 1), weight: num(s.weight), reps: parseInt(s.reps, 10), rpe, isDrop: !!s.isDrop }; })
            };
        });
        const ok = await A.saveSession({ templateId: st.templateId, templateName: st.templateName || '', date: new Date(), duration: minutes, exercises });
        if (ok) { closeSheet(); clearActive(); A.sessionEnded('Séance enregistrée'); }
        else ev.currentTarget.disabled = false;
    };
}

// ---------- Minuteur de repos ----------
function startRest(sec, name) {
    st.restEndAt = Date.now() + sec * 1000;
    st.restTotal = sec;
    st.restName = name;
    restAlerted = false;
    save();
    startTick();
    renderRestBar();
}

function startTick() {
    if (tick) return;
    tick = setInterval(() => {
        if (!st) return;
        const el = document.getElementById('elapsed');
        if (el) el.textContent = elapsed();
        renderRestBar();
    }, 250);
}

function renderRestBar() {
    const bar = document.getElementById('rest-bar');
    if (!bar) return;
    if (!st || !st.restEndAt) { bar.hidden = true; bar.innerHTML = ''; return; }
    const left = Math.ceil((st.restEndAt - Date.now()) / 1000);
    const over = left <= 0;
    if (over && !restAlerted) { restAlerted = true; alertEnd(); }
    if (left < -90) { st.restEndAt = null; save(); bar.hidden = true; return; }
    const a = Math.abs(left);
    const time = `${over ? '+' : ''}${Math.floor(a / 60)}:${String(a % 60).padStart(2, '0')}`;
    const frac = over ? 0 : Math.max(0, Math.min(1, left / (st.restTotal || 1)));
    if (bar.hidden || bar.dataset.over !== String(over)) {
        bar.hidden = false;
        bar.dataset.over = String(over);
        bar.classList.toggle('over', over);
        bar.innerHTML = `<div class="bar"></div><div class="in">
            <div class="lbl"><small>${over ? 'Repos terminé' : 'Repos'}</small><div class="time"></div></div>
            ${over ? '' : '<button class="btn" data-r="-15">−15</button><button class="btn" data-r="15">+15</button>'}
            <button class="btn ${over ? 'btn-primary' : ''}" data-r="skip">${over ? 'OK' : 'Passer'}</button></div>`;
        bar.querySelectorAll('[data-r]').forEach((b) => b.onclick = () => {
            const v = b.dataset.r;
            if (v === 'skip') st.restEndAt = null;
            else { st.restEndAt += (+v) * 1000; st.restTotal = Math.max(st.restTotal + (+v), 1); }
            save(); renderRestBar();
        });
    }
    bar.querySelector('.time').textContent = time;
    bar.querySelector('.bar').style.transform = `scaleX(${frac})`;
}

function unlockAudio() {
    try {
        if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
        if (audio.state === 'suspended') audio.resume();
    } catch (e) { audio = null; }
}

function alertEnd() {
    if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
    if (!audio || (ctx && ctx.S.settings.sound === false)) return;
    try {
        [0, 0.25, 0.5].forEach((t, i) => {
            const o = audio.createOscillator(), g = audio.createGain();
            o.frequency.value = i === 2 ? 1320 : 880;
            g.gain.setValueAtTime(0.0001, audio.currentTime + t);
            g.gain.exponentialRampToValueAtTime(0.4, audio.currentTime + t + 0.02);
            g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + t + 0.18);
            o.connect(g).connect(audio.destination);
            o.start(audio.currentTime + t); o.stop(audio.currentTime + t + 0.2);
        });
    } catch (e) { /* son indisponible */ }
}

// ---------- Écran toujours allumé ----------
async function requestWake() {
    try { if ('wakeLock' in navigator && !wakeLock) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => { wakeLock = null; }); } } catch (e) { /* refusé */ }
}
function releaseWake() { if (wakeLock) { wakeLock.release().catch(() => {}); wakeLock = null; } }
document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && st && document.body.classList.contains('in-session')) requestWake();
    if (document.visibilityState === 'visible') renderRestBar();
});
