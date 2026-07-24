import { MessageBroker } from '../../../shared/message-broker/broker';
import { AppEvent } from '../../../shared/message-broker/events';
import { QUEUES, EXCHANGES, ROUTING_KEYS } from '../../../shared/message-broker/constants';
import { EventConsumerService } from '../services/eventConsumer.service';

export class RabbitMqConsumer {
    static async connect(): Promise<void> {
        await MessageBroker.createConsumer(
            QUEUES.INVENTORY,
            [
                { exchange: EXCHANGES.INVENTORY, routingKey: ROUTING_KEYS.INVENTORY_STOCK_RESERVE }
            ],
            async (event: AppEvent) => {
                await EventConsumerService.handleInventoryReserve(event);
            }
        );
    }
}
