import { Types } from "mongoose";
import { Corso } from "../corso/corso.entity";
import { User } from "../user/user.entity";

// Stati salvati nel DB. "Scaduto" NON è uno stato salvato: è derivato
// (stato 'assegnato' + dataScadenza passata) ed esposto dal virtual `scaduta`.
export const ASSEGNAZIONE_STATI = ['assegnato', 'completato', 'annullato'] as const;
export type AssegnazioneStato = typeof ASSEGNAZIONE_STATI[number];

// Valori ammessi in GET /assegnazioni-corsi?stato=...   (sono i 4 stati della traccia + uno di comodo)
//  - assegnato      da completare e NON ancora scaduto
//  - scaduto        da completare ma con scadenza passata
//  - completato / annullato
//  - da_completare  assegnato + scaduto insieme ("non ancora completati")
export const ASSEGNAZIONE_STATI_FILTRO = ['assegnato', 'scaduto', 'completato', 'annullato', 'da_completare'] as const;
export type AssegnazioneStatoFiltro = typeof ASSEGNAZIONE_STATI_FILTRO[number];

// Tabella AssegnazioneCorso: collega un corso a un dipendente.
export type Assegnazione = {
    id: string;
    corso: Types.ObjectId | Corso;        // ref CorsoAcademy (oggetto dopo .populate('corso'))
    dipendente: Types.ObjectId | User;    // ref User, ruolo 'dipendente' (oggetto dopo .populate('dipendente'))
    dataAssegnazione: Date;
    dataScadenza: Date;
    stato: AssegnazioneStato;
    dataCompletamento?: Date;             // presente solo se stato === 'completato'
    scaduta: boolean;                     // virtual
}
