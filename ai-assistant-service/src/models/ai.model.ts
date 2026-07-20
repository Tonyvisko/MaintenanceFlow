// AI Models

export interface IConsultation {
    id: string;
    deviceId: string;
    issue: string;
    recommendation: string;
    timestamp: Date;
}

export interface IPrediction {
    deviceId: string;
    riskLevel: string;
    predictedIssues: string[];
    recommendedAction: string;
    confidence: number;
}

export interface ITroubleshootingGuide {
    type: string;
    title: string;
    steps: string[];
}

export interface IConsultRequest {
    deviceId: string;
    issue: string;
    maintenanceHistory?: string[];
}

export interface IPredictRequest {
    deviceId: string;
    usageHours?: number;
    lastMaintenanceDate?: string;
}
