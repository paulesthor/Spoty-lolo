// ===================================
// UI.JS - TRADUCTION FINALE & CORRIGÉE
// ===================================

// --- 0. DICTIONNAIRE DE TRADUCTION ---

const TRANSLATIONS = {
    fr: {
        // Navigation & Titres
        nav_home: "Accueil", nav_history: "Historique", nav_stats: "Statistiques", nav_profile: "📈 Mon Profil", nav_exercises: "Exercices", nav_templates: "Gérer Séances", nav_settings: "⚙️ Paramètres", nav_create: "+ Créer séance", nav_logout: "Déconnexion",
        home_title: "Tableau de Bord", last_session: "Dernière Séance", session_free: "Séance Libre", loading: "Chargement...", no_session: "Aucune séance. C'est parti !",

        // Session active
        btn_new_session: "Lancer une nouvelle séance", btn_resume: "▶️ Reprendre la séance", btn_discard: "🗑️ Abandonner",
        session_active: "⚠️ Séance en cours", started_ago: "Débutée il y a", exos_done: "exercices finis",

        // Titres des pages
        title_select: "Choisir une séance", title_create: "Créer une séance", title_edit: "Gérer les modèles", title_history: "Historique", title_stats: "Statistiques", title_profile: "Mon Profil", title_exercises: "Liste d'Exercices", title_settings: "Paramètres",

        // Labels Formulaires & Cartes
        label_name: "Nom", label_muscles: "Muscles", label_group: "Groupe", label_exercise: "Exercice", label_sets: "Séries", label_reps: "Reps", label_weight: "Poids (kg)", label_rpe: "Ressenti (RPE)",

        // Boutons
        btn_add: "Ajouter", btn_create: "Créer", btn_save: "Enregistrer", btn_delete: "Supprimer", btn_cancel: "Annuler", btn_confirm: "Confirmer", btn_start: "Commencer", btn_validate: "Valider", btn_skip: "Passer", btn_finish: "Terminer la séance",
        swap_btn_title: "Remplacer l'exercice",

        // Modes & RPE
        mode_drop: "Dégressif 📉", mode_superset: "Superset 🔀", back_hub: "⬅️ Retour Liste",
        rpe_easy: "🟢 Trop Facile", rpe_mod: "🟡 Modéré", rpe_hard: "🟠 Dur", rpe_fail: "🔴 Échec", rpe_bad: "⚠️ Mauvaise Exe",

        // Messages & Confirmations
        msg_confirm_delete: "Êtes-vous sûr ?", msg_incomplete: "Incomplet", msg_saved: "Enregistré !",
        msg_session_saved: "Séance enregistrée !", msg_error_save: "Erreur enregistrement.",
        msg_irreversible: "Cette action est irréversible.",

        // Graphiques & Stats
        chart_vol: "Volume", chart_max: "Max (kg)",
        warmup_title: "🔥 Échauffement suggéré", warmup_wake: "Réveil", warmup_inter: "Intermédiaire", warmup_potent: "Potentiation",
        goal_obj: "Objectif", goal_new: "Nouvelle série", goal_fail: "🔥 Vider le réservoir",
        set: "Série", label_weight_log: "Poids (kg)",

        // Profil
        profile_weight_title: "Évolution du Poids", profile_info_title: "Mes Informations",
        label_height: "Taille (cm)", label_dob: "Date de Naissance", label_goal: "Objectif Principal",
        goal_maintenance: "Maintien", goal_gain: "Prise de masse", goal_loss: "Perte de poids",
        filter_all: "Tout", filter_3m: "3 Mois", filter_1m: "1 Mois",
        placeholder_weight: "Poids actuel (kg)",

        // Paramètres (Options Select)
        settings_theme: "Thème de l'application", settings_custom: "Personnalisation", settings_data: "Gestion des données",
        theme_marine: "Bleu Marine", theme_charbon: "Charbon", theme_light: "Clair",
        sets_default: "Séries par défaut", reps_target: "Objectif Répétitions",
        toggle_rpe: "Saisir le ressenti (RPE)", toggle_goals: "Afficher les objectifs",
        btn_delete_data: "Supprimer toutes mes données",
        lang_label: "Langue",

        // Options Séries & Reps
        sets_2: "2 Séries", sets_3: "3 Séries", sets_4: "4 Séries", sets_5: "5 Séries",
        rep_range_force: "Force & Masse (6-8 reps)",
        rep_range_hyper: "Hypertrophie (8-10 reps)",
        rep_range_endure: "Endurance (10-12 reps)"
    },
    en: {
        nav_home: "Dashboard", nav_history: "History", nav_stats: "Statistics", nav_profile: "📈 Profile", nav_exercises: "Exercises", nav_templates: "Manage Workouts", nav_settings: "⚙️ Settings", nav_create: "+ Create Workout", nav_logout: "Logout",
        home_title: "Dashboard", last_session: "Last Session", session_free: "Free Workout", loading: "Loading...", no_session: "No sessions yet. Let's go!",
        btn_new_session: "Start New Workout", btn_resume: "▶️ Resume Workout", btn_discard: "🗑️ Discard",
        session_active: "⚠️ Workout in Progress", started_ago: "Started", exos_done: "exercises done",
        title_select: "Select Workout", title_create: "Create Workout", title_edit: "Manage Templates", title_history: "History", title_stats: "Statistics", title_profile: "My Profile", title_exercises: "Exercise List", title_settings: "Settings",
        label_name: "Name", label_muscles: "Muscles", label_group: "Group", label_exercise: "Exercise", label_sets: "Sets", label_reps: "Reps", label_weight: "Weight (kg)", label_rpe: "RPE",
        btn_add: "Add", btn_create: "Create", btn_save: "Save", btn_delete: "Delete", btn_cancel: "Cancel", btn_confirm: "Confirm", btn_start: "Start", btn_validate: "Log Set", btn_skip: "Skip", btn_finish: "Finish Workout",
        swap_btn_title: "Swap Exercise",
        mode_drop: "Drop Set 📉", mode_superset: "Superset 🔀", back_hub: "⬅️ Back to List",
        rpe_easy: "🟢 Too Easy", rpe_mod: "🟡 Moderate", rpe_hard: "🟠 Hard", rpe_fail: "🔴 Failure", rpe_bad: "⚠️ Bad Form",
        msg_confirm_delete: "Are you sure?", msg_incomplete: "Incomplete", msg_saved: "Saved!",
        msg_session_saved: "Workout saved!", msg_error_save: "Save error.",
        msg_irreversible: "This action is irreversible.",
        chart_vol: "Volume", chart_max: "Max (kg)",
        warmup_title: "🔥 Suggested Warmup", warmup_wake: "Wake-up", warmup_inter: "Intermediate", warmup_potent: "Potentiation",
        goal_obj: "Goal", goal_new: "New set", goal_fail: "🔥 Empty the tank",
        set: "Set", label_weight_log: "Weight (kg)",
        profile_weight_title: "Weight Evolution", profile_info_title: "My Information",
        label_height: "Height (cm)", label_dob: "Date of Birth", label_goal: "Main Goal",
        goal_maintenance: "Maintenance", goal_gain: "Muscle Gain", goal_loss: "Weight Loss",
        filter_all: "All", filter_3m: "3 Months", filter_1m: "1 Month",
        placeholder_weight: "Current weight (kg)",
        settings_theme: "App Theme", settings_custom: "Customization", settings_data: "Data Management",
        theme_marine: "Navy Blue", theme_charbon: "Charcoal", theme_light: "Light",
        sets_default: "Default Sets", reps_target: "Rep Target",
        toggle_rpe: "Input RPE", toggle_goals: "Show Goals",
        btn_delete_data: "Delete all my data",
        lang_label: "Language",
        sets_2: "2 Sets", sets_3: "3 Sets", sets_4: "4 Sets", sets_5: "5 Sets",
        rep_range_force: "Strength & Mass (6-8 reps)",
        rep_range_hyper: "Hypertrophy (8-10 reps)",
        rep_range_endure: "Endurance (10-12 reps)"
    },
    es: {
        nav_home: "Inicio", nav_history: "Historial", nav_stats: "Estadísticas", nav_profile: "📈 Perfil", nav_exercises: "Ejercicios", nav_templates: "Gestionar Rutinas", nav_settings: "⚙️ Ajustes", nav_create: "+ Crear Rutina", nav_logout: "Cerrar Sesión",
        home_title: "Panel Principal", last_session: "Última Sesión", session_free: "Entreno Libre", loading: "Cargando...", no_session: "Sin sesiones. ¡Vamos!",
        btn_new_session: "Nueva Sesión", btn_resume: "▶️ Reanudar", btn_discard: "🗑️ Abandonar",
        session_active: "⚠️ Sesión Activa", started_ago: "Iniciada hace", exos_done: "ejercicios",
        title_select: "Elegir Rutina", title_create: "Crear Rutina", title_edit: "Editar Rutinas", title_history: "Historial", title_stats: "Estadísticas", title_profile: "Mi Perfil", title_exercises: "Lista de Ejercicios", title_settings: "Ajustes",
        label_name: "Nombre", label_muscles: "Músculos", label_group: "Grupo", label_exercise: "Ejercicio", label_sets: "Series", label_reps: "Reps", label_weight: "Peso (kg)", label_rpe: "RPE",
        btn_add: "Añadir", btn_create: "Crear", btn_save: "Guardar", btn_delete: "Eliminar", btn_cancel: "Cancelar", btn_confirm: "Confirmar", btn_start: "Empezar", btn_validate: "Validar", btn_skip: "Saltar", btn_finish: "Terminar Sesión",
        swap_btn_title: "Cambiar Ejercicio",
        mode_drop: "Descendente 📉", mode_superset: "Superset 🔀", back_hub: "⬅️ Volver",
        rpe_easy: "🟢 Muy Fácil", rpe_mod: "🟡 Moderado", rpe_hard: "🟠 Duro", rpe_fail: "🔴 Fallo", rpe_bad: "⚠️ Mala Técnica",
        msg_confirm_delete: "¿Estás seguro?", msg_incomplete: "Incompleto", msg_saved: "¡Guardado!",
        msg_session_saved: "¡Sesión guardada!", msg_error_save: "Error al guardar.",
        msg_irreversible: "Esta acción es irreversible.",
        chart_vol: "Volumen", chart_max: "Máx (kg)",
        warmup_title: "🔥 Calentamiento", warmup_wake: "Activación", warmup_inter: "Intermedio", warmup_potent: "Potenciación",
        goal_obj: "Objetivo", goal_new: "Nueva serie", goal_fail: "🔥 Al fallo",
        set: "Serie", label_weight_log: "Peso (kg)",
        profile_weight_title: "Evolución del Peso", profile_info_title: "Mis Datos",
        label_height: "Altura (cm)", label_dob: "Fecha de Nacimiento", label_goal: "Objetivo Principal",
        goal_maintenance: "Mantenimiento", goal_gain: "Ganancia Muscular", goal_loss: "Pérdida de Peso",
        filter_all: "Todo", filter_3m: "3 Meses", filter_1m: "1 Mes",
        placeholder_weight: "Peso actual (kg)",
        settings_theme: "Tema de la App", settings_custom: "Personalización", settings_data: "Gestión de Datos",
        theme_marine: "Azul Marino", theme_charbon: "Carbón", theme_light: "Claro",
        sets_default: "Series por defecto", reps_target: "Objetivo Reps",
        toggle_rpe: "Registrar RPE", toggle_goals: "Mostrar Objetivos",
        btn_delete_data: "Borrar todos mis datos",
        lang_label: "Idioma",
        sets_2: "2 Series", sets_3: "3 Series", sets_4: "4 Series", sets_5: "5 Series",
        rep_range_force: "Fuerza y Masa (6-8 reps)",
        rep_range_hyper: "Hipertrofia (8-10 reps)",
        rep_range_endure: "Resistencia (10-12 reps)"
    },
    it: {
        nav_home: "Home", nav_history: "Cronologia", nav_stats: "Statistiche", nav_profile: "📈 Profilo", nav_exercises: "Esercizi", nav_templates: "Gestisci Schede", nav_settings: "⚙️ Impostazioni", nav_create: "+ Crea Scheda", nav_logout: "Esci",
        home_title: "Dashboard", last_session: "Ultima Sessione", session_free: "Allenamento Libero", loading: "Caricamento...", no_session: "Nessuna sessione. Andiamo!",
        btn_new_session: "Nuova Sessione", btn_resume: "▶️ Riprendi", btn_discard: "🗑️ Abbandona",
        session_active: "⚠️ Sessione in corso", started_ago: "Iniziata da", exos_done: "esercizi finiti",
        title_select: "Scegli Scheda", title_create: "Crea Scheda", title_edit: "Modifica Schede", title_history: "Cronologia", title_stats: "Statistiche", title_profile: "Il mio Profilo", title_exercises: "Lista Esercizi", title_settings: "Impostazioni",
        label_name: "Nome", label_muscles: "Muscoli", label_group: "Gruppo", label_exercise: "Esercizio", label_sets: "Serie", label_reps: "Reps", label_weight: "Peso (kg)", label_rpe: "RPE",
        btn_add: "Aggiungi", btn_create: "Crea", btn_save: "Salva", btn_delete: "Elimina", btn_cancel: "Annulla", btn_confirm: "Conferma", btn_start: "Inizia", btn_validate: "Convalida", btn_skip: "Salta", btn_finish: "Termina Sessione",
        swap_btn_title: "Sostituisci Esercizio",
        mode_drop: "Scalare 📉", mode_superset: "Superset 🔀", back_hub: "⬅️ Indietro",
        rpe_easy: "🟢 Facile", rpe_mod: "🟡 Moderato", rpe_hard: "🟠 Duro", rpe_fail: "🔴 Fallimento", rpe_bad: "⚠️ Tecnica Errata",
        msg_confirm_delete: "Sei sicuro?", msg_incomplete: "Incompleto", msg_saved: "Salvato!",
        msg_session_saved: "Sessione salvata!", msg_error_save: "Errore di salvataggio.",
        msg_irreversible: "Questa azione è irreversibile.",
        chart_vol: "Volume", chart_max: "Max (kg)",
        warmup_title: "🔥 Riscaldamento", warmup_wake: "Risveglio", warmup_inter: "Intermedio", warmup_potent: "Potenziamento",
        goal_obj: "Obiettivo", goal_new: "Nuova serie", goal_fail: "🔥 Al fallimento",
        set: "Serie", label_weight_log: "Peso (kg)",
        profile_weight_title: "Evoluzione Peso", profile_info_title: "I miei Dati",
        label_height: "Altezza (cm)", label_dob: "Data di Nascita", label_goal: "Obiettivo Principale",
        goal_maintenance: "Mantenimento", goal_gain: "Aumento Massa", goal_loss: "Perdita Peso",
        filter_all: "Tutto", filter_3m: "3 Mesi", filter_1m: "1 Mese",
        placeholder_weight: "Peso attuale (kg)",
        settings_theme: "Tema dell'App", settings_custom: "Personalizzazione", settings_data: "Gestione Dati",
        theme_marine: "Blu Marino", theme_charbon: "Carbone", theme_light: "Chiaro",
        sets_default: "Serie predefinite", reps_target: "Obiettivo Reps",
        toggle_rpe: "Inserisci RPE", toggle_goals: "Mostra Obiettivi",
        btn_delete_data: "Elimina tutti i miei dati",
        lang_label: "Lingua",
        sets_2: "2 Serie", sets_3: "3 Serie", sets_4: "4 Serie", sets_5: "5 Serie",
        rep_range_force: "Forza & Massa (6-8 reps)",
        rep_range_hyper: "Ipertrofia (8-10 reps)",
        rep_range_endure: "Resistenza (10-12 reps)"
    }
};

let currentLang = 'fr';

function t(key) {
    return TRANSLATIONS[currentLang][key] || key;
}

// --- MISE À JOUR : GESTION DES PLACEHOLDERS ---
function updateStaticInterface() {
    // Texte normal
    document.querySelectorAll('[data-t]').forEach(el => {
        const key = el.getAttribute('data-t');
        if (t(key)) el.textContent = t(key);
    });
    // Attribut Placeholder (pour les inputs)
    document.querySelectorAll('[data-t-placeholder]').forEach(el => {
        const key = el.getAttribute('data-t-placeholder');
        if (t(key)) el.placeholder = t(key);
    });
}

// --- 1. CONFIGURATION EXERCICES ---

const EXERCISE_METADATA = {
    "Développé couché (Barre)": { type: 'compound', increment: 2.5 },
    "Développé couché (Haltères)": { type: 'compound', increment: 2 },
    "Développé incliné (Barre)": { type: 'compound', increment: 2.5 },
    "Développé incliné (Haltères)": { type: 'compound', increment: 2 },
    "Écartés (Haltères)": { type: 'isolation', increment: 1 },
    "Écartés (Poulie)": { type: 'isolation', increment: 1.25 },
    "Dips (Pectoraux)": { type: 'compound', increment: 2.5 },
    "Tractions (Pronation)": { type: 'compound', increment: 2.5 },
    "Tirage vertical (Lat Pulldown)": { type: 'compound', increment: 2.5 },
    "Rowing (Barre)": { type: 'compound', increment: 2.5 },
    "Rowing (Haltère unilatéral)": { type: 'compound', increment: 2 },
    "Soulevé de terre (Deadlift)": { type: 'compound', increment: 5 },
    "Squat (Barre)": { type: 'compound', increment: 5 },
    "Presse à cuisses (Leg Press)": { type: 'compound', increment: 10 },
    "Fentes (Lunges)": { type: 'compound', increment: 2 },
    "Leg Extensions": { type: 'isolation', increment: 2.5 },
    "Leg Curls (Ischios)": { type: 'isolation', increment: 2.5 },
    "Développé militaire (Barre)": { type: 'compound', increment: 2.5 },
    "Développé (Haltères)": { type: 'compound', increment: 2 },
    "Élévations latérales": { type: 'isolation', increment: 1 },
    "Oiseau (Reverse Flys)": { type: 'isolation', increment: 1 },
    "Curl (Barre)": { type: 'isolation', increment: 2.5 },
    "Curl (Haltères)": { type: 'isolation', increment: 1 },
    "Extension poulie (Pushdowns)": { type: 'isolation', increment: 2.5 },
    "Skullcrushers (Barre EZ)": { type: 'isolation', increment: 2.5 }
};
const DEFAULT_META = { type: 'isolation', increment: 1.25 };
const LOCAL_STORAGE_KEY = 'skiny8000-active-session';

// --- 2. VARIABLES D'ÉTAT ---

let timerInterval = null;
let timerSeconds = 0;
let timerStartTime = null;
let isTimerRunning = false;
let wakeLock = null; // <--- WAKELOCK VARIABLE
let muscleChartInstance = null;
let exerciseChartInstance = null;
let weightChartInstance = null;

let activeSessionState = {
    templateId: null, startTime: null, exercisesQueue: [],
    currentExerciseIndex: null, currentSetIndex: 0, completedExercises: []
};

// --- 3. MENU & NAVIGATION ---

export function openMobileMenu() {
    document.getElementById('sidebar').classList.add('open');
    document.getElementById('menu-toggle').classList.add('menu-is-open');
}

export function closeMobileMenu() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('menu-toggle').classList.remove('menu-is-open');
}

// --- WAKELOCK HELPERS ---
async function enableWakeLock() {
    if ('wakeLock' in navigator) {
        try {
            wakeLock = await navigator.wakeLock.request('screen');
            wakeLock.addEventListener('release', () => {
                console.log('Wake Lock released');
            });
            console.log('Wake Lock acquired');
        } catch (err) {
            console.error(`${err.name}, ${err.message}`);
        }
    }
}

function disableWakeLock() {
    if (wakeLock !== null) {
        wakeLock.release().then(() => { wakeLock = null; });
    }
}
// Re-acquire lock if tab becomes visible again
document.addEventListener('visibilitychange', async () => {
    if (wakeLock !== null && document.visibilityState === 'visible') {
        await enableWakeLock();
    }
});

export function activateView(viewId, onShowView) {
    document.querySelectorAll('.view').forEach(view => {
        view.classList.add('hidden');
        view.classList.remove('active');
    });
    if (!viewId) return;
    document.getElementById(viewId).classList.remove('hidden');
    document.getElementById(viewId).classList.add('active');
    document.body.scrollTop = 0;
    document.documentElement.scrollTop = 0;

    // Manage WakeLock
    if (viewId === 'log-session') enableWakeLock();
    else disableWakeLock();

    onShowView(viewId);
    closeMobileMenu();
}

export function applyBodySettings(settings) {
    document.body.className = settings.theme || 'theme-marine';
    if (settings.language) { currentLang = settings.language; updateStaticInterface(); }
    if (settings.showGoals) document.body.classList.remove('goal-hidden');
    else document.body.classList.add('goal-hidden');
}

// --- 4. CHARGEMENT PAGES ---
// Updated Signature to include Rest Day Logic
export function loadHomepageData(allUserSessions, allUserTemplates, restDays, onAddRestDay, calendarRange = 7) {
    const contentEl = document.getElementById('last-session-content');
    const ctaContainer = document.getElementById('start-session-cta');
    document.querySelector('#home h1').textContent = t('home_title');

    // --- CALENDAR INIT ---
    if (document.getElementById('calendar-container')) {
        const restBtn = document.getElementById('btn-log-rest');

        // Remove old range button logic, range is now passed as arg

        if (restBtn) {
            restBtn.textContent = "😴 Repos";
            restBtn.onclick = async () => {
                const today = new Date().toISOString().split('T')[0];
                const alreadyRest = restDays.some(r => {
                    const rDate = r.date.seconds ? new Date(r.date.seconds * 1000) : new Date(r.date);
                    return rDate.toISOString().split('T')[0] === today;
                });
                if (alreadyRest) { alert("Repos déjà noté !"); return; }

                if (confirm("Marquer aujourd'hui comme jour de repos ?")) {
                    await onAddRestDay(new Date());
                }
            };
        }

        // Initial Render with saved range
        renderCalendar(allUserSessions, restDays, calendarRange);
    }
    // ---------------------

    // Check session active
    const activeSessionJSON = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (activeSessionJSON) {
        try {
            const activeSession = JSON.parse(activeSessionJSON);
            const duration = Math.floor((Date.now() - new Date(activeSession.startTime)) / 60000);
            contentEl.innerHTML = `<div style="text-align:center; padding:15px; background:rgba(255, 133, 27, 0.1); border:1px solid #ff851b; border-radius:8px;"><h3 style="color:#ff851b; margin:0 0 5px 0;">${t('session_active')}</h3><p style="margin:0;">${t('started_ago')} ${duration} min</p><p style="margin:5px 0;"><strong>${activeSession.completedExercises.length}</strong> ${t('exos_done')}</p></div>`;
            ctaContainer.innerHTML = `<button id="resume-session-btn" class="warning-btn large-btn" style="width:100%; margin-bottom:10px;">${t('btn_resume')}</button><button id="discard-session-btn" class="secondary-btn" style="width:100%;">${t('btn_discard')}</button>`;
            return;
        } catch (e) { clearSessionLocal(); }
    }

    ctaContainer.innerHTML = `<button id="start-new-session-btn" class="success-btn large-btn">${t('btn_new_session')}</button>`;
    contentEl.innerHTML = `<p class="empty-state">${t('loading')}</p>`;

    if (allUserSessions.length === 0) { contentEl.innerHTML = `<p class="empty-state">${t('no_session')}</p>`; return; }

    const lastSession = allUserSessions[0];
    const date = formatDate(lastSession.date);
    let sessionName = t('session_free');
    if (lastSession.templateId) {
        const t_obj = allUserTemplates.find(x => x.id === lastSession.templateId);
        if (t_obj) sessionName = t_obj.name;
    }
    contentEl.innerHTML = `<p class="session-date">${date}</p><p class="session-template-name">${sessionName}</p>`;
    const summaryTitle = document.querySelector('#last-session-summary h3');
    if (summaryTitle) summaryTitle.textContent = t('last_session');
}

export function loadTemplateSelectionView(allUserTemplates, onTemplateSelect) {
    document.querySelector('#select-template h1').textContent = t('title_select');
    const listEl = document.getElementById('template-selection-list');
    listEl.innerHTML = '';
    if (allUserTemplates.length === 0) { listEl.innerHTML = `<p class="empty-state">${t('no_session')}</p>`; return; }
    allUserTemplates.forEach(template => {
        const btn = document.createElement('button');
        btn.className = 'template-select-btn';
        btn.textContent = template.name;
        btn.onclick = () => onTemplateSelect(template);
        listEl.appendChild(btn);
    });
    document.getElementById('start-free-session-btn').textContent = t('session_free');
}

export function setupCreateTemplateView(allExercisesCache, onSaveTemplate) {
    document.querySelector('#create-template h1').textContent = t('title_create');
    const form = document.getElementById('template-form'); form.reset();
    form.querySelector('label[for="template-name"]').textContent = t('label_name');
    form.querySelector('label[for="template-muscles"]').textContent = t('label_muscles');
    form.querySelector('h4').textContent = t('title_exercises');

    const muscleSelect = document.getElementById('muscle-group-select');
    const exerciseSelect = document.getElementById('exercise-select');
    const addBtn = document.getElementById('add-exercise-to-template-btn');
    const builderList = document.getElementById('template-builder-list');
    const submitBtn = form.querySelector('button[type="submit"]');

    addBtn.textContent = t('btn_add');
    submitBtn.textContent = t('btn_save');
    builderList.innerHTML = `<p class="empty-state">${t('msg_incomplete')}</p>`;
    muscleSelect.innerHTML = `<option value="">${t('label_group')}...</option>`;

    Object.keys(allExercisesCache).sort().forEach(g => muscleSelect.innerHTML += `<option value="${g}">${g}</option>`);

    muscleSelect.onchange = () => {
        const g = muscleSelect.value; exerciseSelect.innerHTML = '';
        if (g && allExercisesCache[g]) { allExercisesCache[g].forEach(ex => exerciseSelect.innerHTML += `<option value="${ex.name}">${ex.name}</option>`); exerciseSelect.disabled = false; addBtn.disabled = false; }
        else { exerciseSelect.disabled = true; addBtn.disabled = true; }
    };

    addBtn.onclick = () => {
        const exName = exerciseSelect.value; if (!exName) return;
        if (builderList.querySelector('.empty-state')) builderList.innerHTML = '';
        if (document.querySelector(`#template-builder-list [data-exercise-name="${exName}"]`)) return;
        const tag = document.createElement('div'); tag.className = 'template-exercise-tag'; tag.dataset.exerciseName = exName;
        tag.innerHTML = `<span>${exName}</span><button type="button">X</button>`;
        tag.querySelector('button').onclick = () => { tag.remove(); if (builderList.children.length === 0) builderList.innerHTML = `<p class="empty-state">${t('msg_incomplete')}</p>`; };
        builderList.appendChild(tag);
    };

    form.onsubmit = (e) => {
        e.preventDefault();
        const name = document.getElementById('template-name').value;
        const muscles = document.getElementById('template-muscles').value.split(',').filter(s => s.trim().length > 0);
        const exs = Array.from(document.querySelectorAll('#template-builder-list .template-exercise-tag')).map(x => x.dataset.exerciseName);
        if (exs.length === 0 || !name) { alert(t('msg_incomplete')); return; }
        onSaveTemplate(name, exs, muscles);
    };
    exerciseSelect.disabled = true; addBtn.disabled = true;
}

// --- 5. INITIALISATION SESSION ---

function saveSessionLocal() {
    if (activeSessionState) localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(activeSessionState));
}
function clearSessionLocal() { localStorage.removeItem(LOCAL_STORAGE_KEY); }

export function resumeActiveSession(allExercisesCache, allUserSessions, onSaveSession, userSettings) {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            parsed.startTime = new Date(parsed.startTime);
            activeSessionState = parsed;
            activateView('log-session');
            setTimeout(() => {
                if (activeSessionState.currentExerciseIndex !== null) renderFocusMode(allUserSessions, onSaveSession, userSettings);
                else renderSessionHub(allExercisesCache, allUserSessions, onSaveSession, userSettings);
            }, 50);
            return true;
        } catch (e) { clearSessionLocal(); }
    }
    return false;
}

export function setupLogSessionView(template, allExercisesCache, allUserSessions, onSaveSession, userSettings) {
    resetTimer();
    activeSessionState = {
        templateId: template ? template.id : 'none', startTime: new Date(),
        exercisesQueue: template ? template.exercises.map(name => ({ name: name, plannedSets: userSettings.defaultSets || 3, currentSetsData: [] })) : [],
        currentExerciseIndex: null, completedExercises: []
    };
    saveSessionLocal();
    if (!template) renderFreeModeSelection(allExercisesCache, allUserSessions, onSaveSession, userSettings);
    else renderSessionHub(allExercisesCache, allUserSessions, onSaveSession, userSettings);
}

// --- 6. HUB DE SESSION ---

// Hack pour stocker le cache des exos
let global_allExercisesCache = null;
const originalSetup = setupLogSessionView;
setupLogSessionView = function (t, cache, s, save, sett) { global_allExercisesCache = cache; originalSetup(t, cache, s, save, sett); }
const originalResume = resumeActiveSession;
resumeActiveSession = function (cache, s, save, sett) { global_allExercisesCache = cache; originalResume(cache, s, save, sett); }

function renderSessionHub(allExercisesCache, allUserSessions, onSaveSession, userSettings) {
    const container = document.getElementById('current-exercise-container');
    const navContainer = document.getElementById('session-nav-buttons');
    const title = document.getElementById('log-session-title');
    container.innerHTML = ''; navContainer.innerHTML = '';
    title.textContent = t('home_title');

    const grid = document.createElement('div');
    grid.className = 'session-hub-grid';

    activeSessionState.exercisesQueue.forEach((ex, index) => {
        const reallyDone = ex.isCompleted === true;
        const card = document.createElement('div');
        card.className = `hub-card ${reallyDone ? 'done' : 'todo'}`;
        const setsDone = ex.currentSetsData.filter(s => !s.isDrop).length;

        card.innerHTML = `<h4>${ex.name}</h4><div class="status">${reallyDone ? '✅' : `${setsDone} / ${ex.plannedSets} ${t('label_sets')}`}</div>
        <button type="button" class="hub-swap-btn" title="${t('swap_btn_title')}">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg>
        </button>`;

        card.onclick = (e) => {
            if (e.target.closest('.hub-swap-btn')) {
                e.stopPropagation();
                renderSwapInterface(index, allExercisesCache, allUserSessions, onSaveSession, userSettings);
            } else {
                activeSessionState.currentExerciseIndex = index;
                activeSessionState.currentSetIndex = ex.currentSetsData.length;
                saveSessionLocal();
                renderFocusMode(allUserSessions, onSaveSession, userSettings);
            }
        };
        grid.appendChild(card);
    });

    const addCard = document.createElement('div');
    addCard.className = 'hub-card hub-add-btn';
    addCard.innerHTML = `<span>${t('btn_add')} ${t('label_exercise')}</span>`;
    addCard.onclick = () => renderSwapInterface(null, allExercisesCache, allUserSessions, onSaveSession, userSettings);
    grid.appendChild(addCard);
    container.appendChild(grid);

    const finishBtn = document.createElement('button');
    finishBtn.className = 'success-btn'; finishBtn.style.width = "100%"; finishBtn.textContent = t('btn_finish'); finishBtn.type = 'button';
    finishBtn.onclick = () => finishSession(onSaveSession);
    const footer = document.createElement('div'); footer.id = 'hub-footer'; footer.appendChild(finishBtn);
    navContainer.appendChild(footer);
}

function renderSwapInterface(indexToSwap, allExercisesCache, allUserSessions, onSaveSession, userSettings) {
    const container = document.getElementById('current-exercise-container');
    const navContainer = document.getElementById('session-nav-buttons');
    const title = document.getElementById('log-session-title');
    container.innerHTML = ''; navContainer.innerHTML = '';
    title.textContent = indexToSwap === null ? t('btn_add') : "Swap";

    let muscleOptions = Object.keys(allExercisesCache).sort().map(g => `<option value="${g}">${g}</option>`).join('');
    const div = document.createElement('div'); div.className = 'card';
    div.innerHTML = `
        <h3>${t('title_exercises')}</h3>
        <label>${t('label_group')}</label><select id="swap-muscle-select"><option value="">...</option>${muscleOptions}</select>
        <label>${t('label_exercise')}</label><select id="swap-exercise-select" disabled></select>
        <label>${t('label_sets')}</label><select id="swap-sets"><option value="3">3</option><option value="4">4</option><option value="5">5</option></select>
        <div style="display:flex; gap:10px; margin-top:15px;"><button type="button" class="secondary-btn" id="cancel-swap">${t('btn_cancel')}</button><button type="button" class="primary-btn" id="confirm-swap" disabled>${t('btn_validate')}</button></div>
    `;
    container.appendChild(div);

    const mSelect = document.getElementById('swap-muscle-select');
    const eSelect = document.getElementById('swap-exercise-select');
    const confirmBtn = document.getElementById('confirm-swap');
    const cancelBtn = document.getElementById('cancel-swap');

    mSelect.onchange = () => {
        const g = mSelect.value; eSelect.innerHTML = '';
        if (g && allExercisesCache[g]) { allExercisesCache[g].forEach(ex => eSelect.innerHTML += `<option value="${ex.name}">${ex.name}</option>`); eSelect.disabled = false; confirmBtn.disabled = false; }
        else { eSelect.disabled = true; confirmBtn.disabled = true; }
    };
    cancelBtn.onclick = () => renderSessionHub(allExercisesCache, allUserSessions, onSaveSession, userSettings);
    confirmBtn.onclick = () => {
        const name = eSelect.value; const sets = parseInt(document.getElementById('swap-sets').value);
        const newExObj = { name: name, plannedSets: sets, currentSetsData: [], isCompleted: false };
        if (indexToSwap !== null) activeSessionState.exercisesQueue[indexToSwap] = newExObj;
        else activeSessionState.exercisesQueue.push(newExObj);
        saveSessionLocal();
        renderSessionHub(allExercisesCache, allUserSessions, onSaveSession, userSettings);
    };
}

// --- 7. FOCUS MODE ---

function renderFocusMode(allUserSessions, onSaveSession, userSettings) {
    const container = document.getElementById('current-exercise-container');
    const navContainer = document.getElementById('session-nav-buttons');
    const title = document.getElementById('log-session-title');
    container.innerHTML = ''; navContainer.innerHTML = '';

    const currentEx = activeSessionState.exercisesQueue[activeSessionState.currentExerciseIndex];

    const backBtn = document.createElement('button');
    backBtn.className = 'back-to-hub-btn'; backBtn.innerHTML = t('back_hub'); backBtn.type = 'button';
    backBtn.onclick = () => { activeSessionState.currentExerciseIndex = null; saveSessionLocal(); renderSessionHub(global_allExercisesCache, allUserSessions, onSaveSession, userSettings); };
    container.appendChild(backBtn);

    const savedSetsCount = currentEx.currentSetsData.length;
    const lastSetWasDrop = savedSetsCount > 0 && currentEx.currentSetsData[savedSetsCount - 1].isDrop;

    let currentSetNumber = 1;
    if (savedSetsCount > 0) {
        const lastSet = currentEx.currentSetsData[savedSetsCount - 1];
        if (lastSet.isDrop) currentSetNumber = lastSet.setNumber; else currentSetNumber = lastSet.setNumber + 1;
    }

    const dropBadge = lastSetWasDrop ? `<span class="drop-set-indicator">${t('mode_drop')}</span>` : '';
    title.innerHTML = `${currentEx.name} <span style="color:var(--color-primary); font-weight:bold;">(${t('set')} ${currentSetNumber} / ${currentEx.plannedSets})</span> ${dropBadge}`;

    const prevPerfData = getSpecificSetPerformance(currentEx.name, currentSetNumber, allUserSessions);
    let defaultWeight = ''; let goalHtml = ''; let warmupHtml = '';

    if (prevPerfData) {
        if (lastSetWasDrop) {
            const previousWeight = currentEx.currentSetsData[savedSetsCount - 1].weight;
            defaultWeight = Math.round((previousWeight * 0.8) * 2) / 2;
        } else defaultWeight = prevPerfData.weight;

        const targetRange = userSettings.repTarget || '8-10';
        const mockLastEx = { name: currentEx.name, notes: prevPerfData.rpe, sets: [{ weight: prevPerfData.weight, reps: prevPerfData.reps }] };
        const goal = calculateNextGoal(mockLastEx, targetRange);

        const meta = EXERCISE_METADATA[currentEx.name] || DEFAULT_META;
        if (currentSetNumber === 1 && !lastSetWasDrop && meta.type === 'compound' && defaultWeight > 20) {
            const warmupSets = generateWarmupSets(defaultWeight);
            if (warmupSets) {
                const rows = warmupSets.map(s => `<li style="display:flex; justify-content:space-between; margin-bottom:4px; font-size:0.9em; color:var(--color-text-muted);"><span>${s.label}</span><span><strong>${s.weight} kg</strong> x ${s.reps}</span><input type="checkbox" style="width:20px; height:20px;"></li>`).join('');
                warmupHtml = `<details style="margin-bottom:15px; background:var(--color-bg); border:1px solid var(--color-border); border-radius:8px; padding:10px;"><summary style="cursor:pointer; font-weight:bold; color:var(--color-warning);">${t('warmup_title')}</summary><ul style="list-style:none; padding:0; margin-top:10px;">${rows}</ul></details>`;
            }
        }

        goalHtml = `${warmupHtml}<div class="card previous-performance"><div class="performance-goal" style="margin-bottom:10px;"><h4 style="margin:0; font-size:0.9em; color:var(--color-success);">${t('goal_obj')} (${t('set')} ${currentSetNumber})</h4><p style="font-size:1.1em; margin:5px 0; ${goal.highlight ? 'color:#2ecc40; font-weight:bold;' : ''}">${lastSetWasDrop ? t('goal_fail') : goal.text}</p></div><div style="font-size:0.9em; color:var(--color-text-muted);">${t('last_session')} : <strong>${prevPerfData.weight}kg x ${prevPerfData.reps}</strong> (${translateRessenti(prevPerfData.rpe)})</div></div>`;
    } else {
        if (savedSetsCount > 0) {
            const lastSet = currentEx.currentSetsData[savedSetsCount - 1];
            defaultWeight = lastSetWasDrop ? (Math.round((lastSet.weight * 0.8) * 2) / 2) : lastSet.weight;
        }
        goalHtml = `<div class="card previous-performance"><p>${lastSetWasDrop ? t('goal_fail') : t('goal_new')}</p></div>`;
    }
    container.insertAdjacentHTML('beforeend', goalHtml);

    const showRPE = (userSettings.showRPE !== false);
    const shouldHideRPE = lastSetWasDrop || !showRPE;
    const rpeStyle = shouldHideRPE ? 'display:none;' : 'display:block;';

    const inputCard = `<div class="card"><div class="set-focus-input"><div class="input-row"><div class="input-group"><label>${t('label_weight')}</label><input type="number" id="focus-weight" value="${defaultWeight}" placeholder="0"></div><div class="input-group"><label>${t('label_reps')}</label><input type="number" id="focus-reps" placeholder="0"></div></div><div class="rpe-selector" style="${rpeStyle} margin-bottom:8px;"><label style="display:block; margin-bottom:8px;">${t('label_rpe')}</label><select id="focus-rpe"><option value="" disabled selected>-- ? --</option><option value="facile">${t('rpe_easy')}</option><option value="modere">${t('rpe_mod')}</option><option value="dur">${t('rpe_hard')}</option><option value="echec">${t('rpe_fail')}</option><option value="mauvaise-exe">${t('rpe_bad')}</option></select></div></div></div>`;
    container.insertAdjacentHTML('beforeend', inputCard);

    const timerEl = document.createElement('div'); timerEl.id = 'session-timer'; timerEl.innerHTML = `<span id="session-timer-display">${formatTime(timerSeconds)}</span>`;
    timerEl.onclick = toggleTimer; navContainer.appendChild(timerEl);
    if (isTimerRunning) document.getElementById('session-timer-display').classList.add('running');

    const controlsDiv = document.createElement('div'); controlsDiv.className = 'focus-controls'; controlsDiv.style.flexDirection = 'column';
    const specialRow = document.createElement('div'); specialRow.className = 'btn-row';
    const dropBtn = document.createElement('button'); dropBtn.className = 'warning-btn'; dropBtn.innerHTML = t('mode_drop'); dropBtn.type = 'button'; dropBtn.style.flex = '1';
    dropBtn.onclick = () => handleNextSet(allUserSessions, onSaveSession, userSettings, 'drop');
    specialRow.appendChild(dropBtn);

    if (activeSessionState.exercisesQueue.length > 1) {
        const supersetBtn = document.createElement('button'); supersetBtn.className = 'info-btn'; supersetBtn.innerHTML = t('mode_superset'); supersetBtn.type = 'button'; supersetBtn.style.flex = '1';
        supersetBtn.onclick = () => handleNextSet(allUserSessions, onSaveSession, userSettings, 'superset');
        specialRow.appendChild(supersetBtn);
    }
    controlsDiv.appendChild(specialRow);

    const navRow = document.createElement('div'); navRow.className = 'btn-row'; navRow.style.marginBottom = '0';
    const skipBtn = document.createElement('button'); skipBtn.className = 'secondary-btn'; skipBtn.textContent = t('btn_skip'); skipBtn.type = 'button'; skipBtn.style.flex = '1';
    skipBtn.onclick = () => handleSkipSet(allUserSessions, onSaveSession, userSettings);
    navRow.appendChild(skipBtn);
    const nextBtn = document.createElement('button'); nextBtn.className = 'primary-btn'; nextBtn.textContent = t('btn_validate'); nextBtn.type = 'button'; nextBtn.style.flex = '2';
    nextBtn.onclick = () => handleNextSet(allUserSessions, onSaveSession, userSettings, 'normal');
    navRow.appendChild(nextBtn);
    controlsDiv.appendChild(navRow);
    navContainer.appendChild(controlsDiv);

    setTimeout(() => { const r = document.getElementById('focus-reps'); if (r) r.focus(); }, 100);
}

function handleNextSet(allUserSessions, onSaveSession, userSettings, mode = 'normal') {
    const w = document.getElementById('focus-weight').value;
    const r = document.getElementById('focus-reps').value;
    const rpeInput = document.getElementById('focus-rpe');

    // Fix: Handle comma as decimal separator
    const cleanW = w ? w.replace(',', '.') : w;

    const currentEx = activeSessionState.exercisesQueue[activeSessionState.currentExerciseIndex];
    const savedSetsCount = currentEx.currentSetsData.length;
    const lastSetWasDrop = savedSetsCount > 0 && currentEx.currentSetsData[savedSetsCount - 1].isDrop;
    const showRPE = (userSettings.showRPE !== false);

    let rpe = '';
    if (lastSetWasDrop) rpe = 'echec';
    else if (!showRPE) rpe = 'modere';
    else rpe = rpeInput ? rpeInput.value : '';

    const rpeRequired = showRPE && !lastSetWasDrop;
    if (!cleanW || !r || (rpeRequired && !rpe)) { alert(t('msg_incomplete')); return; }

    let setNumToSave = 1;
    if (savedSetsCount > 0) {
        const lastSet = currentEx.currentSetsData[savedSetsCount - 1];
        if (mode === 'drop') setNumToSave = lastSet.setNumber;
        else if (lastSet.isDrop) setNumToSave = lastSet.setNumber + 1;
        else setNumToSave = lastSet.setNumber + 1;
    }

    currentEx.currentSetsData.push({ setNumber: setNumToSave, weight: parseFloat(cleanW), reps: parseInt(r, 10), rpe: rpe, isDrop: (mode === 'drop') });
    saveSessionLocal();
    if (navigator.vibrate) navigator.vibrate(200);

    if (mode === 'drop') {
        renderFocusMode(allUserSessions, onSaveSession, userSettings);
    }
    else if (mode === 'superset') {
        activeSessionState.currentExerciseIndex++;
        if (activeSessionState.currentExerciseIndex >= activeSessionState.exercisesQueue.length) activeSessionState.currentExerciseIndex = 0;
        renderFocusMode(allUserSessions, onSaveSession, userSettings);
    } else {
        resetTimer(); toggleTimer();
        let realSetsDone = 0;
        currentEx.currentSetsData.forEach(s => { if (!s.isDrop) realSetsDone++; });
        if (realSetsDone >= currentEx.plannedSets) {
            currentEx.isCompleted = true;
            activeSessionState.completedExercises.push({ name: currentEx.name, sets: currentEx.currentSetsData, notes: rpe });
            activeSessionState.currentExerciseIndex = null; // Retour Hub
            saveSessionLocal();
            renderSessionHub(global_allExercisesCache, allUserSessions, onSaveSession, userSettings);
        } else {
            renderFocusMode(allUserSessions, onSaveSession, userSettings);
        }
    }
}

function handleSkipSet(allUserSessions, onSaveSession, userSettings) {
    if (confirm(t('msg_confirm_delete'))) {
        const currentEx = activeSessionState.exercisesQueue[activeSessionState.currentExerciseIndex];
        if (currentEx.currentSetsData.length > 0) {
            activeSessionState.completedExercises.push({ name: currentEx.name, sets: currentEx.currentSetsData, notes: 'modere' });
        }
        currentEx.isCompleted = true;
        activeSessionState.currentExerciseIndex = null;
        saveSessionLocal();
        renderSessionHub(global_allExercisesCache, allUserSessions, onSaveSession, userSettings);
    }
}

function finishSession(onSaveSession) {
    // FIX: Include exercises that were started but not marked as 'completed' (e.g. user did fewer sets than planned)
    activeSessionState.exercisesQueue.forEach(ex => {
        if (!ex.isCompleted && ex.currentSetsData.length > 0) {
            // Check if not already in completedExercises to avoid duplicates (though isCompleted check should prevent this)
            const alreadySaved = activeSessionState.completedExercises.find(c => c.name === ex.name && c.sets === ex.currentSetsData);
            if (!alreadySaved) {
                // Use the RPE of the last set as the global note, or 'modere' default
                const lastSet = ex.currentSetsData[ex.currentSetsData.length - 1];
                const note = lastSet.rpe || 'modere';
                activeSessionState.completedExercises.push({ name: ex.name, sets: ex.currentSetsData, notes: note });
            }
        }
    });

    const container = document.getElementById('current-exercise-container');
    const navContainer = document.getElementById('session-nav-buttons');
    const title = document.getElementById('log-session-title');
    title.textContent = t('btn_finish');
    navContainer.innerHTML = '';
    const duration = calculateDuration(activeSessionState.startTime);
    container.innerHTML = `<div class="card" style="text-align:center;"><h3>Bravo !</h3><p>Durée : <strong>${duration}</strong></p><button type="button" class="success-btn" id="final-save-btn">${t('btn_save')}</button></div>`;
    document.getElementById('final-save-btn').onclick = () => {
        clearSessionLocal();
        onSaveSession({ templateId: activeSessionState.templateId, date: new Date(), exercises: activeSessionState.completedExercises });
    };
}

// --- 8. MODE LIBRE & UTILS ---

function renderFreeModeSelection(allExercisesCache, allUserSessions, onSaveSession, userSettings, isReload = false) {
    const container = document.getElementById('current-exercise-container');
    const navContainer = document.getElementById('session-nav-buttons');
    const title = document.getElementById('log-session-title');
    title.textContent = t('session_free');
    container.innerHTML = ''; navContainer.innerHTML = '';

    if (isReload && !allExercisesCache) { container.innerHTML = `<p style="text-align:center">${t('loading')}</p>`; return; }

    let muscleOptions = '';
    if (allExercisesCache) muscleOptions = Object.keys(allExercisesCache).sort().map(g => `<option value="${g}">${g}</option>`).join('');

    const hasHistory = activeSessionState.completedExercises.length > 0;
    const div = document.createElement('div');
    div.className = 'card';
    div.innerHTML = `
        <h3>${t('title_exercises')}</h3>
        <label>${t('label_group')}</label><select id="free-muscle-select"><option value="">...</option>${muscleOptions}</select>
        <label>${t('label_exercise')}</label><select id="free-exercise-select" disabled></select>
        <label>${t('label_sets')}</label><select id="free-sets-count"><option value="3">3</option><option value="4">4</option><option value="5">5</option></select>
        <button class="primary-btn" id="start-free-ex-btn" disabled>${t('btn_start')}</button>
        ${hasHistory ? `<hr><button class="success-btn" id="finish-free-session">${t('btn_save')}</button>` : ''}
    `;
    container.appendChild(div);

    const mSelect = document.getElementById('free-muscle-select');
    const eSelect = document.getElementById('free-exercise-select');
    const btn = document.getElementById('start-free-ex-btn');
    const finishBtn = document.getElementById('finish-free-session');

    if (allExercisesCache) {
        mSelect.onchange = () => {
            const g = mSelect.value;
            eSelect.innerHTML = '';
            if (g && allExercisesCache[g]) {
                allExercisesCache[g].forEach(ex => eSelect.innerHTML += `<option value="${ex.name}">${ex.name}</option>`);
                eSelect.disabled = false; btn.disabled = false;
            } else { eSelect.disabled = true; btn.disabled = true; }
        };
    }

    btn.onclick = () => {
        const name = eSelect.value;
        const sets = parseInt(document.getElementById('free-sets-count').value);
        activeSessionState.exercisesQueue.push({ name: name, plannedSets: sets, currentSetsData: [] });
        saveSessionLocal();
        renderFocusMode(allUserSessions, onSaveSession, userSettings);
    };
    if (finishBtn) finishBtn.onclick = () => finishSession(onSaveSession);
}

function getSpecificSetPerformance(exerciseName, setNumber, allUserSessions) {
    const normalizedName = exerciseName.toLowerCase().trim();
    for (const session of allUserSessions) {
        const exercise = session.exercises.find(e => e.name.toLowerCase().trim() === normalizedName);
        if (exercise && exercise.sets) {
            const set = exercise.sets.find(s => s.setNumber === setNumber);
            if (set) return { weight: set.weight, reps: set.reps, rpe: set.rpe || exercise.notes || 'modere' };
        }
    }
    return null;
}

function generateWarmupSets(targetWeight) {
    if (!targetWeight || targetWeight < 20) return null;
    const roundTo2_5 = (num) => Math.round(num / 2.5) * 2.5;
    return [
        { label: t('warmup_wake'), weight: roundTo2_5(targetWeight * 0.5), reps: 12 },
        { label: t('warmup_inter'), weight: roundTo2_5(targetWeight * 0.7), reps: 6 },
        { label: t('warmup_potent'), weight: roundTo2_5(targetWeight * 0.9), reps: 2 }
    ];
}

function calculateNextGoal(lastExercise, targetRangeString = '8-10') {
    const lastSet = lastExercise.sets[0];
    const ressenti = lastExercise.notes || 'modere';
    const exerciseName = lastExercise.name;
    const lastWeight = lastSet.weight;
    const lastReps = lastSet.reps;
    const [minRep, maxRep] = targetRangeString.split('-').map(Number);
    const meta = EXERCISE_METADATA[exerciseName] || DEFAULT_META;
    const increment = meta.increment;

    if (ressenti === 'mauvaise-exe') return { text: `⚠️ -${increment} kg`, cssClass: 'goal-warning' };
    if (ressenti === 'facile') return { text: `🚀 +${increment} kg`, highlight: true };
    if (ressenti === 'echec') return { text: `🛡️ = ${lastWeight} kg`, cssClass: 'goal-neutral' };
    if (ressenti === 'modere' || ressenti === 'dur') {
        if (lastReps >= maxRep) return { text: `💪 +${increment} kg`, highlight: true };
        else if (lastReps < minRep) return { text: `📉 -${increment}kg` };
        else return { text: `🔥 +1 Rep` };
    }
    return { text: `Obj : ${lastWeight} kg` };
}

function calculateDuration(startTime) {
    const diff = new Date() - startTime;
    return `${Math.floor(diff / 60000)} min`;
}

// --- 9. HISTORIQUE, STATS & UTILS ---

function formatDate(timestamp) {
    if (!timestamp || typeof timestamp.toDate !== 'function') return 'Date inconnue';
    return timestamp.toDate().toLocaleDateString(currentLang === 'en' ? 'en-US' : 'fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
}

function renderSession(session, sessionId) {
    const formattedDate = formatDate(session.date);
    let html = `<div class="session-card card" data-session-id="${sessionId}"><h2>${formattedDate}</h2><div class="session-details">`;
    session.exercises.forEach(exercise => {
        html += `<div class="exercise-summary"><h3 style="margin-bottom:5px;">${exercise.name}</h3><ul class="set-list" style="margin-top:0;">`;
        exercise.sets.forEach(set => {
            const rpeVal = set.rpe || exercise.notes || 'modere';
            const rpeDisplay = translateRessenti(rpeVal);
            let dotColor = '#a0a0a0';
            if (rpeVal === 'facile') dotColor = '#2ecc40';
            if (rpeVal === 'dur') dotColor = 'orange';
            if (rpeVal === 'echec') dotColor = '#ff4136';
            const dropTag = set.isDrop ? '<span style="font-size:0.7em; background:#ff851b; color:white; padding:1px 4px; border-radius:3px; margin-left:5px;">DROP</span>' : '';
            html += `<li style="display:flex; justify-content:space-between; align-items:center;">
                <span>${t('set')} ${set.setNumber} ${dropTag}</span><strong>${set.weight} kg x ${set.reps}</strong>
                <span style="font-size:0.8em; color:${dotColor}; border:1px solid ${dotColor}; padding:2px 6px; border-radius:10px;">${rpeDisplay}</span>
            </li>`;
        });
        html += `</ul></div><hr style="margin:10px 0;">`;
    });
    if (html.endsWith('<hr style="margin:10px 0;">')) html = html.substring(0, html.length - 29);
    html += `</div></div>`;
    return html;
}


// --- CALENDAR LOGIC ---

function renderCalendar(sessions, restDays, daysToShow = 7) {
    const grid = document.getElementById('calendar-grid');
    if (!grid) return;
    grid.innerHTML = '';

    // FIX: Force 7 columns for ALL views to handle correct wrapping for 14 days
    grid.style.gridTemplateColumns = 'repeat(7, 1fr)';

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Calculate start date to always end on Today
    // But for grid alignment (Mon-Sun), it's often better. 
    // Here we just show previous N days.

    for (let i = daysToShow - 1; i >= 0; i--) {
        const d = new Date();
        d.setDate(today.getDate() - i);
        const dayStr = d.toISOString().split('T')[0];

        const dayEl = document.createElement('div');
        dayEl.className = 'calendar-day';
        if (i === 0) dayEl.classList.add('today');

        const dayNum = document.createElement('span');
        dayNum.className = 'calendar-day-number';
        dayNum.textContent = d.getDate();
        dayEl.appendChild(dayNum);

        // Check for session
        const session = sessions.find(s => {
            const sDate = s.date.seconds ? new Date(s.date.seconds * 1000) : new Date(s.date);
            return sDate.toISOString().split('T')[0] === dayStr;
        });

        // Check for rest day (Ensure restDays is array)
        const isRest = (Array.isArray(restDays) ? restDays : []).some(r => {
            const rDate = r.date.seconds ? new Date(r.date.seconds * 1000) : new Date(r.date);
            return rDate.toISOString().split('T')[0] === dayStr;
        });

        if (session) {
            const dot = document.createElement('div');
            dot.className = 'session-dot session-workout';
            dot.title = session.templateName || t('session_free');
            dayEl.appendChild(dot);
        } else if (isRest) {
            const dot = document.createElement('div');
            dot.className = 'session-dot session-rest';
            dot.title = "Repos";
            dayEl.appendChild(dot);
        }

        grid.appendChild(dayEl);
    }
}


export function loadHistory(historyListElement, sessionsCollection, currentUserId, query, where, orderBy, onSnapshot) {
    if (!currentUserId || !historyListElement) return;
    historyListElement.innerHTML = `<p class="empty-state">${t('loading')}</p>`;
    const q = query(sessionsCollection, where("userId", "==", currentUserId), orderBy("date", "desc"));

    onSnapshot(q, (snapshot) => {
        // Prepare data
        const sessions = [];
        snapshot.docs.forEach(doc => { sessions.push({ id: doc.id, ...doc.data() }); });

        // Setup Calendar
        let currentRange = 7;
        renderCalendar(sessions, currentRange);

        // Setup Buttons
        document.querySelectorAll('.calendar-controls button').forEach(btn => {
            btn.onclick = () => {
                document.querySelectorAll('.calendar-controls button').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentRange = parseInt(btn.dataset.range);
                renderCalendar(sessions, currentRange);
            };
        });

        // Render List
        if (sessions.length === 0) { historyListElement.innerHTML = `<p class="empty-state">${t('no_session')}</p>`; return; }
        historyListElement.innerHTML = '';
        sessions.forEach(session => historyListElement.innerHTML += renderSession(session, session.id));

    }, (error) => { console.error(error); historyListElement.innerHTML = `<p class="empty-state">Erreur</p>`; });
}

function translateRessenti(key) {
    if (key.startsWith('rpe_')) return t(key);
    const map = { 'modere': t('rpe_mod'), 'facile': t('rpe_easy'), 'dur': t('rpe_hard'), 'mauvaise-exe': t('rpe_bad'), 'echec': t('rpe_fail') };
    return map[key] || key;
}

export function loadStatsPage(allUserSessions, allUserTemplates) {
    document.querySelector('#stats h1').textContent = t('title_stats');
    const stats = analyzeSessionData(allUserSessions, allUserTemplates);
    document.getElementById('stat-total-sessions').textContent = stats.totalSessions;
    renderMuscleGroupChart(stats.muscleGroupCount);
    const statSelect = document.getElementById('exercise-stat-select');
    populateExerciseSelect(stats.allExercises, statSelect);
    statSelect.onchange = (e) => {
        if (e.target.value) renderExerciseProgressionChart(stats.progression[e.target.value].performances);
        else if (exerciseChartInstance) exerciseChartInstance.destroy();
    };
}

function analyzeSessionData(allUserSessions, allUserTemplates) {
    const totalSessions = allUserSessions.length;
    const muscleGroupCount = {};
    const progression = {};
    const allExercises = new Set();
    const templateMuscleMap = {};
    allUserTemplates.forEach(t => templateMuscleMap[t.id] = t.muscleGroups || []);
    const sortedSessions = [...allUserSessions].sort((a, b) => a.date.toDate() - b.date.toDate());
    sortedSessions.forEach(session => {
        if (session.templateId && templateMuscleMap[session.templateId]) templateMuscleMap[session.templateId].forEach(m => muscleGroupCount[m] = (muscleGroupCount[m] || 0) + 1);
        session.exercises.forEach(exercise => {
            const name = exercise.name;
            allExercises.add(name);
            if (!progression[name]) progression[name] = { count: 0, performances: [] };
            progression[name].count++;
            let bestSet = { weight: 0, reps: 0, volume: 0 };
            exercise.sets.forEach(set => { const vol = set.weight * set.reps; if (vol > bestSet.volume) bestSet = { ...set, volume: vol }; });
            progression[name].performances.push({ date: session.date.toDate(), bestVolume: bestSet.volume, bestWeight: bestSet.weight });
        });
    });
    return { totalSessions, muscleGroupCount, progression, allExercises: Array.from(allExercises).sort() };
}

function renderMuscleGroupChart(muscleData) {
    const ctx = document.getElementById('muscle-group-chart').getContext('2d');
    if (muscleChartInstance) muscleChartInstance.destroy();
    const isLight = document.body.classList.contains('theme-light');
    muscleChartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: { labels: Object.keys(muscleData), datasets: [{ data: Object.values(muscleData), backgroundColor: ['#0074d9', '#2ecc40', '#ff4136', '#ff851b', '#b10dc9'], borderColor: isLight ? '#f4f7f6' : '#1a202c' }] },
        options: { responsive: true, maintainAspectRatio: false }
    });
}

function renderExerciseProgressionChart(performances) {
    const ctx = document.getElementById('exercise-progression-chart').getContext('2d');
    if (exerciseChartInstance) exerciseChartInstance.destroy();
    const isLight = document.body.classList.contains('theme-light');
    exerciseChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: performances.map(p => p.date.toLocaleDateString(currentLang === 'en' ? 'en-US' : 'fr-FR', { month: 'short', day: 'numeric' })),
            datasets: [{ label: t('chart_vol'), data: performances.map(p => p.bestVolume), borderColor: '#2ecc40', fill: true, tension: 0.1, yAxisID: 'yVol' },
            { label: t('chart_max'), data: performances.map(p => p.bestWeight), borderColor: '#0074d9', yAxisID: 'yKg' }]
        },
        options: {
            responsive: true, maintainAspectRatio: false, scales: {
                x: { ticks: { color: isLight ? '#333' : '#a0a0a0' }, grid: { color: isLight ? '#e0e0e0' : '#2a313e' } },
                yVol: { position: 'left', ticks: { color: isLight ? '#333' : '#a0a0a0' } },
                yKg: { position: 'right', ticks: { color: isLight ? '#333' : '#a0a0a0' } }
            }
        }
    });
}

function populateExerciseSelect(exercises, select) {
    select.innerHTML = '<option value="">-- --</option>';
    exercises.forEach(name => select.innerHTML += `<option value="${name}">${name}</option>`);
}

function populateMuscleGroupDatalist(allExercisesCache) {
    const dataList = document.getElementById('muscle-group-datalist');
    if (!dataList) return;
    dataList.innerHTML = '';
    Object.keys(allExercisesCache).sort().forEach(group => {
        dataList.innerHTML += `<option value="${group}"></option>`;
    });
}

export function loadExerciseDatabasePage(allExercisesCache, onAddExercise, onDeleteExercise) {
    document.querySelector('#exercises h1').textContent = t('title_exercises');
    const container = document.getElementById('exercise-list-container');
    const form = document.getElementById('add-exercise-form');
    form.querySelector('h3').textContent = t('btn_add');
    form.querySelector('label[for="new-exercise-name"]').textContent = t('label_name');
    form.querySelector('label[for="new-exercise-group"]').textContent = t('label_group');
    form.querySelector('button').textContent = t('btn_add');

    container.innerHTML = '';
    Object.keys(allExercisesCache).sort().forEach(group => {
        container.innerHTML += `<h4 class="muscle-group-heading">${group}</h4>`;
        allExercisesCache[group].sort((a, b) => a.name.localeCompare(b.name)).forEach(exercise => {
            container.innerHTML += `<div class="exercise-list-item"><span>${exercise.name}</span><button type="button" class="danger-btn delete-exercise-btn" data-exercise-id="${exercise.id}" data-exercise-name="${exercise.name}">X</button></div>`;
        });
    });
    container.querySelectorAll('.delete-exercise-btn').forEach(btn => btn.onclick = (e) => { if (confirm(t('msg_confirm_delete'))) onDeleteExercise(e.currentTarget.dataset.exerciseId); });
    populateMuscleGroupDatalist(allExercisesCache);
    form.onsubmit = (e) => {
        e.preventDefault();
        const newName = document.getElementById('new-exercise-name').value.trim();
        const newGroup = document.getElementById('new-exercise-group').value.trim();
        if (newName && newGroup) {
            onAddExercise(newName, newGroup.charAt(0).toUpperCase() + newGroup.slice(1));
            document.getElementById('new-exercise-name').value = '';
            document.getElementById('new-exercise-group').value = '';
        }
    };
}

export function loadEditTemplatesPage(allUserTemplates, allExercisesCache, onUpdateTemplate, onDeleteTemplate) {
    document.querySelector('#edit-templates h1').textContent = t('title_edit');
    const listEl = document.getElementById('edit-templates-list');
    listEl.innerHTML = '';
    if (allUserTemplates.length === 0) { listEl.innerHTML = `<p class='empty-state'>${t('no_session')}</p>`; return; }
    [...allUserTemplates].sort((a, b) => a.name.localeCompare(b.name)).forEach(template => {
        const card = document.createElement('div');
        card.className = 'template-edit-card card';
        card.innerHTML = renderTemplateEditCard(template, allExercisesCache);
        attachEditCardListeners(card, template, allExercisesCache, onUpdateTemplate, onDeleteTemplate);
        listEl.appendChild(card);
    });
}

function renderTemplateEditCard(template, allExercisesCache) {
    let exercisesHtml = template.exercises.map(ex => `<li data-exercise-name="${ex}"><span>${ex}</span><button type="button" class="danger-btn remove-exercise-btn">X</button></li>`).join('');
    let muscleOptions = Object.keys(allExercisesCache).sort().map(group => `<option value="${group}">${group}</option>`).join('');
    return `
        <h2>${template.name}</h2>
        <form class="edit-template-form">
            <label>${t('label_name')}:</label><input type="text" class="edit-template-name" value="${template.name}" required>
            <label>${t('label_muscles')}:</label><input type="text" class="edit-template-muscles" value="${(template.muscleGroups || []).join(', ')}">
            <hr><h4>${t('title_exercises')}:</h4><ul class="exercise-list">${exercisesHtml}</ul>
            <div class="template-builder-inputs"><select class="edit-muscle-select"><option value="">...</option>${muscleOptions}</select><select class="edit-exercise-select" disabled></select><button type="button" class="primary-btn add-exercise-btn" disabled>${t('btn_add')}</button></div>
            <div class="card-actions"><button type="button" class="danger-btn delete-btn">${t('btn_delete')}</button><button type="submit" class="success-btn save-btn">${t('btn_save')}</button></div>
            <div class="delete-confirm-buttons" style="display: none;"><p>${t('msg_confirm_delete')}</p><button type="button" class="secondary-btn cancel-delete-btn">${t('btn_cancel')}</button><button type="button" class="danger-btn confirm-delete-btn">${t('btn_confirm')}</button></div>
        </form>`;
}

function attachEditCardListeners(card, template, allExercisesCache, onUpdateTemplate, onDeleteTemplate) {
    const form = card.querySelector('.edit-template-form');
    const muscleSelect = card.querySelector('.edit-muscle-select');
    const exerciseSelect = card.querySelector('.edit-exercise-select');
    const addBtn = card.querySelector('.add-exercise-btn');
    const exerciseList = card.querySelector('.exercise-list');

    muscleSelect.onchange = () => {
        const group = muscleSelect.value;
        exerciseSelect.innerHTML = '<option value="">...</option>';
        if (group && allExercisesCache[group]) {
            allExercisesCache[group].forEach(ex => exerciseSelect.innerHTML += `<option value="${ex.name}">${ex.name}</option>`);
            exerciseSelect.disabled = false; addBtn.disabled = false;
        } else { exerciseSelect.disabled = true; addBtn.disabled = true; }
    };

    addBtn.onclick = () => {
        const exName = exerciseSelect.value;
        if (!exName || exerciseList.querySelector(`[data-exercise-name="${exName}"]`)) return;
        const li = document.createElement('li');
        li.dataset.exerciseName = exName;
        li.innerHTML = `<span>${exName}</span><button type="button" class="danger-btn remove-exercise-btn">X</button>`;
        li.querySelector('button').onclick = () => li.remove();
        exerciseList.appendChild(li);
    };
    exerciseList.querySelectorAll('.remove-exercise-btn').forEach(btn => btn.onclick = () => btn.closest('li').remove());

    form.onsubmit = async (e) => {
        e.preventDefault();
        const name = form.querySelector('.edit-template-name').value;
        const muscles = form.querySelector('.edit-template-muscles').value.split(',').map(s => s.trim()).filter(s => s.length > 0);
        const exercises = Array.from(form.querySelectorAll('.exercise-list li')).map(li => li.dataset.exerciseName);
        if (exercises.length === 0 || !name) { alert(t('msg_incomplete')); return; }
        await onUpdateTemplate(template.id, { ...template, name, exercises, muscleGroups: muscles });
        alert(t('msg_saved'));
    };
    const deleteBtn = card.querySelector('.delete-btn');
    const confirmDiv = card.querySelector('.delete-confirm-buttons');
    deleteBtn.onclick = () => { deleteBtn.style.display = 'none'; confirmDiv.style.display = 'block'; };
    card.querySelector('.cancel-delete-btn').onclick = () => { confirmDiv.style.display = 'none'; deleteBtn.style.display = 'inline-block'; };
    card.querySelector('.confirm-delete-btn').onclick = () => { onDeleteTemplate(template.id); card.remove(); };
}

export function loadSettingsPage(currentSettings, onSave, onDeleteAllData, onExportData) {
    document.querySelector('#settings h1').textContent = t('title_settings');
    const themeContainer = document.getElementById('theme-selector-container');
    themeContainer.innerHTML = `<button class="secondary-btn theme-btn" data-theme="theme-marine" data-t="theme_marine">${t('theme_marine')}</button><button class="secondary-btn theme-btn" data-theme="theme-charbon" data-t="theme_charbon">${t('theme_charbon')}</button><button class="secondary-btn theme-btn" data-theme="theme-light" data-t="theme_light">${t('theme_light')}</button>`;
    themeContainer.querySelectorAll('.theme-btn').forEach(btn => {
        if (btn.dataset.theme === currentSettings.theme) btn.classList.add('active');
        btn.onclick = () => { onSave({ theme: btn.dataset.theme }); themeContainer.querySelectorAll('.theme-btn').forEach(b => b.classList.remove('active')); btn.classList.add('active'); };
    });
    document.getElementById('default-sets-select').value = currentSettings.defaultSets;
    document.getElementById('default-sets-select').onchange = (e) => onSave({ defaultSets: parseInt(e.target.value) });
    document.getElementById('rep-range-select').value = currentSettings.repTarget || '8-10';
    document.getElementById('rep-range-select').onchange = (e) => onSave({ repTarget: e.target.value });
    document.getElementById('show-goals-toggle').checked = currentSettings.showGoals;
    document.getElementById('show-goals-toggle').onchange = (e) => onSave({ showGoals: e.target.checked });

    // Calendar Range
    const calSelect = document.getElementById('calendar-range-select');
    if (calSelect) {
        calSelect.value = currentSettings.calendarRange || 7;
        calSelect.onchange = (e) => onSave({ calendarRange: parseInt(e.target.value) });
    }

    const rpeToggle = document.getElementById('show-rpe-toggle');
    if (rpeToggle) {
        rpeToggle.checked = currentSettings.showRPE !== false;
        rpeToggle.onchange = (e) => onSave({ showRPE: e.target.checked });
    }

    // Language
    const settingsContainer = document.getElementById('training-settings-container');
    let langRow = document.getElementById('lang-settings-row');
    if (!langRow) {
        langRow = document.createElement('div');
        langRow.id = 'lang-settings-row';
        langRow.className = 'settings-row';
        langRow.innerHTML = `<label data-t="lang_label">${t('lang_label')}</label><select id="lang-select"><option value="fr">Français 🇫🇷</option><option value="en">English 🇺🇸</option><option value="es">Español 🇪🇸</option><option value="it">Italiano 🇮🇹</option></select>`;
        settingsContainer.prepend(langRow);
    }
    const langSelect = document.getElementById('lang-select');
    langSelect.value = currentSettings.language || 'fr';
    langSelect.onchange = (e) => onSave({ language: e.target.value });

    document.getElementById('delete-all-data-btn').textContent = t('btn_delete_data');
    document.getElementById('delete-all-data-btn').onclick = onDeleteAllData;

    const dataMgmtContainer = document.getElementById('data-management-container');
    if (!document.getElementById('export-data-btn')) {
        const exportBtn = document.createElement('button');
        exportBtn.id = 'export-data-btn';
        exportBtn.className = 'primary-btn';
        exportBtn.textContent = '📥 Exporter mes données (JSON)';
        exportBtn.style.marginBottom = '10px';
        exportBtn.style.width = '100%';
        dataMgmtContainer.insertBefore(exportBtn, document.getElementById('delete-all-data-btn'));
    }
    document.getElementById('export-data-btn').onclick = onExportData;
}

// --- 10. MINUTEUR ---

function formatTime(sec) {
    const minutes = Math.floor(sec / 60);
    const seconds = sec % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function toggleTimer() {
    const display = document.getElementById('session-timer-display');
    if (!display) return;
    if (isTimerRunning) { clearInterval(timerInterval); isTimerRunning = false; display.classList.remove('running'); }
    else { isTimerRunning = true; display.classList.add('running'); timerStartTime = Date.now() - (timerSeconds * 1000); timerInterval = setInterval(() => { const now = Date.now(); timerSeconds = Math.floor((now - timerStartTime) / 1000); if (document.getElementById('session-timer-display')) document.getElementById('session-timer-display').textContent = formatTime(timerSeconds); }, 1000); }
}

function resetTimer() {
    clearInterval(timerInterval); isTimerRunning = false; timerSeconds = 0; const display = document.getElementById('session-timer-display'); if (display) { display.textContent = '00:00'; display.classList.remove('running'); }
}

// --- 12. GESTION DU PROFIL (POIDS) ---

export function loadProfilePage(weightLog, onSaveWeight) {
    document.querySelector('#profile h1').textContent = t('title_profile');
    const saveBtn = document.getElementById('profile-save-weight-btn');
    const input = document.getElementById('profile-weight-input');
    const filters = document.querySelectorAll('#profile-weight-filters .filter-btn');

    if (saveBtn) {
        saveBtn.textContent = t('btn_save');
        saveBtn.onclick = () => {
            const weight = parseFloat(input.value);
            if (weight && weight > 0) { onSaveWeight(weight); input.value = ''; }
            else { alert("Erreur"); }
        };
    }

    // Mise à jour du placeholder du champ poids avec le système de traduction
    if (input) {
        input.placeholder = t('placeholder_weight');
        input.setAttribute('data-t-placeholder', 'placeholder_weight');
    }

    filters.forEach(btn => {
        btn.onclick = (e) => {
            filters.forEach(b => b.classList.remove('active')); e.target.classList.add('active');
            renderWeightChart(weightLog, e.target.dataset.filter);
        };
    });
    renderWeightChart(weightLog, 'all');
}

function renderWeightChart(weightLog, filter) {
    const ctx = document.getElementById('weight-evolution-chart').getContext('2d');
    let filteredData = [...weightLog];
    const now = new Date();

    if (filter === '1m') { const oneMonthAgo = new Date(); oneMonthAgo.setMonth(now.getMonth() - 1); filteredData = filteredData.filter(entry => entry.date.toDate() >= oneMonthAgo); }
    else if (filter === '3m') { const threeMonthsAgo = new Date(); threeMonthsAgo.setMonth(now.getMonth() - 3); filteredData = filteredData.filter(entry => entry.date.toDate() >= threeMonthsAgo); }

    filteredData.sort((a, b) => a.date.toDate() - b.date.toDate());
    const labels = filteredData.map(entry => entry.date.toDate().toLocaleDateString(currentLang === 'en' ? 'en-US' : 'fr-FR', { day: 'numeric', month: 'short' }));
    const data = filteredData.map(entry => entry.weight);

    if (weightChartInstance) weightChartInstance.destroy();
    const isLight = document.body.classList.contains('theme-light');
    weightChartInstance = new Chart(ctx, {
        type: 'line',
        data: { labels: labels, datasets: [{ label: t('label_weight_log'), data: data, borderColor: '#0074d9', backgroundColor: 'rgba(0, 116, 217, 0.1)', fill: true, tension: 0.3, pointRadius: 4, pointBackgroundColor: '#0074d9' }] },
        options: { responsive: true, maintainAspectRatio: false, scales: { x: { ticks: { color: isLight ? '#333' : '#a0a0a0' }, grid: { display: false } }, y: { ticks: { color: isLight ? '#333' : '#a0a0a0' }, grid: { color: isLight ? '#e0e0e0' : '#2a313e' } } }, plugins: { legend: { display: false } } }
    });
}