export const BROKER_URL = process.env.RABBITMQ_URL || 'amqp://guest:guest@rabbitmq:5672';

export const EXCHANGES = {
    MAINTENANCE: 'maintenance.exchange',
    INVENTORY: 'inventory.exchange'
};

export const QUEUES = {
    DEVICE: 'device.queue',
    NOTIFICATION: 'notification.queue',
    INVENTORY: 'inventory.queue'
};

export const ROUTING_KEYS = {
    MAINTENANCE_CREATED: 'maintenance.request.created',
    MAINTENANCE_UPDATED: 'maintenance.request.updated',
    MAINTENANCE_COMPLETED: 'maintenance.request.completed',
    INVENTORY_STOCK_RESERVE: 'inventory.stock.reserve',
    INVENTORY_STOCK_RESERVED: 'inventory.stock.reserved',
    INVENTORY_STOCK_FAILED: 'inventory.stock.failed'
} as const;
