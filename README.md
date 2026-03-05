# Valutazione Educazione Civica — 5ªAAA

Griglia di valutazione condivisa tra docenti per i prodotti di Educazione Civica.
Ogni docente accede, assegna i voti ai 3 gruppi e i risultati si aggregano automaticamente.

---

## Setup rapido (15 minuti)

### 1. Crea il progetto Firebase (gratis)

1. Vai su [console.firebase.google.com](https://console.firebase.google.com/)
2. **Aggiungi progetto** → scegli un nome (es. `valutazione-civica`)
3. Disabilita Google Analytics (non serve) → **Crea progetto**
4. Nel menu a sinistra vai su **Build → Firestore Database**
5. Clicca **Crea database** → scegli la località più vicina (es. `europe-west6`) → **Modalità test** → **Abilita**
6. Vai su **Impostazioni progetto** (icona ingranaggio) → scorri fino a **Le tue app** → clicca sull'icona **Web** (`</>`)
7. Dai un nickname (es. "valutazione-web") → **Registra app**
8. Copia i valori della configurazione (apiKey, authDomain, projectId, ecc.)

### 2. Configura le regole Firestore

In **Firestore → Regole**, sostituisci con:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /valutazioni/{docente} {
      allow read: if true;
      allow write: if true;
    }
  }
}
```

> ⚠️ Queste regole sono aperte (chiunque con il link può leggere/scrivere).
> Per un uso interno tra 8 docenti va benissimo. Se vuoi maggiore sicurezza,
> puoi aggiungere Firebase Authentication in futuro.

### 3. Configura il progetto locale

```bash
git clone <il-tuo-repo>
cd valutazione-civica
npm install
```

Crea il file `.env.local` copiando da `.env.example` e inserisci i tuoi valori Firebase:

```bash
cp .env.example .env.local
# poi modifica .env.local con i valori dal punto 1.8
```

### 4. Avvia in locale

```bash
npm run dev
```

Apri `http://localhost:5173` nel browser.

### 5. Deploy su Vercel

1. Push del progetto su GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/TUO-USER/valutazione-civica.git
   git push -u origin main
   ```

2. Vai su [vercel.com](https://vercel.com) → **Add New Project** → importa il repo da GitHub

3. Nella schermata di configurazione, aggiungi le **Environment Variables**:
   - `VITE_FB_API_KEY` → il tuo valore
   - `VITE_FB_AUTH_DOMAIN` → il tuo valore
   - `VITE_FB_PROJECT_ID` → il tuo valore
   - `VITE_FB_STORAGE_BUCKET` → il tuo valore
   - `VITE_FB_MESSAGING_SENDER_ID` → il tuo valore
   - `VITE_FB_APP_ID` → il tuo valore

4. Clicca **Deploy** — in ~60 secondi hai il link attivo!

---

## Struttura del progetto

```
valutazione-civica/
├── index.html           # Entry point HTML
├── package.json
├── vite.config.js
├── .env.example         # Template variabili d'ambiente
├── .gitignore
└── src/
    ├── main.jsx         # Bootstrap React
    ├── firebase.js      # Config Firebase + funzioni CRUD
    └── App.jsx          # Componente principale (tutto il tool)
```

## Come funziona

- **Login**: ogni docente seleziona il proprio nome dalla lista
- **Input voti**: assegna un punteggio 1-5 per ogni indicatore × ogni gruppo
- **Salvataggio**: i voti vengono scritti su Firestore nella collection `valutazioni`
- **Risultati**: chiunque può vedere le medie aggregate senza fare login
- **Stampa/PDF**: genera una pagina HTML stampabile con tutti i dati

---

*I.I.S. "A. Omodeo" Mortara — A.S. 2025-2026*
