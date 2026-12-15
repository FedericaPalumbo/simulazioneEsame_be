import { QueryFilter } from 'mongoose';
import { BusinessRuleError } from '../../errors/business-rule.error';
import { categoriaFilter } from '../../lib/categoria-filter';
import { AssegnazioneModel } from '../assegnazione/assegnazione.model';
import { Corso } from './corso.entity';
import { CreateCorsoDto, QueryCorsoDto, UpdateCorsoDto } from './corso.dto';
import { CorsoDocument, CorsoModel } from './corso.model';

export class CorsoService {

    // Catalogo: i referenti vedono TUTTI i corsi (non solo i propri). Filtri: categoria, attivo.
    async find(filters: QueryCorsoDto): Promise<CorsoDocument[]> {
        const { categoria, attivo } = filters;
        const query: QueryFilter<Corso> = {};

        if (categoria !== undefined) {
            query.categoria = categoriaFilter(categoria);
        }
        if (attivo !== undefined) {
            query.attivo = attivo;
        }

        return CorsoModel.find(query).sort({ categoria: 1, titolo: 1 }).populate('createdBy');
    }

    // Elenco delle categorie presenti nel catalogo (per i menu a tendina dei filtri)
    async categorie(): Promise<string[]> {
        const categorie: string[] = await CorsoModel.distinct('categoria');
        return categorie.sort((a, b) => a.localeCompare(b));
    }

    // null se non esiste: sarà il controller a lanciare NotFoundError (404)
    async getById(id: string): Promise<CorsoDocument | null> {
        const corso = await CorsoModel.findById(id).populate('createdBy');
        return corso ?? null;
    }

    async add(corso: CreateCorsoDto, referenteId: string): Promise<CorsoDocument> {
        const newCorso = await CorsoModel.create({ ...corso, createdBy: referenteId });
        return newCorso.populate('createdBy');
    }

    // Qualsiasi referente può modificare qualsiasi corso (anche creato da altri): nessun filtro su createdBy.
    // createdBy non si tocca: resta l'autore originale.
    async update(id: string, data: UpdateCorsoDto): Promise<CorsoDocument | null> {
        const corso = await CorsoModel.findById(id);
        if (!corso) {
            return null;
        }

        corso.titolo = data.titolo;
        corso.categoria = data.categoria;
        corso.durataOre = data.durataOre;
        // i campi facoltativi non inviati restano invariati
        if (data.descrizione !== undefined) corso.descrizione = data.descrizione;
        if (data.obbligatorio !== undefined) corso.obbligatorio = data.obbligatorio;
        if (data.attivo !== undefined) corso.attivo = data.attivo;

        await corso.save();
        return corso.populate('createdBy');
    }

    // Disattivazione: il corso non si può più assegnare, ma le assegnazioni già fatte restano (storico e statistiche).
    async disattiva(id: string): Promise<CorsoDocument | null> {
        const corso = await CorsoModel.findById(id);
        if (!corso) {
            return null;
        }
        corso.attivo = false;
        await corso.save();
        return corso.populate('createdBy');
    }

    // Regola: un corso con assegnazioni collegate (di qualsiasi stato) NON si elimina, si può solo disattivare.
    // Torna false se il corso non esiste.
    async remove(id: string): Promise<boolean> {
        const corso = await CorsoModel.findById(id);
        if (!corso) {
            return false;
        }

        const assegnazioni = await AssegnazioneModel.countDocuments({ corso: id });
        if (assegnazioni > 0) {
            throw new BusinessRuleError(
                `Il corso ha ${assegnazioni} assegnazion${assegnazioni === 1 ? 'e collegata' : 'i collegate'} e non può essere eliminato: puoi disattivarlo`
            );
        }

        await corso.deleteOne();
        return true;
    }
}

export default new CorsoService();
