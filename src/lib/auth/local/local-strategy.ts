// Il client invia { email, password }: l'email è lo username delle credenziali.
// Cerca l'identità per credentials.username, confronta la password con bcrypt.compare
// e restituisce l'utente. Il populate('user') lo fa il pre('findOne') di user-identity.model.ts.
// Messaggio unico per username/password errati: non si rivela quale dei due è sbagliato.
import passport from "passport";
import { Strategy as LocalStrategy } from 'passport-local';
import { UserIdentityModel } from "./user-identity.model";
import * as bcrypt from 'bcrypt';

passport.use('local', new LocalStrategy(
    {
        usernameField: 'email',
        passwordField: 'password'
    },
    async function (username, password, done) {
        try {
            const identity = await UserIdentityModel.findOne({ 'credentials.username': username });
            if (!identity) {
                return done(null, false, { message: 'Email o password non corretti' });
            }

            const match = await bcrypt.compare(password, identity.credentials.hashedPassword);
            if (!match) {
                return done(null, false, { message: 'Email o password non corretti' });
            }

            const user = identity.toObject().user;
            done(null, user);
        } catch (err) {
            done(err);
        }
    })
);
