import { Transform } from "class-transformer";
import { IsDateString, IsIn, IsMongoId, IsOptional, IsString } from "class-validator";
import { emptyToUndefined } from "../../lib/dto-transforms";
import { ASSEGNAZIONE_STATI_FILTRO, AssegnazioneStatoFiltro } from "./assegnazione.entity";

// Le date arrivano come stringhe ISO ("2026-12-31" oppure "2026-12-31T10:00:00Z") e vengono
// convertite in Date dal controller, dopo la validazione.

// Body di POST /assegnazioni-corsi.
// Campi che NON arrivano dal client: stato (nasce 'assegnato'), dataCompletamento.
export class CreateAssegnazioneDto {
    @IsMongoId({ message: 'Il corso è obbligatorio (id non valido)' })
    corso: string;

    @IsMongoId({ message: 'Il dipendente è obbligatorio (id non valido)' })
    dipendente: string;

    // se omessa vale "adesso"
    @IsOptional()
    @IsDateString({}, { message: 'La data di assegnazione non è valida' })
    dataAssegnazione?: string;

    @IsDateString({}, { message: 'La data di scadenza è obbligatoria e deve essere una data valida' })
    dataScadenza: string;
}

// Body di PUT /assegnazioni-corsi/:id: si cambiano le date. Corso e dipendente non si cambiano
// (per quello si annulla e si crea una nuova assegnazione); lo stato cambia solo con /completa e /annulla.
export class UpdateAssegnazioneDto {
    @IsOptional()
    @IsDateString({}, { message: 'La data di assegnazione non è valida' })
    dataAssegnazione?: string;

    @IsDateString({}, { message: 'La data di scadenza è obbligatoria e deve essere una data valida' })
    dataScadenza: string;
}

// GET /assegnazioni-corsi?stato=&categoria=&corso=&dipendente=&scadenzaDal=&scadenzaAl=   (tutti facoltativi)
// `dipendente` conta solo per i referenti: un dipendente vede sempre e solo le proprie assegnazioni.
export class QueryAssegnazioneDto {
    @Transform(emptyToUndefined)
    @IsOptional()
    @IsIn(ASSEGNAZIONE_STATI_FILTRO, { message: `Lo stato deve essere uno tra: ${ASSEGNAZIONE_STATI_FILTRO.join(', ')}` })
    stato?: AssegnazioneStatoFiltro;

    @Transform(emptyToUndefined)
    @IsOptional()
    @IsString()
    categoria?: string;

    @Transform(emptyToUndefined)
    @IsOptional()
    @IsMongoId({ message: 'corso non è un id valido' })
    corso?: string;

    @Transform(emptyToUndefined)
    @IsOptional()
    @IsMongoId({ message: 'dipendente non è un id valido' })
    dipendente?: string;

    // scadenza compresa tra scadenzaDal e scadenzaAl (estremi inclusi)
    @Transform(emptyToUndefined)
    @IsOptional()
    @IsDateString({}, { message: 'scadenzaDal non è una data valida' })
    scadenzaDal?: string;

    @Transform(emptyToUndefined)
    @IsOptional()
    @IsDateString({}, { message: 'scadenzaAl non è una data valida' })
    scadenzaAl?: string;
}
