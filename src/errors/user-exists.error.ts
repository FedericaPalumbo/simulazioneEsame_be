// Capita solo in fase di Registrazione (username già usato).
// Non ha un middleware: lo lancia il service (UserService.add) e il controller
// (auth.controller -> register) lo cattura e risponde 400.
export class UserExistsError extends Error {
    constructor() {
        super();
        this.name = 'UserExists';
        this.message = 'username already in use';
    }
}
