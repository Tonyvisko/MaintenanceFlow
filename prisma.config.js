"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const config_1 = require("prisma/config");
const defaultDb = process.env.DATABASE_URL || 'postgresql://maintenanceflow:maintenanceflow123@localhost:5432/maintenance_flow_db';
exports.default = (0, config_1.defineConfig)({
    schema: 'prisma/schema.prisma',
    migrations: {
        path: 'prisma/migrations',
    },
    datasource: {
        url: process.env.DATABASE_URL || defaultDb,
    },
});
