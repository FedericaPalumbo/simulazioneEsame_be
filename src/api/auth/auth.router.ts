import { Router } from "express";
import { validate } from "../../lib/validation-middleware";
import { LoginDto, RegisterDto } from "./auth.dto";
import { login, logout, register } from "./auth.controller";
import { isAuthenticated } from "../../lib/auth/authenticated.middleware";

const router = Router();

router.post('/register', validate(RegisterDto, 'body'), register);
router.post('/login', validate(LoginDto, 'body'), login);
router.post('/logout', isAuthenticated, logout);

export default router;
