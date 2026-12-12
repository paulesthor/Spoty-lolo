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
$("#btn-logout").onclick = () => { if (confirm("Se déconnecter ?")) signOut(auth); };

onAuthStateChanged(auth, (user) => {
  unsubs.forEach((u) => u());
  unsubs = [];
  uid = user ? user.uid : null;
  $("#login").classList.toggle("hidden", !!user);
  $("#main").classList.toggle("hidden", !user);
  if (!user) return;
  unsubs.push(onSnapshot(col("exercises"), (snap) => {
    exercises = snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => a.name.localeCompare(b.name, "fr"));
    render();
  }));
  unsubs.push(onSnapshot(col("sessions"), (snap) => {
    sessions = snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => b.date - a.date);
    render();
  }));
  unsubs.push(onSnapshot(col("templates"), (snap) => {
    templates = snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => a.name.localeCompare(b.name, "fr"));
    render();
  }));
  render();
});

// ---------- Rendu ----------
const TITLES = { lancer: "Lancer", programmes: "Programmes", progres: "Progrès" };
let editing = null;      // programme en cours d'édition (brouillon local)
let pickerTarget = "session";
let progEx = null;       // exercice affiché dans Progrès
let progMetric = "max";  // max | e1rm | volume
let progSel = null;      // index du point sélectionné sur le graphe

function render() {
  if (!uid) return;
  $("#title").textContent = TITLES[tab];
  document.querySelectorAll("nav button").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
  const view = $("#view");
  // Ne pas redessiner pendant une saisie : on le fera à la sortie du champ.
  if (view.contains(document.activeElement) && document.activeElement.matches("input")) { pendingRender = true; return; }
  pendingRender = false;
  view.innerHTML = tab === "lancer" ? viewLancer() : tab === "programmes" ? viewProgrammes() : viewProgres();
}
let pendingRender = false;
document.addEventListener("focusout", () => setTimeout(() => { if (pendingRender) render(); }));

function lastTime(exId, excludeId) {
  for (const s of sessions) {
    if (s.id === excludeId) continue;
    const it = (s.items || []).find((i) => i.exId === exId && i.sets?.length);
    if (it) return it.sets;
  }
  return null;
}

function draftFor(item, sid) {
  if (!drafts[item.key]) {
    const prev = item.sets.at(-1) || lastTime(item.exId, sid)?.[0];
    drafts[item.key] = prev ? { w: fmtW(prev.w), r: String(prev.r) } : { w: "", r: "" };
  }
  return drafts[item.key];
}

const restOf = (it) => it.rest ?? exById(it.exId)?.rest ?? DEFAULT_REST;

// ----- Lancer -----
function viewLancer() {
  const s = active();
  if (s) return viewSeance(s);
  return `
    ${templates.map((t) => `
      <section class="card">
        <div class="card-head"><h3>${esc(t.name)}</h3></div>
        <p class="muted small">${t.items.map((i) => `${esc(i.name)} ${i.sets}×`).join(" · ") || "Aucun exercice"}</p>
        <button data-act="start" data-id="${t.id}" class="primary full">Lancer</button>
      </section>`).join("")}
    ${templates.length ? "" : `<p class="muted center">Crée un programme dans l'onglet Programmes pour le lancer ici.</p>`}
    <button data-act="start" class="full">Séance libre</button>`;
}

function viewSeance(s) {
  const items = s.items || [];
  return `
    <p class="muted">${s.name ? `<b>${esc(s.name)}</b> · ` : ""}commencée à ${new Date(s.date).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</p>
    ${items.map((it, i) => {
      const d = draftFor(it, s.id);
      const last = lastTime(it.exId, s.id);
      const done = it.target && it.sets.length >= it.target;
      return `
      <section class="card${done ? " done" : ""}">
        <div class="card-head"><h3>${esc(it.name)}</h3><span class="muted small">${it.target ? `${it.sets.length}/${it.target}` : ""}</span><button data-act="rm-item" data-i="${i}" class="ghost">✕</button></div>
        ${last ? `<p class="muted small">Dernière fois : ${last.map(fmtSet).join(" · ")}</p>` : ""}
        <ol class="sets">
          ${it.sets.map((st, j) => `<li><span class="muted">Série ${j + 1}</span><b>${fmtSet(st)}</b><button data-act="rm-set" data-i="${i}" data-j="${j}" class="ghost small">✕</button></li>`).join("")}
        </ol>
        <div class="add-set">
          <label><input type="text" inputmode="decimal" data-draft="${it.key}" data-f="w" value="${esc(d.w)}" placeholder="0"><span>kg</span></label>
          <label><input type="number" inputmode="numeric" data-draft="${it.key}" data-f="r" value="${esc(d.r)}" placeholder="0"><span>reps</span></label>
          <button data-act="add-set" data-i="${i}" class="primary">✓</button>
        </div>
        <p class="muted small">Repos : ${restOf(it)} s</p>
      </section>`;
    }).join("")}
    <button data-act="open-picker" data-target="session" class="full">+ Ajouter un exercice</button>
    <button data-act="finish" class="primary full">Terminer la séance</button>
    <button data-act="cancel" class="ghost full danger">Supprimer la séance</button>`;
}

// ----- Programmes -----
function viewProgrammes() {
  if (editing) return viewEditor();
  return `
    ${templates.map((t) => `
      <section class="card">
        <div class="card-head"><h3>${esc(t.name)}</h3>
          <span><button data-act="edit-tpl" data-id="${t.id}" class="ghost small">Modifier</button><button data-act="del-tpl" data-id="${t.id}" class="ghost small danger">✕</button></span></div>
        ${t.items.map((i) => `<p class="muted small">${esc(i.name)} · ${i.sets} séries · ${i.rest} s</p>`).join("")}
      </section>`).join("")}
    <button data-act="new-tpl" class="primary full">+ Nouveau programme</button>
    <h2 class="section">Exercices</h2>
    <p class="muted small">Le repos indiqué ici sert pour les séances libres.</p>
    ${viewExercices()}`;
}

function viewEditor() {
  const t = editing;
  return `
    <input data-tf="name" value="${esc(t.name)}" placeholder="Nom du programme (ex. Push)">
    ${t.items.map((it, i) => `
      <section class="card">
        <div class="card-head"><h3>${esc(it.name)}</h3>
          <span><button data-act="tpl-move" data-i="${i}" data-d="-1" class="ghost small"${i ? "" : " disabled"}>↑</button><button data-act="tpl-move" data-i="${i}" data-d="1" class="ghost small"${i < t.items.length - 1 ? "" : " disabled"}>↓</button><button data-act="tpl-rm" data-i="${i}" class="ghost small">✕</button></span></div>
        <div class="add-set">
          <label><input type="number" inputmode="numeric" data-tf="sets" data-i="${i}" value="${it.sets}"><span>séries</span></label>
          <label><input type="number" inputmode="numeric" data-tf="rest" data-i="${i}" value="${it.rest}"><span>s repos</span></label>
        </div>
      </section>`).join("")}
    <button data-act="open-picker" data-target="template" class="full">+ Ajouter un exercice</button>
    <button data-act="save-tpl" class="primary full">Enregistrer</button>
    <button data-act="cancel-tpl" class="ghost full">Annuler</button>`;
}

function viewExercices() {
  return `
    <div class="row"><input id="ex-name" placeholder="Nom de l'exercice"><button data-act="add-ex" class="primary">Ajouter</button></div>
    <ul class="list">
      ${exercises.map((e) => `
        <li>
          <span class="grow">${esc(e.name)}</span>
          <label class="rest"><input type="number" inputmode="numeric" data-rest="${e.id}" value="${e.rest ?? DEFAULT_REST}"><span>s</span></label>
          <button data-act="del-ex" data-id="${e.id}" class="ghost small">✕</button>
        </li>`).join("") || `<p class="muted center">Aucun exercice.</p>`}
    </ul>`;
}

// ----- Progrès -----
const METRICS = {
  max: { label: "Charge max", unit: "kg", f: (sets) => Math.max(...sets.map((s) => s.w)) },
  e1rm: { label: "1RM estimé", unit: "kg", f: (sets) => Math.max(...sets.map((s) => s.w * (1 + s.r / 30))) },
  volume: { label: "Volume", unit: "kg", f: (sets) => sets.reduce((a, s) => a + s.w * s.r, 0) },
};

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
  const used = exercises.filter((e) => done.some((s) => (s.items || []).some((i) => i.exId === e.id && i.sets.length)));
  if (!used.some((e) => e.id === progEx)) { progEx = used[0]?.id ?? null; progSel = null; }

  let chart = `<p class="muted center">Termine une séance pour voir tes progrès.</p>`;
  if (progEx) {
    const pts = seriesFor(progEx, progMetric);
    const m = METRICS[progMetric];
    const best = Math.max(...pts.map((p) => p.v));
    const sel = pts[progSel ?? pts.length - 1];
    chart = `
      <select id="prog-ex">${used.map((e) => `<option value="${e.id}"${e.id === progEx ? " selected" : ""}>${esc(e.name)}</option>`).join("")}</select>
      <div class="seg">${Object.entries(METRICS).map(([k, v]) => `<button data-act="metric" data-m="${k}" class="${k === progMetric ? "on" : ""}">${v.label}</button>`).join("")}</div>
      <section class="card">
        <div class="readout"><b>${fmtW(Math.round(sel.v * 10) / 10)} ${m.unit}</b><span class="muted small">${fmtDate(sel.t)}</span></div>
        ${chartSvg(pts, progSel ?? pts.length - 1)}
        <p class="muted small">Record : ${fmtW(Math.round(best * 10) / 10)} ${m.unit} · ${pts.length} séance${pts.length > 1 ? "s" : ""}</p>
      </section>`;
  }
  return `
    <div class="stats"><div><b>${done.length}</b><span class="muted small">séances</span></div><div><b>${month}</b><span class="muted small">ce mois-ci</span></div></div>
    ${chart}
    <h2 class="section">Historique</h2>
    ${viewHistorique(done)}`;
}

function chartSvg(pts, selIdx) {
  const W = 340, H = 170, L = 40, R = 12, T = 12, B = 22;
  const vs = pts.map((p) => p.v);
  let lo = Math.min(...vs), hi = Math.max(...vs);
  if (lo === hi) { lo -= 5; hi += 5; }
  const pad = (hi - lo) * 0.1; lo = Math.max(0, lo - pad); hi += pad;
  const t0 = pts[0].t, t1 = pts.at(-1).t;
  const x = (t) => (t1 === t0 ? (L + W - R) / 2 : L + ((t - t0) / (t1 - t0)) * (W - L - R));
  const y = (v) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  const grid = [0, 0.5, 1].map((f) => { const v = lo + f * (hi - lo); return `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${Math.round(v)}</text>`; }).join("");
  const d = (ms) => new Date(ms).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
  const line = pts.map((p, i) => `${i ? "L" : "M"}${x(p.t).toFixed(1)},${y(p.v).toFixed(1)}`).join("");
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Évolution">
    ${grid}
    <text x="${L}" y="${H - 4}">${d(t0)}</text>${t1 !== t0 ? `<text x="${W - R}" y="${H - 4}" text-anchor="end">${d(t1)}</text>` : ""}
    <path d="${line}" class="line"/>
    ${pts.map((p, i) => `<circle cx="${x(p.t)}" cy="${y(p.v)}" r="${i === selIdx ? 6 : 4}" class="pt${i === selIdx ? " sel" : ""}"/>`).join("")}
    ${pts.map((p, i) => `<rect data-act="pt" data-i="${i}" x="${x(p.t) - 14}" y="${T}" width="28" height="${H - T - B}" fill="transparent"/>`).join("")}
  </svg>`;
}

function viewHistorique(done) {
  if (!done.length) return `<p class="muted center">Aucune séance terminée.</p>`;
  return done.map((s) => {
    const items = s.items || [];
    const dur = s.end ? Math.round((s.end - s.date) / 60000) : null;
    return `
    <details class="card">
      <summary><b>${fmtDate(s.date)}${s.name ? ` · ${esc(s.name)}` : ""}</b><span class="muted small">${items.length} exo${items.length > 1 ? "s" : ""}${dur ? ` · ${dur} min` : ""}</span></summary>
      ${items.map((it) => `<div class="hist-item"><b>${esc(it.name)}</b><p class="muted small">${it.sets.map(fmtSet).join(" · ") || "—"}</p></div>`).join("")}
      <button data-act="del-session" data-id="${s.id}" class="ghost danger small">Supprimer</button>
    </details>`;
  }).join("");
}

function renderPicker() {
  $("#picker-list").innerHTML = exercises.map((e) => `<li data-act="pick" data-id="${e.id}">${esc(e.name)}</li>`).join("")
    || `<p class="muted center">Crée ton premier exercice ci-dessus.</p>`;
}

// ---------- Actions ----------
function updateItems(s, items) {
  save(updateDoc(ref("sessions", s.id), { items }));
}

function createExercise(name) {
  name = name.trim();
  if (!name) return null;
  const id = newId("exercises");
  save(setDoc(ref("exercises", id), { name, rest: DEFAULT_REST, createdAt: Date.now() }));
  return { id, name, rest: DEFAULT_REST };
}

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
    const t = templates.find((x) => x.id === el.dataset.id);
    const items = t ? t.items.map((i) => ({ key: newKey(), exId: i.exId, name: i.name, target: i.sets, rest: i.rest, sets: [] })) : [];
    save(setDoc(ref("sessions", newId("sessions")), { date: Date.now(), finished: false, name: t?.name ?? "", items }));
  },
  finish() {
    const s = active();
    if (s && confirm("Terminer la séance ?")) {
      save(updateDoc(ref("sessions", s.id), { finished: true, end: Date.now() }));
      stopTimer();
    }
  },
  cancel() {
    const s = active();
    if (s && confirm("Supprimer cette séance ?")) { save(deleteDoc(ref("sessions", s.id))); stopTimer(); }
  },
  "open-picker"(el) { pickerTarget = el.dataset.target; renderPicker(); $("#new-ex").value = ""; $("#picker").showModal(); },
  "close-picker"() { $("#picker").close(); },
  pick(el) { const ex = exById(el.dataset.id); if (ex) addItem(ex); },
  "create-pick"() { const ex = createExercise($("#new-ex").value); if (ex) addItem(ex); },
  "rm-item"(el) {
    const s = active();
    const items = [...s.items];
    if (items[+el.dataset.i].sets.length && !confirm("Retirer cet exercice et ses séries ?")) return;
    items.splice(+el.dataset.i, 1);
    updateItems(s, items);
  },
  "add-set"(el) {
    const s = active();
    const items = structuredClone(s.items);
    const it = items[+el.dataset.i];
    const d = drafts[it.key] || {};
    const w = parseFloat(String(d.w).replace(",", ".")) || 0;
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
    items[+el.dataset.i].sets.splice(+el.dataset.j, 1);
    updateItems(s, items);
  },
  "del-session"(el) { if (confirm("Supprimer cette séance de l'historique ?")) save(deleteDoc(ref("sessions", el.dataset.id))); },
  "add-ex"() { if (createExercise($("#ex-name").value)) $("#ex-name").value = ""; },
  "del-ex"(el) { if (confirm("Supprimer cet exercice ? (l'historique est conservé)")) save(deleteDoc(ref("exercises", el.dataset.id))); },
  "new-tpl"() { editing = { name: "", items: [] }; render(); },
  "edit-tpl"(el) { const t = templates.find((x) => x.id === el.dataset.id); editing = structuredClone(t); render(); },
  "del-tpl"(el) { if (confirm("Supprimer ce programme ?")) save(deleteDoc(ref("templates", el.dataset.id))); },
  "cancel-tpl"() { editing = null; render(); },
  "save-tpl"() {
    const name = editing.name.trim();
    if (!name) return toast("Donne un nom au programme");
    if (!editing.items.length) return toast("Ajoute au moins un exercice");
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
  "timer-add"(el) { if (timerEnd) { timerEnd = Math.max(Date.now() + 1000, timerEnd + +el.dataset.s * 1000); timerTotal = Math.max(timerTotal, (timerEnd - Date.now()) / 1000); persistTimer(); updateTimer(); } },
  "timer-stop"() { stopTimer(); },
};

document.addEventListener("click", (e) => {
  const tabBtn = e.target.closest("[data-tab]");
  if (tabBtn) { tab = tabBtn.dataset.tab; render(); return; }
  const el = e.target.closest("[data-act]");
  if (el && actions[el.dataset.act]) { unlockAudio(); actions[el.dataset.act](el); }
});

document.addEventListener("input", (e) => {
  const t = e.target;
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
