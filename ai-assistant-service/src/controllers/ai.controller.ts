// AI Controller

import { Request, Response, NextFunction } from 'express';
import { AIService } from '../services/ai.service';
import { SuccessResponse, ApiError } from '../utils/errors';

declare global {
    namespace Express {
        interface Request {
            user?: any;
        }
    }
}

export const getConsultation = async (req: Request, res: Response, next: NextFunction) => {
    try {
        if (!req.user) throw new ApiError(401, 'UNAUTHORIZED', 'Not authenticated');
        const consultation = await AIService.getConsultation(req.body, req.user.id);
        res.status(200).json(SuccessResponse(consultation, 'Consultation provided', 200));
    } catch (error) {
        next(error);
    }
};

export const getPrediction = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const prediction = AIService.getPrediction(req.body);
        res.status(200).json(SuccessResponse(prediction, 'Prediction generated', 200));
    } catch (error) {
        next(error);
    }
};

export const getChatHistory = async (req: Request, res: Response, next: NextFunction) => {
    try {
        if (!req.user) throw new ApiError(401, 'UNAUTHORIZED', 'Not authenticated');
        const result = await AIService.getChatHistory(req.user.id);
        res.status(200).json(SuccessResponse(result, 'Chat history retrieved', 200));
    } catch (error) {
        next(error);
    }
};

export const getTroubleshootingGuide = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const guide = AIService.getTroubleshootingGuide(req.params.issueType);
        res.status(200).json(SuccessResponse(guide, 'Troubleshooting guide retrieved', 200));
    } catch (error) {
        next(error);
    }
};
