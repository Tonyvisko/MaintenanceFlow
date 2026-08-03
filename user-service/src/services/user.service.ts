import bcrypt from 'bcryptjs';
import { UserRepository } from '../repositories/user.repository';
import { GroupRepository } from '../repositories/group.repository';

export class UserService {
    static async getUserByEmail(email: string) {
        return UserRepository.findByEmail(email);
    }

    static async createUser(data: any) {
        // Expect data to have username, email, password, fullname, phone, dob
        const hashed = await bcrypt.hash(data.password, 10);
        return UserRepository.create({
            ...data,
            hashed_password: hashed,
        } as any);
    }

    static async getPermissionsForUser(userId: string): Promise<string[]> {
        // 1. get groups for user
        const userGroups = await GroupRepository.findGroupsByUserId(userId);
        const perms: string[] = [];

        for (const ug of userGroups) {
            const groupId = ug.group_id;
            const gp = await GroupRepository.getPermissionsForGroup(groupId);
            for (const item of gp) {
                if (item && item.permissions && item.permissions.code) {
                    perms.push(item.permissions.code);
                }
            }
        }

        // dedupe
        return Array.from(new Set(perms));
    }

    static async getRoleForUser(userId: string): Promise<string> {
        const userGroups = await GroupRepository.findGroupsByUserId(userId);
        if (!userGroups || userGroups.length === 0) return 'USER';

        // take first group's name
        const first = userGroups[0];
        const group = first.groups;
        if (!group || !group.group_name) return 'USER';
        return this.mapGroupToRole(group.group_name);
    }

    static mapGroupToRole(groupName: string): string {
        const name = (groupName || '').toLowerCase();
        if (name.includes('admin')) return 'ADMIN';
        if (name.includes('manager')) return 'MANAGER';
        if (name.includes('maint') || name.includes('technician')) return 'MAINTENANCE_STAFF';
        return 'USER';
    }
}

export default UserService;
