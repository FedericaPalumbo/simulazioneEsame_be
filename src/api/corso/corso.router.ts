import { Router } from "express";
import { validate } from "../../lib/validation-middleware";
import { isAuthenticated } from "../../lib/auth/authenticated.middleware";
import { isReferente } from "../../lib/auth/role.middleware";
import { IdParams } from "../../lib/id-params";
import { CreateCorsoDto, QueryCorsoDto, UpdateCorsoDto } from "./corso.dto";
import { add, categorie, detail, disattiva, list, remove, update } from "./corso.controller";

const router = Router();

router.use(isAuthenticated);
// Catalogo corsi: gestione e consultazione riservate ai referenti Academy.
// Il dipendente vede i dati dei corsi solo dentro le proprie assegnazioni (/assegnazioni-corsi).
// isReferente PRIMA di validate: a un dipendente si risponde 403 a prescindere dal body.
router.use(isReferente);

// '/categorie' PRIMA di '/:id', altrimenti "categorie" verrebbe letto come id
router.get('/categorie', categorie);
router.get('/', validate(QueryCorsoDto, 'query'), list);
router.get('/:id', validate(IdParams, 'params'), detail);
router.post('/', validate(CreateCorsoDto, 'body'), add);
// '/:id/disattiva' ha un segmento in più rispetto a '/:id': nessun conflitto
router.put('/:id/disattiva', validate(IdParams, 'params'), disattiva);
router.put('/:id', validate(IdParams, 'params'), validate(UpdateCorsoDto, 'body'), update);
router.delete('/:id', validate(IdParams, 'params'), remove);

export default router;
