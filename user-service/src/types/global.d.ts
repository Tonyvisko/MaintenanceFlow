import { PrismaClient } from '@prisma/client';

declare global {
    // Node/global reuse for Prisma Client in dev (hot-reload)
    var __prisma: PrismaClient | undefined;
}

export { };
