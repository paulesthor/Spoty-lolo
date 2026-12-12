

// ===================================
// APP.JS - CONTRÔLEUR PRINCIPAL (COMPLET)
// ===================================

import {
    auth, db, collection, query, where, orderBy, onSnapshot,
    Timestamp, onAuthStateChanged, GoogleAuthProvider,
    signInWithPopup, signOut, OAuthProvider, signInWithRedirect
} from './firebase.js';

import * as store from './store.js';
import * as ui from './ui.js';

// --- ÉTAT GLOBAL ---
let currentUserId = null;
let allUserSessions = [];
let allUserTemplates = [];
let allExercisesCache = {};
let allRestDays = []; // New Global

const SETTINGS_KEY = 'skiny8000-settings';
let userSettings = {
    theme: 'theme-marine',
    defaultSets: 3,
    showGoals: true,
    repTarget: '8-10',
    showRPE: true,
    calendarRange: 7
};

// --- DOM ELEMENTS ---
let historyListElement, sidebar, menuToggle, navLinks, loginView, appContainer, loginButton, logoutButton, loginAppleButton;

// --- AUTH ---
// --- UTILS ---


// --- AUTH ---
async function loginWithGoogle() {
    const provider = new GoogleAuthProvider();
    try {
        await signInWithPopup(auth, provider);
    }
    catch (error) {
        console.error(error);
        alert("Erreur connexion Google.");
    }
}

async function loginWithApple() {
    const provider = new OAuthProvider('apple.com');
    provider.addScope('email'); provider.addScope('name');
    try { await signInWithRedirect(auth, provider); }
    catch (error) { console.error(error); alert("Erreur connexion Apple."); }
}

async function handleLogout() {
    try { await signOut(auth); } catch (error) { console.error(error); }
}

// --- NAVIGATION ---
async function onShowView(viewId) {
    if (viewId === 'home') {
        ui.loadHomepageData(allUserSessions, allUserTemplates, allRestDays, handleAddRestDay, userSettings.calendarRange);
    }
    if (viewId === 'history') {
        ui.loadHistory(historyListElement, collection(db, "sessions"), currentUserId, query, where, orderBy, onSnapshot);
    }
    if (viewId === 'select-template') {
        ui.loadTemplateSelectionView(allUserTemplates, (t) => {
            showView('log-session');
            ui.setupLogSessionView(t, allExercisesCache, allUserSessions, handleSaveSession, userSettings);
        });
    }
    if (viewId === 'create-template') {
        ui.setupCreateTemplateView(allExercisesCache, handleSaveTemplate);
    }
    if (viewId === 'stats') {
        ui.loadStatsPage(allUserSessions, allUserTemplates);
    }
    if (viewId === 'exercises') {
        ui.loadExerciseDatabasePage(allExercisesCache, handleAddExercise, handleDeleteExercise);
    }
    if (viewId === 'edit-templates') {
        ui.loadEditTemplatesPage(allUserTemplates, allExercisesCache, handleUpdateTemplate, handleDeleteTemplate);
    }

    // --- VUE PROFIL (CHARGEMENT DU POIDS) ---
    if (viewId === 'profile') {
        const weightData = await store.fetchWeightLog(currentUserId);
        ui.loadProfilePage(weightData, handleSaveWeight);
    }

    if (viewId === 'settings') {
        ui.loadSettingsPage(
            userSettings,
            (newSetting) => {
                saveSettings(newSetting);
                ui.applyBodySettings(userSettings);
            },
            () => handleDeleteAllData(),
            () => handleExportData() // NEW Callback
        );
    }
}

function showView(viewId) { ui.activateView(viewId, onShowView); }

// --- CALLBACKS ---

async function handleSaveSession(sessionData) {
    const dataToSave = { ...sessionData, date: Timestamp.fromDate(sessionData.date) };
    const id = store.saveSessionToFirestore(dataToSave, currentUserId);
    if (id) {
        allUserSessions = [{ id: await id, userId: currentUserId, ...dataToSave }, ...allUserSessions];
        alert(navigator.onLine ? "Séance enregistrée !" : "Séance enregistrée sur le téléphone. Elle sera synchronisée au retour du réseau.");
        showView('history');
        return true;
    }
    alert("Erreur enregistrement.");
    return false;
}

async function handleSaveTemplate(name, exercises, muscles) {
    if (await store.saveTemplateToFirestore(name, exercises, muscles, currentUserId)) {
        alert("Modèle sauvegardé !");
        allUserTemplates = await store.fetchAllTemplates(currentUserId);
        showView('home');
    } else { alert("Erreur enregistrement."); }
}

async function handleAddExercise(name, group) {
    if (await store.handleAddNewExercise(name, group, currentUserId)) {
        allExercisesCache = await store.fetchAllExercises();
        ui.loadExerciseDatabasePage(allExercisesCache, handleAddExercise, handleDeleteExercise);
    }
}

async function handleDeleteExercise(id) {
    if (await store.handleDeleteExercise(id)) {
        allExercisesCache = await store.fetchAllExercises();
        ui.loadExerciseDatabasePage(allExercisesCache, handleAddExercise, handleDeleteExercise);
    }
}

async function handleUpdateTemplate(id, data) {
    const s = await store.handleUpdateTemplate(id, data);
    if (s) allUserTemplates = await store.fetchAllTemplates(currentUserId);
    return s;
}

async function handleDeleteTemplate(id) {
    const s = await store.handleDeleteTemplate(id);
    if (s) allUserTemplates = await store.fetchAllTemplates(currentUserId);
    return s;
}

// --- CALLBACK SAUVEGARDE POIDS ---
async function handleSaveWeight(weight) {
    const success = await store.saveWeightEntry(weight, currentUserId);
    if (success) {
        const weightData = await store.fetchWeightLog(currentUserId);
        ui.loadProfilePage(weightData, handleSaveWeight);
    } else {
        alert("Erreur lors de l'enregistrement du poids.");
    }
}

async function handleDeleteAllData() {
    if (prompt('Tapez "SUPPRIMER" pour confirmer :') !== "SUPPRIMER") return;
    if (await store.deleteAllUserData(currentUserId)) {
        alert("Données supprimées.");
        localStorage.removeItem('skiny8000-active-session');
        await loadUserAppData();
        showView('home');
    }
}

async function handleExportData() {
    const data = await store.exportAllUserData(currentUserId);
    if (!data) { alert("Erreur lors de l'export."); return; }

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(data, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "petit-muscle_export_" + new Date().toISOString().split('T')[0] + ".json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
}

// --- CHARGEMENT ---
function loadSettings() {
    const saved = localStorage.getItem(SETTINGS_KEY);
    if (saved) userSettings = { ...userSettings, ...JSON.parse(saved) };
    ui.applyBodySettings(userSettings);
}

function saveSettings(newSettings) {
    userSettings = { ...userSettings, ...newSettings };
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(userSettings));
}

async function loadUserAppData() {
    if (!currentUserId) return;
    allUserSessions = []; allUserTemplates = []; allExercisesCache = {};
    await store.checkAndSeedDatabase(currentUserId);

    const [ex, sess, templ, rest] = await Promise.all([
        store.fetchAllExercises(),
        store.fetchAllSessionsForComparison(currentUserId),
        store.fetchAllTemplates(currentUserId),
        store.fetchRestDays(currentUserId)
    ]);
    allExercisesCache = ex; allUserSessions = sess; allUserTemplates = templ; allRestDays = rest;

    ui.loadHomepageData(allUserSessions, allUserTemplates, allRestDays, handleAddRestDay, userSettings.calendarRange);
}

async function handleAddRestDay(date) {
    if (await store.addRestDay(currentUserId, date)) {
        // Reload data to refresh UI
        allRestDays = await store.fetchRestDays(currentUserId);
        ui.loadHomepageData(allUserSessions, allUserTemplates, allRestDays, handleAddRestDay, userSettings.calendarRange);
        // showView('home');
    }
}


// --- INIT ---
document.addEventListener('DOMContentLoaded', () => {
    loadSettings();
    historyListElement = document.getElementById('history-list');
    sidebar = document.getElementById('sidebar');
    menuToggle = document.getElementById('menu-toggle');
    navLinks = document.querySelectorAll('#sidebar nav ul:first-of-type a[data-view]');
    loginView = document.getElementById('login');
    appContainer = document.getElementById('app-container');
    loginButton = document.getElementById('login-google-btn');
    logoutButton = document.getElementById('logout-btn');
    loginAppleButton = document.getElementById('login-apple-btn');

    // --- INIT ---
    // Show loading initially? (Currently just hides appContainer)

    onAuthStateChanged(auth, (user) => {
        if (user) {
            currentUserId = user.uid;
            appContainer.style.display = 'block';
            loginView.style.display = 'none';
            showView('home');
            loadUserAppData();
        } else {
            currentUserId = null;
            ui.stopHistory();
            allUserSessions = []; allUserTemplates = []; allExercisesCache = {}; allRestDays = [];
            appContainer.style.display = 'none';
            loginView.style.display = 'flex';
            ui.closeMobileMenu();
        }
    });

    loginButton.addEventListener('click', loginWithGoogle);
    loginAppleButton.addEventListener('click', loginWithApple);
    logoutButton.addEventListener('click', handleLogout);
    menuToggle.addEventListener('click', () => { sidebar.classList.toggle('open'); menuToggle.classList.toggle('menu-is-open'); });

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const viewId = e.target.getAttribute('data-view');
            if (viewId) showView(viewId);
        });
    });

    // --- GESTION DES BOUTONS (Délégation) ---
    document.body.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;

        if (btn.id === 'start-new-session-btn') showView('select-template');

        if (btn.id === 'resume-session-btn') {
            ui.resumeActiveSession(allExercisesCache, allUserSessions, handleSaveSession, userSettings);
        }

        if (btn.id === 'discard-session-btn') {
            if (confirm("Abandonner la séance en cours ?")) {
                localStorage.removeItem('skiny8000-active-session');
                ui.loadHomepageData(allUserSessions, allUserTemplates, allRestDays, handleAddRestDay, userSettings.calendarRange);
            }
        }

        if (btn.id === 'start-free-session-btn') {
            showView('log-session');
            ui.setupLogSessionView(null, allExercisesCache, allUserSessions, handleSaveSession, userSettings);
        }
    });

    // --- GESTION DU SWIPE (Menu Latéral) ---
    let touchStartX = 0;
    let touchStartY = 0;

    document.addEventListener('touchstart', e => {
        touchStartX = e.changedTouches[0].clientX;
        touchStartY = e.changedTouches[0].clientY;
    }, { passive: true });

    document.addEventListener('touchend', e => {
        const touchEndX = e.changedTouches[0].clientX;
        const touchEndY = e.changedTouches[0].clientY;

        const xDiff = touchEndX - touchStartX;
        const yDiff = Math.abs(touchEndY - touchStartY);

        // Si on scroll verticalement (Y > X), on annule le swipe latéral pour ne pas bloquer le scroll
        if (yDiff > Math.abs(xDiff)) return;

        // OUVERTURE : Doit commencer au BORD GAUCHE (max 40px) et glisser assez loin (> 60px)
        if (touchStartX < 40 && xDiff > 60 && !sidebar.classList.contains('open')) {
            ui.openMobileMenu();
        }

        // FERMETURE : Peut se faire n'importe où si le menu est déjà ouvert
        if (xDiff < -60 && sidebar.classList.contains('open')) {
            ui.closeMobileMenu();
        }
    }, { passive: true });
});