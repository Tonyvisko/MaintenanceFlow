import { MessageBroker } from '../../../shared/message-broker/broker';
import { AppEvent } from '../../../shared/message-broker/events';
import { QUEUES, EXCHANGES, ROUTING_KEYS } from '../../../shared/message-broker/constants';
import { NotificationService } from '../services/notification.service';

export class RabbitMqConsumer {
    static async connect(): Promise<void> {
        console.log('[Notification] starting RabbitMQ consumer for', QUEUES.NOTIFICATION);
        await MessageBroker.createConsumer(
            QUEUES.NOTIFICATION,
            [
                { exchange: EXCHANGES.MAINTENANCE, routingKey: ROUTING_KEYS.MAINTENANCE_CREATED },
                { exchange: EXCHANGES.MAINTENANCE, routingKey: ROUTING_KEYS.MAINTENANCE_UPDATED },
                { exchange: EXCHANGES.MAINTENANCE, routingKey: ROUTING_KEYS.MAINTENANCE_COMPLETED },
                { exchange: EXCHANGES.USER, routingKey: ROUTING_KEYS.USER_CREATED }
            ],
            async (event: AppEvent) => {
                try {
                    console.log('[Notification] event received', event.type);
                    await NotificationService.consumeMaintenanceEvent(event);
                } catch (err) {
                    console.error('[Notification] failed to process event', (err as Error).message);
                    throw err;
                }
            }
        );
        console.log('[Notification] RabbitMQ consumer started and bindings registered');
    }
}
