import { initializeApp } from "firebase/app";
import { getFirestore, doc, getDoc, setDoc } from "firebase/firestore";

// -------------------------------------------------------------------
// Configura queste variabili d'ambiente nel tuo .env.local (sviluppo)
// e nelle Environment Variables di Vercel (produzione).
//
// Tutti i valori li trovi nella console Firebase:
//   Project Settings → General → Your apps → SDK snippet
// -------------------------------------------------------------------
const firebaseConfig = {
  apiKey:            import.meta.env.VITE_FB_API_KEY,
  authDomain:        import.meta.env.VITE_FB_AUTH_DOMAIN,
  projectId:         import.meta.env.VITE_FB_PROJECT_ID,
  storageBucket:     import.meta.env.VITE_FB_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FB_MESSAGING_SENDER_ID,
  appId:             import.meta.env.VITE_FB_APP_ID,
};

const app = initializeApp(firebaseConfig);
const db  = getFirestore(app);

// ---- Utility CRUD (drop-in replacement per window.storage) --------

const COLLECTION = "valutazioni";

/**
 * Legge i voti di un docente.
 * @returns {object|null} I voti parsati, oppure null se non esistono.
 */
export async function getVoti(docente) {
  const snap = await getDoc(doc(db, COLLECTION, docente));
  return snap.exists() ? snap.data().voti : null;
}

/**
 * Salva (o sovrascrive) i voti di un docente.
 */
export async function setVoti(docente, voti) {
  await setDoc(doc(db, COLLECTION, docente), {
    voti,
    updatedAt: new Date().toISOString(),
  });
}

export { db };
