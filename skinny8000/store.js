// ===================================
// STORE.JS - GESTION DES DONNÉES (COMPLET)
// ===================================

import {
    db, collection, addDoc, Timestamp, query, orderBy,
    where, getDocs, writeBatch, doc, getDoc, setDoc, deleteDoc, limit
} from './firebase.js';

// Hors ligne, une écriture Firestore est enregistrée localement tout de suite
// mais sa promesse n'aboutit qu'au retour du réseau : on ne l'attend donc pas.
function queue(promise) {
    promise.catch((e) => console.error("Écriture Firestore refusée :", e));
    return true;
}

// Collections Firestore
const sessionsCollection = collection(db, "sessions");
const templatesCollection = collection(db, "templates");
const exercisesCollection = collection(db, "exercises");
const weightLogCollection = collection(db, "weightLog");
const restDaysCollection = collection(db, "restDays"); // NOUVEAU

// ===================================
// 1. LOGIQUE EXERCICES
// ===================================

const DEFAULT_EXERCISE_DATABASE = {
    "Pectoraux": ["Développé couché (Barre)", "Développé couché (Haltères)", "Développé incliné (Barre)", "Développé incliné (Haltères)", "Écartés (Haltères)", "Écartés (Poulie)", "Dips (Pectoraux)", "Push-ups (Pompes)"],
    "Dos": ["Tractions (Pronation)", "Tractions (Supination)", "Tirage vertical (Lat Pulldown)", "Rowing (Barre)", "Rowing (Haltère unilatéral)", "Rowing (Machine)", "Soulevé de terre (Deadlift)", "Extensions lombaires (Hyperextensions)"],
    "Jambes": ["Squat (Barre)", "Presse à cuisses (Leg Press)", "Fentes (Lunges)", "Leg Extensions", "Leg Curls (Ischios)", "Soulevé de terre roumain (RDL)", "Extensions mollets (Calf Raises)"],
    "Épaules": ["Développé militaire (Barre)", "Développé (Haltères)", "Élévations latérales", "Élévations frontales", "Oiseau (Reverse Flys)", "Shrugs"],
    "Bras (Biceps)": ["Curl (Barre)", "Curl (Haltères)", "Curl incliné", "Curl marteau (Hammer Curls)"],
    "Bras (Triceps)": ["Dips (Triceps)", "Extension poulie (Pushdowns)", "Extension nuque (Haltère)", "Skullcrushers (Barre EZ)", "Close Grip Bench Press"],
    "Abdominaux": ["Crunch", "Relevé de jambes (Leg Raises)", "Planche (Plank)", "Rotation (Russian Twist)"]
};

export async function checkAndSeedDatabase(currentUserId) {
    try {
        const metaRef = doc(db, "meta", "version");
        const metaSnap = await getDoc(metaRef);
        if (!metaSnap.exists()) await seedExerciseDatabase(currentUserId);
    } catch (e) { console.warn("Vérification de la base impossible (hors ligne ?)", e); }
}

async function seedExerciseDatabase(currentUserId) {
    const batch = writeBatch(db);
    for (const group in DEFAULT_EXERCISE_DATABASE) {
        for (const exerciseName of DEFAULT_EXERCISE_DATABASE[group]) {
            const newExRef = doc(exercisesCollection);
            batch.set(newExRef, { name: exerciseName, group: group, createdBy: currentUserId });
        }
    }
    const metaRef = doc(db, "meta", "version");
    batch.set(metaRef, { seeded: true, seededAt: Timestamp.fromDate(new Date()) });
    await batch.commit();
}

export async function fetchAllExercises() {
    let allExercisesCache = {};
    try {
        const snapshot = await getDocs(query(exercisesCollection, orderBy("group"), orderBy("name")));
        snapshot.docs.forEach(doc => {
            const ex = doc.data();
            const group = (ex.group || 'Autre').trim();
            const normGroup = group.charAt(0).toUpperCase() + group.slice(1);
            if (!allExercisesCache[normGroup]) allExercisesCache[normGroup] = [];
            allExercisesCache[normGroup].push({ id: doc.id, name: ex.name });
        });
        return allExercisesCache;
    } catch (e) { console.error(e); return {}; }
}

export async function handleAddNewExercise(name, group, currentUserId) {
    if (!currentUserId) return false;
    const ref = doc(exercisesCollection);
    queue(setDoc(ref, { name: name, group: group, createdBy: currentUserId }));
    return ref.id;
}

export async function handleDeleteExercise(exerciseId) {
    return queue(deleteDoc(doc(db, "exercises", exerciseId)));
}

// ===================================
// 2. LOGIQUE MODÈLES
// ===================================

export async function saveTemplateToFirestore(data, currentUserId) {
    if (!currentUserId) return false;
    const ref = doc(templatesCollection);
    queue(setDoc(ref, { ...data, userId: currentUserId, createdAt: Timestamp.fromDate(new Date()) }));
    return ref.id;
}

export async function fetchAllTemplates(currentUserId) {
    if (!currentUserId) return [];
    try {
        const q = query(templatesCollection, where("userId", "==", currentUserId));
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (e) { return []; }
}

export async function handleUpdateTemplate(id, dataToSave) {
    const { id: _ignored, ...data } = dataToSave;
    return queue(setDoc(doc(db, "templates", id), data));
}

export async function handleDeleteTemplate(id) {
    return queue(deleteDoc(doc(db, "templates", id)));
}

// ===================================
// 3. LOGIQUE SÉANCES
// ===================================

export async function saveSessionToFirestore(sessionData, currentUserId) {
    if (!currentUserId) return false;
    const ref = doc(sessionsCollection);
    queue(setDoc(ref, { userId: currentUserId, ...sessionData }));
    return ref.id;
}

export async function deleteSession(id) {
    return queue(deleteDoc(doc(db, "sessions", id)));
}

export async function fetchAllSessionsForComparison(currentUserId) {
    if (!currentUserId) return [];
    try {
        const q = query(sessionsCollection, where("userId", "==", currentUserId));
        const querySnapshot = await getDocs(q);
        let sessions = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        sessions.sort((a, b) => b.date.toDate() - a.date.toDate());
        return sessions;
    } catch (error) { return []; }
}

// ===================================
// 4. LOGIQUE POIDS & PROFIL
// ===================================

export async function saveWeightEntry(weight, currentUserId) {
    if (!currentUserId || !weight) return false;
    return queue(setDoc(doc(weightLogCollection), {
        userId: currentUserId,
        weight: parseFloat(weight),
        date: Timestamp.fromDate(new Date())
    }));
}

export async function fetchWeightLog(currentUserId) {
    if (!currentUserId) return [];
    try {
        const q = query(
            weightLogCollection,
            where("userId", "==", currentUserId),
            orderBy("date", "asc")
        );
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (e) {
        console.error("Erreur fetch historique poids: ", e);
        return [];
    }
}

// ===================================
// 5. GESTION JOURS REPOS (HEATMAP)
// ===================================

export async function addRestDay(currentUserId, date) {
    if (!currentUserId) return false;
    const d = new Date(date);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    return queue(setDoc(doc(db, "restDays", `${currentUserId}_${key}`), {
        userId: currentUserId,
        date: Timestamp.fromDate(d)
    }));
}

export async function fetchRestDays(currentUserId) {
    if (!currentUserId) return [];
    try {
        const q = query(restDaysCollection, where("userId", "==", currentUserId), orderBy("date", "desc"), limit(60));
        const snap = await getDocs(q);
        return snap.docs.map(doc => doc.data());
    } catch (e) { return []; }
}

// ===================================
// 6. SUPPRESSION TOTALE
// ===================================

export async function deleteAllUserData(currentUserId) {
    if (!currentUserId) return false;
    const refs = [];
    const batch = { delete: (ref) => refs.push(ref) };
    let deletedCount = 0;

    try {
        const sessionsQuery = query(sessionsCollection, where("userId", "==", currentUserId));
        const sessionsSnapshot = await getDocs(sessionsQuery);
        sessionsSnapshot.docs.forEach(doc => { batch.delete(doc.ref); deletedCount++; });

        const templatesQuery = query(templatesCollection, where("userId", "==", currentUserId));
        const templatesSnapshot = await getDocs(templatesQuery);
        templatesSnapshot.docs.forEach(doc => { batch.delete(doc.ref); deletedCount++; });

        const weightQuery = query(weightLogCollection, where("userId", "==", currentUserId));
        const weightSnapshot = await getDocs(weightQuery);
        weightSnapshot.docs.forEach(doc => { batch.delete(doc.ref); deletedCount++; });

        const restQuery = query(restDaysCollection, where("userId", "==", currentUserId));
        const restSnapshot = await getDocs(restQuery);
        restSnapshot.docs.forEach(doc => { batch.delete(doc.ref); deletedCount++; });

        for (let i = 0; i < refs.length; i += 450) {
            const b = writeBatch(db);
            refs.slice(i, i + 450).forEach((r) => b.delete(r));
            await b.commit();
        }
        return true;
    } catch (e) { return false; }
}

// ===================================
// 7. EXPORT DONNÉES
// ===================================

export async function exportAllUserData(currentUserId) {
    if (!currentUserId) return null;
    try {
        const [sessions, templates, weight, rest] = await Promise.all([
            getDocs(query(sessionsCollection, where("userId", "==", currentUserId))),
            getDocs(query(templatesCollection, where("userId", "==", currentUserId))),
            getDocs(query(weightLogCollection, where("userId", "==", currentUserId))),
            getDocs(query(restDaysCollection, where("userId", "==", currentUserId)))
        ]);

        const exportData = {
            version: "1.0",
            exportDate: new Date().toISOString(),
            userId: currentUserId,
            sessions: sessions.docs.map(d => ({ id: d.id, ...d.data() })),
            templates: templates.docs.map(d => ({ id: d.id, ...d.data() })),
            weightLog: weight.docs.map(d => ({ id: d.id, ...d.data() })),
            restDays: rest.docs.map(d => ({ id: d.id, ...d.data() }))
        };

        // Convert Timestamps to ISO strings for portability
        const serialize = (obj) => JSON.parse(JSON.stringify(obj, (key, value) => {
            if (value && typeof value === 'object' && typeof value.seconds === 'number' && typeof value.nanoseconds === 'number') {
                return new Date(value.seconds * 1000).toISOString();
            }
            return value;
        }));

        return serialize(exportData);

    } catch (e) {
        console.error("Export error:", e);
        return null;
    }
}