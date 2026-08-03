// Authentication Middleware

import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/errors';
import { config } from '../config/environment';

declare global {
    namespace Express {
        interface Request {
            user?: any;
            token?: string;
        }
    }
}

/**
 * Verify JWT token from Authorization header
 */
export const verifyJWT = (req: Request, res: Response, next: NextFunction) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new ApiError(401, 'UNAUTHORIZED', 'Missing or invalid Authorization header');
        }

        const token = authHeader.slice(7); // Remove 'Bearer ' prefix

        try {
            const decoded = jwt.verify(token, config.jwtSecret);
            req.user = decoded;
            req.token = token;
            next();
        } catch (jwtError: any) {
            if (jwtError.name === 'TokenExpiredError') {
                throw new ApiError(401, 'TOKEN_EXPIRED', 'Token has expired');
            } else if (jwtError.name === 'JsonWebTokenError') {
                throw new ApiError(401, 'INVALID_TOKEN', 'Invalid token');
            }
            throw jwtError;
        }
    } catch (error) {
        next(error);
    }
};

/**
 * Optional JWT verification (doesn't fail if no token)
 */
export const optionalJWT = (req: Request, res: Response, next: NextFunction) => {
    try {
        const authHeader = req.headers.authorization;

        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.slice(7);
            try {
                const decoded = jwt.verify(token, config.jwtSecret);
                req.user = decoded;
                req.token = token;
            } catch (jwtError) {
                // Silently ignore JWT errors for optional verification
            }
        }
        next();
    } catch (error) {
        next(error);
    }
};

/**
 * Check if user has required roles
 */
export const checkRole = (...allowedRoles: string[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.user) {
            return next(new ApiError(401, 'UNAUTHORIZED', 'Authentication required'));
        }

        const userRole = req.user.role?.toUpperCase();
        if (!allowedRoles.map((role) => role.toUpperCase()).includes(userRole)) {
            return next(new ApiError(403, 'FORBIDDEN', 'Insufficient permissions'));
        }

        next();
    };
};

/**
 * Check if user has specific permission
 */
export const checkPermission = (permission: string) => {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.user) {
            return next(new ApiError(401, 'UNAUTHORIZED', 'Authentication required'));
        }

        // TODO: Implement permission checking based on role
        next();
    };
};
