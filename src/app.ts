import express from 'express';
import morgan from 'morgan';
import cors from 'cors';
import bodyParser from 'body-parser';
import apiRouter from './api/routes';
import { errorHandlers } from './errors';
// registra le strategie passport (local + jwt) e il tipo Express.User
import './lib/auth/auth-handlers';

const app = express();

app.use(cors());
app.use(morgan('tiny'));
app.use(bodyParser.json());

app.use('/api', apiRouter);

// gli error handler vanno SEMPRE dopo le route
app.use(errorHandlers);

export default app;
