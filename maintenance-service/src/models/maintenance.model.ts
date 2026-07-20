// Maintenance Request Model

export interface IMaintenanceRequest {
    id: string;
    deviceId: string;
    reportedBy: string;
    requestType: string;
    description: string;
    priority: string;
    status: string;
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

export interface IMaintenanceCreateRequest {
    deviceId: string;
    requestType: string;
    description: string;
    priority?: string;
    estimatedCompletionDate?: Date;
}

export interface IMaintenanceUpdateRequest {
    status?: string;
    assignedTo?: string;
    notes?: string;
    estimatedCompletionDate?: Date;
    completionDate?: Date;
}
