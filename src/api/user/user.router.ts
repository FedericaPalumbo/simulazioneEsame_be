import { Router } from "express";
import { list, me } from "./user.controller";
import { validate } from "../../lib/validation-middleware";
import { QueryUserDto } from "./user.dto";
import { isAuthenticated } from "../../lib/auth/authenticated.middleware";

const router = Router();

router.use(isAuthenticated);
// '/me' PRIMA di '/:id' (se verrà aggiunto), altrimenti 'me' verrebbe letto come id
router.get('/me', me);
router.get('/', validate(QueryUserDto, 'query'), list);

export default router;
