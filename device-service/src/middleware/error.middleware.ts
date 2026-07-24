// Error Middleware

import { Request, Response, NextFunction } from 'express';
import { ApiError, ErrorResponse } from '../utils/errors';
import { handlePrismaError } from '../utils/prismaError';

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
    console.error('Error:', err);

    if (err instanceof ApiError) {
        return res.status(err.statusCode).json(ErrorResponse(err.statusCode, err.code, err.message));
    }

    if (handlePrismaError(err, res)) return;

    res.status(500).json(ErrorResponse(500, 'INTERNAL_SERVER_ERROR', err.message || 'Internal server error'));
};

export const notFoundHandler = (req: Request, res: Response, next: NextFunction) => {
    const error = new ApiError(404, 'NOT_FOUND', `Cannot ${req.method} ${req.path}`);
    next(error);
};

export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
    const start = Date.now();
    res.on('finish', () => {
        const duration = Date.now() - start;
        console.log(`[${new Date().toISOString()}] ${req.method} ${req.path} - ${res.statusCode} (${duration}ms)`);
    });
    next();
};
