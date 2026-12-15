import { NextFunction, Request, Response } from 'express';
import { TypedRequest } from '../../lib/typed-request.interface';
import { IdParams } from '../../lib/id-params';
import { NotFoundError } from '../../errors/not-found.error';
import corsoSrv from './corso.service';
import { CreateCorsoDto, QueryCorsoDto, UpdateCorsoDto } from './corso.dto';

// GET /corsi?categoria=&attivo=   (solo referenti: lo garantisce isReferente nel router)
export const list = async (req: TypedRequest<unknown, QueryCorsoDto>, res: Response, next: NextFunction) => {
    try {
        res.json(await corsoSrv.find(req.query));
    } catch (err) {
        next(err);
    }
}

// GET /corsi/categorie -> ["Compliance", "Informatica", ...]
export const categorie = async (req: Request, res: Response, next: NextFunction) => {
    try {
        res.json(await corsoSrv.categorie());
    } catch (err) {
        next(err);
    }
}

// GET /corsi/:id -> 404 se non esiste
export const detail = async (req: TypedRequest<unknown, unknown, IdParams>, res: Response, next: NextFunction) => {
    try {
        const corso = await corsoSrv.getById(req.params.id);
        if (!corso) {
            throw new NotFoundError('Corso non trovato');
        }
        res.json(corso);
    } catch (err) {
        next(err);
    }
}

// POST /corsi -> 201. createdBy = referente loggato (informativo)
export const add = async (req: TypedRequest<CreateCorsoDto>, res: Response, next: NextFunction) => {
    try {
        const result = await corsoSrv.add(req.body, req.user!.id);
        res.status(201);
        res.json(result);
    } catch (err) {
        next(err);
    }
}

// PUT /corsi/:id -> 404 se non esiste
export const update = async (req: TypedRequest<UpdateCorsoDto, unknown, IdParams>, res: Response, next: NextFunction) => {
    try {
        const result = await corsoSrv.update(req.params.id, req.body);
        if (!result) {
            throw new NotFoundError('Corso non trovato');
        }
        res.json(result);
    } catch (err) {
        next(err);
    }
}

// PUT /corsi/:id/disattiva -> 404 se non esiste
export const disattiva = async (req: TypedRequest<unknown, unknown, IdParams>, res: Response, next: NextFunction) => {
    try {
        const result = await corsoSrv.disattiva(req.params.id);
        if (!result) {
            throw new NotFoundError('Corso non trovato');
        }
        res.json(result);
    } catch (err) {
        next(err);
    }
}

// DELETE /corsi/:id -> 204 · 404 se non esiste · 400 se ha assegnazioni collegate (BusinessRuleError)
export const remove = async (req: TypedRequest<unknown, unknown, IdParams>, res: Response, next: NextFunction) => {
    try {
        const deleted = await corsoSrv.remove(req.params.id);
        if (!deleted) {
            throw new NotFoundError('Corso non trovato');
        }
        res.status(204).end();
    } catch (err) {
        next(err);
    }
}
