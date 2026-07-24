import { InventoryRepository } from '../repositories/inventory.repository';
import { MessageBroker } from '../../../shared/message-broker/broker';
import { AppEvent, InventoryStockReserveEvent, InventoryStockReservedEvent, InventoryStockFailedEvent } from '../../../shared/message-broker/events';
import { ROUTING_KEYS } from '../../../shared/message-broker/constants';

export class EventConsumerService {
    static async handleInventoryReserve(event: AppEvent): Promise<void> {
        if (event.type !== ROUTING_KEYS.INVENTORY_STOCK_RESERVE) return;

        const reserveEvent = event as InventoryStockReserveEvent;
        const requestedItems = reserveEvent.data.partsRequired || [];

        if (!requestedItems.length) {
            return;
        }

        const reservedItems: Array<{ itemId: string; quantity: number }> = [];

        try {
            for (const partId of requestedItems) {
                let item = await InventoryRepository.findByCode(partId);
                if (!item) {
                    item = await InventoryRepository.findById(partId);
                }

                if (!item) {
                    throw new Error(`Inventory item not found for part '${partId}'`);
                }

                if (item.quantity <= 0) {
                    throw new Error(`Insufficient inventory for part '${partId}'`);
                }

                await InventoryRepository.update(item.id, { quantity: item.quantity - 1 });
                reservedItems.push({ itemId: item.id, quantity: 1 });
            }

            const reservedEvent: InventoryStockReservedEvent = {
                type: 'inventory.stock.reserved',
                data: {
                    requestId: reserveEvent.data.requestId,
                    deviceId: reserveEvent.data.deviceId,
                    reservedAt: new Date().toISOString(),
                    reservedItems
                }
            };

            await MessageBroker.publish(reservedEvent);
            console.log('[Inventory Service] published inventory.stock.reserved for request', reserveEvent.data.requestId);
        } catch (error) {
            const failedEvent: InventoryStockFailedEvent = {
                type: 'inventory.stock.failed',
                data: {
                    requestId: reserveEvent.data.requestId,
                    deviceId: reserveEvent.data.deviceId,
                    reason: (error as Error).message
                }
            };

            await MessageBroker.publish(failedEvent);
            console.warn('[Inventory Service] published inventory.stock.failed for request', reserveEvent.data.requestId, (error as Error).message);
        }
    }
}
