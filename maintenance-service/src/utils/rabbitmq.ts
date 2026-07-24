import { MessageBroker } from '../../../shared/message-broker/broker';
import { AppEvent } from '../../../shared/message-broker/events';

export class RabbitMqPublisher {
    static async publish(event: AppEvent): Promise<boolean> {
        return MessageBroker.publish(event);
    }
}
