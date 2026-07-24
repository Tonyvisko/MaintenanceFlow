import prisma from '../db/prisma';
import { IUser, IRegisterRequest } from '../models/user.model';

export const UserRepository = {
    async create(data: IRegisterRequest & { password: string; activationToken?: string; activationTokenExpiresAt?: Date | null }) {
        return prisma.user.create({
            data: {
                email: data.email,
                username: data.username,
                fullName: data.fullName,
                password: data.password,
                role: data.role as any,
                permissions: data.permissions || [],
                status: data.password ? 'ACTIVE' : 'PENDING_ACTIVATION',
                department: data.department,
                activationToken: data.activationToken,
                activationTokenExpiresAt: data.activationTokenExpiresAt,
                emailVerified: false,
            }
        });
    },

    async findByEmail(email: string) {
        return prisma.user.findUnique({ where: { email } });
    },

    async findByUsername(username: string) {
        return prisma.user.findUnique({ where: { username } });
    },

    async findByActivationToken(token: string) {
        return prisma.user.findFirst({ where: { activationToken: token } });
    },

    async findById(id: string) {
        return prisma.user.findUnique({ where: { id } });
    },

    async findAll() {
        return prisma.user.findMany({ orderBy: { createdAt: 'asc' } });
    },

    async update(id: string, updates: Partial<IUser>) {
        return prisma.user.update({ where: { id }, data: updates as any });
    },

    async delete(id: string) {
        return prisma.user.delete({ where: { id } });
    },
};
