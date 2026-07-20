// Notification Model

export interface INotification {
    id: string;
    userId: string;
    type: string;
    title: string;
    message: string;
    relatedId?: string;
    isRead: boolean;
    readAt?: Date;
    createdAt: Date;
}

export interface INotificationCreateRequest {
    userId: string;
    type: string;
    title: string;
    message: string;
    relatedId?: string;
}
