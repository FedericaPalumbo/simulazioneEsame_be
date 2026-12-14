import passport from "passport";

// Protegge le route con il token JWT (header Authorization: Bearer <token>)
export const isAuthenticated = passport.authenticate('jwt', { session: false });
