import { Request, Response, NextFunction } from 'express';
import { IApiResponse } from '../../../shared/types/index';
import { HTTP_STATUS, ERROR_CODES } from '../../../shared/constants/index';

/**
 * Custom Error Class
 */
export class ApiError extends Error {
    statusCode: number;
    code: string;

    constructor(
        message: string,
        statusCode: number = HTTP_STATUS.INTERNAL_SERVER_ERROR,
        code: string = ERROR_CODES.INTERNAL_SERVER_ERROR
    ) {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
    }
}

/**
 * Global Error Handling Middleware
 */
export const errorHandler = (
    err: any,
    req: Request,
    res: Response,
    next: NextFunction
) => {
    console.error('Error:', err);

    let statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR;
    let message = 'Internal Server Error';
    let code = ERROR_CODES.INTERNAL_SERVER_ERROR;
    let error: string | undefined;

    if (err instanceof ApiError) {
        statusCode = err.statusCode;
        message = err.message;
        code = err.code;
    } else if (err instanceof Error) {
        message = err.message;
        error = err.stack;
    }

    const response: IApiResponse<null> = {
        success: false,
        status: statusCode,
        message,
        error: code,
        timestamp: new Date(),
    };

    res.status(statusCode).json(response);
};

/**
 * 404 Not Found Handler
 */
export const notFoundHandler = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const error = new ApiError(
        `Route ${req.originalUrl} not found`,
        HTTP_STATUS.NOT_FOUND,
        ERROR_CODES.NOT_FOUND
    );
    next(error);
};

/**
 * Request Logger Middleware
 */
export const requestLogger = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const start = Date.now();

    res.on('finish', () => {
        const duration = Date.now() - start;
        console.log(
            `[${new Date().toISOString()}] ${req.method} ${req.path} - ${res.statusCode} - ${duration}ms`
        );
    });

    next();
};
