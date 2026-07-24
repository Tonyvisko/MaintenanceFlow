import prisma from '../db/prisma';
import { IConsultRequest } from '../models/ai.model';

export const AIRepository = {
    async createConsultation(data: IConsultRequest & { userId: string }) {
        return prisma.aIConsultation.create({
            data: {
                userId: data.userId,
                deviceId: data.deviceId,
                issue: data.issue,
                recommendation: data.issue ? `Recommendation for: ${data.issue}` : '',
            }
        });
    },

    async findByUser(userId: string) {
        return prisma.aIConsultation.findMany({ where: { userId }, orderBy: { timestamp: 'desc' } });
    }
};
