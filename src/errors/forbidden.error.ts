import { NextFunction, Request, Response } from 'express';

// Utente autenticato ma non autorizzato a fare l'operazione (es. un dipendente che chiama
// un'api riservata ai referenti Academy) -> 403
export class ForbiddenError extends Error {
    constructor(message: string = 'Operazione non consentita per il tuo ruolo') {
        super();
        this.message = message;
        this.name = 'Forbidden';
    }
};

export const forbiddenHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
    if (err instanceof ForbiddenError) {
        res.status(403);
        res.json({
            error: err.name,
            message: err.message
        });
    } else {
        next(err);
    }
}
