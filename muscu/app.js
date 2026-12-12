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
let tab = "seance";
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
  render();
});

// ---------- Rendu ----------
const TITLES = { seance: "Séance", historique: "Historique", exercices: "Exercices" };

function render() {
  if (!uid) return;
  $("#title").textContent = TITLES[tab];
  document.querySelectorAll("nav button").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
  const view = $("#view");
  // Ne pas écraser un champ en cours de saisie (ex. temps de repos dans Exercices).
  const focused = document.activeElement;
  if (focused && view.contains(focused) && focused.matches("input[data-rest]")) return;
  view.innerHTML = tab === "seance" ? viewSeance() : tab === "historique" ? viewHistorique() : viewExercices();
}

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

function viewSeance() {
  const s = active();
  if (!s) {
    const last = sessions.find((x) => x.finished);
    return `
      <button data-act="start" class="primary big full">Démarrer une séance</button>
      ${last ? `<p class="muted center">Dernière séance : ${fmtDate(last.date)} · ${(last.items || []).length} exercice(s)</p>` : ""}`;
  }
  const items = s.items || [];
  return `
    <p class="muted">Commencée ${fmtDate(s.date)} à ${new Date(s.date).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</p>
    ${items.map((it, i) => {
      const d = draftFor(it, s.id);
      const last = lastTime(it.exId, s.id);
      const rest = exById(it.exId)?.rest ?? DEFAULT_REST;
      return `
      <section class="card">
        <div class="card-head"><h3>${esc(it.name)}</h3><button data-act="rm-item" data-i="${i}" class="ghost">✕</button></div>
        ${last ? `<p class="muted small">Dernière fois : ${last.map(fmtSet).join(" · ")}</p>` : ""}
        <ol class="sets">
          ${it.sets.map((st, j) => `<li><span class="muted">Série ${j + 1}</span><b>${fmtSet(st)}</b><button data-act="rm-set" data-i="${i}" data-j="${j}" class="ghost small">✕</button></li>`).join("")}
        </ol>
        <div class="add-set">
          <label><input type="text" inputmode="decimal" data-draft="${it.key}" data-f="w" value="${esc(d.w)}" placeholder="0"><span>kg</span></label>
          <label><input type="number" inputmode="numeric" data-draft="${it.key}" data-f="r" value="${esc(d.r)}" placeholder="0"><span>reps</span></label>
          <button data-act="add-set" data-i="${i}" class="primary">✓</button>
        </div>
        <p class="muted small">Repos : ${rest} s</p>
      </section>`;
    }).join("")}
    <button data-act="open-picker" class="full">+ Ajouter un exercice</button>
    <button data-act="finish" class="primary full">Terminer la séance</button>
    <button data-act="cancel" class="ghost full danger">Supprimer la séance</button>`;
}

function viewHistorique() {
  const done = sessions.filter((s) => s.finished);
  if (!done.length) return `<p class="muted center">Aucune séance terminée.</p>`;
  return done.map((s) => {
    const items = s.items || [];
    const dur = s.end ? Math.round((s.end - s.date) / 60000) : null;
    return `
    <details class="card">
      <summary><b>${fmtDate(s.date)}</b><span class="muted small">${items.length} exo${items.length > 1 ? "s" : ""}${dur ? ` · ${dur} min` : ""}</span></summary>
      ${items.map((it) => `<div class="hist-item"><b>${esc(it.name)}</b><p class="muted small">${it.sets.map(fmtSet).join(" · ") || "—"}</p></div>`).join("")}
      <button data-act="del-session" data-id="${s.id}" class="ghost danger small">Supprimer</button>
    </details>`;
  }).join("");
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

function renderPicker() {
  $("#picker-list").innerHTML = exercises.map((e) => `<li data-act="pick" data-id="${e.id}">${esc(e.name)}<span class="muted small">${e.rest ?? DEFAULT_REST} s</span></li>`).join("")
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
  return { id, name };
}

function addItem(ex) {
  const s = active();
  if (!s) return;
  const items = [...(s.items || []), { key: Math.random().toString(36).slice(2), exId: ex.id, name: ex.name, sets: [] }];
  updateItems(s, items);
  $("#picker").close();
}

const actions = {
  start() {
    const id = newId("sessions");
    save(setDoc(ref("sessions", id), { date: Date.now(), finished: false, items: [] }));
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
  "open-picker"() { renderPicker(); $("#new-ex").value = ""; $("#picker").showModal(); },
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
    startTimer(exById(it.exId)?.rest ?? DEFAULT_REST);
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
});

document.addEventListener("change", (e) => {
  const t = e.target;
  if (t.dataset.rest) {
    const v = parseInt(t.value, 10);
    if (v >= 0) save(updateDoc(ref("exercises", t.dataset.rest), { rest: v }));
  }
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
