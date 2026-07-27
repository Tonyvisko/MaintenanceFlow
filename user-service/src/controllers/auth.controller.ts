// Authentication Controller - HTTP Request Handlers

import { Request, Response, NextFunction } from 'express';
import { AuthService, initializeAuthService } from '../services/auth.service';
import { SuccessResponse, ApiError } from '../utils/errors';

// Initialize auth service
export const initAuth = async () => {
    await initializeAuthService();
};

/**
 * POST /auth/register
 * Register new user
 */
export const register = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const user = await AuthService.register(req.body);
        res.status(201).json(SuccessResponse(user, 'User registered successfully', 201));
    } catch (error) {
        next(error);
    }
};

/**
 * POST /auth/login
 * Login and get JWT token
 */
export const login = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await AuthService.login(req.body);
        res.status(200).json(SuccessResponse(result, 'Login successful', 200));
    } catch (error) {
        next(error);
    }
};

/**
 * POST /auth/refresh
 * Refresh JWT token
 */
export const refreshToken = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { token } = req.body;
        if (!token) {
            throw new ApiError(400, 'BAD_REQUEST', 'Token required');
        }
        const newToken = AuthService.refreshToken(token);
        res.status(200).json(SuccessResponse({ token: newToken }, 'Token refreshed', 200));
    } catch (error) {
        next(error);
    }
};

