import { NextFunction, Response } from 'express';
import { TypedRequest } from '../../lib/typed-request.interface';
import { IdParams } from '../../lib/id-params';
import { NotFoundError } from '../../errors/not-found.error';
import assegnazioneSrv from './assegnazione.service';
import { CreateAssegnazioneDto, QueryAssegnazioneDto, UpdateAssegnazioneDto } from './assegnazione.dto';

const toDate = (value?: string) => value !== undefined ? new Date(value) : undefined;

// GET /assegnazioni-corsi?stato=&categoria=&corso=&dipendente=&scadenzaDal=&scadenzaAl=
// Il comportamento cambia con il ruolo (controllo nel controller, come in classroom.controller del riferimento):
// DIPENDENTE: solo le proprie assegnazioni (il filtro `dipendente` della query viene ignorato).
// REFERENTE: tutte, filtrabili anche per dipendente.
export const list = async (req: TypedRequest<unknown, QueryAssegnazioneDto>, res: Response, next: NextFunction) => {
    try {
        const user = req.user!;
        const dipendenteId = user.role === 'dipendente' ? user.id : req.query.dipendente;

        res.json(await assegnazioneSrv.find(req.query, dipendenteId));
    } catch (err) {
        next(err);
    }
}

// GET /assegnazioni-corsi/:id
// 404 (e non 403) se l'assegnazione esiste ma è di un altro dipendente: non si rivela che esiste.
export const detail = async (req: TypedRequest<unknown, unknown, IdParams>, res: Response, next: NextFunction) => {
    try {
        const user = req.user!;
        const dipendenteId = user.role === 'dipendente' ? user.id : undefined;

        const result = await assegnazioneSrv.getById(req.params.id, dipendenteId);
        if (!result) {
            throw new NotFoundError('Assegnazione non trovata');
        }
        res.json(result);
    } catch (err) {
        next(err);
    }
}

// POST /assegnazioni-corsi -> 201. Solo referenti (isReferente nel router).
export const add = async (req: TypedRequest<CreateAssegnazioneDto>, res: Response, next: NextFunction) => {
    try {
        const { corso, dipendente, dataAssegnazione, dataScadenza } = req.body;

        const result = await assegnazioneSrv.add({
            corso,
            dipendente,
            dataAssegnazione: toDate(dataAssegnazione),
            dataScadenza: new Date(dataScadenza)
        });
        res.status(201);
        res.json(result);
    } catch (err) {
        next(err);
    }
}

// PUT /assegnazioni-corsi/:id (modifica delle date). Solo referenti.
export const update = async (req: TypedRequest<UpdateAssegnazioneDto, unknown, IdParams>, res: Response, next: NextFunction) => {
    try {
        const { dataAssegnazione, dataScadenza } = req.body;

        const result = await assegnazioneSrv.update(req.params.id, {
            dataAssegnazione: toDate(dataAssegnazione),
            dataScadenza: new Date(dataScadenza)
        });
        if (!result) {
            throw new NotFoundError('Assegnazione non trovata');
        }
        res.json(result);
    } catch (err) {
        next(err);
    }
}

// PUT /assegnazioni-corsi/:id/completa. Solo dipendenti (isDipendente nel router) e solo sulle proprie
// assegnazioni: il service filtra per dipendente, quindi quelle degli altri danno 404.
export const complete = async (req: TypedRequest<unknown, unknown, IdParams>, res: Response, next: NextFunction) => {
    try {
        const result = await assegnazioneSrv.complete(req.params.id, req.user!.id);
        if (!result) {
            throw new NotFoundError('Assegnazione non trovata');
        }
        res.json(result);
    } catch (err) {
        next(err);
    }
}

// PUT /assegnazioni-corsi/:id/annulla -> 200 con l'assegnazione annullata. Solo referenti.
export const annulla = async (req: TypedRequest<unknown, unknown, IdParams>, res: Response, next: NextFunction) => {
    try {
        const result = await assegnazioneSrv.annulla(req.params.id);
        if (!result) {
            throw new NotFoundError('Assegnazione non trovata');
        }
        res.json(result);
    } catch (err) {
        next(err);
    }
}

// DELETE /assegnazioni-corsi/:id -> 204. Stessa operazione di /annulla (cancellazione logica,
// così lo storico e le statistiche restano coerenti). Solo referenti.
export const remove = async (req: TypedRequest<unknown, unknown, IdParams>, res: Response, next: NextFunction) => {
    try {
        const result = await assegnazioneSrv.annulla(req.params.id);
        if (!result) {
            throw new NotFoundError('Assegnazione non trovata');
        }
        res.status(204).end();
    } catch (err) {
        next(err);
    }
}
