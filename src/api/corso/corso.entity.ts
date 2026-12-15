import { Types } from "mongoose";
import { User } from "../user/user.entity";

// Tabella CorsoAcademy: catalogo dei corsi interni.
export type Corso = {
    id: string;
    titolo: string;
    descrizione: string;
    categoria: string;
    durataOre: number;
    obbligatorio: boolean;
    attivo: boolean;          // false = corso ritirato dal catalogo (non assegnabile, ma lo storico resta)
    createdBy: Types.ObjectId | User; // referente che l'ha creato (solo informativo: tutti i referenti possono modificarlo)
    createdAt: Date;
    updatedAt: Date;
}
