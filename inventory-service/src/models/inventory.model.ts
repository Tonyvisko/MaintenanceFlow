// Inventory Item Model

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

export interface IInventoryCreateRequest {
    code: string;
    name: string;
    category: string;
    quantity: number;
    minThreshold: number;
    maxThreshold: number;
    unit?: string;
}

export interface IInventoryUpdateRequest {
    quantity?: number;
    minThreshold?: number;
    maxThreshold?: number;
    price?: number;
    location?: string;
}
