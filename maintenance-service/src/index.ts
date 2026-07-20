// Maintenance Service - Entry Point

import express, { Express } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import { config, validateConfig } from './config/environment';
import { requestLogger, errorHandler, notFoundHandler } from './middleware/error.middleware';
import maintenanceRoutes from './routes/index';

dotenv.config();
validateConfig();

const app: Express = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);

app.get('/health', (req, res) => {
    res.status(200).json({ status: 'healthy', service: 'Maintenance Service', timestamp: new Date().toISOString() });
});

app.use('/api/maintenance', maintenanceRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(config.port, () => {
    console.log(`✅ Maintenance Service running on port ${config.port}`);
});

export default app;
