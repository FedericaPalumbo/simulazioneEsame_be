import { User } from "../../../api/user/user.entity";

// Le credenziali stanno in una collezione separata dall'utente
export type UserIdentity = {
    id: string;
    provider: string;
    credentials: {
        username: string;
        hashedPassword: string;
    };
    user: User;
}
