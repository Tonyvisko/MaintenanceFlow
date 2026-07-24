import { Response } from 'express';

export function handlePrismaError(err: any, res: Response): boolean {
    if (err && typeof (err as any).code === 'string') {
        const code = (err as any).code;
        if (code === 'P2002') {
            const target = ((err as any).meta && ((err as any).meta.target || (err as any).meta.field_name)) || 'field';
            res.status(409).json({ status: 409, code: 'CONFLICT', message: `Unique constraint failed on ${JSON.stringify(target)}` });
            return true;
        }
        if (code === 'P2025') {
            res.status(404).json({ status: 404, code: 'NOT_FOUND', message: 'Record not found' });
            return true;
        }
        res.status(400).json({ status: 400, code: 'DB_ERROR', message: err.message });
        return true;
    }

    if (err && (err as any).name === 'PrismaClientValidationError') {
        res.status(400).json({ status: 400, code: 'DB_VALIDATION_ERROR', message: err.message });
        return true;
    }

    return false;
}
