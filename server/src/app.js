import express from 'express';
import subscriptions from './routes/subscriptions.js';
import { notFound, errorHandler } from './middleware/errors.js';

const app = express();
app.use(express.json({ limit: '10kb' }));
app.use('/api/subscriptions', subscriptions);
app.use(notFound);
app.use(errorHandler);
export default app;
