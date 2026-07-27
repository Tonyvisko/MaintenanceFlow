import { InventoryRepository } from '../repositories/inventory.repository';
import { MessageBroker } from '../../../shared/message-broker/broker';
import { AppEvent, InventoryStockReserveEvent, InventoryStockReservedEvent, InventoryStockFailedEvent, InventoryLowStockAlertEvent } from '../../../shared/message-broker/events';
import { ROUTING_KEYS, EXCHANGES } from '../../../shared/message-broker/constants';

export class EventConsumerService {
    static async handleInventoryReserve(event: AppEvent): Promise<void> {
        if (event.type !== 'inventory.stock.reserve') return;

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

                // Use transaction-safe reserve to prevent race conditions
                const reserved = await InventoryRepository.reserveStockTransaction(
                    item.id,
                    1,
                    reserveEvent.data.requestId
                );

                if (!reserved) {
                    throw new Error(`Insufficient inventory for part '${partId}' (current: ${item.quantity})`);
                }

                reservedItems.push({ itemId: item.id, quantity: 1 });

                // Check if low stock after reservation
                if (reserved.quantity <= (reserved.minThreshold ?? 0)) {
                    await this.publishLowStockAlert(reserved);
                }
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

    /**
     * Publish low stock alert event
     */
    private static async publishLowStockAlert(item: any): Promise<void> {
        const alertEvent: InventoryLowStockAlertEvent = {
            type: 'inventory.low.stock.alert',
            data: {
                itemId: item.id,
                itemCode: item.code,
                itemName: item.name,
                currentQuantity: item.quantity,
                minThreshold: item.minThreshold ?? 0,
                alertedAt: new Date().toISOString()
            }
        };

        try {
            await MessageBroker.publish(alertEvent);
            console.log('[Inventory Service] published low stock alert for item', item.code);
        } catch (error) {
            console.error('[Inventory Service] failed to publish low stock alert:', error);
        }
    }
}
