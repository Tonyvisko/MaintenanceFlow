// Configuration & Environment Variables

export const config = {
    port: process.env.USER_SERVICE_PORT || 3001,
    nodeEnv: process.env.NODE_ENV || 'development',
    jwtSecret: process.env.JWT_SECRET || 'your-secret-key',
    jwtExpiry: process.env.JWT_EXPIRY || '7d',
    logLevel: process.env.LOG_LEVEL || 'info',
    smtpHost: process.env.SMTP_HOST || '',
    smtpPort: Number(process.env.SMTP_PORT || 587),
    smtpSecure: (process.env.SMTP_SECURE || 'false') === 'true',
    smtpUser: process.env.SMTP_USER || '',
    smtpPassword: process.env.SMTP_PASSWORD || '',
    smtpFrom: process.env.SMTP_FROM || 'noreply@maintenanceflow.local',
    rabbitmqUrl: process.env.RABBITMQ_URL || process.env.AMQP_URL || '',
};

export const validateConfig = () => {
    if (!config.jwtSecret || config.jwtSecret === 'your-secret-key') {
        console.warn('⚠️  JWT_SECRET is not set! Using default value (not recommended for production)');
    }
};
