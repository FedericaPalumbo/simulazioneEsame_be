import 'dotenv/config';  
import 'reflect-metadata';
import { createServer } from 'node:http';
import app from './app';
import mongoose from 'mongoose';
import { MONGO_URI, PORT } from './config';
// Registrano i model (e quindi creano collection e indici all'avvio) anche se nessun service li usa ancora
import './api/user/user.model';
import './api/corso/corso.model';
import './api/assegnazione/assegnazione.model';
console.log('URI in uso:', MONGO_URI.replace(/:[^:@]+@/, ':***@'));
const server = createServer(app);

mongoose.set('debug', true);
mongoose.connect(MONGO_URI)
    .then(() => {
        server.listen(PORT, () => {
            console.log(`server listening on port ${PORT}`);
        });
    })
    .catch(err => {
        console.error(err);
    });
