// Controllo del ruolo a monte. Va messo DOPO isAuthenticated (usa req.user).
// Ruoli "vietati" -> middleware qui. Comportamenti diversi per ruolo -> logica nel controller.
// Nel progetto di riferimento lo yaml voleva 404 (non 403) per il ruolo sbagliato:
// se le specifiche dicono 403, sostituire NotFoundError con un ForbiddenError.
import { NextFunction, Response } from "express";
import { TypedRequest } from "../typed-request.interface";
import { UserRole } from "../../api/user/user.entity";
import { NotFoundError } from "../../errors/not-found.error";

// req è TypedRequest<any, any, any> per non bloccare il tipo dei params nei controller
export const hasRole = (role: UserRole, message: string) => {
    return (req: TypedRequest<any, any, any>, res: Response, next: NextFunction) => {
        if (req.user!.role !== role) {
            next(new NotFoundError(message));
        } else {
            next();
        }
    }
}

// TODO: adattare ai ruoli della simulazione (vedi USER_ROLES in user.entity.ts)
export const isTeacher = hasRole('teacher', "L'utente non è un docente");
export const isStudent = hasRole('student', "L'utente non è uno studente");
