import { MessageBroker } from '../../../shared/message-broker/broker';
import { AppEvent } from '../../../shared/message-broker/events';
import { QUEUES, EXCHANGES, ROUTING_KEYS } from '../../../shared/message-broker/constants';
import { ReportService } from '../services/report.service';

export class RabbitMqConsumer {
    static async connect(): Promise<void> {
        console.log('[Report] starting RabbitMQ consumer for', QUEUES.REPORT);
        await MessageBroker.createConsumer(
            QUEUES.REPORT,
            [
                { exchange: EXCHANGES.DEVICE, routingKey: ROUTING_KEYS.DEVICE_LIFECYCLE_CREATED },
                { exchange: EXCHANGES.DEVICE, routingKey: ROUTING_KEYS.DEVICE_LIFECYCLE_UPDATED },
                { exchange: EXCHANGES.MAINTENANCE, routingKey: ROUTING_KEYS.MAINTENANCE_CREATED },
                { exchange: EXCHANGES.MAINTENANCE, routingKey: ROUTING_KEYS.MAINTENANCE_UPDATED },
                { exchange: EXCHANGES.MAINTENANCE, routingKey: ROUTING_KEYS.MAINTENANCE_COMPLETED },
                { exchange: EXCHANGES.INVENTORY, routingKey: ROUTING_KEYS.INVENTORY_STOCK_RESERVED },
                { exchange: EXCHANGES.INVENTORY, routingKey: ROUTING_KEYS.INVENTORY_STOCK_FAILED },
                { exchange: EXCHANGES.INVENTORY, routingKey: ROUTING_KEYS.INVENTORY_LOW_STOCK_ALERT }
            ],
            async (event: AppEvent) => {
                try {
                    console.log('[Report] event received', event.type);
                    await ReportService.handleEvent(event);
                } catch (err) {
                    console.error('[Report] failed to process event', (err as Error).message);
                    throw err;
                }
            }
        );
        console.log('[Report] RabbitMQ consumer started and bindings registered');
    }
}
