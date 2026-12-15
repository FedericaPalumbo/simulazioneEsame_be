// Controllo del ruolo a monte. Va messo DOPO isAuthenticated (usa req.user).
// Ruoli "vietati" -> middleware qui (risposta 403). Comportamenti diversi per ruolo -> logica nel controller.
import { NextFunction, Response } from "express";
import { TypedRequest } from "../typed-request.interface";
import { UserRole } from "../../api/user/user.entity";
import { ForbiddenError } from "../../errors/forbidden.error";

// req è TypedRequest<any, any, any> per non bloccare il tipo dei params nei controller
export const hasRole = (role: UserRole, message: string) => {
    return (req: TypedRequest<any, any, any>, res: Response, next: NextFunction) => {
        if (req.user!.role !== role) {
            next(new ForbiddenError(message));
        } else {
            next();
        }
    }
}

export const isReferente = hasRole('referente_academy', 'Operazione riservata ai referenti Academy');
export const isDipendente = hasRole('dipendente', 'Operazione riservata ai dipendenti');
