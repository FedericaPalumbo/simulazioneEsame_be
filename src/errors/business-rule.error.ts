import { NextFunction, Request, Response } from 'express';

// Violazione di una regola funzionale della traccia (es. "un corso non attivo non può essere assegnato",
// "un corso con assegnazioni non può essere eliminato", "assegnazione già completata").
// Lo lanciano i service, l'handler risponde 400 con un messaggio leggibile dal front.
export class BusinessRuleError extends Error {
    constructor(message: string) {
        super();
        this.message = message;
        this.name = 'BusinessRule';
    }
};

export const businessRuleHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
    if (err instanceof BusinessRuleError) {
        res.status(400);
        res.json({
            error: err.name,
            message: err.message
        });
    } else {
        next(err);
    }
}
