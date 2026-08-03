// User Controller - HTTP Request Handlers

import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';
import { SuccessResponse, ApiError } from '../utils/errors';

declare global {
    namespace Express {
        interface Request {
            user?: any;
        }
    }
}

/**
 * GET /me
 * Get current user profile
 */
export const getProfile = async (req: Request, res: Response, next: NextFunction) => {
    try {
        if (!req.user) {
            throw new ApiError(401, 'UNAUTHORIZED', 'Not authenticated');
        }
        const user = await AuthService.getProfile(req.user.id);
        res.status(200).json(SuccessResponse(user, 'Profile retrieved', 200));
    } catch (error) {
        next(error);
    }
};

/**
 * PUT /me
 * Update current user profile
 */
export const updateProfile = async (req: Request, res: Response, next: NextFunction) => {
    try {
        if (!req.user) {
            throw new ApiError(401, 'UNAUTHORIZED', 'Not authenticated');
        }
        const { fullName, phone, department } = req.body as any;
        const user = await AuthService.updateUser(req.user.id, {
            fullname: fullName ?? req.body.fullname,
            phone,
            department,
        });
        res.status(200).json(SuccessResponse(user, 'Profile updated', 200));
    } catch (error) {
        next(error);
    }
};

/**
 * POST /me/change-password
 * Change password
 */
export const changePassword = async (req: Request, res: Response, next: NextFunction) => {
    try {
        if (!req.user) {
            throw new ApiError(401, 'UNAUTHORIZED', 'Not authenticated');
        }
        const { oldPassword, newPassword } = req.body;
        if (!oldPassword || !newPassword) {
            throw new ApiError(400, 'BAD_REQUEST', 'Old and new password required');
        }
        await AuthService.changePassword(req.user.id, oldPassword, newPassword);
        res.status(200).json(SuccessResponse({}, 'Password changed successfully', 200));
    } catch (error) {
        next(error);
    }
};

/**
 * GET /users
 * Get all users (admin only)
 */
export const getAllUsers = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const users = await AuthService.getAllUsers();
        res.status(200).json(SuccessResponse({ users, total: users.length, page: 1, limit: users.length, totalPages: 1 }, 'Users retrieved', 200));
    } catch (error) {
        next(error);
    }
};

/**
 * GET /users/:id
 * Get user by ID (admin only)
 */
export const getUserById = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        const user = await AuthService.getUserById(id);
        res.status(200).json(SuccessResponse(user, 'User retrieved', 200));
    } catch (error) {
        next(error);
    }
};

/**
 * PUT /users/:id
 * Update user (admin only)
 */
export const updateUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        const user = await AuthService.updateUser(id, req.body);
        res.status(200).json(SuccessResponse(user, 'User updated', 200));
    } catch (error) {
        next(error);
    }
};

/**
 * DELETE /users/:id
 * Delete user (admin only)
 */
export const deleteUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        await AuthService.deleteUser(id);
        res.status(204).send();
    } catch (error) {
        next(error);
    }
};

/**
 * POST /users/admin-create
 * Create user account by admin (admin only)
 */
export const adminCreateUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const payload = req.body as any;
        const createdUser = await AuthService.register({
            ...payload,
            fullname: payload.fullName ?? payload.fullname,
            dob: payload.birthdate ?? payload.dob,
            isAdminCreated: true,
        });
        res.status(201).json(SuccessResponse(createdUser, 'User created by admin', 201));
    } catch (error) {
        next(error);
    }
};
