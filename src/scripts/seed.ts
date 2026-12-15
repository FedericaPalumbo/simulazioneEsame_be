// Dati iniziali per provare il login: 2 referenti Academy e 5 dipendenti (stessa password per tutti).
// Uso: npm run seed      ATTENZIONE: cancella gli utenti già presenti e li ricrea.
// Quando ci saranno corsi e assegnazioni si aggiungono qui sotto, nella stessa funzione.
import 'dotenv/config';
import 'reflect-metadata';
import mongoose from 'mongoose';
import { MONGO_URI } from '../config';
import userSrv from '../api/user/user.service';
import { UserModel } from '../api/user/user.model';
import { UserIdentityModel } from '../lib/auth/local/user-identity.model';
import { UserRole } from '../api/user/user.entity';

const PASSWORD = 'Password1!';

const USERS: { firstName: string; lastName: string; email: string; role: UserRole }[] = [
    { firstName: 'Giulia', lastName: 'Bianchi', email: 'giulia.bianchi@azienda.it', role: 'referente_academy' },
    { firstName: 'Marco', lastName: 'Ferri', email: 'marco.ferri@azienda.it', role: 'referente_academy' },
    { firstName: 'Luca', lastName: 'Rossi', email: 'luca.rossi@azienda.it', role: 'dipendente' },
    { firstName: 'Sara', lastName: 'Conti', email: 'sara.conti@azienda.it', role: 'dipendente' },
    { firstName: 'Paolo', lastName: 'Greco', email: 'paolo.greco@azienda.it', role: 'dipendente' },
    { firstName: 'Elena', lastName: 'Moretti', email: 'elena.moretti@azienda.it', role: 'dipendente' },
    { firstName: 'Davide', lastName: 'Russo', email: 'davide.russo@azienda.it', role: 'dipendente' },
];

async function seed() {
    await mongoose.connect(MONGO_URI);

    await UserIdentityModel.deleteMany({});
    await UserModel.deleteMany({});
    await UserModel.syncIndexes();   // (ri)crea l'indice unique sull'email

    for (const { email, ...profile } of USERS) {
        await userSrv.add({ ...profile, email }, { username: email, password: PASSWORD });
    }

    console.log(`Creati ${USERS.length} utenti. Password di tutti: ${PASSWORD}`);
    USERS.forEach(u => console.log(` - ${u.role.padEnd(17)} ${u.email}`));
}

seed()
    .catch(err => {
        console.error(err);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
