import { NextFunction, Request, Response } from "express";
import { TypedRequest } from "../../lib/typed-request.interface";
import { RegisterDto } from "./auth.dto";
import userSrv from '../user/user.service';
import { omit, pick } from 'lodash';
import { UserExistsError } from "../../errors/user-exists.error";
import { WrongCredentialsError } from "../../errors/wrong-credentials.error";
import passport from "passport";
import * as jwt from 'jsonwebtoken';
import { JWT_EXPIRES_IN, JWT_SECRET } from "../../config";

// POST /register -> 201 con l'utente creato, 400 se lo username esiste già
export const register = async (
    req: TypedRequest<RegisterDto>,
    res: Response,
    next: NextFunction) => {
    try {
        const userData = omit(req.body, 'username', 'password');
        const credentials = pick(req.body, 'username', 'password');

        const newUser = await userSrv.add(userData, credentials);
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

// POST /login -> 200 { user, token }, 400 se le credenziali sono sbagliate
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

                // genero il token (nel payload c'è user.id, usato da jwt-strategy)
                const token = jwt.sign(user, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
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
