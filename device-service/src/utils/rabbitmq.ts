import { MessageBroker } from '../../../shared/message-broker/broker';
import { AppEvent } from '../../../shared/message-broker/events';
import { QUEUES, EXCHANGES, ROUTING_KEYS } from '../../../shared/message-broker/constants';
import { EventConsumerService } from '../services/eventConsumer.service';

export class RabbitMqConsumer {
    static async connect(): Promise<void> {
        await MessageBroker.createConsumer(
            QUEUES.DEVICE,
            [
                { exchange: EXCHANGES.MAINTENANCE, routingKey: ROUTING_KEYS.MAINTENANCE_UPDATED },
                { exchange: EXCHANGES.MAINTENANCE, routingKey: ROUTING_KEYS.MAINTENANCE_COMPLETED }
            ],
            async (event: AppEvent) => {
                await EventConsumerService.handleMaintenanceEvent(event);
            }
        );
    }
}
