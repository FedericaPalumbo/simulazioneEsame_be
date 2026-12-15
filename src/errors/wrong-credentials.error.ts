// Capita solo in fase di Login.
// Non viene lanciato dal service: la strategia 'local' di passport chiama done(null, false)
// e il controller (auth.controller -> login) lo istanzia e risponde 400.
// Messaggio unico: non si rivela se è sbagliata l'email o la password.
export class WrongCredentialsError extends Error {
    constructor() {
        super();
        this.name = 'WrongCredentials';
        this.message = 'Email o password non corretti';
    }
}
