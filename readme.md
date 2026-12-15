# Simulazione Esame – Backend

Base di partenza (Express 5 + TypeScript + MongoDB/Mongoose) costruita sulla struttura di `EsameJavaScript_BE`.
Contiene: registrazione, login con JWT, utenti, validazione, gestione errori, middleware di ruolo, catalogo corsi, assegnazioni ai dipendenti e statistiche per i referenti Academy.

## Avvio
```bash
npm install
# MongoDB deve essere in esecuzione (default: mongodb://localhost:27017/simulazione-esame)
npm run dev      # nodemon, riparte a ogni modifica in src/
npm start        # avvio singolo
npm run build    # compila in dist/
```
Config in `src/config.ts` (PORT, MONGO_URI, JWT_SECRET, sovrascrivibili da variabili d'ambiente).
Server: `http://localhost:3000/api`

## Documentazione e prova delle api
Con il server avviato apri **http://localhost:3000/api-docs** (Swagger UI, legge `academy-def.yaml`; serve internet per caricare la grafica da CDN).
Fai `POST /utenti/login`, copia il `token`, premi **Authorize** e incollalo. La stessa specifica si può importare in Postman (Import → File → `academy-def.yaml`).

## API
Tutte sotto `/api`, tutte protette da JWT tranne `register` e `login`.

| Metodo | Path | Auth | Note |
|---|---|---|---|
| POST | `/api/utenti/register` | no | 201 con l'utente (il body include `role`: `dipendente` o `referente_academy`) · 400 se validazione fallisce o email già usata |
| POST | `/api/utenti/login` | no | 200 `{ user, token }` · 400 se credenziali errate |
| POST | `/api/utenti/logout` | JWT | 204 (il token è stateless: lo elimina il client) |
| GET | `/api/utenti/me` | JWT | utente loggato |
| GET | `/api/utenti?type=dipendente\|referente_academy` | JWT, solo `referente_academy` | 403 ai dipendenti · 400 se `type` non valido |
| GET | `/api/corsi?categoria=&attivo=` | solo referente | catalogo completo (anche corsi creati da altri) |
| GET | `/api/corsi/categorie` | solo referente | elenco categorie, per i filtri |
| GET | `/api/corsi/:id` | solo referente | 404 se non esiste |
| POST | `/api/corsi` | solo referente | 201 · 400 se titolo/categoria mancanti o durata <= 0 |
| PUT | `/api/corsi/:id` | solo referente | qualsiasi referente può modificare qualsiasi corso |
| PUT | `/api/corsi/:id/disattiva` | solo referente | il corso non è più assegnabile, le assegnazioni restano |
| DELETE | `/api/corsi/:id` | solo referente | 204 · 400 se il corso ha assegnazioni collegate |
| GET | `/api/assegnazioni-corsi?stato=&categoria=&corso=&dipendente=&scadenzaDal=&scadenzaAl=` | JWT | dipendente: solo le proprie · referente: tutte (filtro `dipendente` solo per lui) |
| GET | `/api/assegnazioni-corsi/:id` | JWT | un dipendente riceve 404 sulle assegnazioni degli altri |
| POST | `/api/assegnazioni-corsi` | solo referente | 201 · 400 se corso non attivo, scadenza < assegnazione, duplicato attivo, utente non dipendente |
| PUT | `/api/assegnazioni-corsi/:id` | solo referente | modifica le date (solo se ancora in corso) |
| PUT | `/api/assegnazioni-corsi/:id/completa` | solo dipendente | solo le proprie · 400 se già completata/annullata |
| PUT | `/api/assegnazioni-corsi/:id/annulla` | solo referente | 400 se già completata/annullata |
| DELETE | `/api/assegnazioni-corsi/:id` | solo referente | come `annulla` ma risponde 204 (cancellazione logica) |
| GET | `/api/statistiche/academy?mese=&meseDal=&meseAl=&categoria=&dipendente=` | solo referente | righe `{ mese, categoria, numeroAssegnazioni, numeroCompletamenti, percentualeCompletamento }` |

## Dati iniziali
`npm run seed` **cancella utenti, corsi e assegnazioni** e li ricrea: 2 referenti Academy, 5 dipendenti, 13 corsi (2 non attivi, 2 senza assegnazioni) e 40 assegnazioni in tutti gli stati su 6 mesi (le date sono relative a oggi).
Email = `nomecognome@gmail.com`, password di tutti: `Password123!`

| Ruolo | Email |
|---|---|
| referente Academy | `giuliabianchi@gmail.com`, `marcoferri@gmail.com` |
| dipendente | `lucarossi@gmail.com`, `saraconti@gmail.com`, `paologreco@gmail.com`, `elenamoretti@gmail.com`, `daviderusso@gmail.com` |

## Regole implementate
- Stati: `assegnato`, `completato`, `annullato` sono salvati; `scaduto` è derivato (assegnato + scadenza passata) e nel JSON `stato` lo mostra già come `scaduto`. La scadenza vale fino a fine giornata.
- Un dipendente non vede né completa le assegnazioni degli altri (404). Catalogo, assegnazione, modifica/annullo e statistiche solo ai referenti (403 agli altri), controllati nel router lato server.
- Un corso con assegnazioni non si elimina; un corso non attivo non si assegna; lo stesso corso non si assegna due volte allo stesso dipendente finché è in corso.
- Statistiche: il mese è quello di assegnazione, le assegnazioni annullate non contano.

## Collection (MongoDB)
`users` (+ `useridentities` con l'hash della password), `corsi` (CorsoAcademy), `assegnazioni` (AssegnazioneCorso: ref a corso e dipendente).

Header per le api protette: `Authorization: Bearer <token>`

## Struttura
```
src/
├── index.ts                    connessione mongo + listen
├── app.ts                      middleware globali, /api, error handler
├── config.ts                   PORT, MONGO_URI, JWT_SECRET
├── api/
│   ├── routes.ts               qui si montano i router di ogni risorsa
│   ├── auth/                   register + login (controller, dto, router)
│   ├── user/                   entity, model, dto, service, controller, router
│   ├── corso/                  catalogo corsi (entity, model, dto, service, controller, router)
│   ├── assegnazione/           assegnazioni ai dipendenti (idem)
│   ├── statistiche/            riepilogo per mese e categoria (aggregation)
│   └── docs/                   pagina Swagger UI (montata su /api-docs, fuori da /api)
├── errors/
│   ├── index.ts                lista degli handler (l'ordine conta)
│   ├── validation-error.ts     400 · handler
│   ├── not-found.error.ts      404 · handler
│   ├── unauthorized.error.ts   401 · handler
│   ├── forbidden.error.ts      403 · handler
│   ├── business-rule.error.ts  400 · regole funzionali violate (messaggio leggibile dal front)
│   ├── mongoose.error.ts       400 · rete di sicurezza per vincoli dello schema / id non validi
│   ├── generic.ts              500 · handler
│   ├── user-exists.error.ts    senza handler: lo gestisce auth.controller (400)
│   └── wrong-credentials.error.ts  senza handler: lo gestisce auth.controller (400)
└── lib/
    ├── typed-request.interface.ts   TypedRequest<Body, Query, Params>
    ├── validation-middleware.ts     validate(Dto, 'body' | 'query' | 'params')
    ├── id-params.ts                 DTO per gli id nei path (@IsMongoId)
    └── auth/
        ├── auth-handlers.ts         registra le strategie, tipizza req.user
        ├── authenticated.middleware.ts   isAuthenticated (JWT)
        ├── role.middleware.ts       hasRole / isTeacher / isStudent
        ├── jwt/jwt-strategy.ts
        └── local/                   local-strategy + user-identity (entity, model)
```

## Come aggiungere una nuova risorsa (es. `product`)
1. `src/api/product/` con 6 file: `product.entity.ts` → `.model.ts` → `.dto.ts` → `.service.ts` → `.controller.ts` → `.router.ts`
2. In `src/api/routes.ts`: `router.use('/products', productRouter);`
3. Nel router: `router.use(isAuthenticated)` poi le route con `validate(...)` e, se serve, `isTeacher`/`isStudent` **prima** di `validate`
4. Se serve un errore nuovo: file in `src/errors/` e, se ha un handler, aggiungerlo in `errors/index.ts` **prima** di `genericErrorHandler`

## Convenzioni della repo di riferimento
- **ref + virtual**: nel DB solo gli id (`ref: 'User'`), conteggi e simili come `virtual` (es. `studentsCount`). Il service fa `.populate(...)`.
- **toJSON / toObject** nel model: `virtuals: true`, via `_id` e `__v`; nel `toJSON` si tolgono i campi che non devono uscire (es. lista studenti). `toObject` li lascia perché servono nel codice.
- **Campi che dipendono dall'utente loggato** (es. `completed`): non sono virtual. Si calcolano nel controller: `{ ...doc.toJSON(), completed: ... }`. Aggiungere una proprietà fuori schema a un documento mongoose la fa sparire dalla risposta.
- **Ruoli**: api vietate a un ruolo → middleware nel router; comportamento diverso per ruolo → `if (req.user!.role === ...)` nel controller.
- **404 invece di 403** quando la risorsa esiste ma non è dell'utente: il controllo di accesso è un filtro della query (`findOne({ _id, createdBy })`), se torna `null` il controller lancia `NotFoundError`.
- **Api annidate** (`/classrooms/:classroomId/assignments`): nel router figlio `Router({ mergeParams: true })`, montato con `router.use('/:classroomId/assignments', childRouter)`. Il DTO dei params estende quello del padre (vedi commento in `lib/id-params.ts`).
- Errori lanciati dal service ma gestiti dal controller (es. `UserExistsError`) → `try/catch` con `instanceof` nel controller, altrimenti `next(err)`.
- **Le specifiche (yaml/swagger) dicono tutto**: campi required, status code, ruoli. Leggerle prima di scrivere codice.
