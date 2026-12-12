// ===================================
// APP.JS : état, navigation et liaison avec Firebase
// ===================================
import {
    auth, Timestamp, onAuthStateChanged, GoogleAuthProvider,
    signInWithPopup, signOut, OAuthProvider, signInWithRedirect
} from './firebase.js';
import * as store from './store.js';
import * as ui from './ui.js';
import * as session from './session.js';

const SETTINGS_KEY = 'skiny8000-settings';

const S = {
    uid: null, email: '',
    sessions: [], templates: [], exercises: {}, restDays: [], weights: null,
    settings: { theme: 'theme-marine', defaultSets: 3, defaultRest: 90, repTarget: '8-10', showRPE: true, sound: true }
};

let current = null;
let currentParam = null;
const TAB_OF = { home: 'home', history: 'history', progress: 'progress', more: 'more', templates: 'more', 'template-edit': 'more', exercises: 'more', settings: 'more' };

// ---------- Navigation ----------
function go(view, param = null) {
    if (current === 'session' && view !== 'session') session.unmount();
    current = view; currentParam = param;
    document.querySelectorAll('#main > .view').forEach((v) => { v.hidden = v.id !== `view-${view}`; });
    document.querySelectorAll('#tabbar button').forEach((b) => b.classList.toggle('active', b.dataset.tab === TAB_OF[view]));
    window.scrollTo(0, 0);
    render();
}

function render() {
    const el = document.getElementById(`view-${current}`);
    if (!el) return;
    switch (current) {
        case 'home': return ui.renderHome(el, S, A);
        case 'history': return ui.renderHistory(el, S, A);
        case 'progress':
            ui.renderProgress(el, S, A, S.weights);
            if (S.weights === null) {
                S.weights = [];
                store.fetchWeightLog(S.uid).then((w) => { S.weights = w; if (current === 'progress') ui.renderProgress(el, S, A, S.weights); });
            }
            return;
        case 'more': return ui.renderMore(el, S, A);
        case 'templates': return ui.renderTemplates(el, S, A);
        case 'template-edit': return ui.renderTemplateEdit(el, S, A, currentParam);
        case 'exercises': return ui.renderExercises(el, S, A);
        case 'settings': return ui.renderSettings(el, S, A);
        case 'session':
            if (!session.getActive()) return go('home');
            return session.mount(el, S, A);
    }
}

// ---------- Actions appelées par les écrans ----------
const A = {
    go,
    getActive: () => session.getActive(),

    startSession(templateId) {
        if (!session.getActive()) {
            const t = templateId ? S.templates.find((x) => x.id === templateId) : null;
            session.createSession(S, t || null);
        }
        go('session');
    },
    resumeSession() { go('session'); },
    discardSession() {
        if (!confirm('Abandonner la séance en cours ? Rien ne sera enregistré.')) return;
        session.clearActive();
        render();
    },
    sessionEnded(msg) {
        go('home');
        if (msg) ui.toast(navigator.onLine ? msg : `${msg} sur le téléphone (envoi au retour du réseau)`);
    },

    async saveSession(data) {
        const toSave = { ...data, date: Timestamp.fromDate(data.date) };
        const id = await store.saveSessionToFirestore(toSave, S.uid);
        if (!id) { ui.toast('Erreur : séance non enregistrée'); return false; }
        S.sessions.unshift({ id, userId: S.uid, ...toSave });
        return true;
    },
    async deleteSession(id) {
        await store.deleteSession(id);
        S.sessions = S.sessions.filter((s) => s.id !== id);
        render(); ui.toast('Séance supprimée');
    },

    async saveTemplate(id, data) {
        if (id) {
            const old = S.templates.find((t) => t.id === id) || {};
            const full = { ...old, ...data, userId: S.uid };
            delete full.id;
            await store.handleUpdateTemplate(id, full);
            S.templates = S.templates.map((t) => (t.id === id ? { id, ...full } : t));
        } else {
            const newId = await store.saveTemplateToFirestore(data, S.uid);
            if (!newId) { ui.toast('Erreur : séance non enregistrée'); return; }
            S.templates.push({ id: newId, userId: S.uid, ...data });
        }
        go('templates'); ui.toast('Séance enregistrée');
    },
    async deleteTemplate(id) {
        await store.handleDeleteTemplate(id);
        S.templates = S.templates.filter((t) => t.id !== id);
        go('templates'); ui.toast('Séance supprimée');
    },

    async addExercise(name, group, silent = false) {
        const exists = Object.values(S.exercises).some((l) => l.some((e) => e.name.toLowerCase() === name.toLowerCase()));
        if (exists) { if (!silent) ui.toast('Cet exercice existe déjà'); return; }
        const id = await store.handleAddNewExercise(name, group, S.uid);
        if (!id) return;
        (S.exercises[group] = S.exercises[group] || []).push({ id, name });
        if (!silent) { render(); ui.toast('Exercice ajouté'); }
    },
    async deleteExercise(id) {
        await store.handleDeleteExercise(id);
        Object.keys(S.exercises).forEach((g) => {
            S.exercises[g] = S.exercises[g].filter((e) => e.id !== id);
            if (!S.exercises[g].length) delete S.exercises[g];
        });
        render();
    },

    async addRestDay() {
        const d = new Date();
        await store.addRestDay(S.uid, d);
        S.restDays.push({ userId: S.uid, date: Timestamp.fromDate(d) });
        render(); ui.toast('Jour de repos noté');
    },
    async saveWeight(w) {
        await store.saveWeightEntry(w, S.uid);
        (S.weights = S.weights || []).push({ weight: w, date: Timestamp.fromDate(new Date()) });
        render(); ui.toast('Poids noté');
    },

    saveSettings(patch) {
        S.settings = { ...S.settings, ...patch };
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(S.settings));
        applyTheme();
    },
    async exportData() {
        const data = await store.exportAllUserData(S.uid);
        if (!data) { ui.toast('Export impossible (réseau ?)'); return; }
        const a = document.createElement('a');
        a.href = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(data, null, 2));
        a.download = `petit-muscle_export_${ui.dayKey(new Date())}.json`;
        document.body.appendChild(a); a.click(); a.remove();
    },
    async deleteAll() {
        if (prompt('Pour tout supprimer, tape SUPPRIMER :') !== 'SUPPRIMER') return;
        if (await store.deleteAllUserData(S.uid)) {
            session.clearActive();
            await loadData();
            go('home'); ui.toast('Données supprimées');
        } else ui.toast('Suppression impossible (réseau ?)');
    },
    async logout() {
        if (!confirm('Se déconnecter ?')) return;
        try { await signOut(auth); } catch (e) { console.error(e); }
    }
};

// ---------- Données ----------
function applyTheme() {
    document.body.classList.remove('theme-marine', 'theme-charbon', 'theme-light');
    document.body.classList.add(S.settings.theme === 'theme-light' ? 'theme-light' : 'theme-marine');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = S.settings.theme === 'theme-light' ? '#f3f4f6' : '#0e1116';
}

async function loadData() {
    await store.checkAndSeedDatabase(S.uid);
    const [ex, sess, templ, rest] = await Promise.all([
        store.fetchAllExercises(),
        store.fetchAllSessionsForComparison(S.uid),
        store.fetchAllTemplates(S.uid),
        store.fetchRestDays(S.uid)
    ]);
    S.exercises = ex;
    S.sessions = sess.map((s) => ({ ...s, exercises: Array.isArray(s.exercises) ? s.exercises : [] }));
    S.templates = templ.map((t) => ({ ...t, exercises: Array.isArray(t.exercises) ? t.exercises : [] }));
    S.restDays = rest;
    S.weights = null;
    session.refreshData(S);
}

// ---------- Démarrage ----------
document.addEventListener('DOMContentLoaded', () => {
    try { S.settings = { ...S.settings, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') }; } catch (e) { /* réglages illisibles */ }
    applyTheme();

    document.getElementById('login-google-btn').onclick = async () => {
        try { await signInWithPopup(auth, new GoogleAuthProvider()); }
        catch (e) { console.error(e); if (e.code !== 'auth/popup-closed-by-user') alert('Connexion Google impossible.'); }
    };
    document.getElementById('login-apple-btn').onclick = async () => {
        const p = new OAuthProvider('apple.com'); p.addScope('email'); p.addScope('name');
        try { await signInWithRedirect(auth, p); } catch (e) { console.error(e); alert('Connexion Apple impossible.'); }
    };
    document.querySelectorAll('#tabbar button').forEach((b) => b.onclick = () => go(b.dataset.tab));

    onAuthStateChanged(auth, async (user) => {
        if (user) {
            S.uid = user.uid; S.email = user.email || '';
            document.getElementById('login').hidden = true;
            document.getElementById('app').hidden = false;
            // Séance en cours à la réouverture : on y retourne directement
            go(session.getActive() ? 'session' : 'home');
            await loadData();
            if (current !== 'session') render();
        } else {
            S.uid = null; S.sessions = []; S.templates = []; S.exercises = {}; S.restDays = []; S.weights = null;
            if (current === 'session') session.unmount();
            current = null;
            document.getElementById('app').hidden = true;
            document.getElementById('login').hidden = false;
        }
    });
});
