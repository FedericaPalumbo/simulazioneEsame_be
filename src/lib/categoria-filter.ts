import { escapeRegExp } from 'lodash';

// Filtro sulla categoria: uguaglianza esatta ma senza distinguere maiuscole/minuscole
// (?categoria=sicurezza trova "Sicurezza"). escapeRegExp: il testo del client non è una regex.
export const categoriaFilter = (categoria: string) => ({
    $regex: `^${escapeRegExp(categoria)}$`,
    $options: 'i'
});
