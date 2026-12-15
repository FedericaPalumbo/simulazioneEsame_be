import { HydratedDocument, model, Schema } from "mongoose";
import { Corso } from "./corso.entity";

const corsoSchema = new Schema<Corso>({
    titolo: { type: String, required: true, trim: true },
    descrizione: { type: String, default: '', trim: true },
    categoria: { type: String, required: true, trim: true, index: true },
    // la traccia chiede solo "maggiore di zero" (sono ammesse anche durate frazionarie, es. 1.5 ore)
    durataOre: {
        type: Number,
        required: true,
        validate: {
            validator: (value: number) => value > 0,
            message: 'La durata prevista deve essere maggiore di zero'
        }
    },
    obbligatorio: { type: Boolean, default: false },
    attivo: { type: Boolean, default: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });   // createdAt / updatedAt gestiti da mongoose

corsoSchema.set('toJSON', {
    virtuals: true,
    transform: (_, ret: any) => {
        delete ret._id;
        delete ret.__v;
        return ret;
    }
});

corsoSchema.set('toObject', {
    virtuals: true,
    transform: (_, ret: any) => {
        delete ret._id;
        delete ret.__v;
        return ret;
    }
});

export type CorsoDocument = HydratedDocument<Corso>;

// terzo parametro = nome della collection (senza, mongoose la chiamerebbe "corsos")
export const CorsoModel = model<Corso>('Corso', corsoSchema, 'corsi');
