import { Request, Response, NextFunction } from 'express';
import GroupRepository from '../repositories/group.repository';

export const getGroupById = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        const group = await GroupRepository.findById(id);
        if (!group) return res.status(404).json({ success: false, status: 404, message: 'Group not found' });
        res.json({ success: true, status: 200, data: group, message: 'Group retrieved' });
    } catch (error) {
        next(error);
    }
};

export const getUserGroups = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params; // user id
        const groups = await GroupRepository.findGroupsByUserId(id);
        res.json({ success: true, status: 200, data: groups, message: 'User groups retrieved' });
    } catch (error) {
        next(error);
    }
};

export default { getGroupById, getUserGroups };
