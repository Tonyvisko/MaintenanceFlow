// Authentication Service - Business Logic

import jwt, { SignOptions } from 'jsonwebtoken';
import crypto from 'crypto';
import { IUser, ILoginRequest, IRegisterRequest, IActivateAccountRequest, IJWTPayload, IUserResponse } from '../models/user.model';
import { ApiError } from '../utils/errors';
import { comparePassword, hashPassword, validateEmail, validatePassword } from '../utils/helpers';
import { config } from '../config/environment';
import { UserRepository } from '../repositories/user.repository';
import { AccountNotificationService } from './account-notification.service';

/**
 * Initialize auth service: ensure default admin exists in DB
 */
export const initializeAuthService = async () => {
    const adminEmail = 'admin@maintenanceflow.com';
    const existing = await UserRepository.findByEmail(adminEmail);
    if (!existing) {
        const hashed = await hashPassword('admin123');
        await UserRepository.create({
            email: adminEmail,
            username: 'admin',
            fullName: 'System Administrator',
            password: hashed,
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
            department: 'IT',
            activationToken: undefined,
            activationTokenExpiresAt: null,
        } as any);
        console.log('✅ Default admin user created in DB');
    } else {
        console.log('ℹ️ Admin user already exists in DB');
    }
};

export class AuthService {
    private static getDefaultPermissions(role: string): string[] {
        switch (role) {
            case 'ADMIN':
                return ['user.create', 'user.read', 'user.update', 'user.delete', 'device.create', 'device.read', 'device.update', 'device.delete', 'maintenance.create', 'maintenance.read', 'maintenance.update', 'maintenance.delete', 'inventory.create', 'inventory.read', 'inventory.update', 'inventory.delete', 'report.read', 'notification.read', 'ai.access'];
            case 'MANAGER':
                return ['device.read', 'device.update', 'maintenance.create', 'maintenance.read', 'maintenance.update', 'inventory.read', 'inventory.update', 'report.read', 'notification.read'];
            case 'MAINTENANCE_STAFF':
                return ['device.read', 'maintenance.read', 'maintenance.update', 'inventory.read', 'inventory.request', 'notification.read', 'ai.access'];
            default:
                return ['device.read', 'maintenance.create', 'maintenance.read', 'notification.read'];
        }
    }

    static async register(req: IRegisterRequest): Promise<IUserResponse> {
        if (!req.email || !req.username || !req.fullName) {
            throw new ApiError(400, 'BAD_REQUEST', 'Missing required fields');
        }

        if (!validateEmail(req.email)) {
            throw new ApiError(400, 'BAD_REQUEST', 'Invalid email format');
        }

        const existingEmail = await UserRepository.findByEmail(req.email);
        if (existingEmail) throw new ApiError(409, 'CONFLICT', 'Email already registered');

        const existingUsername = await UserRepository.findByUsername(req.username);
        if (existingUsername) throw new ApiError(409, 'CONFLICT', 'Username already taken');

        const requiresActivation = !req.password;
        const activationToken = requiresActivation ? crypto.randomBytes(32).toString('hex') : undefined;
        const activationTokenExpiresAt = requiresActivation ? new Date(Date.now() + 24 * 60 * 60 * 1000) : null;
        const hashedPassword = req.password ? await hashPassword(req.password) : '';

        const created = await UserRepository.create({
            email: req.email,
            username: req.username,
            fullName: req.fullName,
            password: hashedPassword,
            role: req.role || 'USER',
            permissions: req.permissions || this.getDefaultPermissions(req.role || 'USER'),
            department: req.department || 'General',
            activationToken,
            activationTokenExpiresAt,
        } as any);

        if (requiresActivation) {
            const activationLink = `${process.env.APP_BASE_URL || 'http://localhost:3001'}/auth/activate?token=${activationToken}`;
            await AccountNotificationService.sendAccountInvitation({
                email: created.email,
                fullName: created.fullName,
                activationLink,
            });
            await AccountNotificationService.publishUserEvent('user.invitation.created', {
                eventType: 'user.invitation.created',
                userId: created.id,
                email: created.email,
                fullName: created.fullName,
                role: created.role,
                status: created.status,
                activationLink,
                timestamp: new Date().toISOString(),
            });
        }

        const { password, activationToken: _, activationTokenExpiresAt: __, ...userResponse } = created as any;
        return userResponse as IUserResponse;
    }

    static async login(req: ILoginRequest): Promise<{ token: string; user: IUserResponse }> {
        const { email, password } = req;
        if (!email || !password) throw new ApiError(400, 'BAD_REQUEST', 'Email and password required');

        const user = await UserRepository.findByEmail(email);
        if (!user) throw new ApiError(401, 'UNAUTHORIZED', 'Invalid email or password');

        if (user.status !== 'ACTIVE') throw new ApiError(401, 'UNAUTHORIZED', `User account is ${user.status.toLowerCase()}`);

        const isPasswordValid = await comparePassword(password, user.password);
        if (!isPasswordValid) throw new ApiError(401, 'UNAUTHORIZED', 'Invalid email or password');

        const token = jwt.sign({ id: user.id, email: user.email, role: user.role, username: user.username, permissions: user.permissions || [] }, config.jwtSecret as jwt.Secret, { expiresIn: config.jwtExpiry as SignOptions['expiresIn'] });

        const { password: _, ...userResponse } = user as any;
        return { token, user: userResponse as IUserResponse };
    }

    static async activateAccount(token: string, password?: string, confirmPassword?: string): Promise<IUserResponse> {
        if (!token) throw new ApiError(400, 'BAD_REQUEST', 'Activation token required');
        if (!password || !confirmPassword) throw new ApiError(400, 'BAD_REQUEST', 'Password and confirm password are required');
        if (password !== confirmPassword) throw new ApiError(400, 'BAD_REQUEST', 'Passwords do not match');
        if (!validatePassword(password)) throw new ApiError(400, 'BAD_REQUEST', 'Password must be at least 6 characters');

        const user = await UserRepository.findByActivationToken(token);
        if (!user) throw new ApiError(404, 'NOT_FOUND', 'Invalid activation token');
        if (!user.activationTokenExpiresAt || new Date() > user.activationTokenExpiresAt) throw new ApiError(401, 'TOKEN_EXPIRED', 'Activation link has expired');

        const hashed = await hashPassword(password);
        const updated = await UserRepository.update(user.id, { password: hashed, status: 'ACTIVE', emailVerified: true, activationToken: null, activationTokenExpiresAt: null } as any);
        await AccountNotificationService.publishUserEvent('user.account.activated', {
            eventType: 'user.account.activated',
            userId: updated.id,
            email: updated.email,
            fullName: updated.fullName,
            role: updated.role,
            status: updated.status,
            timestamp: new Date().toISOString(),
        });
        const { password: _, activationToken: __, activationTokenExpiresAt: ___, ...userResponse } = updated as any;
        return userResponse as IUserResponse;
    }

    static async getActivationInfo(token: string): Promise<{ email: string }> {
        const user = await UserRepository.findByActivationToken(token);
        if (!user) throw new ApiError(404, 'NOT_FOUND', 'Invalid activation token');
        if (!user.activationTokenExpiresAt || new Date() > user.activationTokenExpiresAt) throw new ApiError(401, 'TOKEN_EXPIRED', 'Activation link has expired');
        return { email: user.email };
    }

    static refreshToken(token: string): string {
        try {
            const decoded = jwt.verify(token, config.jwtSecret as jwt.Secret) as IJWTPayload;
            const newToken = jwt.sign({ id: decoded.id, email: decoded.email, role: decoded.role, username: decoded.username, permissions: decoded.permissions || [] }, config.jwtSecret as jwt.Secret, { expiresIn: config.jwtExpiry as SignOptions['expiresIn'] });
            return newToken;
        } catch (error) {
            throw new ApiError(401, 'INVALID_TOKEN', 'Failed to refresh token');
        }
    }

    static async getProfile(userId: string): Promise<IUserResponse> {
        const user = await UserRepository.findById(userId);
        if (!user) throw new ApiError(404, 'NOT_FOUND', 'User not found');
        const { password, ...userResponse } = user as any;
        return userResponse as IUserResponse;
    }

    static async getAllUsers(): Promise<IUserResponse[]> {
        const users = await UserRepository.findAll();
        return users.map((u: any) => {
            const { password, ...rest } = u as any;
            return rest as IUserResponse;
        });
    }

    static async getUserById(userId: string): Promise<IUserResponse> {
        const user = await UserRepository.findById(userId);
        if (!user) throw new ApiError(404, 'NOT_FOUND', 'User not found');
        const { password, ...userResponse } = user as any;
        return userResponse as IUserResponse;
    }

    static async updateUser(userId: string, updates: any): Promise<IUserResponse> {
        const existing = await UserRepository.findById(userId);
        if (!existing) throw new ApiError(404, 'NOT_FOUND', 'User not found');
        const updated = await UserRepository.update(userId, updates as any);
        const { password, ...userResponse } = updated as any;
        return userResponse as IUserResponse;
    }

    static async changePassword(userId: string, oldPassword: string, newPassword: string): Promise<void> {
        const user = await UserRepository.findById(userId);
        if (!user) throw new ApiError(404, 'NOT_FOUND', 'User not found');
        const isOld = await comparePassword(oldPassword, user.password);
        if (!isOld) throw new ApiError(401, 'UNAUTHORIZED', 'Current password is incorrect');
        if (!validatePassword(newPassword)) throw new ApiError(400, 'BAD_REQUEST', 'New password must be at least 6 characters');
        const hashed = await hashPassword(newPassword);
        await UserRepository.update(userId, { password: hashed } as any);
    }

    static async deleteUser(userId: string): Promise<void> {
        const user = await UserRepository.findById(userId);
        if (!user) throw new ApiError(404, 'NOT_FOUND', 'User not found');
        await UserRepository.delete(userId);
    }
}
