import { NextFunction, Request, Response } from 'express';
import { Error as MongooseError } from 'mongoose';

// Rete di sicurezza: se un vincolo dello schema mongoose (required, min, validate...) scatta
// al salvataggio, o arriva un id non valido, si risponde 400 invece di un 500.
// I controlli "normali" li fanno comunque i DTO (class-validator) e i service.
export const mongooseErrorHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
    if (err instanceof MongooseError.ValidationError) {
        res.status(400);
        res.json({
            error: 'ValidationError',
            message: Object.values(err.errors).map(e => e.message).join(', ')
        });
    } else if (err instanceof MongooseError.CastError) {
        res.status(400);
        res.json({
            error: 'ValidationError',
            message: `Valore non valido per il campo ${err.path}`
        });
    } else {
        next(err);
    }
}
