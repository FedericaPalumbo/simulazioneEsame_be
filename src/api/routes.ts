import { Router } from "express";
import authRouter from './auth/auth.router';
import userRouter from './user/user.router';
// TODO: importare qui i router dei nuovi moduli (es. classroom, product, ...)

const router = Router();
// router.use('/nuova-risorsa', nuovaRisorsaRouter);
router.use('/users', userRouter);
router.use(authRouter); // /register e /login (senza prefisso)

export default router;
