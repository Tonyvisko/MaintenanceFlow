export declare const ROLE_PERMISSIONS: {
    ADMIN: string[];
    MANAGER: string[];
    MAINTENANCE_STAFF: string[];
    USER: string[];
};
export declare const GATEWAY_ROUTES: {
    USER_SERVICE: {
        prefix: string;
        url: string;
    };
    DEVICE_SERVICE: {
        prefix: string;
        url: string;
    };
    MAINTENANCE_SERVICE: {
        prefix: string;
        url: string;
    };
    INVENTORY_SERVICE: {
        prefix: string;
        url: string;
    };
    NOTIFICATION_SERVICE: {
        prefix: string;
        url: string;
    };
    AI_SERVICE: {
        prefix: string;
        url: string;
    };
    REPORT_SERVICE: {
        prefix: string;
        url: string;
    };
};
export declare const ERROR_CODES: {
    UNAUTHORIZED: string;
    FORBIDDEN: string;
    NOT_FOUND: string;
    BAD_REQUEST: string;
    CONFLICT: string;
    INTERNAL_SERVER_ERROR: string;
    SERVICE_UNAVAILABLE: string;
    INVALID_TOKEN: string;
    TOKEN_EXPIRED: string;
    VALIDATION_ERROR: string;
};
export declare const HTTP_STATUS: {
    OK: number;
    CREATED: number;
    NO_CONTENT: number;
    BAD_REQUEST: number;
    UNAUTHORIZED: number;
    FORBIDDEN: number;
    NOT_FOUND: number;
    CONFLICT: number;
    INTERNAL_SERVER_ERROR: number;
    SERVICE_UNAVAILABLE: number;
};
export declare const DEVICE_CATEGORIES: string[];
export declare const MAINTENANCE_CATEGORIES: string[];
export declare const INVENTORY_UNITS: string[];
export declare const QUEUE_EVENTS: {
    USER_CREATED: string;
    USER_UPDATED: string;
    DEVICE_CREATED: string;
    DEVICE_UPDATED: string;
    MAINTENANCE_CREATED: string;
    MAINTENANCE_UPDATED: string;
    MAINTENANCE_COMPLETED: string;
    INVENTORY_UPDATED: string;
    INVENTORY_LOW: string;
    NOTIFICATION_SENT: string;
};
export declare const SERVICE_NAMES: {
    USER_SERVICE: string;
    DEVICE_SERVICE: string;
    MAINTENANCE_SERVICE: string;
    INVENTORY_SERVICE: string;
    NOTIFICATION_SERVICE: string;
    AI_SERVICE: string;
    REPORT_SERVICE: string;
    API_GATEWAY: string;
};
//# sourceMappingURL=index.d.ts.map