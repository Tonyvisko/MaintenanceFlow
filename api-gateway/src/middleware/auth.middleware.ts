import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';
import { IJWTPayload, IApiResponse } from '../../../shared/types/index';
import { HTTP_STATUS, ERROR_CODES } from '../../../shared/constants/index';

// Extend Express Request to include user
declare global {
    namespace Express {
        interface Request {
            user?: IJWTPayload;
            token?: string;
        }
    }
}

/**
 * JWT Verification Middleware
 * Verifies JWT token from Authorization header
 */
export const verifyJWT = (req: Request, res: Response, next: NextFunction) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(HTTP_STATUS.UNAUTHORIZED).json({
                success: false,
                status: HTTP_STATUS.UNAUTHORIZED,
                message: 'No token provided',
                error: ERROR_CODES.UNAUTHORIZED,
                timestamp: new Date(),
            } as IApiResponse<null>);
        }

        const token = authHeader.substring(7); // Remove 'Bearer ' prefix
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET || 'your-secret-key'
        ) as IJWTPayload;

        req.user = decoded;
        req.token = token;
        next();
    } catch (error) {
        if (error instanceof jwt.TokenExpiredError) {
            return res.status(HTTP_STATUS.UNAUTHORIZED).json({
                success: false,
                status: HTTP_STATUS.UNAUTHORIZED,
                message: 'Token expired',
                error: ERROR_CODES.TOKEN_EXPIRED,
                timestamp: new Date(),
            } as IApiResponse<null>);
        }

        if (error instanceof jwt.JsonWebTokenError) {
            return res.status(HTTP_STATUS.UNAUTHORIZED).json({
                success: false,
                status: HTTP_STATUS.UNAUTHORIZED,
                message: 'Invalid token',
                error: ERROR_CODES.INVALID_TOKEN,
                timestamp: new Date(),
            } as IApiResponse<null>);
        }

        res.status(HTTP_STATUS.UNAUTHORIZED).json({
            success: false,
            status: HTTP_STATUS.UNAUTHORIZED,
            message: 'Authentication failed',
            error: ERROR_CODES.UNAUTHORIZED,
            timestamp: new Date(),
        } as IApiResponse<null>);
    }
};

/**
 * Role-Based Authorization Middleware
 * Checks if user has required role
 */
export const checkRole = (...allowedRoles: string[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.user) {
            return res.status(HTTP_STATUS.UNAUTHORIZED).json({
                success: false,
                status: HTTP_STATUS.UNAUTHORIZED,
                message: 'User not authenticated',
                error: ERROR_CODES.UNAUTHORIZED,
                timestamp: new Date(),
            } as IApiResponse<null>);
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(HTTP_STATUS.FORBIDDEN).json({
                success: false,
                status: HTTP_STATUS.FORBIDDEN,
                message: 'Insufficient permissions',
                error: ERROR_CODES.FORBIDDEN,
                timestamp: new Date(),
            } as IApiResponse<null>);
        }

        next();
    };
};

/**
 * Permission-Based Authorization Middleware
 * Checks if user has specific permission
 */
export const checkPermission = (permission: string) => {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.user) {
            return res.status(HTTP_STATUS.UNAUTHORIZED).json({
                success: false,
                status: HTTP_STATUS.UNAUTHORIZED,
                message: 'User not authenticated',
                error: ERROR_CODES.UNAUTHORIZED,
                timestamp: new Date(),
            } as IApiResponse<null>);
        }

        // Check permissions array on JWT payload
        const perms = req.user.permissions || [];
        if (!Array.isArray(perms) || !perms.includes(permission)) {
            return res.status(HTTP_STATUS.FORBIDDEN).json({
                success: false,
                status: HTTP_STATUS.FORBIDDEN,
                message: 'Insufficient permissions',
                error: ERROR_CODES.FORBIDDEN,
                timestamp: new Date(),
            } as IApiResponse<null>);
        }

        next();
    };
};

/**
 * Optional JWT Middleware
 * Doesn't fail if token is not provided
 */
export const optionalJWT = (req: Request, res: Response, next: NextFunction) => {
    try {
        const authHeader = req.headers.authorization;

        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.substring(7);
            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET || 'your-secret-key'
            ) as IJWTPayload;

            req.user = decoded;
            req.token = token;
        }
    } catch (error) {
        // Silently ignore token errors for optional JWT
    }

    next();
};
