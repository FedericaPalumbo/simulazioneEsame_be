// Utility sulle date, tutte in UTC (le date nel DB sono in UTC).

// 2026-12-15T10:00 -> 2026-12-15T23:59:59.999
// Una scadenza "15 dicembre" vale per tutto il giorno: il corso risulta scaduto dal 16.
export const endOfDayUtc = (d: Date): Date => {
    const r = new Date(d);
    r.setUTCHours(23, 59, 59, 999);
    return r;
};

// 2026-12-15T10:00 -> 2026-12-15T00:00
export const startOfDayUtc = (d: Date): Date => {
    const r = new Date(d);
    r.setUTCHours(0, 0, 0, 0);
    return r;
};

// "2026-05" -> primo giorno del mese (incluso)
export const startOfMonthUtc = (mese: string): Date => {
    const [anno, m] = mese.split('-').map(Number);
    return new Date(Date.UTC(anno, m - 1, 1));
};

// "2026-05" -> primo giorno del mese SUCCESSIVO (escluso): si usa con $lt
export const startOfNextMonthUtc = (mese: string): Date => {
    const [anno, m] = mese.split('-').map(Number);
    return new Date(Date.UTC(anno, m, 1));
};
