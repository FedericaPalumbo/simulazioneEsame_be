// Trasformazioni riusabili per i DTO (si usano con @Transform di class-transformer).
// Le query string arrivano sempre come stringhe: qui si normalizzano PRIMA della validazione.

// "  Sicurezza " -> "Sicurezza"
export const trim = ({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value;

// "" -> undefined: un filtro vuoto inviato dal front (?stato=) è come un filtro assente
export const emptyToUndefined = ({ value }: { value: unknown }) => {
    const v = typeof value === 'string' ? value.trim() : value;
    return v === '' ? undefined : v;
};

// "true" / "false" (query string) -> boolean; "" -> undefined; qualsiasi altro valore resta com'è
// e viene bocciato da @IsBoolean
export const toBoolean = ({ value }: { value: unknown }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value === '' ? undefined : value;
};
