import { NextFunction, Request, Response } from "express";
import { TypedRequest } from "../../lib/typed-request.interface";
import { RegisterDto } from "./auth.dto";
import userSrv from '../user/user.service';
import { UserExistsError } from "../../errors/user-exists.error";
import { WrongCredentialsError } from "../../errors/wrong-credentials.error";
import passport from "passport";
import * as jwt from 'jsonwebtoken';
import { JWT_EXPIRES_IN, JWT_SECRET } from "../../config";

// POST /utenti/register -> 201 con l'utente creato, 400 se l'email esiste già
export const register = async (
    req: TypedRequest<RegisterDto>,
    res: Response,
    next: NextFunction) => {
    try {
        // Campi scelti uno a uno: eventuali campi extra inviati dal client vengono ignorati.
        // Il ruolo è già stato validato dal DTO (@IsIn(USER_ROLES)).
        const { email, password, firstName, lastName, role } = req.body;

        const newUser = await userSrv.add(
            { firstName, lastName, email, role },
            { username: email, password }   // l'email è lo username delle credenziali
        );
        res.status(201);
        res.json(newUser);

    } catch (err) {
        if (err instanceof UserExistsError) {
            res.status(400);
            res.json({
                error: err.name,
                message: err.message
            });
        } else {
            next(err);
        }
    }
}

// POST /utenti/login -> 200 { user, token }, 400 se le credenziali sono sbagliate
export const login = async (
    req: Request,
    res: Response,
    next: NextFunction) => {
    try {
        passport.authenticate('local',
            { session: false },
            (loginErr, user, info) => {

                if (loginErr) {
                    next(loginErr);
                    return;
                }

                if (!user) {
                    const err = new WrongCredentialsError();
                    res.status(400);
                    res.json({
                        error: err.name,
                        message: err.message
                    });
                    return;
                }

                // nel token solo l'id: l'utente (e il suo ruolo) viene riletto dal DB a ogni richiesta (jwt-strategy)
                const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
                res.json({
                    user,
                    token
                });
            }
        )(req, res, next);
    } catch (err) {
        next(err);
    }
}

// POST /utenti/logout (JWT) -> 204
// Il token JWT è stateless: non c'è sessione da distruggere sul server, il client elimina il token.
// L'endpoint esiste perché la traccia prevede il logout tra le api di autenticazione.
export const logout = async (req: Request, res: Response) => {
    res.status(204).end();
}
