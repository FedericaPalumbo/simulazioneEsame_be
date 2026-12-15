import { Transform } from "class-transformer";
import { IsEmail, IsIn, IsNotEmpty, IsString, Matches } from "class-validator";
import { USER_ROLES, UserRole } from "../user/user.entity";

// L'email viene normalizzata (trim + minuscolo) PRIMA della validazione: così "Mario@X.it" e "mario@x.it"
// sono lo stesso utente sia in registrazione sia in login.
const normalizeEmail = ({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value;

const passwordPattern = '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9]).{8,}$';

export class RegisterDto {
    @Transform(normalizeEmail)
    @IsEmail({}, { message: "L'email è obbligatoria e deve avere un formato valido" })
    email: string;

    @IsNotEmpty({ message: 'La password non può essere vuota' })
    @Matches(new RegExp(passwordPattern), {
        message: 'La password deve contenere almeno 8 caratteri, una maiuscola, una minuscola, un numero e un carattere speciale'
    })
    password: string;

    @IsString({ message: 'Il nome è obbligatorio' })
    @IsNotEmpty({ message: 'Il nome è obbligatorio' })
    firstName: string;

    @IsString({ message: 'Il cognome è obbligatorio' })
    @IsNotEmpty({ message: 'Il cognome è obbligatorio' })
    lastName: string;

    // ruolo scelto in registrazione: dipendente | referente_academy
    @IsIn(USER_ROLES, { message: 'Il ruolo deve essere dipendente o referente_academy' })
    role: UserRole;
}

export class LoginDto {
    @Transform(normalizeEmail)
    @IsEmail({}, { message: "L'email è obbligatoria e deve avere un formato valido" })
    email: string;

    @IsString({ message: 'La password non può essere vuota' })
    @IsNotEmpty({ message: 'La password non può essere vuota' })
    password: string;
}
