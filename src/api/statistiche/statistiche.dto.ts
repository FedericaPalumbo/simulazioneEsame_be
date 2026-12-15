import { Transform } from "class-transformer";
import { IsMongoId, IsOptional, IsString, Matches } from "class-validator";
import { emptyToUndefined } from "../../lib/dto-transforms";

const MESE = /^\d{4}-(0[1-9]|1[0-2])$/;
const meseMessage = (campo: string) => `${campo} deve avere il formato AAAA-MM (es. 2026-05)`;

// GET /statistiche/academy?mese=2026-05&categoria=Sicurezza&dipendente=<id>
// Periodo: `mese` (un mese solo) OPPURE `meseDal` e/o `meseAl` (intervallo, estremi inclusi).
// Se c'è `mese` gli altri due vengono ignorati. Tutti i filtri sono facoltativi.
export class QueryStatisticheDto {
    @Transform(emptyToUndefined)
    @IsOptional()
    @Matches(MESE, { message: meseMessage('mese') })
    mese?: string;

    @Transform(emptyToUndefined)
    @IsOptional()
    @Matches(MESE, { message: meseMessage('meseDal') })
    meseDal?: string;

    @Transform(emptyToUndefined)
    @IsOptional()
    @Matches(MESE, { message: meseMessage('meseAl') })
    meseAl?: string;

    @Transform(emptyToUndefined)
    @IsOptional()
    @IsString()
    categoria?: string;

    @Transform(emptyToUndefined)
    @IsOptional()
    @IsMongoId({ message: 'dipendente non è un id valido' })
    dipendente?: string;
}
