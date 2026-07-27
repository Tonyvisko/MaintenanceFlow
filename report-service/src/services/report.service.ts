// Report Service - Business Logic

import {
    IDeviceStatusReport,
    IMaintenanceReport,
    IInventoryReport,
    ICostReport,
} from '../models/report.model';
import { ReportRepository } from '../repositories/report.repository';
import { AppEvent } from '../../../shared/message-broker/events';

export class ReportService {
    static async handleEvent(event: AppEvent): Promise<void> {
        const source = event.type.split('.')[0] || null;
        await ReportRepository.createReportEvent(event.type, source, event);

        switch (event.type) {
            case 'device.lifecycle.created':
            case 'device.lifecycle.updated':
            case 'maintenance.request.created':
            case 'maintenance.request.updated':
            case 'maintenance.request.completed':
            case 'inventory.stock.reserved':
            case 'inventory.stock.failed':
            case 'inventory.low.stock.alert':
                // Store events for audit and report history.
                break;
            default:
                console.warn('[ReportService] unsupported event type', event.type);
                break;
        }
    }

    static async getDeviceStatusReport(): Promise<IDeviceStatusReport> {
        const devices = await ReportRepository.getAllDevices();
        const total = devices.length;
        const inUse = devices.filter((d: any) => d.status === 'IN_USE').length;
        const needsRepair = devices.filter((d: any) => d.status === 'NEEDS_REPAIR').length;
        const underMaintenance = devices.filter((d: any) => d.status === 'UNDER_MAINTENANCE').length;
        const retired = devices.filter((d: any) => d.status === 'RETIRED').length;
        const outOfStock = devices.filter((d: any) => d.status === 'OUT_OF_STOCK').length;
        return {
            title: 'Device Status Report',
            total,
            inUse,
            needsRepair,
            underMaintenance,
            retired,
            outOfStock,
            generatedAt: new Date(),
        };
    }

    static async getMaintenanceReport(): Promise<IMaintenanceReport> {
        const reqs = await ReportRepository.getAllMaintenanceRequests();
        const totalRequests = reqs.length;
        const completed = reqs.filter((r: any) => r.status === 'COMPLETED').length;
        const pending = reqs.filter((r: any) => r.status === 'PENDING').length;
        const cancelled = reqs.filter((r: any) => r.status === 'CANCELLED').length;
        const completionRate = totalRequests === 0 ? 0 : (completed / totalRequests) * 100;
        return {
            title: 'Maintenance Performance Report',
            totalRequests,
            completed,
            pending,
            cancelled,
            completionRate: Math.round(completionRate * 100) / 100,
            averageResponseTime: 'N/A',
            generatedAt: new Date(),
        };
    }

    static async getInventoryReport(): Promise<IInventoryReport> {
        const items = await ReportRepository.getAllInventoryItems();
        const totalItems = items.length;
        const lowStockItems = items.filter((i: any) => i.quantity <= (i.minThreshold ?? 0)).length;
        const totalValue = items.reduce((s: number, it: any) => s + ((it.price || 0) * (it.quantity || 0)), 0);
        return {
            title: 'Inventory Stock Report',
            totalItems,
            lowStockItems,
            totalValue,
            generatedAt: new Date(),
        };
    }

    static async getCostReport(): Promise<ICostReport> {
        // No cost fields currently on models; return placeholder
        return {
            title: 'Cost Analysis Report',
            totalCost: 0,
            byType: {},
            generatedAt: new Date(),
        };
    }

    static exportReport(reportType: string, format: string): { downloadUrl: string; status: string } {
        const filename = `${reportType}_report_${Date.now()}.${format}`;
        return {
            downloadUrl: `/reports/exports/${filename}`,
            status: 'generating',
        };
    }
}
