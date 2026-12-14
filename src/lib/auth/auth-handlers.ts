// Importa le due strategie e dichiara Express.User estendendo il nostro User,
// così req.user ha id, role e gli altri campi tipizzati. Già importato in app.ts.
import { User as AppUser } from "../../api/user/user.entity";
import './local/local-strategy';
import './jwt/jwt-strategy';

declare global {
    namespace Express {
        interface User extends AppUser {

        }
    }
}
