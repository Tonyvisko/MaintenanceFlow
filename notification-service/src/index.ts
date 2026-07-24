// Notification Service - Entry Point

import express, { Express } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import { config, validateConfig } from './config/environment';
import { requestLogger, errorHandler, notFoundHandler } from './middleware/error.middleware';
import notificationRoutes from './routes/index';
import { RabbitMqConsumer } from './utils/rabbitmq';

dotenv.config();
validateConfig();

const app: Express = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);

app.get('/health', (req, res) => {
    res.status(200).json({ status: 'healthy', service: 'Notification Service', timestamp: new Date().toISOString() });
});

app.use('/api/notifications', notificationRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(config.port, async () => {
    console.log(`✅ Notification Service running on port ${config.port}`);
    await RabbitMqConsumer.connect();
});

export default app;
