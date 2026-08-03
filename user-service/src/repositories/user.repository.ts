import prisma from '../db/prisma';
import { IUser, IRegisterRequest } from '../models/user.model';

export const UserRepository = {
    async create(data: IRegisterRequest & { password: string }) {
        return prisma.users.create({
            data: {
                email: data.email,
                username: data.username,
                fullname: data.fullname,
                hashed_password: data.password,
                phone: data.phone || '',
                dob: data.dob ? new Date(data.dob) : new Date('1990-01-01'),
                user_status: 'active',
            }
        });
    },

    async findByEmail(email: string) {
        return prisma.users.findUnique({
            where: { email },
            include: {
                user_groups: {
                    include: {
                        groups: {
                            include: {
                                group_permissions: {
                                    include: { permissions: true }
                                }
                            }
                        }
                    }
                }
            }
        });
    },

    async findByUsername(username: string) {
        return prisma.users.findUnique({
            where: { username },
            include: {
                user_groups: {
                    include: {
                        groups: {
                            include: {
                                group_permissions: {
                                    include: { permissions: true }
                                }
                            }
                        }
                    }
                }
            }
        });
    },

    async findById(id: string) {
        return prisma.users.findUnique({
            where: { user_id: id },
            include: {
                user_groups: {
                    include: {
                        groups: {
                            include: {
                                group_permissions: {
                                    include: { permissions: true }
                                }
                            }
                        }
                    }
                }
            }
        });
    },

    async findAll() {
        return prisma.users.findMany({
            orderBy: { created_at: 'asc' },
            include: {
                user_groups: {
                    include: {
                        groups: {
                            include: {
                                group_permissions: {
                                    include: { permissions: true }
                                }
                            }
                        }
                    }
                }
            }
        });
    },

    async update(id: string, updates: Partial<IUser>) {
        const data: Record<string, any> = {};

        if (updates.fullname !== undefined) data.fullname = updates.fullname;
        if ((updates as any).fullName !== undefined) data.fullname = (updates as any).fullName;
        if (updates.hashed_password !== undefined) data.hashed_password = updates.hashed_password;
        if ((updates as any).password !== undefined) data.hashed_password = (updates as any).password;
        if (updates.phone !== undefined) data.phone = updates.phone;
        if (updates.user_status !== undefined) data.user_status = updates.user_status;

        return prisma.users.update({
            where: { user_id: id },
            data,
        });
    },

    async delete(id: string) {
        return prisma.users.delete({ where: { user_id: id } });
    },
};
