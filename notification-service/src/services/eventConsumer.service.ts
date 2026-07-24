import { NotificationRepository } from '../repositories/notification.repository';
import { MaintenanceRequestCreatedEvent, MaintenanceRequestUpdatedEvent, MaintenanceRequestCompletedEvent } from '../../../shared/message-broker/events';

export class EventConsumerService {
    static async handleMaintenanceCreated(event: MaintenanceRequestCreatedEvent): Promise<void> {
        await NotificationRepository.create({
            userId: event.data.reportedBy,
            type: 'REQUEST_CREATED',
            title: 'Maintenance request created',
            message: `Your maintenance request ${event.data.requestId} was created and is now ${event.data.status}`,
            relatedId: event.data.requestId
        });
    }

    static async handleMaintenanceUpdated(event: MaintenanceRequestUpdatedEvent): Promise<void> {
        await NotificationRepository.create({
            userId: event.data.reportedBy,
            type: 'STATUS_UPDATED',
            title: 'Maintenance request updated',
            message: `Request ${event.data.requestId} is now ${event.data.status}`,
            relatedId: event.data.requestId
        });
    }

    static async handleMaintenanceCompleted(event: MaintenanceRequestCompletedEvent): Promise<void> {
        await NotificationRepository.create({
            userId: event.data.reportedBy,
            type: 'MAINTENANCE_COMPLETED',
            title: 'Maintenance completed',
            message: `Request ${event.data.requestId} has been completed`,
            relatedId: event.data.requestId
        });
    }
}
