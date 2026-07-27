import test from 'node:test';
import assert from 'node:assert/strict';
import { MaintenanceStatus } from '../../../shared/types/index';
import { buildMaintenanceEventPayload } from './eventPayloads';

test('buildMaintenanceEventPayload includes the maintenance request status and identifiers', () => {
    const payload = buildMaintenanceEventPayload({
        requestId: 'req-1',
        deviceId: 'dev-1',
        reportedBy: 'user-1',
        status: MaintenanceStatus.APPROVED
    });

    assert.equal(payload.type, 'maintenance.request.updated');
    assert.equal(payload.data.requestId, 'req-1');
    assert.equal(payload.data.deviceId, 'dev-1');
    assert.equal(payload.data.status, MaintenanceStatus.APPROVED);
    assert.equal(payload.data.reportedBy, 'user-1');
});
