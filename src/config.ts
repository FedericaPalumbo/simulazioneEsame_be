// Costanti di configurazione in un unico punto (nel progetto di riferimento
// 'my_jwt_secret' era scritto sia in jwt-strategy che in auth.controller).
export const PORT = Number(process.env.PORT) || 3000;
export const MONGO_URI = process.env.MONGO_URI ?? (() => { throw new Error('MONGO_URI non impostata (vedi .env)'); })();
export const JWT_SECRET = process.env.JWT_SECRET || 'my_jwt_secret';
export const JWT_EXPIRES_IN = '7 days';
