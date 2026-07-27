"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MessageBroker = void 0;
const amqplib_1 = require("amqplib");
const constants_1 = require("./constants");
const RECONNECT_DELAY_MS = 5000;
class MessageBroker {
    static async connect() {
        if (this.channel)
            return this.channel;
        try {
            this.connection = await (0, amqplib_1.connect)(constants_1.BROKER_URL);
            this.connection.on('error', (err) => {
                if (err instanceof Error) {
                    console.error('[Broker] connection error', err.message);
                }
                else {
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
            await channel.assertExchange(constants_1.EXCHANGES.DEVICE, 'topic', { durable: true });
            await channel.assertExchange(constants_1.EXCHANGES.MAINTENANCE, 'topic', { durable: true });
            await channel.assertExchange(constants_1.EXCHANGES.INVENTORY, 'topic', { durable: true });
            this.channel = channel;
            console.log('[Broker] connected, exchanges asserted');
            return channel;
        }
        catch (error) {
            console.error('[Broker] connect failed', error.message);
            setTimeout(() => this.connect(), RECONNECT_DELAY_MS);
            return null;
        }
    }
    static async publish(event) {
        const channel = await this.connect();
        if (!channel) {
            console.warn('[Broker] publish skipped, no channel');
            return false;
        }
        const exchange = event.type.startsWith('device')
            ? constants_1.EXCHANGES.DEVICE
            : event.type.startsWith('maintenance')
                ? constants_1.EXCHANGES.MAINTENANCE
                : constants_1.EXCHANGES.INVENTORY;
        const routingKey = event.type;
        const payload = Buffer.from(JSON.stringify(event));
        try {
            channel.publish(exchange, routingKey, payload, { persistent: true });
            console.log('[Broker] published', event.type, routingKey);
            return true;
        }
        catch (error) {
            console.error('[Broker] publish failed', error.message);
            return false;
        }
    }
    static async createConsumer(queue, bindings, handler, prefetch = 10) {
        const channel = await this.connect();
        if (!channel)
            return;
        await channel.assertQueue(queue, { durable: true });
        for (const binding of bindings) {
            await channel.bindQueue(queue, binding.exchange, binding.routingKey);
        }
        await channel.prefetch(prefetch);
        await channel.consume(queue, async (msg) => {
            if (!msg)
                return;
            try {
                const event = JSON.parse(msg.content.toString());
                console.log('[Broker] received', event.type, queue);
                await handler(event);
                channel.ack(msg);
                console.log('[Broker] ack', event.type, queue);
            }
            catch (error) {
                console.error('[Broker] consume failed', error.message);
                channel.nack(msg, false, false);
                console.warn('[Broker] nack', queue);
            }
        });
    }
}
exports.MessageBroker = MessageBroker;
MessageBroker.connection = null;
MessageBroker.channel = null;
