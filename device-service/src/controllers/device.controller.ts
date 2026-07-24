// Device Controller

import { Request, Response, NextFunction } from 'express';
import { DeviceService } from '../services/device.service';
import { SuccessResponse, ApiError } from '../utils/errors';

export const createDevice = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const device = await DeviceService.createDevice(req.body);
        res.status(201).json(SuccessResponse(device, 'Device created', 201));
    } catch (error) {
        next(error);
    }
};

export const getAllDevices = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const devices = await DeviceService.getAllDevices();
        res.status(200).json(SuccessResponse(
            { devices, total: devices.length },
            'Devices retrieved',
            200
        ));
    } catch (error) {
        next(error);
    }
};

export const getDeviceById = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const device = await DeviceService.getDeviceById(req.params.id);
        res.status(200).json(SuccessResponse(device, 'Device retrieved', 200));
    } catch (error) {
        next(error);
    }
};

export const updateDevice = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const device = await DeviceService.updateDevice(req.params.id, req.body);
        res.status(200).json(SuccessResponse(device, 'Device updated', 200));
    } catch (error) {
        next(error);
    }
};

export const deleteDevice = async (req: Request, res: Response, next: NextFunction) => {
    try {
        await DeviceService.deleteDevice(req.params.id);
        res.status(204).send();
    } catch (error) {
        next(error);
    }
};
