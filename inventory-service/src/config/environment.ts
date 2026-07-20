// Inventory Service - Configuration

export const config = {
    port: process.env.INVENTORY_SERVICE_PORT || 3004,
    nodeEnv: process.env.NODE_ENV || 'development',
    jwtSecret: process.env.JWT_SECRET || 'your-secret-key',
    logLevel: process.env.LOG_LEVEL || 'info',
};

export const validateConfig = () => {
    if (!config.jwtSecret || config.jwtSecret === 'your-secret-key') {
        console.warn('⚠️  JWT_SECRET is not set!');
    }
};
