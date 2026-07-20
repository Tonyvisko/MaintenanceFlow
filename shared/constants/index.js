"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SERVICE_NAMES = exports.QUEUE_EVENTS = exports.INVENTORY_UNITS = exports.MAINTENANCE_CATEGORIES = exports.DEVICE_CATEGORIES = exports.HTTP_STATUS = exports.ERROR_CODES = exports.GATEWAY_ROUTES = exports.ROLE_PERMISSIONS = void 0;
// Role-based permissions mapping
exports.ROLE_PERMISSIONS = {
    ADMIN: [
        'user.create',
        'user.read',
        'user.update',
        'user.delete',
        'device.create',
        'device.read',
        'device.update',
        'device.delete',
        'maintenance.create',
        'maintenance.read',
        'maintenance.update',
        'maintenance.delete',
        'inventory.create',
        'inventory.read',
        'inventory.update',
        'inventory.delete',
        'report.read',
        'notification.read',
        'ai.access',
    ],
    MANAGER: [
        'device.read',
        'device.update',
        'maintenance.create',
        'maintenance.read',
        'maintenance.update',
        'maintenance.approve',
        'inventory.read',
        'inventory.update',
        'report.read',
        'notification.read',
    ],
    MAINTENANCE_STAFF: [
        'device.read',
        'maintenance.read',
        'maintenance.update',
        'inventory.read',
        'inventory.request',
        'notification.read',
        'ai.access',
    ],
    USER: [
        'device.read',
        'maintenance.create',
        'maintenance.read',
        'notification.read',
    ],
};
// API Gateway Routes Configuration
exports.GATEWAY_ROUTES = {
    USER_SERVICE: {
        prefix: '/api/users',
        url: process.env.USER_SERVICE_URL || 'http://localhost:3001',
    },
    DEVICE_SERVICE: {
        prefix: '/api/devices',
        url: process.env.DEVICE_SERVICE_URL || 'http://localhost:3002',
    },
    MAINTENANCE_SERVICE: {
        prefix: '/api/maintenance',
        url: process.env.MAINTENANCE_SERVICE_URL || 'http://localhost:3003',
    },
    INVENTORY_SERVICE: {
        prefix: '/api/inventory',
        url: process.env.INVENTORY_SERVICE_URL || 'http://localhost:3004',
    },
    NOTIFICATION_SERVICE: {
        prefix: '/api/notifications',
        url: process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:3005',
    },
    AI_SERVICE: {
        prefix: '/api/ai',
        url: process.env.AI_SERVICE_URL || 'http://localhost:3006',
    },
    REPORT_SERVICE: {
        prefix: '/api/reports',
        url: process.env.REPORT_SERVICE_URL || 'http://localhost:3007',
    },
};
// Error Codes
exports.ERROR_CODES = {
    UNAUTHORIZED: 'UNAUTHORIZED',
    FORBIDDEN: 'FORBIDDEN',
    NOT_FOUND: 'NOT_FOUND',
    BAD_REQUEST: 'BAD_REQUEST',
    CONFLICT: 'CONFLICT',
    INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
    SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
    INVALID_TOKEN: 'INVALID_TOKEN',
    TOKEN_EXPIRED: 'TOKEN_EXPIRED',
    VALIDATION_ERROR: 'VALIDATION_ERROR',
};
// HTTP Status Codes
exports.HTTP_STATUS = {
    OK: 200,
    CREATED: 201,
    NO_CONTENT: 204,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    CONFLICT: 409,
    INTERNAL_SERVER_ERROR: 500,
    SERVICE_UNAVAILABLE: 503,
};
// Device Categories
exports.DEVICE_CATEGORIES = [
    'COMPUTER',
    'PRINTER',
    'NETWORK_EQUIPMENT',
    'MONITOR',
    'KEYBOARD_MOUSE',
    'STORAGE_DEVICE',
    'ROUTER_SWITCH',
    'SERVER',
    'OTHER',
];
// Maintenance Categories
exports.MAINTENANCE_CATEGORIES = [
    'HARDWARE_REPAIR',
    'SOFTWARE_ISSUE',
    'NETWORK_ISSUE',
    'PREVENTIVE_MAINTENANCE',
    'UPGRADE',
    'REPLACEMENT',
];
// Inventory Units
exports.INVENTORY_UNITS = [
    'PIECE',
    'BOX',
    'PACK',
    'KIT',
    'SET',
    'LOT',
    'ROLL',
    'METER',
    'LITER',
    'KG',
];
// Message Queue Events
exports.QUEUE_EVENTS = {
    USER_CREATED: 'user.created',
    USER_UPDATED: 'user.updated',
    DEVICE_CREATED: 'device.created',
    DEVICE_UPDATED: 'device.updated',
    MAINTENANCE_CREATED: 'maintenance.created',
    MAINTENANCE_UPDATED: 'maintenance.updated',
    MAINTENANCE_COMPLETED: 'maintenance.completed',
    INVENTORY_UPDATED: 'inventory.updated',
    INVENTORY_LOW: 'inventory.low',
    NOTIFICATION_SENT: 'notification.sent',
};
// Service Names
exports.SERVICE_NAMES = {
    USER_SERVICE: 'USER_SERVICE',
    DEVICE_SERVICE: 'DEVICE_SERVICE',
    MAINTENANCE_SERVICE: 'MAINTENANCE_SERVICE',
    INVENTORY_SERVICE: 'INVENTORY_SERVICE',
    NOTIFICATION_SERVICE: 'NOTIFICATION_SERVICE',
    AI_SERVICE: 'AI_SERVICE',
    REPORT_SERVICE: 'REPORT_SERVICE',
    API_GATEWAY: 'API_GATEWAY',
};
//# sourceMappingURL=index.js.map