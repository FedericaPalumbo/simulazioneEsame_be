import { Transform } from "class-transformer";
import { IsBoolean, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString } from "class-validator";
import { emptyToUndefined, toBoolean, trim } from "../../lib/dto-transforms";

// Body di POST /corsi e PUT /corsi/:id.
// Campi che NON arrivano dal client: id, createdBy (utente loggato), createdAt, updatedAt.
export class CreateCorsoDto {
    @Transform(trim)
    @IsString({ message: 'Il titolo è obbligatorio' })
    @IsNotEmpty({ message: 'Il titolo è obbligatorio' })
    titolo: string;

    @IsOptional()
    @IsString({ message: 'La descrizione deve essere un testo' })
    descrizione?: string;

    @Transform(trim)
    @IsString({ message: 'La categoria è obbligatoria' })
    @IsNotEmpty({ message: 'La categoria è obbligatoria' })
    categoria: string;

    @IsNumber({}, { message: 'La durata prevista (in ore) deve essere un numero' })
    @IsPositive({ message: 'La durata prevista deve essere maggiore di zero' })
    durataOre: number;

    @IsOptional()
    @IsBoolean({ message: 'obbligatorio deve essere true o false' })
    obbligatorio?: boolean;

    // se omesso: nuovo corso = attivo; in modifica resta invariato
    @IsOptional()
    @IsBoolean({ message: 'attivo deve essere true o false' })
    attivo?: boolean;
}

// PUT: stessi campi e stesse regole della creazione
export class UpdateCorsoDto extends CreateCorsoDto { }

// GET /corsi?categoria=Sicurezza&attivo=true   (filtri facoltativi)
export class QueryCorsoDto {
    @Transform(emptyToUndefined)
    @IsOptional()
    @IsString()
    categoria?: string;

    @Transform(toBoolean)
    @IsOptional()
    @IsBoolean({ message: 'attivo deve essere true o false' })
    attivo?: boolean;
}
