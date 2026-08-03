// Authentication Service - Business Logic

import jwt, { SignOptions } from 'jsonwebtoken';
import { ILoginRequest, IRegisterRequest, IJWTPayload, IUserRecord, IUserResponse } from '../models/user.model';
import { ApiError } from '../utils/errors';
import { comparePassword, hashPassword, validateEmail, validatePassword } from '../utils/helpers';
import { config } from '../config/environment';
import { UserRepository } from '../repositories/user.repository';
import UserService from './user.service';
import { MessageBroker } from '../../../shared/message-broker/broker';
import { UserCreatedEvent } from '../../../shared/message-broker/events';

/**
 * Startup initialization is intentionally disabled.
 * No default user or seed data is created from code; all data must come from DB.
 */
export const initializeAuthService = async () => {
    return Promise.resolve();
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

    private static toUserResponse(user: IUserRecord, role?: string, permissions?: string[]): IUserResponse {
        return {
            user_id: user.user_id,
            username: user.username,
            fullname: user.fullname,
            email: user.email,
            phone: user.phone ?? null,
            user_status: user.user_status,
            created_at: user.created_at,
            updated_at: user.updated_at,
            role,
            permissions,
        };
    }

    static async register(req: IRegisterRequest): Promise<IUserResponse> {
        if (!req.email || !req.username || !req.fullname || !req.phone) {
            throw new ApiError(400, 'BAD_REQUEST', 'Missing required fields');
        }

        if (!validateEmail(req.email)) {
            throw new ApiError(400, 'BAD_REQUEST', 'Invalid email format');
        }

        const existingEmail = await UserRepository.findByEmail(req.email);
        if (existingEmail) throw new ApiError(409, 'CONFLICT', 'Email already registered');

        const existingUsername = await UserRepository.findByUsername(req.username);
        if (existingUsername) throw new ApiError(409, 'CONFLICT', 'Username already taken');

        const passwordToUse = req.password || `${req.username}@123`;
        const hashedPassword = await hashPassword(passwordToUse);

        const created = await UserRepository.create({
            email: req.email,
            username: req.username,
            fullname: req.fullname,
            password: hashedPassword,
            phone: req.phone,
            dob: req.dob,
            role: req.role || 'USER',
            permissions: req.permissions || this.getDefaultPermissions(req.role || 'USER'),
        } as any);

        const permsAfterCreate = await UserService.getPermissionsForUser(created.user_id);
        const roleAfterCreate = req.role || (await UserService.getRoleForUser(created.user_id)) || 'USER';

        const createdEvent: UserCreatedEvent = {
            type: 'user.created',
            data: {
                userId: created.user_id,
                email: created.email,
                fullName: created.fullname,
                role: roleAfterCreate,
                status: created.user_status,
                password: passwordToUse,
                department: '',
                createdAt: created.created_at.toISOString(),
            },
        };

        try {
            await MessageBroker.publish(createdEvent);
        } catch (error) {
            console.warn('[AuthService] failed to publish user.created event', (error as Error).message);
        }

        return this.toUserResponse(created, roleAfterCreate, permsAfterCreate.length ? permsAfterCreate : req.permissions || this.getDefaultPermissions(roleAfterCreate));
    }

    static async login(req: ILoginRequest): Promise<{ token: string; user: IUserResponse }> {
        const { email, password } = req;
        if (!email || !password) throw new ApiError(400, 'BAD_REQUEST', 'Email and password required');

        const user = await UserRepository.findByEmail(email);
        if (!user) throw new ApiError(401, 'UNAUTHORIZED', 'Invalid email or password');

        if (user.user_status !== 'active') throw new ApiError(401, 'UNAUTHORIZED', `User account is ${user.user_status}`);

        const isPasswordValid = await comparePassword(password, user.hashed_password);
        if (!isPasswordValid) throw new ApiError(401, 'UNAUTHORIZED', 'Invalid email or password');

        const permissions = await UserService.getPermissionsForUser(user.user_id);
        const role = await UserService.getRoleForUser(user.user_id) || 'USER';

        const token = jwt.sign({
            id: user.user_id,
            email: user.email,
            role,
            username: user.username,
            permissions
        }, config.jwtSecret as jwt.Secret, { expiresIn: config.jwtExpiry as SignOptions['expiresIn'] });

        return { token, user: this.toUserResponse(user, role, permissions) };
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
        const permissions = await UserService.getPermissionsForUser(userId);
        const role = await UserService.getRoleForUser(userId);
        return this.toUserResponse(user, role, permissions);
    }

    static async getAllUsers(): Promise<IUserResponse[]> {
        const users = await UserRepository.findAll();
        const results = [] as IUserResponse[];
        for (const u of users) {
            const permissions = await UserService.getPermissionsForUser(u.user_id);
            const role = await UserService.getRoleForUser(u.user_id);
            results.push(this.toUserResponse(u, role, permissions));
        }
        return results;
    }

    static async getUserById(userId: string): Promise<IUserResponse> {
        const user = await UserRepository.findById(userId);
        if (!user) throw new ApiError(404, 'NOT_FOUND', 'User not found');
        const permissions = await UserService.getPermissionsForUser(userId);
        const role = await UserService.getRoleForUser(userId);
        return this.toUserResponse(user, role, permissions);
    }

    static async updateUser(userId: string, updates: any): Promise<IUserResponse> {
        const existing = await UserRepository.findById(userId);
        if (!existing) throw new ApiError(404, 'NOT_FOUND', 'User not found');
        const updated = await UserRepository.update(userId, updates as any);
        const permissions = await UserService.getPermissionsForUser(userId);
        const role = await UserService.getRoleForUser(userId);
        return this.toUserResponse(updated, role, permissions);
    }

    static async changePassword(userId: string, oldPassword: string, newPassword: string): Promise<void> {
        const user = await UserRepository.findById(userId);
        if (!user) throw new ApiError(404, 'NOT_FOUND', 'User not found');
        const isOld = await comparePassword(oldPassword, user.hashed_password);
        if (!isOld) throw new ApiError(401, 'UNAUTHORIZED', 'Current password is incorrect');
        if (!validatePassword(newPassword)) throw new ApiError(400, 'BAD_REQUEST', 'New password must be at least 6 characters');
        const hashed = await hashPassword(newPassword);
        await UserRepository.update(userId, { hashed_password: hashed } as any);
    }

    static async deleteUser(userId: string): Promise<void> {
        const user = await UserRepository.findById(userId);
        if (!user) throw new ApiError(404, 'NOT_FOUND', 'User not found');
        await UserRepository.delete(userId);
    }
}
