import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import { getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signInWithRedirect, signOut } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, collection, doc, setDoc, updateDoc, deleteDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAC87DpSIhyGNuhDG-nDVNgWxZgzyaH538",
  authDomain: "petit-muscle.firebaseapp.com",
  projectId: "petit-muscle",
  storageBucket: "petit-muscle.firebasestorage.app",
  messagingSenderId: "271181376734",
  appId: "1:271181376734:web:a3e94fe4db99cd0d04a64f",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
// Cache local persistant (IndexedDB) : tout l'historique reste dispo hors ligne,
// les écritures hors ligne sont mises en file et synchronisées au retour du réseau.
const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
});

const DEFAULT_REST = 90;
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

let uid = null;
let exercises = [];
let sessions = [];
let tab = "lancer";
let templates = [];
let unsubs = [];
const drafts = {}; // saisies en cours, par item.key : { w, r }

const col = (name) => collection(db, "users", uid, name);
const ref = (name, id) => doc(db, "users", uid, name, id);
const newId = (name) => doc(col(name)).id;
// Hors ligne, les promesses d'écriture ne se résolvent qu'à la synchro : on n'attend pas.
const save = (p) => p.catch((e) => { console.error(e); toast("Erreur : " + (e.code || e.message)); });

const active = () => sessions.find((s) => !s.finished);
const exById = (id) => exercises.find((e) => e.id === id);
const fmtW = (w) => (Math.round(w * 100) / 100).toString().replace(".", ",");
const fmtSet = (s) => `${fmtW(s.w)} kg × ${s.r}`;
const fmtDate = (ms) => new Date(ms).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
const fmtTime = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;


// ---------- Auth ----------
$("#btn-login").onclick = async () => {
  const provider = new GoogleAuthProvider();
  try {
    await signInWithPopup(auth, provider);
  } catch (e) {
    if (["auth/popup-blocked", "auth/operation-not-supported-in-this-environment", "auth/cancelled-popup-request"].includes(e.code)) {
      signInWithRedirect(auth, provider);
    } else {
      toast("Connexion impossible : " + e.code);
    }
  }
};

onAuthStateChanged(auth, (user) => {
  unsubs.forEach((u) => u());
  unsubs = [];
  uid = user ? user.uid : null;
  $("#login").classList.toggle("hidden", !!user);
  $("#main").classList.toggle("hidden", !user);
  if (!user) return;
  loaded = new Set();
  unsubs.push(onSnapshot(col("exercises"), (snap) => {
    loaded.add("exercises");
    exercises = snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => a.name.localeCompare(b.name, "fr"));
    render();
  }));
  unsubs.push(onSnapshot(col("sessions"), (snap) => {
    loaded.add("sessions");
    sessions = snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => b.date - a.date);
    render();
  }));
  unsubs.push(onSnapshot(col("templates"), (snap) => {
    loaded.add("templates");
    templates = snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => a.name.localeCompare(b.name, "fr"));
    render();
  }));
  render();
});

// ---------- Icônes ----------
const ico = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const I = {
  x: ico('<path d="M6 6l12 12M18 6L6 18"/>'),
  check: ico('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  up: ico('<path d="M12 19V5M6 11l6-6 6 6"/>'),
  down: ico('<path d="M12 5v14M6 13l6 6 6-6"/>'),
  play: ico('<path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none"/>'),
  chev: ico('<path d="M9 6l6 6-6 6"/>'),
  plus: ico('<path d="M12 5v14M5 12h14"/>'),
};

// ---------- Rendu ----------
const TITLES = { lancer: "Séance", programmes: "Programmes", progres: "Progrès" };
let editing = null;      // programme en cours d'édition (brouillon local)
let pickerTarget = "session";
let progEx = null;       // exercice affiché dans Progrès
let progMetric = "max";  // max | e1rm | volume
let progSel = null;      // index du point sélectionné sur le graphe
let pendingRender = false;
let loaded = new Set();
const openHist = new Set(); // séances dépliées dans l'historique

const pad2 = (n) => String(n).padStart(2, "0");
const today = () => new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
const ago = (ms) => {
  const d = Math.floor((Date.now() - ms) / 86400000);
  return d <= 0 ? "aujourd'hui" : d === 1 ? "hier" : `il y a ${d} j`;
};
const plural = (n, w) => `${n} ${w}${n > 1 ? "s" : ""}`;

function render() {
  if (!uid) return;
  const view = $("#view");
  // Ne pas redessiner pendant une saisie : on le fera à la sortie du champ.
  if (view.contains(document.activeElement) && document.activeElement.matches("input")) { pendingRender = true; return; }
  pendingRender = false;
  if (loaded.size < 3) { view.innerHTML = ""; return; }
  document.querySelectorAll("nav button").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
  const s = active();
  let eyebrow = today();
  let title = TITLES[tab];
  if (tab === "lancer" && s) { eyebrow = `En cours · <span id="elapsed"></span>`; title = s.name || "Séance libre"; }
  if (tab === "programmes" && editing) { eyebrow = editing.id ? "Modifier" : "Nouveau programme"; title = "Programme"; }
  $("#eyebrow").innerHTML = eyebrow;
  $("#title").textContent = title;
  view.innerHTML = tab === "lancer" ? viewLancer() : tab === "programmes" ? viewProgrammes() : viewProgres();
  tickElapsed();
}
document.addEventListener("focusout", () => setTimeout(() => { if (pendingRender) render(); }));

function tickElapsed() {
  const el = document.getElementById("elapsed");
  const s = active();
  if (!el || !s) return;
  const sec = Math.max(0, Math.floor((Date.now() - s.date) / 1000));
  el.textContent = `${Math.floor(sec / 3600) ? Math.floor(sec / 3600) + ":" : ""}${pad2(Math.floor(sec / 60) % 60)}:${pad2(sec % 60)}`;
}
setInterval(tickElapsed, 1000);

function prevSets(exId, excludeId) {
  for (const s of sessions) {
    if (s.id === excludeId || !s.finished) continue;
    const it = (s.items || []).find((i) => i.exId === exId && i.sets?.length);
    if (it) return it.sets;
  }
  return null;
}

function draftFor(item, sid) {
  if (!drafts[item.key]) {
    const prev = item.sets.at(-1) || prevSets(item.exId, sid)?.[item.sets.length] || prevSets(item.exId, sid)?.at(-1);
    drafts[item.key] = prev ? { w: fmtW(prev.w), r: String(prev.r) } : { w: "", r: "" };
  }
  return drafts[item.key];
}

const restOf = (it) => it.rest ?? exById(it.exId)?.rest ?? DEFAULT_REST;
const fmtRest = (s) => (s >= 60 ? `${Math.floor(s / 60)}:${pad2(s % 60)}` : `${s} s`);
const lastRunOf = (tplId) => sessions.find((s) => s.finished && s.tplId === tplId);

// ----- Séance -----
function viewLancer() {
  const s = active();
  if (s) return viewSeance(s);
  return `
    ${templates.length ? `<p class="label">Programmes</p>
    <ul class="rows">
      ${templates.map((t) => {
        const last = lastRunOf(t.id);
        const nSets = t.items.reduce((a, i) => a + i.sets, 0);
        return `
        <li class="prog-row" data-act="start" data-id="${t.id}">
          <div class="grow">
            <div class="prog-name">${esc(t.name)}</div>
            <div class="meta">${plural(t.items.length, "exercice")} · ${plural(nSets, "série")}${last ? ` · ${ago(last.date)}` : ""}</div>
          </div>
          <span class="go">${I.play}</span>
        </li>`;
      }).join("")}
    </ul>` : `<div class="empty"><p>Aucun programme.</p><p class="meta">Crée tes séances types dans l'onglet Programmes.</p></div>`}
    <button data-act="start" class="btn btn-line">Séance libre</button>`;
}

function viewSeance(s) {
  const items = s.items || [];
  return `
    ${items.map((it, i) => {
      const d = draftFor(it, s.id);
      const prev = prevSets(it.exId, s.id) || [];
      const n = it.sets.length;
      const target = it.target || 0;
      const done = target && n >= target;
      const prevTxt = (j) => (prev[j] ? `${fmtW(prev[j].w)} × ${prev[j].r}` : "—");
      const ghosts = [];
      for (let j = n + 1; j < target; j++) ghosts.push(`<tr class="ghost-row"><td class="num">${j + 1}</td><td class="prev">${prevTxt(j)}</td><td></td><td></td><td></td></tr>`);
      return `
      <section class="ex${done ? " is-done" : ""}">
        <div class="ex-head">
          <span class="ex-idx">${pad2(i + 1)}</span>
          <h3>${esc(it.name)}</h3>
          ${target ? `<span class="ex-count${done ? " ok" : ""}">${n}/${target}</span>` : ""}
          <button data-act="rm-item" data-k="${it.key}" class="icon-btn sm" aria-label="Retirer">${I.x}</button>
        </div>
        <table class="sets">
          <thead><tr><th>Série</th><th>Préc.</th><th>Kg</th><th>Reps</th><th></th></tr></thead>
          <tbody>
            ${it.sets.map((st, j) => `
              <tr class="done-row"><td class="num">${j + 1}</td><td class="prev">${prevTxt(j)}</td><td class="val">${fmtW(st.w)}</td><td class="val">${st.r}</td>
              <td><button data-act="rm-set" data-k="${it.key}" data-j="${j}" class="tick on" aria-label="Supprimer la série">${I.check}</button></td></tr>`).join("")}
            <tr class="cur-row"><td class="num">${n + 1}</td><td class="prev">${prevTxt(n)}</td>
              <td><input type="text" inputmode="decimal" data-draft="${it.key}" data-f="w" value="${esc(d.w)}" placeholder="0"></td>
              <td><input type="number" inputmode="numeric" data-draft="${it.key}" data-f="r" value="${esc(d.r)}" placeholder="0"></td>
              <td><button data-act="add-set" data-k="${it.key}" class="tick" aria-label="Valider la série">${I.check}</button></td></tr>
            ${ghosts.join("")}
          </tbody>
        </table>
        <p class="ex-foot">Repos ${fmtRest(restOf(it))}</p>
      </section>`;
    }).join("")}
    <button data-act="open-picker" data-target="session" class="btn btn-line">${I.plus}Ajouter un exercice</button>
    <button data-act="finish" class="btn btn-acc">Terminer la séance</button>
    <button data-act="cancel" class="btn btn-text danger">Abandonner</button>`;
}

// ----- Programmes -----
function viewProgrammes() {
  if (editing) return viewEditor();
  return `
    ${templates.length ? `<ul class="rows">
      ${templates.map((t) => `
        <li class="prog-row" data-act="edit-tpl" data-id="${t.id}">
          <div class="grow">
            <div class="prog-name">${esc(t.name)}</div>
            <div class="meta">${t.items.map((i) => esc(i.name)).join(" · ")}</div>
          </div>
          <span class="chev">${I.chev}</span>
        </li>`).join("")}
    </ul>` : `<div class="empty"><p>Aucun programme.</p><p class="meta">Un programme = une liste d'exercices avec séries et repos.</p></div>`}
    <button data-act="new-tpl" class="btn btn-acc">Nouveau programme</button>

    <p class="label">Exercices</p>
    <div class="add-line"><input id="ex-name" placeholder="Nouvel exercice"><button data-act="add-ex" class="icon-btn" aria-label="Ajouter">${I.plus}</button></div>
    <ul class="rows">
      ${exercises.map((e) => `
        <li class="ex-row">
          <span class="grow">${esc(e.name)}</span>
          <label class="mini"><input type="number" inputmode="numeric" data-rest="${e.id}" value="${e.rest ?? DEFAULT_REST}"><span>s</span></label>
          <button data-act="del-ex" data-id="${e.id}" class="icon-btn sm" aria-label="Supprimer">${I.x}</button>
        </li>`).join("")}
    </ul>
    <p class="meta note">Le repos par défaut sert pour les séances libres.</p>
    <button data-act="logout" class="btn btn-text">Se déconnecter</button>`;
}

function viewEditor() {
  const t = editing;
  return `
    <input data-tf="name" class="name-input" value="${esc(t.name)}" placeholder="Nom (ex. Push)">
    <ul class="rows">
      ${t.items.map((it, i) => `
        <li class="ed-row">
          <div class="ed-top">
            <span class="ex-idx">${pad2(i + 1)}</span>
            <span class="grow ed-name">${esc(it.name)}</span>
            <button data-act="tpl-move" data-i="${i}" data-d="-1" class="icon-btn sm"${i ? "" : " disabled"} aria-label="Monter">${I.up}</button>
            <button data-act="tpl-move" data-i="${i}" data-d="1" class="icon-btn sm"${i < t.items.length - 1 ? "" : " disabled"} aria-label="Descendre">${I.down}</button>
            <button data-act="tpl-rm" data-i="${i}" class="icon-btn sm" aria-label="Retirer">${I.x}</button>
          </div>
          <div class="ed-fields">
            <label class="field"><span>Séries</span><input type="number" inputmode="numeric" data-tf="sets" data-i="${i}" value="${it.sets}"></label>
            <label class="field"><span>Repos (s)</span><input type="number" inputmode="numeric" data-tf="rest" data-i="${i}" value="${it.rest}"></label>
          </div>
        </li>`).join("")}
    </ul>
    <button data-act="open-picker" data-target="template" class="btn btn-line">${I.plus}Ajouter un exercice</button>
    <button data-act="save-tpl" class="btn btn-acc">Enregistrer</button>
    <button data-act="cancel-tpl" class="btn btn-text">Annuler</button>
    ${t.id ? `<button data-act="del-tpl" data-id="${t.id}" class="btn btn-text danger">Supprimer le programme</button>` : ""}`;
}

// ----- Progrès -----
const METRICS = {
  max: { label: "Charge max", f: (sets) => Math.max(...sets.map((s) => s.w)) },
  e1rm: { label: "1RM estimé", f: (sets) => Math.max(...sets.map((s) => s.w * (1 + s.r / 30))) },
  volume: { label: "Volume", f: (sets) => sets.reduce((a, s) => a + s.w * s.r, 0) },
};
const r1 = (v) => Math.round(v * 10) / 10;

function seriesFor(exId, metric) {
  const pts = [];
  for (const s of sessions) {
    if (!s.finished) continue;
    const sets = (s.items || []).filter((i) => i.exId === exId).flatMap((i) => i.sets);
    if (sets.length) pts.push({ t: s.date, v: METRICS[metric].f(sets) });
  }
  return pts.reverse(); // chronologique
}

function viewProgres() {
  const done = sessions.filter((s) => s.finished);
  const now = new Date();
  const month = done.filter((s) => { const d = new Date(s.date); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); }).length;
  const tonnage = done.reduce((a, s) => a + (s.items || []).reduce((b, i) => b + i.sets.reduce((c, x) => c + x.w * x.r, 0), 0), 0);
  const usedMap = new Map();
  for (const s of done) for (const i of s.items || []) if (i.sets.length && !usedMap.has(i.exId)) usedMap.set(i.exId, exById(i.exId)?.name || i.name);
  const used = [...usedMap].map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name, "fr"));
  if (!used.some((e) => e.id === progEx)) { progEx = used[0]?.id ?? null; progSel = null; }

  let chart = `<div class="empty"><p>Pas encore de données.</p><p class="meta">Termine une séance pour voir ta progression.</p></div>`;
  if (progEx) {
    const pts = seriesFor(progEx, progMetric);
    const best = Math.max(...pts.map((p) => p.v));
    const idx = progSel ?? pts.length - 1;
    const sel = pts[idx];
    const delta = r1(sel.v - pts[0].v);
    const pr = (k) => r1(Math.max(...seriesFor(progEx, k).map((p) => p.v)));
    chart = `
      <label class="select"><select id="prog-ex">${used.map((e) => `<option value="${e.id}"${e.id === progEx ? " selected" : ""}>${esc(e.name)}</option>`).join("")}</select>${I.chev}</label>
      <div class="tabs">${Object.entries(METRICS).map(([k, v]) => `<button data-act="metric" data-m="${k}" class="${k === progMetric ? "on" : ""}">${v.label}</button>`).join("")}</div>
      <div class="readout">
        <div><span class="big">${fmtW(r1(sel.v))}</span><span class="unit">kg</span></div>
        <div class="readout-r">
          ${idx > 0 ? `<span class="delta${delta > 0 ? " up" : delta < 0 ? " down" : ""}">${delta > 0 ? "+" : ""}${fmtW(delta)} kg</span>` : ""}
          <span class="meta">${fmtDate(sel.t)}</span>
        </div>
      </div>
      ${chartSvg(pts, idx, best)}
      <div class="kpis">
        <div><span class="label">Record charge</span><b>${fmtW(pr("max"))}<small> kg</small></b></div>
        <div><span class="label">1RM estimé</span><b>${fmtW(Math.round(pr("e1rm")))}<small> kg</small></b></div>
        <div><span class="label">Séances</span><b>${pts.length}</b></div>
      </div>`;
  }
  return `
    <div class="kpis top">
      <div><span class="label">Séances</span><b>${done.length}</b></div>
      <div><span class="label">Ce mois</span><b>${month}</b></div>
      <div><span class="label">Tonnage</span><b>${fmtW(r1(tonnage / 1000))}<small> t</small></b></div>
    </div>
    ${chart}
    <p class="label">Historique</p>
    ${viewHistorique(done)}`;
}

function chartSvg(pts, selIdx, best) {
  const W = 343, H = 180, L = 30, R = 8, T = 14, B = 24;
  const vs = pts.map((p) => p.v);
  let lo = Math.min(...vs), hi = Math.max(...vs);
  if (lo === hi) { lo -= 5; hi += 5; }
  const pad = (hi - lo) * 0.12; lo = Math.max(0, lo - pad); hi += pad;
  const t0 = pts[0].t, t1 = pts.at(-1).t;
  const x = (t) => (t1 === t0 ? (L + W - R) / 2 : L + ((t - t0) / (t1 - t0)) * (W - L - R));
  const y = (v) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  const grid = [0, 1 / 3, 2 / 3, 1].map((f) => { const v = lo + f * (hi - lo); return `<line x1="${L}" x2="${W - R}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" class="grid"/><text x="${L - 6}" y="${(y(v) + 3.5).toFixed(1)}" text-anchor="end">${hi - lo < 6 ? fmtW(r1(v)) : Math.round(v)}</text>`; }).join("");
  const d = (ms) => new Date(ms).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }).replace(".", "");
  const line = pts.map((p, i) => `${i ? "L" : "M"}${x(p.t).toFixed(1)},${y(p.v).toFixed(1)}`).join("");
  const sx = x(pts[selIdx].t), sy = y(pts[selIdx].v);
  const step = pts.length > 1 ? Math.min(40, (W - L - R) / (pts.length - 1)) : 40;
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Évolution">
    ${grid}
    <line x1="${L}" x2="${W - R}" y1="${y(best).toFixed(1)}" y2="${y(best).toFixed(1)}" class="best"/>
    <text x="${L}" y="${H - 6}">${d(t0)}</text>${t1 !== t0 ? `<text x="${W - R}" y="${H - 6}" text-anchor="end">${d(t1)}</text>` : ""}
    <line x1="${sx}" x2="${sx}" y1="${T}" y2="${H - B}" class="cross"/>
    <path d="${line}" class="line"/>
    ${pts.map((p, i) => `<circle cx="${x(p.t).toFixed(1)}" cy="${y(p.v).toFixed(1)}" r="3.5" class="pt"/>`).join("")}
    <circle cx="${sx}" cy="${sy}" r="6" class="pt sel"/>
    ${pts.map((p, i) => `<rect data-act="pt" data-i="${i}" x="${(x(p.t) - step / 2).toFixed(1)}" y="0" width="${step.toFixed(1)}" height="${H}" fill="transparent"/>`).join("")}
  </svg>`;
}

function viewHistorique(done) {
  if (!done.length) return `<p class="meta">Aucune séance terminée.</p>`;
  return `<ul class="rows">${done.map((s) => {
    const items = s.items || [];
    const dur = s.end ? Math.round((s.end - s.date) / 60000) : null;
    const vol = items.reduce((a, i) => a + i.sets.reduce((b, x) => b + x.w * x.r, 0), 0);
    const dt = new Date(s.date);
    return `
    <li><details class="hist" data-id="${s.id}"${openHist.has(s.id) ? " open" : ""}>
      <summary>
        <span class="hist-date"><b>${dt.getDate()}</b><small>${dt.toLocaleDateString("fr-FR", { month: "short" }).replace(".", "")}</small></span>
        <span class="grow"><span class="hist-name">${esc(s.name || "Séance libre")}</span><span class="meta">${plural(items.length, "exercice")}${dur ? ` · ${dur} min` : ""} · ${fmtW(Math.round(vol))} kg</span></span>
        <span class="chev">${I.chev}</span>
      </summary>
      <div class="hist-body">
        ${items.map((it) => `<div class="hist-item"><span>${esc(it.name)}</span><span class="meta">${it.sets.map((x) => `${fmtW(x.w)}×${x.r}`).join("  ") || "—"}</span></div>`).join("")}
        <button data-act="del-session" data-id="${s.id}" class="btn btn-text danger sm">Supprimer la séance</button>
      </div>
    </details></li>`;
  }).join("")}</ul>`;
}

function renderPicker() {
  const q = $("#new-ex").value.trim();
  const ql = q.toLowerCase();
  const list = exercises.filter((e) => e.name.toLowerCase().includes(ql));
  const exact = exercises.some((e) => e.name.toLowerCase() === ql);
  $("#picker-list").innerHTML =
    (q && !exact ? `<li class="pick create" data-act="create-pick">${I.plus}<span>Créer « ${esc(q)} »</span></li>` : "") +
    list.map((e) => `<li class="pick" data-act="pick" data-id="${e.id}"><span class="grow">${esc(e.name)}</span><span class="meta">${fmtRest(e.rest ?? DEFAULT_REST)}</span></li>`).join("") +
    (!q && !list.length ? `<li class="meta pick">Tape un nom pour créer ton premier exercice.</li>` : "");
}

// ---------- Actions ----------
function updateItems(s, items) {
  save(updateDoc(ref("sessions", s.id), { items }));
}

function createExercise(name) {
  name = name.trim();
  if (!name) return null;
  const dup = exercises.find((e) => e.name.toLowerCase() === name.toLowerCase());
  if (dup) return dup;
  const id = newId("exercises");
  save(setDoc(ref("exercises", id), { name, rest: DEFAULT_REST, createdAt: Date.now() }));
  return { id, name, rest: DEFAULT_REST };
}

let startLock = 0;
const newKey = () => Math.random().toString(36).slice(2);

function addItem(ex) {
  $("#picker").close();
  if (pickerTarget === "template") {
    editing.items.push({ exId: ex.id, name: ex.name, sets: 3, rest: ex.rest ?? DEFAULT_REST });
    return render();
  }
  const s = active();
  if (!s) return;
  updateItems(s, [...(s.items || []), { key: newKey(), exId: ex.id, name: ex.name, rest: ex.rest ?? DEFAULT_REST, sets: [] }]);
}

const actions = {
  start(el) {
    if (active() || Date.now() - startLock < 2000) return;
    startLock = Date.now();
    const t = templates.find((x) => x.id === el.dataset.id);
    const items = t ? t.items.map((i) => ({ key: newKey(), exId: i.exId, name: i.name, target: i.sets, rest: i.rest, sets: [] })) : [];
    save(setDoc(ref("sessions", newId("sessions")), { date: Date.now(), finished: false, name: t?.name ?? "", tplId: t?.id ?? null, items }));
    window.scrollTo(0, 0);
  },
  finish() {
    const s = active();
    if (s && confirm("Terminer la séance ?")) {
      save(updateDoc(ref("sessions", s.id), { finished: true, end: Date.now() }));
      stopTimer();
      startLock = 0;
    }
  },
  cancel() {
    const s = active();
    if (s && confirm("Abandonner et supprimer cette séance ?")) { save(deleteDoc(ref("sessions", s.id))); stopTimer(); startLock = 0; }
  },
  "open-picker"(el) { pickerTarget = el.dataset.target; $("#new-ex").value = ""; renderPicker(); $("#picker").showModal(); },
  "close-picker"() { $("#picker").close(); },
  pick(el) { const ex = exById(el.dataset.id); if (ex) addItem(ex); },
  "create-pick"() {
    const q = $("#new-ex").value.trim().toLowerCase();
    const ex = exercises.find((e) => e.name.toLowerCase() === q) || createExercise($("#new-ex").value);
    if (ex) addItem(ex);
  },
  "rm-item"(el) {
    const s = active();
    const items = s.items.filter((x) => x.key !== el.dataset.k);
    const it = s.items.find((x) => x.key === el.dataset.k);
    if (!it || (it.sets.length && !confirm("Retirer cet exercice et ses séries ?"))) return;
    updateItems(s, items);
  },
  "add-set"(el) {
    const s = active();
    const items = structuredClone(s.items);
    const it = items.find((x) => x.key === el.dataset.k);
    if (!it) return;
    const d = drafts[it.key] || {};
    const w = parseFloat(String(d.w ?? "").replace(",", ".")) || 0;
    const r = parseInt(d.r, 10);
    if (!(r > 0)) return toast("Indique le nombre de reps");
    it.sets.push({ w, r });
    updateItems(s, items);
    startTimer(restOf(it));
  },
  "rm-set"(el) {
    if (!confirm("Supprimer cette série ?")) return;
    const s = active();
    const items = structuredClone(s.items);
    const it = items.find((x) => x.key === el.dataset.k);
    if (!it) return;
    it.sets.splice(+el.dataset.j, 1);
    updateItems(s, items);
  },
  "del-session"(el) { if (confirm("Supprimer cette séance de l'historique ?")) save(deleteDoc(ref("sessions", el.dataset.id))); },
  "add-ex"() {
    const v = $("#ex-name").value.trim();
    if (exercises.some((e) => e.name.toLowerCase() === v.toLowerCase())) return toast("Cet exercice existe déjà");
    if (createExercise(v)) $("#ex-name").value = "";
  },
  "del-ex"(el) { if (confirm("Supprimer cet exercice ? L'historique est conservé.")) save(deleteDoc(ref("exercises", el.dataset.id))); },
  "new-tpl"() { editing = { name: "", items: [] }; render(); window.scrollTo(0, 0); },
  "edit-tpl"(el) { const t = templates.find((x) => x.id === el.dataset.id); editing = structuredClone(t); render(); window.scrollTo(0, 0); },
  "del-tpl"(el) { if (confirm("Supprimer ce programme ?")) { save(deleteDoc(ref("templates", el.dataset.id))); editing = null; render(); } },
  "cancel-tpl"() { editing = null; render(); },
  "save-tpl"() {
    const name = editing.name.trim();
    if (!name) return toast("Donne un nom au programme");
    if (!editing.items.length) return toast("Ajoute au moins un exercice");
    if (editing.items.some((i) => !(i.sets >= 1))) return toast("Chaque exercice doit avoir au moins 1 série");
    const id = editing.id || newId("templates");
    save(setDoc(ref("templates", id), { name, items: editing.items, updatedAt: Date.now() }));
    editing = null;
    render();
  },
  "tpl-rm"(el) { editing.items.splice(+el.dataset.i, 1); render(); },
  "tpl-move"(el) {
    const i = +el.dataset.i, j = i + +el.dataset.d;
    [editing.items[i], editing.items[j]] = [editing.items[j], editing.items[i]];
    render();
  },
  metric(el) { progMetric = el.dataset.m; render(); },
  pt(el) { progSel = +el.dataset.i; render(); },
  logout() { if (confirm("Se déconnecter ?")) signOut(auth); },
  "timer-add"(el) { if (timerEnd) { timerEnd = Math.max(Date.now() + 1000, timerEnd + +el.dataset.s * 1000); timerTotal = Math.max(timerTotal, (timerEnd - Date.now()) / 1000); persistTimer(); updateTimer(); } },
  "timer-stop"() { stopTimer(); },
};

document.addEventListener("click", (e) => {
  const tabBtn = e.target.closest("[data-tab]");
  if (tabBtn) { tab = tabBtn.dataset.tab; render(); window.scrollTo(0, 0); return; }
  const el = e.target.closest("[data-act]");
  if (el && actions[el.dataset.act]) { unlockAudio(); actions[el.dataset.act](el); }
});

document.addEventListener("input", (e) => {
  const t = e.target;
  if (t.id === "new-ex") renderPicker();
  if (t.dataset.draft) (drafts[t.dataset.draft] ||= {})[t.dataset.f] = t.value;
  if (t.dataset.tf && editing) {
    if (t.dataset.tf === "name") editing.name = t.value;
    else editing.items[+t.dataset.i][t.dataset.tf] = Math.max(0, parseInt(t.value, 10) || 0);
  }
});

document.addEventListener("change", (e) => {
  const t = e.target;
  if (t.dataset.rest) {
    const v = parseInt(t.value, 10);
    if (v >= 0) save(updateDoc(ref("exercises", t.dataset.rest), { rest: v }));
  }
  if (t.id === "prog-ex") { progEx = t.value; progSel = null; t.blur(); render(); }
});

document.addEventListener("toggle", (e) => {
  const d = e.target;
  if (d.classList?.contains("hist")) d.open ? openHist.add(d.dataset.id) : openHist.delete(d.dataset.id);
}, true);

// Fermer le sélecteur en touchant le fond
$("#picker").addEventListener("click", (e) => { if (e.target === e.currentTarget) e.currentTarget.close(); });

document.addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  if (e.target.id === "ex-name") actions["add-ex"]();
  if (e.target.id === "new-ex") actions["create-pick"]();
});

// ---------- Chrono de repos ----------
// Basé sur une heure de fin : reste juste même si l'app passe en arrière-plan.
let timerEnd = +localStorage.timerEnd || 0;
let timerTotal = +localStorage.timerTotal || 0;
let tick = null;
let audioCtx = null;

function persistTimer() {
  localStorage.timerEnd = timerEnd;
  localStorage.timerTotal = timerTotal;
}

function startTimer(sec) {
  if (!sec) return;
  timerTotal = sec;
  timerEnd = Date.now() + sec * 1000;
  persistTimer();
  runTimer();
}

function stopTimer() {
  timerEnd = 0;
  persistTimer();
  clearInterval(tick);
  $("#timer").classList.add("hidden");
}

function runTimer() {
  clearInterval(tick);
  updateTimer();
  tick = setInterval(updateTimer, 250);
}

function updateTimer() {
  if (!timerEnd) return stopTimer();
  const leftMs = timerEnd - Date.now();
  if (leftMs <= 0) {
    if (leftMs > -10000) alarm(); // pas d'alarme si on revient longtemps après
    return stopTimer();
  }
  const left = Math.ceil(leftMs / 1000);
  $("#timer").classList.remove("hidden");
  $("#timer-txt").textContent = fmtTime(left);
  $("#timer-bar").style.width = `${Math.min(100, (leftMs / 1000 / timerTotal) * 100)}%`;
}

function unlockAudio() {
  if (!audioCtx) {
    try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch { /* pas d'audio */ }
  }
  if (audioCtx?.state === "suspended") audioCtx.resume();
}

function alarm() {
  navigator.vibrate?.([300, 150, 300, 150, 300]);
  if (!audioCtx) return;
  const t0 = audioCtx.currentTime;
  for (let k = 0; k < 3; k++) {
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.frequency.value = 880;
    g.gain.setValueAtTime(0.0001, t0 + k * 0.4);
    g.gain.exponentialRampToValueAtTime(0.5, t0 + k * 0.4 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + k * 0.4 + 0.25);
    o.connect(g).connect(audioCtx.destination);
    o.start(t0 + k * 0.4);
    o.stop(t0 + k * 0.4 + 0.3);
  }
}

document.addEventListener("visibilitychange", () => { if (!document.hidden && timerEnd) runTimer(); });
if (timerEnd) runTimer();

// ---------- Divers ----------
let toastT;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.remove("hidden");
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.add("hidden"), 2500);
}
