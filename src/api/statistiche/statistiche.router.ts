import { Router } from "express";
import { validate } from "../../lib/validation-middleware";
import { isAuthenticated } from "../../lib/auth/authenticated.middleware";
import { isReferente } from "../../lib/auth/role.middleware";
import { QueryStatisticheDto } from "./statistiche.dto";
import { academy } from "./statistiche.controller";

const router = Router();

router.use(isAuthenticated);
// le statistiche sono visibili solo ai referenti Academy
router.get('/academy', isReferente, validate(QueryStatisticheDto, 'query'), academy);

export default router;
