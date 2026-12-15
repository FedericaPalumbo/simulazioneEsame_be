import { HydratedDocument, model, Schema } from "mongoose";
import { Assegnazione, ASSEGNAZIONE_STATI } from "./assegnazione.entity";

const assegnazioneSchema = new Schema<Assegnazione>({
    corso: { type: Schema.Types.ObjectId, ref: 'Corso', required: true },
    dipendente: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    dataAssegnazione: { type: Date, required: true, default: () => new Date() },
    dataScadenza: {
        type: Date,
        required: true,
        validate: {
            validator: function (this: any, value: Date) {
                return value >= this.dataAssegnazione;
            },
            message: 'La data di scadenza non può essere precedente alla data di assegnazione'
        }
    },
    stato: { type: String, enum: ASSEGNAZIONE_STATI, default: 'assegnato', required: true },
    dataCompletamento: {
        type: Date,
        // obbligatoria solo quando il corso è completato
        required: function (this: any) { return this.stato === 'completato'; },
        validate: {
            validator: function (this: any, value?: Date) {
                return !value || value >= this.dataAssegnazione;
            },
            message: 'La data di completamento non può essere precedente alla data di assegnazione'
        }
    }
});

// true se è ancora da completare e la scadenza è passata
assegnazioneSchema.virtual('scaduta').get(function () {
    return this.stato === 'assegnato' && this.dataScadenza < new Date();
});

// Lo stesso corso non può essere assegnato due volte, allo stesso dipendente, finché la prima assegnazione è attiva.
// (se è completata o annullata si può riassegnare)
assegnazioneSchema.index(
    { corso: 1, dipendente: 1 },
    { unique: true, partialFilterExpression: { stato: 'assegnato' } }
);
// per "i miei corsi filtrati per stato" e per le scadenze
assegnazioneSchema.index({ dipendente: 1, stato: 1, dataScadenza: 1 });

// Nel JSON `stato` è lo stato "effettivo" (assegnato | completato | scaduto | annullato):
// se è da completare e la scadenza è passata si legge 'scaduto'. Nel DB resta 'assegnato'.
assegnazioneSchema.set('toJSON', {
    virtuals: true,
    transform: (_, ret: any) => {
        delete ret._id;
        delete ret.__v;
        if (ret.scaduta) {
            ret.stato = 'scaduto';
        }
        return ret;
    }
});

assegnazioneSchema.set('toObject', {
    virtuals: true,
    transform: (_, ret: any) => {
        delete ret._id;
        delete ret.__v;
        return ret;
    }
});

export type AssegnazioneDocument = HydratedDocument<Assegnazione>;

export const AssegnazioneModel = model<Assegnazione>('Assegnazione', assegnazioneSchema, 'assegnazioni');
