// User Service - Main Entry Point

import express, { Express } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import { config, validateConfig } from './config/environment';
import { requestLogger, errorHandler, notFoundHandler } from './middleware/error.middleware';
import { initAuth } from './controllers/auth.controller';
import userRoutes from './routes/index';

// Load environment variables
dotenv.config();
validateConfig();

const app: Express = express();

// ===== Middleware =====
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);

// ===== Health Check =====
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'healthy', service: 'User Service', timestamp: new Date().toISOString() });
});

// ===== Routes =====
app.use('/api/auth', userRoutes);
app.use(userRoutes);

// ===== Error Handling =====
app.use(notFoundHandler);
app.use(errorHandler);

// ===== Initialization & Startup =====
const startServer = async () => {
    try {
        // Initialize authentication service
        await initAuth();

        app.listen(config.port, () => {
            console.log(`✅ User Service running on port ${config.port}`);
            console.log(`   Health check: http://localhost:${config.port}/health`);
        });
    } catch (error) {
        console.error('❌ Failed to start User Service:', error);
        process.exit(1);
    }
};

startServer();

export default app;
