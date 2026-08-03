import prisma from '../db/prisma';

export const GroupRepository = {
    async findById(groupId: string) {
        return prisma.groups.findUnique({ where: { group_id: groupId } });
    },

    async findByName(groupName: string) {
        return prisma.groups.findUnique({ where: { group_name: groupName } });
    },

    async findGroupsByUserId(userId: string) {
        // returns user_groups with included group data
        return prisma.user_groups.findMany({
            where: { user_id: userId },
            include: { groups: true },
        });
    },

    async getPermissionsForGroup(groupId: string) {
        return prisma.group_permissions.findMany({
            where: { group_id: groupId },
            include: { permissions: true },
        });
    },
};

export default GroupRepository;
