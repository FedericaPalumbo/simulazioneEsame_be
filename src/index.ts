import 'reflect-metadata';
import { createServer } from 'node:http';
import app from './app';
import mongoose from 'mongoose';
import { MONGO_URI, PORT } from './config';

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
