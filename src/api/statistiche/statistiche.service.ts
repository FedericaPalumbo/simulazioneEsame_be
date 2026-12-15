import { PipelineStage, Types } from 'mongoose';
import { BusinessRuleError } from '../../errors/business-rule.error';
import { categoriaFilter } from '../../lib/categoria-filter';
import { startOfMonthUtc, startOfNextMonthUtc } from '../../lib/date-utils';
import { AssegnazioneModel } from '../assegnazione/assegnazione.model';
import { QueryStatisticheDto } from './statistiche.dto';
import { StatisticaAcademy } from './statistiche.entity';

export class StatisticheService {

    // Riepilogo per mese e categoria.
    // - il mese è quello della DATA DI ASSEGNAZIONE: i completamenti sono "quanti di quelli assegnati
    //   quel mese sono stati completati", quindi la percentuale non supera mai il 100%
    // - le assegnazioni annullate non contano (né come assegnate né come completate)
    async academy(filters: QueryStatisticheDto): Promise<StatisticaAcademy[]> {
        const { mese, meseDal, meseAl, categoria, dipendente } = filters;

        const match: Record<string, any> = { stato: { $ne: 'annullato' } };

        // periodo: [da, a) sulla data di assegnazione
        let da: Date | undefined;
        let a: Date | undefined;
        if (mese !== undefined) {
            da = startOfMonthUtc(mese);
            a = startOfNextMonthUtc(mese);
        } else {
            if (meseDal !== undefined && meseAl !== undefined && meseDal > meseAl) {
                throw new BusinessRuleError('meseDal non può essere successivo a meseAl');   // "AAAA-MM" si confronta come testo
            }
            if (meseDal !== undefined) da = startOfMonthUtc(meseDal);
            if (meseAl !== undefined) a = startOfNextMonthUtc(meseAl);
        }
        if (da || a) {
            match.dataAssegnazione = {
                ...(da && { $gte: da }),
                ...(a && { $lt: a })
            };
        }

        // in aggregate mongoose NON converte gli id: serve l'ObjectId vero
        if (dipendente !== undefined) {
            match.dipendente = new Types.ObjectId(dipendente);
        }

        const pipeline: PipelineStage[] = [
            { $match: match },
            // la categoria sta nel corso: si unisce la collection 'corsi'
            { $lookup: { from: 'corsi', localField: 'corso', foreignField: '_id', as: 'corso' } },
            { $unwind: '$corso' }
        ];
        if (categoria !== undefined) {
            pipeline.push({ $match: { 'corso.categoria': categoriaFilter(categoria) } });
        }
        pipeline.push(
            {
                $group: {
                    _id: {
                        mese: { $dateToString: { format: '%Y-%m', date: '$dataAssegnazione', timezone: 'UTC' } },
                        categoria: '$corso.categoria'
                    },
                    numeroAssegnazioni: { $sum: 1 },
                    numeroCompletamenti: { $sum: { $cond: [{ $eq: ['$stato', 'completato'] }, 1, 0] } }
                }
            },
            {
                $project: {
                    _id: 0,
                    mese: '$_id.mese',
                    categoria: '$_id.categoria',
                    numeroAssegnazioni: 1,
                    numeroCompletamenti: 1,
                    // dopo $group numeroAssegnazioni è sempre >= 1: nessuna divisione per zero
                    percentualeCompletamento: {
                        $round: [{ $multiply: [{ $divide: ['$numeroCompletamenti', '$numeroAssegnazioni'] }, 100] }, 1]
                    }
                }
            },
            { $sort: { mese: 1, categoria: 1 } }
        );

        return AssegnazioneModel.aggregate<StatisticaAcademy>(pipeline);
    }
}

export default new StatisticheService();
