// AI Service - Configuration

export const config = {
    port: process.env.AI_SERVICE_PORT || 3006,
    nodeEnv: process.env.NODE_ENV || 'development',
    jwtSecret: process.env.JWT_SECRET || 'your-secret-key',
    geminiApiKey: process.env.GEMINI_API_KEY || '',
    logLevel: process.env.LOG_LEVEL || 'info',
};

export const validateConfig = () => {
    if (!config.jwtSecret || config.jwtSecret === 'your-secret-key') {
        console.warn('⚠️  JWT_SECRET is not set!');
    }
    if (!config.geminiApiKey) {
        console.warn('⚠️  GEMINI_API_KEY is not set! AI features will not work.');
    }
};
