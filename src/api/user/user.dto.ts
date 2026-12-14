// Il DTO valida ciò che arriva dal client (query, body o params).
// Usato in tre punti: validate(QueryUserDto, 'query') nel router,
// TypedRequest<unknown, QueryUserDto> nel controller, find(filters: QueryUserDto) nel service.
import { IsIn } from "class-validator";
import { USER_ROLES, UserRole } from "./user.entity";

// GET /users?type=student|teacher
// Se le specifiche dicono che il filtro è facoltativo aggiungere @IsOptional() e `type?: UserRole`.
export class QueryUserDto {
    @IsIn(USER_ROLES)
    type: UserRole;
}
