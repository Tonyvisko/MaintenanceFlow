// Maintenance Controller

import { Request, Response, NextFunction } from 'express';
import { MaintenanceService } from '../services/maintenance.service';
import { SuccessResponse, ApiError } from '../utils/errors';

declare global {
    namespace Express {
        interface Request {
            user?: any;
        }
    }
}

export const createRequest = async (req: Request, res: Response, next: NextFunction) => {
    try {
        if (!req.user) throw new ApiError(401, 'UNAUTHORIZED', 'Not authenticated');
        const request = await MaintenanceService.createRequest(req.body, req.user.id);
        res.status(201).json(SuccessResponse(request, 'Request created', 201));
    } catch (error) {
        next(error);
    }
};

export const getAllRequests = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const requests = await MaintenanceService.getAllRequests();
        res.status(200).json(SuccessResponse(
            { requests, total: requests.length },
            'Requests retrieved',
            200
        ));
    } catch (error) {
        next(error);
    }
};

export const getRequestById = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const request = await MaintenanceService.getRequestById(req.params.id);
        res.status(200).json(SuccessResponse(request, 'Request retrieved', 200));
    } catch (error) {
        next(error);
    }
};

export const updateRequest = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const request = await MaintenanceService.updateRequest(req.params.id, req.body);
        res.status(200).json(SuccessResponse(request, 'Request updated', 200));
    } catch (error) {
        next(error);
    }
};

export const approveRequest = async (req: Request, res: Response, next: NextFunction) => {
    try {
        if (!req.user) throw new ApiError(401, 'UNAUTHORIZED', 'Not authenticated');
        const request = await MaintenanceService.approveRequest(req.params.id, req.user.id);
        res.status(200).json(SuccessResponse(request, 'Request approved', 200));
    } catch (error) {
        next(error);
    }
};

export const rejectRequest = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { reason } = req.body;
        const request = await MaintenanceService.rejectRequest(req.params.id, reason || 'No reason provided');
        res.status(200).json(SuccessResponse(request, 'Request rejected', 200));
    } catch (error) {
        next(error);
    }
};

export const deleteRequest = async (req: Request, res: Response, next: NextFunction) => {
    try {
        await MaintenanceService.deleteRequest(req.params.id);
        res.status(204).send();
    } catch (error) {
        next(error);
    }
};
