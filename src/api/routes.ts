import { Router } from "express";
import authRouter from './auth/auth.router';
import userRouter from './user/user.router';
// TODO: importare qui i router dei nuovi moduli (corsi, assegnazioni, statistiche)

const router = Router();
// router.use('/corsi', corsiRouter);
// router.use('/assegnazioni', assegnazioniRouter);

// ORDINE IMPORTANTE: authRouter PRIMA di userRouter. userRouter fa router.use(isAuthenticated)
// su tutto ciò che entra in /utenti: se fosse montato per primo anche /utenti/login chiederebbe il token.
router.use('/utenti', authRouter);  // /utenti/register, /utenti/login, /utenti/logout
router.use('/utenti', userRouter);  // /utenti/me, /utenti

export default router;
