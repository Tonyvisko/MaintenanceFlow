import { buildMaintenanceEventPayload } from './eventPayloads';

export interface EventPublisher {
    publish(payload: ReturnType<typeof buildMaintenanceEventPayload>): Promise<void>;
}

export class InMemoryEventPublisher implements EventPublisher {
    private static instance: InMemoryEventPublisher | null = null;

    static getInstance(): InMemoryEventPublisher {
        if (!InMemoryEventPublisher.instance) {
            InMemoryEventPublisher.instance = new InMemoryEventPublisher();
        }
        return InMemoryEventPublisher.instance;
    }

    private readonly events: Array<ReturnType<typeof buildMaintenanceEventPayload>> = [];

    async publish(payload: ReturnType<typeof buildMaintenanceEventPayload>): Promise<void> {
        this.events.push(payload);
        console.log(`[maintenance-service] event published: ${payload.type}`);
    }

    getEvents(): Array<ReturnType<typeof buildMaintenanceEventPayload>> {
        return this.events;
    }
}
