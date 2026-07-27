import { connect } from 'amqplib';
import { BROKER_URL, EXCHANGES, QUEUES } from './constants';
import { AppEvent } from './events';

const RECONNECT_DELAY_MS = 5000;

export class MessageBroker {
    private static connection: any = null;
    private static channel: any = null;

    static async connect(): Promise<any> {
        if (this.channel) return this.channel;

        try {
            this.connection = await connect(BROKER_URL);
            this.connection.on('error', (err: unknown) => {
                if (err instanceof Error) {
                    console.error('[Broker] connection error', err.message);
                } else {
                    console.error('[Broker] connection error', err);
                }
            });
            this.connection.on('close', () => {
                console.warn('[Broker] connection closed, reconnecting...');
                this.connection = null;
                this.channel = null;
                setTimeout(() => this.connect(), RECONNECT_DELAY_MS);
            });

            const channel = await this.connection.createChannel();
            await channel.assertExchange(EXCHANGES.DEVICE, 'topic', { durable: true });
            await channel.assertExchange(EXCHANGES.MAINTENANCE, 'topic', { durable: true });
            await channel.assertExchange(EXCHANGES.INVENTORY, 'topic', { durable: true });
            await channel.assertExchange(EXCHANGES.USER, 'topic', { durable: true });
            this.channel = channel;
            console.log('[Broker] connected, exchanges asserted');
            return channel;
        } catch (error) {
            console.error('[Broker] connect failed', (error as Error).message);
            setTimeout(() => this.connect(), RECONNECT_DELAY_MS);
            return null;
        }
    }

    static async publish(event: AppEvent): Promise<boolean> {
        const channel = await this.connect();
        if (!channel) {
            console.warn('[Broker] publish skipped, no channel');
            return false;
        }

        const exchange = event.type.startsWith('device')
            ? EXCHANGES.DEVICE
            : event.type.startsWith('maintenance')
                ? EXCHANGES.MAINTENANCE
                : event.type.startsWith('user')
                    ? EXCHANGES.USER
                    : EXCHANGES.INVENTORY;
        const routingKey = event.type;
        const payload = Buffer.from(JSON.stringify(event));

        try {
            channel.publish(exchange, routingKey, payload, { persistent: true });
            console.log('[Broker] published', event.type, routingKey);
            return true;
        } catch (error) {
            console.error('[Broker] publish failed', (error as Error).message);
            return false;
        }
    }

    static async createConsumer(
        queue: string,
        bindings: Array<{ exchange: string; routingKey: string }>,
        handler: (event: AppEvent) => Promise<void>,
        prefetch = 10
    ) {
        const channel = await this.connect();
        if (!channel) return;

        await channel.assertQueue(queue, { durable: true });
        for (const binding of bindings) {
            await channel.bindQueue(queue, binding.exchange, binding.routingKey);
        }

        await channel.prefetch(prefetch);
        await channel.consume(queue, async (msg: any) => {
            if (!msg) return;
            try {
                const event = JSON.parse(msg.content.toString()) as AppEvent;
                console.log('[Broker] received', event.type, queue);
                await handler(event);
                channel.ack(msg);
                console.log('[Broker] ack', event.type, queue);
            } catch (error) {
                console.error('[Broker] consume failed', (error as Error).message);
                channel.nack(msg, false, false);
                console.warn('[Broker] nack', queue);
            }
        });
    }
}
