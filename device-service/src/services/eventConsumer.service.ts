import { DeviceRepository } from '../repositories/device.repository';
import { AppEvent, MaintenanceRequestUpdatedEvent, MaintenanceRequestCompletedEvent } from '../../../shared/message-broker/events';
import { DeviceStatus } from '../../../shared/types/index';

export class EventConsumerService {
    static async handleMaintenanceEvent(event: AppEvent): Promise<void> {
        if (!event?.type || !event?.data) return;

        let statusUpdate: DeviceStatus | null = null;

        if (event.type === 'maintenance.request.updated') {
            statusUpdate = this.mapMaintenanceStatus((event as MaintenanceRequestUpdatedEvent).data.status);
        }

        if (event.type === 'maintenance.request.completed') {
            statusUpdate = DeviceStatus.IN_USE;
        }

        if (!statusUpdate) return;

        const maintenanceEvent = event as MaintenanceRequestUpdatedEvent | MaintenanceRequestCompletedEvent;
        const deviceId = maintenanceEvent.data.deviceId;
        if (!deviceId) return;

        await DeviceRepository.update(deviceId, { status: statusUpdate });
        console.log('[Device Service] updated device status to', statusUpdate, 'for device', deviceId);
    }

    private static mapMaintenanceStatus(status: string): DeviceStatus | null {
        switch (status) {
            case 'APPROVED':
            case 'IN_PROGRESS':
                return DeviceStatus.UNDER_MAINTENANCE;
            case 'REJECTED':
                return DeviceStatus.NEEDS_REPAIR;
            case 'COMPLETED':
                return DeviceStatus.IN_USE;
            case 'PENDING':
                return DeviceStatus.NOT_IN_USE;
            default:
                return null;
        }
    }
}
