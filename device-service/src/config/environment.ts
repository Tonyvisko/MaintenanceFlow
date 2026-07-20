// Device Service - Configuration

export const config = {
    port: process.env.DEVICE_SERVICE_PORT || 3002,
    nodeEnv: process.env.NODE_ENV || 'development',
    jwtSecret: process.env.JWT_SECRET || 'your-secret-key',
    logLevel: process.env.LOG_LEVEL || 'info',
    gatewayUrl: process.env.API_GATEWAY_URL || 'http://localhost:3000',
};

export const validateConfig = () => {
    if (!config.jwtSecret || config.jwtSecret === 'your-secret-key') {
        console.warn('⚠️  JWT_SECRET is not set!');
    }
};
