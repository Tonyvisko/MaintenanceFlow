// Device Model

export interface IDevice {
    id: string;
    code: string;
    name: string;
    category: string;
    model?: string;
    serialNumber?: string;
    configuration?: string;
    status: 'IN_USE' | 'NOT_IN_USE' | 'NEEDS_REPAIR' | 'UNDER_MAINTENANCE' | 'RETIRED' | 'OUT_OF_STOCK';
    currentUser?: string;
    manager?: string;
    location?: string;
    purchaseDate?: Date;
    warrantyExpireDate?: Date;
    maintenanceHistory?: string[];
    notes?: string;
    lifecycleStage?: 'ACTIVE' | 'MAINTENANCE' | 'REPAIR' | 'RETIRED';
    lastMaintenanceDate?: Date | null;
    nextMaintenanceDate?: Date | null;
    retirementDate?: Date | null;
    retirementReason?: string | null;
    createdAt: Date;
    updatedAt: Date;
}

export interface IDeviceResponse extends IDevice { }

export interface IDeviceCreateRequest {
    code: string;
    name: string;
    category: string;
    model?: string;
    serialNumber?: string;
    configuration?: string;
    location?: string;
    manager?: string;
    notes?: string;
    purchaseDate?: Date;
    warrantyExpireDate?: Date;
}

export interface IDeviceUpdateRequest {
    name?: string;
    status?: string;
    location?: string;
    manager?: string;
    notes?: string;
    currentUser?: string;
    lifecycleStage?: 'ACTIVE' | 'MAINTENANCE' | 'REPAIR' | 'RETIRED';
    lastMaintenanceDate?: Date | null;
    nextMaintenanceDate?: Date | null;
    retirementDate?: Date | null;
    retirementReason?: string | null;
}
