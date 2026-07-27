export const BROKER_URL = process.env.RABBITMQ_URL || 'amqp://guest:guest@rabbitmq:5672';

export const EXCHANGES = {
    DEVICE: 'device.exchange',
    MAINTENANCE: 'maintenance.exchange',
    INVENTORY: 'inventory.exchange',
    USER: 'user.exchange'
};

export const QUEUES = {
    DEVICE: 'device.queue',
    NOTIFICATION: 'notification.queue',
    INVENTORY: 'inventory.queue',
    REPORT: 'report.queue',
    USER: 'user.queue'
};

export const ROUTING_KEYS = {
    DEVICE_LIFECYCLE_CREATED: 'device.lifecycle.created',
    DEVICE_LIFECYCLE_UPDATED: 'device.lifecycle.updated',
    MAINTENANCE_CREATED: 'maintenance.request.created',
    MAINTENANCE_UPDATED: 'maintenance.request.updated',
    MAINTENANCE_COMPLETED: 'maintenance.request.completed',
    INVENTORY_STOCK_RESERVE: 'inventory.stock.reserve',
    INVENTORY_STOCK_RESERVED: 'inventory.stock.reserved',
    INVENTORY_STOCK_FAILED: 'inventory.stock.failed',
    INVENTORY_LOW_STOCK_ALERT: 'inventory.low.stock.alert',
    USER_CREATED: 'user.created'
} as const;
