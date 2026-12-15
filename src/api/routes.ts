import { Router } from "express";
import authRouter from './auth/auth.router';
import userRouter from './user/user.router';
import corsoRouter from './corso/corso.router';
import assegnazioneRouter from './assegnazione/assegnazione.router';
import statisticheRouter from './statistiche/statistiche.router';

const router = Router();

router.use('/corsi', corsoRouter);
router.use('/assegnazioni-corsi', assegnazioneRouter);
router.use('/statistiche', statisticheRouter);

// ORDINE IMPORTANTE: authRouter PRIMA di userRouter. userRouter fa router.use(isAuthenticated)
// su tutto ciò che entra in /utenti: se fosse montato per primo anche /utenti/login chiederebbe il token.
router.use('/utenti', authRouter);  // /utenti/register, /utenti/login, /utenti/logout
router.use('/utenti', userRouter);  // /utenti/me, /utenti

export default router;
