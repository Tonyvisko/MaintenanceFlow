import 'dotenv/config';
import { defineConfig } from 'prisma/config';

const defaultDb = process.env.DATABASE_URL || 'postgresql://maintenanceflow:maintenanceflow123@localhost:5432/maintenance_flow_db';

export default defineConfig({
    schema: 'prisma/schema.prisma',
    migrations: {
        path: 'prisma/migrations',
    },
    datasource: {
        url: process.env.DATABASE_URL || defaultDb,
    },
});
