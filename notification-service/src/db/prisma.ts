import { PrismaClient } from '@prisma/client';

const prisma = (globalThis as any).__prisma || new PrismaClient();

if (!(globalThis as any).__prisma) {
    (globalThis as any).__prisma = prisma;
}

export default prisma;
