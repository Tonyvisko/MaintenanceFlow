// Report Models

export interface IDeviceStatusReport {
    title: string;
    total: number;
    inUse: number;
    needsRepair: number;
    underMaintenance: number;
    retired: number;
    outOfStock: number;
    generatedAt: Date;
}

export interface IMaintenanceReport {
    title: string;
    totalRequests: number;
    completed: number;
    pending: number;
    cancelled: number;
    completionRate: number;
    averageResponseTime: string;
    generatedAt: Date;
}

export interface IInventoryReport {
    title: string;
    totalItems: number;
    lowStockItems: number;
    totalValue: number;
    generatedAt: Date;
}

export interface ICostReport {
    title: string;
    totalCost: number;
    byType: Record<string, number>;
    generatedAt: Date;
}
