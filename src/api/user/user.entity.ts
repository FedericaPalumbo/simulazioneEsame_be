// TODO: adattare i ruoli alla simulazione. Basta cambiare questo array:
// il tipo UserRole, l'enum di mongoose e @IsIn nei DTO si aggiornano da soli.
export const USER_ROLES = ['student', 'teacher'] as const;
export type UserRole = typeof USER_ROLES[number];

export type User = {
    id: string;
    firstName: string;
    lastName: string;
    fullName: string; // virtual
    picture: string;
    role: UserRole;
}
