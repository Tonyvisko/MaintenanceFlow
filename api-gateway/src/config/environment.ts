import dotenv from 'dotenv';

dotenv.config();

export const gatewayConfig = {
    port: Number(process.env.GATEWAY_PORT || 3000),
    jwtSecret: process.env.JWT_SECRET || 'your_super_secret_key',
};
