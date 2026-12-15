// Una riga del riepilogo: un mese + una categoria
export type StatisticaAcademy = {
    mese: string;                       // "2026-05" (mese della data di assegnazione)
    categoria: string;
    numeroAssegnazioni: number;         // assegnazioni del mese (escluse quelle annullate)
    numeroCompletamenti: number;        // di queste, quante completate
    percentualeCompletamento: number;   // completamenti / assegnazioni * 100, 1 decimale
}
