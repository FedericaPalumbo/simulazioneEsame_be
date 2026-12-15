import { NextFunction, Response } from 'express';
import { TypedRequest } from '../../lib/typed-request.interface';
import statisticheSrv from './statistiche.service';
import { QueryStatisticheDto } from './statistiche.dto';

// GET /statistiche/academy?mese=&meseDal=&meseAl=&categoria=&dipendente=
// Solo referenti Academy (isReferente nel router).
export const academy = async (req: TypedRequest<unknown, QueryStatisticheDto>, res: Response, next: NextFunction) => {
    try {
        res.json(await statisticheSrv.academy(req.query));
    } catch (err) {
        next(err);
    }
}
