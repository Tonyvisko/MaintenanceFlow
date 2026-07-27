import { MaintenanceStatus, PriorityLevel, RequestType } from '../../../shared/types/index';

// Maintenance Request Model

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

export interface IMaintenanceCreateRequest {
    deviceId: string;
    requestType: RequestType;
    description: string;
    priority?: PriorityLevel;
    estimatedCompletionDate?: Date;
}

export interface IMaintenanceUpdateRequest {
    status?: MaintenanceStatus;
    assignedTo?: string;
    notes?: string;
    estimatedCompletionDate?: Date;
    completionDate?: Date;
}
