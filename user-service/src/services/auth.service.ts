// Authentication Service - Business Logic

import jwt, { SignOptions } from 'jsonwebtoken';
import crypto from 'crypto';
import { IUser, ILoginRequest, IRegisterRequest, IActivateAccountRequest, IJWTPayload, IUserResponse } from '../models/user.model';
import { ApiError, ErrorResponse } from '../utils/errors';
import { comparePassword, generateId, hashPassword, validateEmail, validatePassword } from '../utils/helpers';
import { config } from '../config/environment';

// In-memory storage (replace with database in Day 19)
const users = new Map<string, IUser>();

// Create default admin user
const adminUser: IUser = {
    id: generateId('user'),
    email: 'admin@maintenanceflow.com',
    username: 'admin',
    fullName: 'System Administrator',
    password: '', // Will be hashed
    role: 'ADMIN',
    permissions: [
        'user.create',
        'user.read',
        'user.update',
        'user.delete',
        'device.create',
        'device.read',
        'device.update',
        'device.delete',
        'maintenance.create',
        'maintenance.read',
        'maintenance.update',
        'maintenance.delete',
        'inventory.create',
        'inventory.read',
        'inventory.update',
        'inventory.delete',
        'report.read',
        'notification.read',
        'ai.access'
    ],
    status: 'ACTIVE',
    department: 'IT',
    emailVerified: true,
    createdAt: new Date(),
    updatedAt: new Date(),
};

export const initializeAuthService = async () => {
    adminUser.password = await hashPassword('admin123');
    users.set(adminUser.id, adminUser);
    console.log('✅ Default admin user created');
};

export class AuthService {
    private static getDefaultPermissions(role: string): string[] {
        switch (role) {
            case 'ADMIN':
                return [
                    'user.create', 'user.read', 'user.update', 'user.delete',
                    'device.create', 'device.read', 'device.update', 'device.delete',
                    'maintenance.create', 'maintenance.read', 'maintenance.update', 'maintenance.delete',
                    'inventory.create', 'inventory.read', 'inventory.update', 'inventory.delete',
                    'report.read', 'notification.read', 'ai.access'
                ];
            case 'MANAGER':
                return [
                    'device.read', 'device.update',
                    'maintenance.create', 'maintenance.read', 'maintenance.update',
                    'inventory.read', 'inventory.update',
                    'report.read', 'notification.read'
                ];
            case 'MAINTENANCE_STAFF':
                return [
                    'device.read',
                    'maintenance.read', 'maintenance.update',
                    'inventory.read', 'inventory.request',
                    'notification.read', 'ai.access'
                ];
            default:
                return [
                    'device.read',
                    'maintenance.create', 'maintenance.read',
                    'notification.read'
                ];
        }
    }

    /**
     * Register new user
     */
    static async register(req: IRegisterRequest): Promise<IUserResponse> {
        if (!req.email || !req.username || !req.fullName) {
            throw new ApiError(400, 'BAD_REQUEST', 'Missing required fields');
        }

        const role = req.role || 'USER';
        const permissions = req.permissions || this.getDefaultPermissions(role);

        if (!validateEmail(req.email)) {
            throw new ApiError(400, 'BAD_REQUEST', 'Invalid email format');
        }

        const existingEmail = Array.from(users.values()).find(u => u.email === req.email);
        if (existingEmail) {
            throw new ApiError(409, 'CONFLICT', 'Email already registered');
        }

        const existingUsername = Array.from(users.values()).find(u => u.username === req.username);
        if (existingUsername) {
            throw new ApiError(409, 'CONFLICT', 'Username already taken');
        }

        const activationToken = crypto.randomBytes(32).toString('hex');
        const activationTokenExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
        const hashedPassword = req.password ? await hashPassword(req.password) : '';

        const newUser: IUser = {
            id: generateId('user'),
            email: req.email,
            username: req.username,
            fullName: req.fullName,
            password: hashedPassword,
            role,
            permissions,
            status: req.password ? 'ACTIVE' : 'PENDING_ACTIVATION',
            department: req.department || 'General',
            activationToken,
            activationTokenExpiresAt,
            emailVerified: false,
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        users.set(newUser.id, newUser);

        const activationLink = `${process.env.APP_BASE_URL || 'http://localhost:3001'}/auth/activate?token=${activationToken}`;
        console.log(`📧 Activation email would be sent to ${newUser.email}`);
        console.log(`🔗 Activation link: ${activationLink}`);

        const { password, activationToken: _, activationTokenExpiresAt: __, ...userResponse } = newUser;
        return userResponse as IUserResponse;
    }

    /**
     * Login user and generate JWT token
     */
    static async login(req: ILoginRequest): Promise<{ token: string; user: IUserResponse }> {
        const { email, password } = req;

        if (!email || !password) {
            throw new ApiError(400, 'BAD_REQUEST', 'Email and password required');
        }

        // Find user by email
        const user = Array.from(users.values()).find(u => u.email === email);
        if (!user) {
            throw new ApiError(401, 'UNAUTHORIZED', 'Invalid email or password');
        }

        if (user.status !== 'ACTIVE') {
            throw new ApiError(401, 'UNAUTHORIZED', `User account is ${user.status.toLowerCase()}`);
        }

        // Verify password
        const isPasswordValid = await comparePassword(password, user.password);
        if (!isPasswordValid) {
            throw new ApiError(401, 'UNAUTHORIZED', 'Invalid email or password');
        }

        // Generate JWT token
        const token = jwt.sign(
            {
                id: user.id,
                email: user.email,
                role: user.role,
                username: user.username,
                permissions: user.permissions || [],
            },
            config.jwtSecret as jwt.Secret,
            { expiresIn: config.jwtExpiry as SignOptions['expiresIn'] }
        );

        // Return token and user (without password)
        const { password: _, ...userResponse } = user;
        return {
            token,
            user: userResponse as IUserResponse,
        };
    }

    static async activateAccount(token: string, password?: string, confirmPassword?: string): Promise<IUserResponse> {
        if (!token) {
            throw new ApiError(400, 'BAD_REQUEST', 'Activation token required');
        }

        if (!password || !confirmPassword) {
            throw new ApiError(400, 'BAD_REQUEST', 'Password and confirm password are required');
        }

        if (password !== confirmPassword) {
            throw new ApiError(400, 'BAD_REQUEST', 'Passwords do not match');
        }

        if (!validatePassword(password)) {
            throw new ApiError(400, 'BAD_REQUEST', 'Password must be at least 6 characters');
        }

        const user = Array.from(users.values()).find(u => u.activationToken === token);
        if (!user) {
            throw new ApiError(404, 'NOT_FOUND', 'Invalid activation token');
        }

        if (!user.activationTokenExpiresAt || new Date() > user.activationTokenExpiresAt) {
            throw new ApiError(401, 'TOKEN_EXPIRED', 'Activation link has expired');
        }

        const hashedPassword = await hashPassword(password);
        user.password = hashedPassword;
        user.status = 'ACTIVE';
        user.emailVerified = true;
        user.activationToken = undefined;
        user.activationTokenExpiresAt = null;
        user.updatedAt = new Date();

        users.set(user.id, user);

        const { password: _, activationToken: __, activationTokenExpiresAt: ___, ...userResponse } = user;
        return userResponse as IUserResponse;
    }

    static getActivationInfo(token: string): { email: string } {
        const user = Array.from(users.values()).find(u => u.activationToken === token);
        if (!user) {
            throw new ApiError(404, 'NOT_FOUND', 'Invalid activation token');
        }

        if (!user.activationTokenExpiresAt || new Date() > user.activationTokenExpiresAt) {
            throw new ApiError(401, 'TOKEN_EXPIRED', 'Activation link has expired');
        }

        return { email: user.email };
    }

    /**
     * Refresh JWT token
     */
    static refreshToken(token: string): string {
        try {
            const decoded = jwt.verify(token, config.jwtSecret as jwt.Secret) as IJWTPayload;
            const newToken = jwt.sign(
                {
                    id: decoded.id,
                    email: decoded.email,
                    role: decoded.role,
                    username: decoded.username,
                    permissions: decoded.permissions || [],
                },
                config.jwtSecret as jwt.Secret,
                { expiresIn: config.jwtExpiry as SignOptions['expiresIn'] }
            );
            return newToken;
        } catch (error) {
            throw new ApiError(401, 'INVALID_TOKEN', 'Failed to refresh token');
        }
    }

    /**
     * Get user profile
     */
    static getProfile(userId: string): IUserResponse {
        const user = users.get(userId);
        if (!user) {
            throw new ApiError(404, 'NOT_FOUND', 'User not found');
        }
        const { password, ...userResponse } = user;
        return userResponse as IUserResponse;
    }

    /**
     * Get all users (admin only)
     */
    static getAllUsers(): IUserResponse[] {
        return Array.from(users.values()).map(user => {
            const { password, ...userResponse } = user;
            return userResponse as IUserResponse;
        });
    }

    /**
     * Get user by ID
     */
    static getUserById(userId: string): IUserResponse {
        const user = users.get(userId);
        if (!user) {
            throw new ApiError(404, 'NOT_FOUND', 'User not found');
        }
        const { password, ...userResponse } = user;
        return userResponse as IUserResponse;
    }

    /**
     * Update user
     */
    static updateUser(userId: string, updates: any): IUserResponse {
        const user = users.get(userId);
        if (!user) {
            throw new ApiError(404, 'NOT_FOUND', 'User not found');
        }

        // Update fields
        if (updates.fullName) user.fullName = updates.fullName;
        if (updates.phone) user.phone = updates.phone;
        if (updates.department) user.department = updates.department;
        if (updates.role) user.role = updates.role;
        if (updates.status) user.status = updates.status;

        user.updatedAt = new Date();
        users.set(userId, user);

        const { password, ...userResponse } = user;
        return userResponse as IUserResponse;
    }

    /**
     * Change password
     */
    static async changePassword(userId: string, oldPassword: string, newPassword: string): Promise<void> {
        const user = users.get(userId);
        if (!user) {
            throw new ApiError(404, 'NOT_FOUND', 'User not found');
        }

        // Verify old password
        const isOldPasswordValid = await comparePassword(oldPassword, user.password);
        if (!isOldPasswordValid) {
            throw new ApiError(401, 'UNAUTHORIZED', 'Current password is incorrect');
        }

        // Validate new password
        if (!validatePassword(newPassword)) {
            throw new ApiError(400, 'BAD_REQUEST', 'New password must be at least 6 characters');
        }

        // Hash and update
        user.password = await hashPassword(newPassword);
        user.updatedAt = new Date();
        users.set(userId, user);
    }

    /**
     * Delete user
     */
    static deleteUser(userId: string): void {
        const user = users.get(userId);
        if (!user) {
            throw new ApiError(404, 'NOT_FOUND', 'User not found');
        }
        users.delete(userId);
    }
}
