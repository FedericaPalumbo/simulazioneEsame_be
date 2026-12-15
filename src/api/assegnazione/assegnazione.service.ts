import { QueryFilter } from 'mongoose';
import { BusinessRuleError } from '../../errors/business-rule.error';
import { categoriaFilter } from '../../lib/categoria-filter';
import { endOfDayUtc, startOfDayUtc } from '../../lib/date-utils';
import { CorsoModel } from '../corso/corso.model';
import { UserModel } from '../user/user.model';
import { QueryAssegnazioneDto } from './assegnazione.dto';
import { Assegnazione } from './assegnazione.entity';
import { AssegnazioneDocument, AssegnazioneModel } from './assegnazione.model';

// Dati già validati e con le date convertite in Date (le prepara il controller)
export type NuovaAssegnazione = { corso: string, dipendente: string, dataAssegnazione?: Date, dataScadenza: Date };
export type ModificaAssegnazione = { dataAssegnazione?: Date, dataScadenza: Date };

export class AssegnazioneService {

    // Elenco con filtri. `dipendenteId` è deciso dal controller: per un dipendente è SEMPRE il suo id
    // (così non può vedere le assegnazioni degli altri), per un referente è il filtro facoltativo.
    async find(filters: QueryAssegnazioneDto, dipendenteId?: string): Promise<AssegnazioneDocument[]> {
        const { stato, categoria, corso, scadenzaDal, scadenzaAl } = filters;
        const now = new Date();
        const query: QueryFilter<Assegnazione> = {};
        const and: QueryFilter<Assegnazione>[] = [];

        if (dipendenteId !== undefined) {
            query.dipendente = dipendenteId;
        }

        // "scaduto" non è salvato nel DB: è 'assegnato' con scadenza passata (vedi virtual `scaduta`)
        switch (stato) {
            case undefined:
                break;
            case 'scaduto':
                and.push({ stato: 'assegnato' }, { dataScadenza: { $lt: now } });
                break;
            case 'assegnato':
                and.push({ stato: 'assegnato' }, { dataScadenza: { $gte: now } });
                break;
            case 'da_completare':
                and.push({ stato: 'assegnato' });
                break;
            default:
                and.push({ stato });    // completato | annullato
        }

        if (scadenzaDal !== undefined) {
            and.push({ dataScadenza: { $gte: startOfDayUtc(new Date(scadenzaDal)) } });
        }
        if (scadenzaAl !== undefined) {
            and.push({ dataScadenza: { $lte: endOfDayUtc(new Date(scadenzaAl)) } });
        }
        if (and.length > 0) {
            query.$and = and;
        }

        // la categoria sta nel corso: prima si cercano i corsi di quella categoria, poi le assegnazioni
        // di quei corsi. Se c'è anche il filtro `corso` si tiene solo se appartiene alla categoria.
        if (categoria !== undefined) {
            const idCorsi = (await CorsoModel.distinct('_id', { categoria: categoriaFilter(categoria) }))
                .map(id => String(id))
                .filter(id => corso === undefined || id === corso);
            query.corso = { $in: idCorsi };
        } else if (corso !== undefined) {
            query.corso = corso;
        }

        return AssegnazioneModel.find(query)
            .sort({ dataScadenza: 1 })
            .populate(['corso', 'dipendente']);
    }

    // Se `dipendenteId` è passato il controllo di accesso è un filtro della query:
    // l'assegnazione di un altro dipendente "non esiste" (null -> 404 nel controller).
    async getById(id: string, dipendenteId?: string): Promise<AssegnazioneDocument | null> {
        const filter: QueryFilter<Assegnazione> = { _id: id };
        if (dipendenteId !== undefined) {
            filter.dipendente = dipendenteId;
        }
        const assegnazione = await AssegnazioneModel.findOne(filter).populate(['corso', 'dipendente']);
        return assegnazione ?? null;
    }

    async add(data: NuovaAssegnazione): Promise<AssegnazioneDocument> {
        const corso = await CorsoModel.findById(data.corso);
        if (!corso) {
            throw new BusinessRuleError('Il corso indicato non esiste');
        }
        // regola: un corso non attivo non può essere usato per nuove assegnazioni
        if (!corso.attivo) {
            throw new BusinessRuleError('Il corso non è attivo: non può essere assegnato');
        }

        const dipendente = await UserModel.findById(data.dipendente);
        if (!dipendente) {
            throw new BusinessRuleError('Il dipendente indicato non esiste');
        }
        if (dipendente.role !== 'dipendente') {
            throw new BusinessRuleError('I corsi si possono assegnare solo a utenti con ruolo dipendente');
        }

        const { dataAssegnazione, dataScadenza } = this.checkDate(data.dataAssegnazione ?? new Date(), data.dataScadenza);

        try {
            const assegnazione = await AssegnazioneModel.create({
                corso: data.corso,
                dipendente: data.dipendente,
                dataAssegnazione,
                dataScadenza,
                stato: 'assegnato'
            });
            return await assegnazione.populate(['corso', 'dipendente']);
        } catch (err) {
            // 11000 = indice unique parziale (corso + dipendente con stato 'assegnato')
            if ((err as { code?: number }).code === 11000) {
                throw new BusinessRuleError('Questo corso è già assegnato al dipendente e non è ancora stato completato');
            }
            throw err;
        }
    }

    // Modifica delle date. Solo per assegnazioni ancora in corso (stato 'assegnato', anche se scadute:
    // il referente può spostare la scadenza). null se non esiste.
    async update(id: string, data: ModificaAssegnazione): Promise<AssegnazioneDocument | null> {
        const assegnazione = await AssegnazioneModel.findById(id);
        if (!assegnazione) {
            return null;
        }
        if (assegnazione.stato !== 'assegnato') {
            throw new BusinessRuleError(`Un'assegnazione ${assegnazione.stato} non può essere modificata`);
        }

        const { dataAssegnazione, dataScadenza } =
            this.checkDate(data.dataAssegnazione ?? assegnazione.dataAssegnazione, data.dataScadenza);
        assegnazione.dataAssegnazione = dataAssegnazione;
        assegnazione.dataScadenza = dataScadenza;

        await assegnazione.save();
        return assegnazione.populate(['corso', 'dipendente']);
    }

    // Il dipendente segna come completata una SUA assegnazione. Il filtro su `dipendente` fa sì che
    // l'assegnazione di un altro sia "inesistente" (null -> 404). Si può completare anche dopo la scadenza.
    async complete(id: string, dipendenteId: string): Promise<AssegnazioneDocument | null> {
        const assegnazione = await AssegnazioneModel.findOne({ _id: id, dipendente: dipendenteId });
        if (!assegnazione) {
            return null;
        }
        if (assegnazione.stato === 'completato') {
            throw new BusinessRuleError('Il corso è già stato segnato come completato');
        }
        if (assegnazione.stato === 'annullato') {
            throw new BusinessRuleError("L'assegnazione è stata annullata: il corso non può essere completato");
        }

        assegnazione.stato = 'completato';
        assegnazione.dataCompletamento = new Date();
        await assegnazione.save();
        return assegnazione.populate(['corso', 'dipendente']);
    }

    // Annullamento (cancellazione logica: l'assegnazione resta nel DB con stato 'annullato').
    async annulla(id: string): Promise<AssegnazioneDocument | null> {
        const assegnazione = await AssegnazioneModel.findById(id);
        if (!assegnazione) {
            return null;
        }
        if (assegnazione.stato === 'completato') {
            throw new BusinessRuleError('Un corso già completato non può essere annullato');
        }
        if (assegnazione.stato === 'annullato') {
            throw new BusinessRuleError("L'assegnazione è già stata annullata");
        }

        assegnazione.stato = 'annullato';
        await assegnazione.save();
        return assegnazione.populate(['corso', 'dipendente']);
    }

    // Regole sulle date (create e update):
    //  - la data di assegnazione non può essere futura (altrimenti si potrebbe "completare prima di essere assegnati")
    //  - la scadenza vale fino a fine giornata e non può essere precedente alla data di assegnazione
    private checkDate(dataAssegnazione: Date, dataScadenza: Date) {
        if (dataAssegnazione > new Date()) {
            throw new BusinessRuleError('La data di assegnazione non può essere nel futuro');
        }
        const scadenza = endOfDayUtc(dataScadenza);
        if (scadenza < dataAssegnazione) {
            throw new BusinessRuleError('La data di scadenza non può essere precedente alla data di assegnazione');
        }
        return { dataAssegnazione, dataScadenza: scadenza };
    }
}

export default new AssegnazioneService();
