"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ROUTING_KEYS = exports.QUEUES = exports.EXCHANGES = exports.BROKER_URL = void 0;
exports.BROKER_URL = process.env.RABBITMQ_URL || 'amqp://guest:guest@rabbitmq:5672';
exports.EXCHANGES = {
    MAINTENANCE: 'maintenance.exchange',
    INVENTORY: 'inventory.exchange'
};
exports.QUEUES = {
    DEVICE: 'device.queue',
    NOTIFICATION: 'notification.queue',
    INVENTORY: 'inventory.queue'
};
exports.ROUTING_KEYS = {
    MAINTENANCE_CREATED: 'maintenance.request.created',
    MAINTENANCE_UPDATED: 'maintenance.request.updated',
    MAINTENANCE_COMPLETED: 'maintenance.request.completed',
    INVENTORY_STOCK_RESERVE: 'inventory.stock.reserve',
    INVENTORY_STOCK_RESERVED: 'inventory.stock.reserved',
    INVENTORY_STOCK_FAILED: 'inventory.stock.failed'
};
