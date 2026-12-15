import { model, Schema } from "mongoose";
import { User, USER_ROLES } from "./user.entity";

const userSchema = new Schema<User>({
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    // email obbligatoria e univoca (indice unique: garanzia anche in caso di richieste concorrenti)
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    role: { type: String, enum: USER_ROLES, required: true }
});

userSchema.virtual('fullName').get(function () {
    return `${this.firstName} ${this.lastName}`;
});

// Nel JSON: niente _id e __v, sì virtual (id, fullName)
userSchema.set('toJSON', {
    virtuals: true,
    transform: (_, ret: any) => {
        delete ret._id;
        delete ret.__v;
        return ret;
    }
});

userSchema.set('toObject', {
    virtuals: true,
    transform: (_, ret: any) => {
        delete ret._id;
        delete ret.__v;
        return ret;
    }
});

export const UserModel = model<User>('User', userSchema);
