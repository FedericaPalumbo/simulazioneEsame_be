// Estrae il token da Authorization: Bearer, usa payload.id per ritrovare l'utente
// con UserModel.findById e lo mette in req.user come plain object.
import passport from "passport";
import { ExtractJwt, Strategy as JwtStrategy } from "passport-jwt";
import { UserModel } from "../../../api/user/user.model";
import { JWT_SECRET } from "../../../config";

passport.use(new JwtStrategy({
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    secretOrKey: JWT_SECRET
},
    async (payload, done) => {
        try {
            const user = await UserModel.findById(payload.id);
            if (user) {
                done(null, user.toObject());
            } else {
                done(null, false, { message: 'invalid token' });
            }
        } catch (err) {
            done(err);
        }
    })
);
