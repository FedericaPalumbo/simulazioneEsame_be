// Dati iniziali per provare tutti i casi d'uso: 2 referenti Academy, 5 dipendenti, 13 corsi, 40 assegnazioni
// in stati diversi e distribuite su 6 mesi (servono per filtri e statistiche). Le date sono relative a OGGI,
// quindi i dati restano "freschi" qualunque sia il giorno in cui si lancia lo script.
// Uso: npm run seed      ATTENZIONE: cancella utenti, corsi e assegnazioni già presenti e li ricrea.
import 'dotenv/config';
import 'reflect-metadata';
import mongoose from 'mongoose';
import { MONGO_URI } from '../config';
import userSrv from '../api/user/user.service';
import { UserModel } from '../api/user/user.model';
import { UserIdentityModel } from '../lib/auth/local/user-identity.model';
import { UserRole } from '../api/user/user.entity';
import { CorsoModel } from '../api/corso/corso.model';
import { AssegnazioneModel } from '../api/assegnazione/assegnazione.model';
import { AssegnazioneStato } from '../api/assegnazione/assegnazione.entity';
import { endOfDayUtc } from '../lib/date-utils';

const PASSWORD = 'Password123!';

// email = nomecognome@gmail.com
const USERS: { key: string; firstName: string; lastName: string; role: UserRole }[] = [
    { key: 'giulia', firstName: 'Giulia', lastName: 'Bianchi', role: 'referente_academy' },
    { key: 'marco', firstName: 'Marco', lastName: 'Ferri', role: 'referente_academy' },
    { key: 'luca', firstName: 'Luca', lastName: 'Rossi', role: 'dipendente' },
    { key: 'sara', firstName: 'Sara', lastName: 'Conti', role: 'dipendente' },
    { key: 'paolo', firstName: 'Paolo', lastName: 'Greco', role: 'dipendente' },
    { key: 'elena', firstName: 'Elena', lastName: 'Moretti', role: 'dipendente' },
    { key: 'davide', firstName: 'Davide', lastName: 'Russo', role: 'dipendente' },
];
const emailOf = (u: { firstName: string; lastName: string }) => `${u.firstName}${u.lastName}@gmail.com`.toLowerCase();

// Catalogo. `by`: referente che l'ha creato (alcuni corsi sono di Marco, altri di Giulia).
// Casi utili: corso NON attivo con assegnazioni (n. 11), NON attivo senza assegnazioni (n. 12, eliminabile),
// attivo senza assegnazioni (n. 13, eliminabile).
const CORSI = [
    { n: 1, titolo: 'Sicurezza sul lavoro - formazione generale', categoria: 'Sicurezza', durataOre: 4, obbligatorio: true, attivo: true, by: 'giulia', descrizione: 'Formazione generale obbligatoria per tutti i lavoratori (D.Lgs. 81/2008).' },
    { n: 2, titolo: 'Antincendio e primo soccorso', categoria: 'Sicurezza', durataOre: 8, obbligatorio: true, attivo: true, by: 'marco', descrizione: 'Gestione delle emergenze, uso degli estintori e manovre di primo soccorso.' },
    { n: 3, titolo: 'Cybersecurity awareness', categoria: 'Informatica', durataOre: 2, obbligatorio: true, attivo: true, by: 'giulia', descrizione: 'Phishing, password sicure e buone pratiche per proteggere i dati aziendali.' },
    { n: 4, titolo: 'Git e lavoro in team', categoria: 'Informatica', durataOre: 6, obbligatorio: false, attivo: true, by: 'marco', descrizione: 'Branch, pull request e flussi di lavoro collaborativi.' },
    { n: 5, titolo: 'Introduzione a Docker', categoria: 'Informatica', durataOre: 10, obbligatorio: false, attivo: true, by: 'giulia', descrizione: 'Container, immagini e docker compose per ambienti di sviluppo riproducibili.' },
    { n: 6, titolo: 'Comunicazione efficace', categoria: 'Soft Skills', durataOre: 5, obbligatorio: false, attivo: true, by: 'marco', descrizione: 'Ascolto attivo, feedback e riunioni produttive.' },
    { n: 7, titolo: 'Gestione del tempo e delle priorità', categoria: 'Soft Skills', durataOre: 3, obbligatorio: false, attivo: true, by: 'giulia', descrizione: 'Pianificare il lavoro e gestire le interruzioni.' },
    { n: 8, titolo: 'GDPR e protezione dei dati', categoria: 'Compliance', durataOre: 3, obbligatorio: true, attivo: true, by: 'marco', descrizione: 'Principi del GDPR e trattamento dei dati personali in azienda.' },
    { n: 9, titolo: 'Codice etico aziendale', categoria: 'Compliance', durataOre: 1.5, obbligatorio: true, attivo: true, by: 'giulia', descrizione: 'Valori, regole di condotta e segnalazione delle violazioni.' },
    { n: 10, titolo: 'Inglese tecnico B1', categoria: 'Lingue', durataOre: 20, obbligatorio: false, attivo: true, by: 'marco', descrizione: "Vocabolario e comunicazione scritta per l'ambito IT." },
    { n: 11, titolo: 'Excel avanzato (versione 2019)', categoria: 'Informatica', durataOre: 8, obbligatorio: false, attivo: false, by: 'giulia', descrizione: 'Ritirato dal catalogo: sostituito da un nuovo corso. Le assegnazioni passate restano.' },
    { n: 12, titolo: 'Introduzione a Subversion', categoria: 'Informatica', durataOre: 4, obbligatorio: false, attivo: false, by: 'marco', descrizione: 'Corso obsoleto, mai assegnato.' },
    { n: 13, titolo: 'Public speaking', categoria: 'Soft Skills', durataOre: 6, obbligatorio: false, attivo: true, by: 'giulia', descrizione: 'Parlare in pubblico con sicurezza (non ancora assegnato a nessuno).' },
];

// --- date relative a oggi (tutte in UTC, ore 09:00 per non cadere mai a cavallo di due giorni) ---
const oggi = new Date();
// (se il giorno cade nel futuro, es. oggi è il 3 e chiedo il 9, si usa "adesso": un'assegnazione non può essere futura)
const giorno = (mesiFa: number, g: number) => {
    const d = new Date(Date.UTC(oggi.getUTCFullYear(), oggi.getUTCMonth() - mesiFa, g, 9, 0, 0));
    return d > oggi ? oggi : d;
};
const piuGiorni = (d: Date, giorni: number) => new Date(d.getTime() + giorni * 24 * 3600 * 1000);

type Riga = [utente: string, corso: number, mesiFa: number, giorno: number, giorniAllaScadenza: number, stato: 'completato' | 'annullato' | 'scaduto' | 'assegnato', extra?: number];
// 'completato': extra = giorni dopo l'assegnazione in cui è stato completato
// 'scaduto'   : stato salvato 'assegnato' ma scadenza già passata (il "scaduto" è derivato)
// 'assegnato' : extra = giorni da OGGI alla scadenza (scadenza futura)
const ASSEGNAZIONI: Riga[] = [
    // 5 mesi fa
    ['luca', 1, 5, 3, 30, 'completato', 10],
    ['sara', 1, 5, 3, 30, 'completato', 25],
    ['paolo', 1, 5, 3, 30, 'scaduto'],
    ['elena', 1, 5, 3, 30, 'completato', 5],
    ['davide', 11, 5, 10, 60, 'completato', 40],
    ['luca', 10, 5, 12, 90, 'completato', 80],
    // 4 mesi fa
    ['sara', 2, 4, 5, 45, 'completato', 30],
    ['paolo', 2, 4, 5, 45, 'completato', 44],
    ['luca', 8, 4, 14, 30, 'completato', 20],
    ['elena', 8, 4, 14, 30, 'scaduto'],
    ['davide', 8, 4, 14, 30, 'completato', 29],
    ['sara', 11, 4, 20, 60, 'annullato'],
    // 3 mesi fa
    ['luca', 3, 3, 2, 20, 'completato', 7],
    ['sara', 3, 3, 2, 20, 'completato', 25],      // completato in ritardo (oltre la scadenza)
    ['paolo', 3, 3, 2, 20, 'completato', 3],
    ['elena', 3, 3, 2, 20, 'completato', 18],
    ['davide', 3, 3, 2, 20, 'scaduto'],
    ['paolo', 6, 3, 15, 60, 'completato', 50],
    ['elena', 6, 3, 15, 60, 'annullato'],
    // 2 mesi fa
    ['luca', 4, 2, 6, 40, 'completato', 25],
    ['davide', 4, 2, 6, 40, 'completato', 38],
    ['sara', 5, 2, 10, 40, 'scaduto'],
    ['elena', 9, 2, 1, 15, 'completato', 4],
    ['paolo', 9, 2, 1, 15, 'completato', 9],
    ['luca', 9, 2, 1, 15, 'completato', 2],
    ['sara', 9, 2, 1, 15, 'scaduto'],
    ['davide', 9, 2, 1, 15, 'completato', 14],
    // mese scorso
    ['luca', 7, 1, 4, 30, 'completato', 12],
    ['sara', 7, 1, 4, 30, 'assegnato', 5],
    ['paolo', 5, 1, 8, 45, 'assegnato', 20],
    ['elena', 2, 1, 12, 30, 'completato', 16],
    ['davide', 1, 1, 12, 15, 'scaduto'],
    ['sara', 10, 1, 20, 120, 'assegnato', 60],
    // questo mese (solo giorni <= 10: la data di assegnazione non può essere futura)
    ['luca', 5, 0, 2, 30, 'assegnato', 18],
    ['elena', 4, 0, 3, 25, 'assegnato', 12],
    ['paolo', 8, 0, 4, 30, 'assegnato', 19],
    ['davide', 6, 0, 5, 30, 'assegnato', 20],
    ['sara', 4, 0, 5, 14, 'assegnato', 3],        // scadenza imminente
    ['luca', 2, 0, 8, 10, 'assegnato', 4],        // scadenza imminente
    ['elena', 10, 0, 9, 90, 'assegnato', 60],
];

async function seed() {
    await mongoose.connect(MONGO_URI);

    await AssegnazioneModel.deleteMany({});
    await CorsoModel.deleteMany({});
    await UserIdentityModel.deleteMany({});
    await UserModel.deleteMany({});
    // (ri)crea gli indici (unique su email, unique parziale su corso+dipendente)
    await UserModel.syncIndexes();
    await CorsoModel.syncIndexes();
    await AssegnazioneModel.syncIndexes();

    // --- utenti ---
    const utenti: Record<string, string> = {};   // key -> id
    for (const u of USERS) {
        const email = emailOf(u);
        const created = await userSrv.add(
            { firstName: u.firstName, lastName: u.lastName, email, role: u.role },
            { username: email, password: PASSWORD });
        utenti[u.key] = created.id;
    }

    // --- corsi ---
    const corsi: Record<number, string> = {};    // n -> id
    for (const { n, by, ...corso } of CORSI) {
        const created = await CorsoModel.create({ ...corso, createdBy: utenti[by] });
        corsi[n] = created.id;
    }

    // --- assegnazioni ---
    for (const [utente, n, mesiFa, g, giorniAllaScadenza, stato, extra] of ASSEGNAZIONI) {
        const dataAssegnazione = giorno(mesiFa, g);
        const doc: Record<string, unknown> = {
            corso: corsi[n],
            dipendente: utenti[utente],
            dataAssegnazione,
            stato: (stato === 'scaduto' ? 'assegnato' : stato) as AssegnazioneStato,
            dataScadenza: endOfDayUtc(stato === 'assegnato' ? piuGiorni(oggi, extra!) : piuGiorni(dataAssegnazione, giorniAllaScadenza))
        };
        if (stato === 'completato') {
            doc.dataCompletamento = piuGiorni(dataAssegnazione, extra!);
        }
        await AssegnazioneModel.create(doc);
    }

    console.log(`Creati ${USERS.length} utenti, ${CORSI.length} corsi, ${ASSEGNAZIONI.length} assegnazioni.`);
    console.log(`Password di tutti gli utenti: ${PASSWORD}`);
    USERS.forEach(u => console.log(` - ${u.role.padEnd(17)} ${emailOf(u)}`));
}

seed()
    .catch(err => {
        console.error(err);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
