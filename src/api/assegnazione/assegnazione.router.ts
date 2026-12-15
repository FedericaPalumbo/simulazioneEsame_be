import { Router } from "express";
import { validate } from "../../lib/validation-middleware";
import { isAuthenticated } from "../../lib/auth/authenticated.middleware";
import { isDipendente, isReferente } from "../../lib/auth/role.middleware";
import { IdParams } from "../../lib/id-params";
import { CreateAssegnazioneDto, QueryAssegnazioneDto, UpdateAssegnazioneDto } from "./assegnazione.dto";
import { add, annulla, complete, detail, list, remove, update } from "./assegnazione.controller";

const router = Router();

router.use(isAuthenticated);

// Lettura: aperta a entrambi i ruoli, il controller restringe i dipendenti ai propri dati
router.get('/', validate(QueryAssegnazioneDto, 'query'), list);
router.get('/:id', validate(IdParams, 'params'), detail);

// Scrittura: ruolo controllato PRIMA di validate (a chi non può farla si risponde 403 a prescindere dal body)
router.post('/', isReferente, validate(CreateAssegnazioneDto, 'body'), add);
router.put('/:id/completa', isDipendente, validate(IdParams, 'params'), complete);
router.put('/:id/annulla', isReferente, validate(IdParams, 'params'), annulla);
router.put('/:id', isReferente, validate(IdParams, 'params'), validate(UpdateAssegnazioneDto, 'body'), update);
router.delete('/:id', isReferente, validate(IdParams, 'params'), remove);

export default router;
