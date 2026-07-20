"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationType = exports.RequestType = exports.PriorityLevel = exports.MaintenanceStatus = exports.DeviceStatus = exports.UserStatus = exports.UserRole = void 0;
// User Role Enumeration
var UserRole;
(function (UserRole) {
    UserRole["ADMIN"] = "ADMIN";
    UserRole["MANAGER"] = "MANAGER";
    UserRole["MAINTENANCE_STAFF"] = "MAINTENANCE_STAFF";
    UserRole["USER"] = "USER";
})(UserRole || (exports.UserRole = UserRole = {}));
// User Status
var UserStatus;
(function (UserStatus) {
    UserStatus["ACTIVE"] = "ACTIVE";
    UserStatus["INACTIVE"] = "INACTIVE";
    UserStatus["SUSPENDED"] = "SUSPENDED";
})(UserStatus || (exports.UserStatus = UserStatus = {}));
// Device Status
var DeviceStatus;
(function (DeviceStatus) {
    DeviceStatus["IN_USE"] = "IN_USE";
    DeviceStatus["NOT_IN_USE"] = "NOT_IN_USE";
    DeviceStatus["NEEDS_REPAIR"] = "NEEDS_REPAIR";
    DeviceStatus["UNDER_MAINTENANCE"] = "UNDER_MAINTENANCE";
    DeviceStatus["RETIRED"] = "RETIRED";
    DeviceStatus["OUT_OF_STOCK"] = "OUT_OF_STOCK";
})(DeviceStatus || (exports.DeviceStatus = DeviceStatus = {}));
// Maintenance Request Status
var MaintenanceStatus;
(function (MaintenanceStatus) {
    MaintenanceStatus["PENDING"] = "PENDING";
    MaintenanceStatus["APPROVED"] = "APPROVED";
    MaintenanceStatus["REJECTED"] = "REJECTED";
    MaintenanceStatus["IN_PROGRESS"] = "IN_PROGRESS";
    MaintenanceStatus["COMPLETED"] = "COMPLETED";
    MaintenanceStatus["CANCELLED"] = "CANCELLED";
})(MaintenanceStatus || (exports.MaintenanceStatus = MaintenanceStatus = {}));
// Priority Level
var PriorityLevel;
(function (PriorityLevel) {
    PriorityLevel["LOW"] = "LOW";
    PriorityLevel["MEDIUM"] = "MEDIUM";
    PriorityLevel["HIGH"] = "HIGH";
    PriorityLevel["CRITICAL"] = "CRITICAL";
})(PriorityLevel || (exports.PriorityLevel = PriorityLevel = {}));
// Request Type
var RequestType;
(function (RequestType) {
    RequestType["REPAIR"] = "REPAIR";
    RequestType["REPLACEMENT"] = "REPLACEMENT";
    RequestType["PREVENTIVE_MAINTENANCE"] = "PREVENTIVE_MAINTENANCE";
    RequestType["INSPECTION"] = "INSPECTION";
})(RequestType || (exports.RequestType = RequestType = {}));
// Notification Type
var NotificationType;
(function (NotificationType) {
    NotificationType["REQUEST_CREATED"] = "REQUEST_CREATED";
    NotificationType["REQUEST_APPROVED"] = "REQUEST_APPROVED";
    NotificationType["REQUEST_REJECTED"] = "REQUEST_REJECTED";
    NotificationType["STATUS_UPDATED"] = "STATUS_UPDATED";
    NotificationType["MAINTENANCE_COMPLETED"] = "MAINTENANCE_COMPLETED";
    NotificationType["DEVICE_ALLOCATED"] = "DEVICE_ALLOCATED";
    NotificationType["DEVICE_RETURNED"] = "DEVICE_RETURNED";
    NotificationType["INVENTORY_LOW"] = "INVENTORY_LOW";
    NotificationType["REMINDER"] = "REMINDER";
})(NotificationType || (exports.NotificationType = NotificationType = {}));
//# sourceMappingURL=index.js.map