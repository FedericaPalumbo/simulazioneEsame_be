// Il DTO valida ciò che arriva dal client (query, body o params).
// Usato in tre punti: validate(QueryUserDto, 'query') nel router,
// TypedRequest<unknown, QueryUserDto> nel controller, find(filters: QueryUserDto) nel service.
import { IsIn, IsOptional } from "class-validator";
import { USER_ROLES, UserRole } from "./user.entity";

// GET /utenti?type=dipendente|referente_academy   (filtro facoltativo)
export class QueryUserDto {
    @IsOptional()
    @IsIn(USER_ROLES)
    type?: UserRole;
}
