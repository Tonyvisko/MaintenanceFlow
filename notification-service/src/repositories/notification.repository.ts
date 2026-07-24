import prisma from '../db/prisma';
import { INotificationCreateRequest } from '../models/notification.model';

export const NotificationRepository = {
    async create(data: INotificationCreateRequest) {
        return prisma.notification.create({
            data: {
                userId: data.userId,
                type: data.type,
                title: data.title,
                message: data.message,
                relatedId: data.relatedId,
                isRead: false
            }
        });
    },

    async findByUser(userId: string) {
        return prisma.notification.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
    },

    async markAsRead(id: string) {
        return prisma.notification.update({ where: { id }, data: { isRead: true, readAt: new Date() } });
    },

    async markAllAsRead(userId: string) {
        const notifications: any[] = await prisma.notification.findMany({ where: { userId, isRead: false } });
        const ids = notifications.map((n: any) => n.id);
        if (ids.length === 0) return 0;
        await prisma.notification.updateMany({ where: { id: { in: ids } }, data: { isRead: true, readAt: new Date() } });
        return ids.length;
    },

    async delete(id: string) {
        return prisma.notification.delete({ where: { id } });
    }
};
