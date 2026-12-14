import { IsMongoId } from "class-validator";

// DTO per validare i parametri di path. Un id malformato dà 400 invece di un CastError di mongoose.
// Per le api annidate (es. /classrooms/:classroomId/assignments/:id) si estende:
//
//   export class ClassroomIdParams { @IsMongoId() classroomId: string }
//   export class AssignmentIdParams extends ClassroomIdParams { @IsMongoId() id: string }
export class IdParams {
    @IsMongoId()
    id: string;
}
