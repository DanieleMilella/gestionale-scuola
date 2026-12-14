# Gestionale Studenti — Full-Stack Web App

> **Vuoi provare l'applicazione dal vivo?**  
> L'accesso alla piattaforma in produzione è protetto da autenticazione. Se desideri testare il gestionale, scrivimi un'email a **[danielemilella04@gmail.com](mailto:danielemilella04@gmail.com)** presentandoti brevemente e richiedendo un account di prova: entro **1-2 giorni** provvederò a creare e inviarti delle credenziali temporanee attive per un breve periodo.

Applicazione web full-stack per la gestione anagrafica degli studenti, dotata di autenticazione con JSON Web Token (JWT), controllo degli accessi e database relazionale PostgreSQL. Il progetto è strutturato in un unico repository con backend Node.js/Express (predisposto per il deploy serverless su Vercel) e frontend React + TypeScript + Vite.

---

## Funzionalità principali

- **Autenticazione e sicurezza:** login utente con password cifrate tramite `bcryptjs`, emissione di token JWT e protezione delle rotte API tramite middleware dedicato (`requireAuth`).
- **Gestione completa degli studenti (CRUD):** creazione, visualizzazione, aggiornamento ed eliminazione dei record dal database PostgreSQL.
- **Ricerca e ordinamento:** consultazione dei singoli studenti per ID o email e ordinamento dinamico per età crescente o decrescente.
- **Architettura ibrida Locale / Cloud:** supporto trasparente sia per un'istanza PostgreSQL locale sia per database cloud (es. Neon) tramite SSL e `DATABASE_URL`.

---

## Stack tecnologico

### Backend

- **Runtime & Framework:** Node.js (ES Modules), Express
- **Database:** PostgreSQL (`pg` con `Pool` di connessione)
- **Sicurezza & Autenticazione:** `jsonwebtoken`, `bcryptjs`, `cors`, `dotenv`
- **Hosting:** Vercel Serverless Functions (`api/index.js`) + Neon PostgreSQL

### Frontend

- **Framework & Linguaggio:** React, TypeScript
- **Build Tool:** Vite
- **Comunicazione API:** Fetch API centralizzata (`studentApi.ts`) con gestione del token Bearer
- **Hosting:** Vercel Static / SPA (`vercel.json` con rewrite su `index.html`)

---

## Struttura del progetto

```text
progetto-postgres/
├── api/
│   └── index.js                  # Entrypoint serverless per il deploy del backend su Vercel
├── server/
│   ├── middleware/
│   │   └── authMiddleware.js     # Verifica del token JWT sulle rotte protette
│   ├── models/
│   │   └── studentModel.js       # Query SQL parametriche per la tabella studenti
│   ├── routes/
│   │   └── authRoutes.js         # Endpoint di autenticazione (/auth)
│   ├── database.js               # Configurazione Pool PostgreSQL (locale e cloud con SSL)
│   └── index.js                  # Applicazione Express, configurazione CORS e rotte API
├── frontend/
│   └── client/
│       ├── src/
│       │   ├── services/
│       │   │   └── studentApi.ts # Client HTTP per le chiamate verso il backend
│       │   └── ...               # Componenti UI, pagine e asset React
│       ├── index.html
│       ├── package.json          # Dipendenze e script del frontend
│       └── vercel.json           # Rewrite SPA per Vercel
├── package.json                  # Dipendenze e script del backend
├── vercel.json                   # Routing delle richieste backend verso /api
└── README.md
```

### Panoramica Endpoint

| Metodo   | Endpoint                          | Auth | Descrizione                                       |
| :------- | :-------------------------------- | :--: | :------------------------------------------------ |
| `GET`    | `/`                               |  No  | Verifica stato di attivazione del server          |
| `POST`   | `/auth/login`                     |  No  | Autenticazione utente e rilascio token JWT        |
| `GET`    | `/studenti`                       |  Sì  | Restituisce l'elenco completo degli studenti      |
| `GET`    | `/studenti/:id`                   |  Sì  | Restituisce i dettagli di uno studente tramite ID |
| `GET`    | `/studenti/email/:email`          |  Sì  | Cerca uno studente tramite indirizzo email        |
| `GET`    | `/studenti/lista/eta-crescente`   |  Sì  | Elenco studenti ordinati per età crescente        |
| `GET`    | `/studenti/lista/eta-decrescente` |  Sì  | Elenco studenti ordinati per età decrescente      |
| `POST`   | `/studenti`                       |  Sì  | Inserisce un nuovo studente                       |
| `PUT`    | `/studenti/:id`                   |  Sì  | Aggiorna i dati di uno studente esistente         |
| `DELETE` | `/studenti/:id`                   |  Sì  | Elimina uno studente dal database                 |
