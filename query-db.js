const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

(async () => {
    try {
        const devices = await prisma.device.findMany({
            orderBy: { createdAt: 'desc' }
        });

        console.log('=== DEVICES IN DATABASE ===\n');
        devices.forEach((d, i) => {
            console.log(`[${i + 1}] Code: ${d.code}`);
            console.log(`    Name: ${d.name}`);
            console.log(`    Category: ${d.category}`);
            console.log(`    Status: ${d.status} | LifecycleStage: ${d.lifecycleStage}`);
            console.log(`    LastMaintenance: ${d.lastMaintenanceDate}`);
            console.log(`    NextMaintenance: ${d.nextMaintenanceDate}`);
            console.log(`    RetirementDate: ${d.retirementDate}`);
            console.log(`    Created: ${d.createdAt.toISOString()}`);
            console.log(`    Updated: ${d.updatedAt.toISOString()}`);
            console.log('');
        });

        console.log(`\nTotal: ${devices.length} devices`);
    } catch (err) {
        console.error('Error:', err.message);
    } finally {
        await prisma.$disconnect();
    }
})();
