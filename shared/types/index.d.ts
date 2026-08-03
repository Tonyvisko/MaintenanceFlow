export declare enum UserRole {
    ADMIN = "ADMIN",
    MANAGER = "MANAGER",
    MAINTENANCE_STAFF = "MAINTENANCE_STAFF",
    USER = "USER"
}
export declare enum UserStatus {
    ACTIVE = "ACTIVE",
    INACTIVE = "INACTIVE",
    SUSPENDED = "SUSPENDED"
}
export declare enum DeviceStatus {
    IN_USE = "IN_USE",
    NOT_IN_USE = "NOT_IN_USE",
    NEEDS_REPAIR = "NEEDS_REPAIR",
    UNDER_MAINTENANCE = "UNDER_MAINTENANCE",
    RETIRED = "RETIRED",
    OUT_OF_STOCK = "OUT_OF_STOCK"
}
export declare enum MaintenanceStatus {
    PENDING = "PENDING",
    APPROVED = "APPROVED",
    REJECTED = "REJECTED",
    IN_PROGRESS = "IN_PROGRESS",
    COMPLETED = "COMPLETED",
    CANCELLED = "CANCELLED"
}
export declare enum PriorityLevel {
    LOW = "LOW",
    MEDIUM = "MEDIUM",
    HIGH = "HIGH",
    CRITICAL = "CRITICAL"
}
export declare enum RequestType {
    REPAIR = "REPAIR",
    REPLACEMENT = "REPLACEMENT",
    PREVENTIVE_MAINTENANCE = "PREVENTIVE_MAINTENANCE",
    INSPECTION = "INSPECTION"
}
export declare enum NotificationType {
    REQUEST_CREATED = "REQUEST_CREATED",
    REQUEST_APPROVED = "REQUEST_APPROVED",
    REQUEST_REJECTED = "REQUEST_REJECTED",
    STATUS_UPDATED = "STATUS_UPDATED",
    MAINTENANCE_COMPLETED = "MAINTENANCE_COMPLETED",
    DEVICE_ALLOCATED = "DEVICE_ALLOCATED",
    DEVICE_RETURNED = "DEVICE_RETURNED",
    INVENTORY_LOW = "INVENTORY_LOW",
    REMINDER = "REMINDER"
}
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
export interface IJWTPayload {
    id: string;
    email: string;
    role: UserRole;
    username: string;
    iat?: number;
    exp?: number;
    permissions?: string[];
}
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
export interface INotification {
    id: string;
    userId: string;
    type: NotificationType;
    title: string;
    message: string;
    relatedId?: string;
    isRead: boolean;
    readAt?: Date;
    createdAt: Date;
}
export interface IApiResponse<T> {
    success: boolean;
    status: number;
    message: string;
    data?: T;
    error?: string;
    timestamp?: Date;
}
export interface IPagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    data: any[];
}
export interface IError {
    code: string;
    message: string;
    statusCode: number;
    timestamp: Date;
    path?: string;
}
//# sourceMappingURL=index.d.ts.map