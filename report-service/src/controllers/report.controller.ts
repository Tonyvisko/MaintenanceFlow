// Report Controller

import { Request, Response, NextFunction } from 'express';
import { ReportService } from '../services/report.service';
import { SuccessResponse, ApiError } from '../utils/errors';

export const getDeviceStatusReport = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const report = await ReportService.getDeviceStatusReport();
        res.status(200).json(SuccessResponse(report, 'Device status report retrieved', 200));
    } catch (error) {
        next(error);
    }
};

export const getMaintenanceReport = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const report = await ReportService.getMaintenanceReport();
        res.status(200).json(SuccessResponse(report, 'Maintenance report retrieved', 200));
    } catch (error) {
        next(error);
    }
};

export const getInventoryReport = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const report = await ReportService.getInventoryReport();
        res.status(200).json(SuccessResponse(report, 'Inventory report retrieved', 200));
    } catch (error) {
        next(error);
    }
};

export const getCostReport = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const report = await ReportService.getCostReport();
        res.status(200).json(SuccessResponse(report, 'Cost report retrieved', 200));
    } catch (error) {
        next(error);
    }
};

export const exportReport = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { reportType, format } = req.body;
        if (!reportType || !format) {
            throw new ApiError(400, 'BAD_REQUEST', 'Report type and format required');
        }
        const result = ReportService.exportReport(reportType, format);
        res.status(202).json(SuccessResponse(result, 'Report export in progress', 202));
    } catch (error) {
        next(error);
    }
};
