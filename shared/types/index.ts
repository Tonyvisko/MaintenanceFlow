// User Role Enumeration
export enum UserRole {
    ADMIN = 'ADMIN',
    MANAGER = 'MANAGER',
    MAINTENANCE_STAFF = 'MAINTENANCE_STAFF',
    USER = 'USER',
}

// User Status
export enum UserStatus {
    ACTIVE = 'ACTIVE',
    INACTIVE = 'INACTIVE',
    SUSPENDED = 'SUSPENDED',
}

// Device Status
export enum DeviceStatus {
    IN_USE = 'IN_USE',
    NOT_IN_USE = 'NOT_IN_USE',
    NEEDS_REPAIR = 'NEEDS_REPAIR',
    UNDER_MAINTENANCE = 'UNDER_MAINTENANCE',
    RETIRED = 'RETIRED',
    OUT_OF_STOCK = 'OUT_OF_STOCK',
}

// Maintenance Request Status
export enum MaintenanceStatus {
    PENDING = 'PENDING',
    APPROVED = 'APPROVED',
    REJECTED = 'REJECTED',
    IN_PROGRESS = 'IN_PROGRESS',
    COMPLETED = 'COMPLETED',
    CANCELLED = 'CANCELLED',
}

// Priority Level
export enum PriorityLevel {
    LOW = 'LOW',
    MEDIUM = 'MEDIUM',
    HIGH = 'HIGH',
    CRITICAL = 'CRITICAL',
}

// Request Type
export enum RequestType {
    REPAIR = 'REPAIR',
    REPLACEMENT = 'REPLACEMENT',
    PREVENTIVE_MAINTENANCE = 'PREVENTIVE_MAINTENANCE',
    INSPECTION = 'INSPECTION',
}

// Notification Type
export enum NotificationType {
    REQUEST_CREATED = 'REQUEST_CREATED',
    REQUEST_APPROVED = 'REQUEST_APPROVED',
    REQUEST_REJECTED = 'REQUEST_REJECTED',
    STATUS_UPDATED = 'STATUS_UPDATED',
    MAINTENANCE_COMPLETED = 'MAINTENANCE_COMPLETED',
    DEVICE_ALLOCATED = 'DEVICE_ALLOCATED',
    DEVICE_RETURNED = 'DEVICE_RETURNED',
    INVENTORY_LOW = 'INVENTORY_LOW',
    REMINDER = 'REMINDER',
}

// User Interface
export interface IUser {
    id: string;
    email: string;
    username: string;
    fullName: string;
    password: string;
    role: UserRole;
    status: UserStatus;
    department?: string;
    phone?: string;
    avatar?: string;
    createdAt: Date;
    updatedAt: Date;
}

// JWT Payload
export interface IJWTPayload {
    id: string;
    email: string;
    role: UserRole;
    username: string;
    iat?: number;
    exp?: number;
    permissions?: string[];
}

// Group and Permission interfaces (map to Neon schema)
export interface IGroup {
    group_id: string;
    group_name: string;
}

export interface IPermission {
    perm_id: string;
    resource: string;
    perm_name: string;
    code: string;
    descr?: string;
}

export interface IUserGroup {
    user_id: string;
    group_id: string;
    created_at: Date;
}

// Device Interface
export interface IDevice {
    id: string;
    code: string;
    name: string;
    category: string;
    model?: string;
    serialNumber?: string;
    configuration?: Record<string, any>;
    status: DeviceStatus;
    currentUser?: string;
    manager?: string;
    location?: string;
    purchaseDate?: Date;
    warrantyExpireDate?: Date;
    maintenanceHistory?: string[];
    notes?: string;
    createdAt: Date;
    updatedAt: Date;
}

// Maintenance Request Interface
export interface IMaintenanceRequest {
    id: string;
    deviceId: string;
    reportedBy: string;
    requestType: RequestType;
    description: string;
    priority: PriorityLevel;
    status: MaintenanceStatus;
    assignedTo?: string;
    estimatedCompletionDate?: Date;
    completionDate?: Date;
    aiRecommendation?: string;
    partsRequired?: string[];
    cost?: number;
    notes?: string;
    createdAt: Date;
    updatedAt: Date;
}

// Inventory Item Interface
export interface IInventoryItem {
    id: string;
    code: string;
    name: string;
    category: string;
    quantity: number;
    minThreshold: number;
    maxThreshold: number;
    unit: string;
    supplier?: string;
    lastRestockDate?: Date;
    price?: number;
    location?: string;
    notes?: string;
    createdAt: Date;
    updatedAt: Date;
}

// Notification Interface
export interface INotification {
    id: string;
    userId: string;
    type: NotificationType;
    title: string;
    message: string;
    relatedId?: string; // Device ID, Request ID, etc.
    isRead: boolean;
    readAt?: Date;
    createdAt: Date;
}

// API Response Interface
export interface IApiResponse<T> {
    success: boolean;
    status: number;
    message: string;
    data?: T;
    error?: string;
    timestamp?: Date;
}

// Pagination Interface
export interface IPagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    data: any[];
}

// Error Interface
export interface IError {
    code: string;
    message: string;
    statusCode: number;
    timestamp: Date;
    path?: string;
}
