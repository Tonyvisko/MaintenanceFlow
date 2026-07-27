import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/errors';
import { validateEmail, validatePassword, validateBirthdate } from '../utils/helpers';
import { IRegisterRequest, ILoginRequest, IUserUpdateRequest } from '../models/user.model';

const allowedRoles = ['ADMIN', 'MANAGER', 'MAINTENANCE_STAFF', 'USER'];
const allowedStatuses = ['ACTIVE', 'INACTIVE', 'SUSPENDED', 'PENDING_ACTIVATION'];

export const validateRegisterRequest = (req: Request, res: Response, next: NextFunction) => {
    const payload = req.body as IRegisterRequest;
    const { email, username, fullName, birthdate, password, role } = payload;

    if (!email || !username || !fullName || !birthdate) {
        return next(new ApiError(400, 'BAD_REQUEST', 'Email, username, fullName, and birthdate are required'));
    }

    if (password !== undefined && password !== null) {
        return next(new ApiError(400, 'BAD_REQUEST', 'Password must not be provided during admin user creation'));
    }

    if (!validateEmail(email)) {
        return next(new ApiError(400, 'BAD_REQUEST', 'Invalid email format'));
    }

    if (!validateBirthdate(birthdate)) {
        return next(new ApiError(400, 'BAD_REQUEST', 'Invalid birthdate format'));
    }

    if (role && !allowedRoles.includes(role)) {
        return next(new ApiError(400, 'BAD_REQUEST', `Role must be one of: ${allowedRoles.join(', ')}`));
    }

    next();
};

export const validateLoginRequest = (req: Request, res: Response, next: NextFunction) => {
    const payload = req.body as ILoginRequest;
    const { email, password } = payload;

    if (!email || !password) {
        return next(new ApiError(400, 'BAD_REQUEST', 'Email and password are required'));
    }

    if (!validateEmail(email)) {
        return next(new ApiError(400, 'BAD_REQUEST', 'Invalid email format'));
    }

    next();
};

export const validateRefreshTokenRequest = (req: Request, res: Response, next: NextFunction) => {
    const { token } = req.body;
    if (!token) {
        return next(new ApiError(400, 'BAD_REQUEST', 'Token required'));
    }
    next();
};

export const validateChangePasswordRequest = (req: Request, res: Response, next: NextFunction) => {
    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword) {
        return next(new ApiError(400, 'BAD_REQUEST', 'Old and new password required'));
    }
    if (!validatePassword(newPassword)) {
        return next(new ApiError(400, 'BAD_REQUEST', 'New password must be at least 6 characters'));
    }
    next();
};

export const validateUpdateProfileRequest = (req: Request, res: Response, next: NextFunction) => {
    const payload = req.body as IUserUpdateRequest;
    const { fullName, phone, department } = payload;

    if (fullName !== undefined && typeof fullName !== 'string') {
        return next(new ApiError(400, 'BAD_REQUEST', 'fullName must be a string'));
    }
    if (phone !== undefined && typeof phone !== 'string') {
        return next(new ApiError(400, 'BAD_REQUEST', 'phone must be a string'));
    }
    if (department !== undefined && typeof department !== 'string') {
        return next(new ApiError(400, 'BAD_REQUEST', 'department must be a string'));
    }

    next();
};

export const validateAdminCreateUserRequest = (req: Request, res: Response, next: NextFunction) => {
    const payload = req.body as IRegisterRequest;
    const { email, username, fullName, birthdate, password, role } = payload;

    if (!email || !username || !fullName || !birthdate) {
        return next(new ApiError(400, 'BAD_REQUEST', 'Email, username, fullName, and birthdate are required'));
    }

    if (password !== undefined && password !== null) {
        return next(new ApiError(400, 'BAD_REQUEST', 'Password must not be provided during admin user creation'));
    }

    if (!validateEmail(email)) {
        return next(new ApiError(400, 'BAD_REQUEST', 'Invalid email format'));
    }

    if (!validateBirthdate(birthdate)) {
        return next(new ApiError(400, 'BAD_REQUEST', 'Invalid birthdate format'));
    }

    if (role && !allowedRoles.includes(role)) {
        return next(new ApiError(400, 'BAD_REQUEST', `Role must be one of: ${allowedRoles.join(', ')}`));
    }

    next();
};

export const validateUpdateUserRequest = (req: Request, res: Response, next: NextFunction) => {
    const payload = req.body as IUserUpdateRequest;
    const { fullName, phone, department, role, status } = payload;

    if (role !== undefined && !allowedRoles.includes(role)) {
        return next(new ApiError(400, 'BAD_REQUEST', `Role must be one of: ${allowedRoles.join(', ')}`));
    }
    if (status !== undefined && !allowedStatuses.includes(status)) {
        return next(new ApiError(400, 'BAD_REQUEST', `Status must be one of: ${allowedStatuses.join(', ')}`));
    }
    if (fullName !== undefined && typeof fullName !== 'string') {
        return next(new ApiError(400, 'BAD_REQUEST', 'fullName must be a string'));
    }
    if (phone !== undefined && typeof phone !== 'string') {
        return next(new ApiError(400, 'BAD_REQUEST', 'phone must be a string'));
    }
    if (department !== undefined && typeof department !== 'string') {
        return next(new ApiError(400, 'BAD_REQUEST', 'department must be a string'));
    }

    next();
};
