import { NotificationRepository } from '../repositories/notification.repository';
import { MaintenanceRequestCreatedEvent, MaintenanceRequestUpdatedEvent, MaintenanceRequestCompletedEvent } from '../../../shared/message-broker/events';

export class EventConsumerService {
    static async handleMaintenanceCreated(event: MaintenanceRequestCreatedEvent): Promise<void> {
        console.log('[EventConsumer] handleMaintenanceCreated', event.data.requestId);
        const created = await NotificationRepository.create({
            userId: event.data.reportedBy,
            type: 'REQUEST_CREATED',
            title: 'Maintenance request created',
            message: `Your maintenance request ${event.data.requestId} was created and is now ${event.data.status}`,
            relatedId: event.data.requestId
        });
        if (created) console.log('[EventConsumer] notification saved', created.id);
    }

    static async handleMaintenanceUpdated(event: MaintenanceRequestUpdatedEvent): Promise<void> {
        console.log('[EventConsumer] handleMaintenanceUpdated', event.data.requestId);
        const created = await NotificationRepository.create({
            userId: event.data.reportedBy,
            type: 'STATUS_UPDATED',
            title: 'Maintenance request updated',
            message: `Request ${event.data.requestId} is now ${event.data.status}`,
            relatedId: event.data.requestId
        });
        if (created) console.log('[EventConsumer] notification saved', created.id);
    }

    static async handleMaintenanceCompleted(event: MaintenanceRequestCompletedEvent): Promise<void> {
        console.log('[EventConsumer] handleMaintenanceCompleted', event.data.requestId);
        const created = await NotificationRepository.create({
            userId: event.data.reportedBy,
            type: 'MAINTENANCE_COMPLETED',
            title: 'Maintenance completed',
            message: `Request ${event.data.requestId} has been completed`,
            relatedId: event.data.requestId
        });
        if (created) console.log('[EventConsumer] notification saved', created.id);
    }
}
