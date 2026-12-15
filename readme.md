# Simulazione Esame – Backend

Base di partenza (Express 5 + TypeScript + MongoDB/Mongoose) costruita sulla struttura di `EsameJavaScript_BE`.
Contiene già: registrazione, login con JWT, utenti, validazione, gestione errori, middleware di ruolo.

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

## API già presenti
| Metodo | Path | Auth | Note |
|---|---|---|---|
| POST | `/api/utenti/register` | no | 201 con l'utente (il body include `role`: `dipendente` o `referente_academy`) · 400 se validazione fallisce o email già usata |
| POST | `/api/utenti/login` | no | 200 `{ user, token }` · 400 se credenziali errate |
| POST | `/api/utenti/logout` | JWT | 204 (il token è stateless: lo elimina il client) |
| GET | `/api/utenti/me` | JWT | utente loggato |
| GET | `/api/utenti?type=dipendente\|referente_academy` | JWT, solo `referente_academy` | 403 ai dipendenti · 400 se `type` non valido |

## Dati iniziali
`npm run seed` cancella gli utenti e crea 2 referenti Academy + 5 dipendenti (password di tutti: `Password1!`).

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
│   └── user/                   entity, model, dto, service, controller, router
├── errors/
│   ├── index.ts                lista degli handler (l'ordine conta)
│   ├── validation-error.ts     400 · handler
│   ├── not-found.error.ts      404 · handler
│   ├── unauthorized.error.ts   401 · handler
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
