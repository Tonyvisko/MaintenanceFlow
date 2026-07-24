const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const prisma = new PrismaClient();

async function main() {
    console.log('Seeding database...');

    const adminEmail = 'admin@maintenanceflow.com';
    const admin = await prisma.user.upsert({
        where: { email: adminEmail },
        update: {},
        create: {
            id: crypto.randomUUID(),
            email: adminEmail,
            username: 'admin',
            fullName: 'System Administrator',
            password: await bcrypt.hash('admin123', 10),
            role: 'ADMIN',
            permissions: [
                'user.create', 'user.read', 'user.update', 'user.delete', 'device.create', 'device.read', 'device.update', 'device.delete', 'maintenance.create', 'maintenance.read', 'maintenance.update', 'maintenance.delete', 'inventory.create', 'inventory.read', 'inventory.update', 'inventory.delete', 'report.read', 'notification.read', 'ai.access'
            ],
            status: 'ACTIVE',
            department: 'IT',
            emailVerified: true,
        }
    });

    console.log('Admin user ensured:', admin.email);

    // Sample device
    const device = await prisma.device.upsert({
        where: { code: 'DEV-001' },
        update: {},
        create: {
            id: crypto.randomUUID(),
            code: 'DEV-001',
            name: 'Air Compressor Unit A',
            category: 'Compressor',
            model: 'AC-200',
            serialNumber: 'SN-AC-0001',
            status: 'IN_USE'
        }
    });
    console.log('Sample device ensured:', device.code);

    // Sample inventory item
    const item = await prisma.inventoryItem.upsert({
        where: { code: 'PART-001' },
        update: {},
        create: {
            id: crypto.randomUUID(),
            code: 'PART-001',
            name: 'Replacement Filter',
            category: 'Filter',
            quantity: 50,
            minThreshold: 5,
            unit: 'PIECE'
        }
    });
    console.log('Sample inventory item ensured:', item.code);

    // Sample maintenance request
    const maint = await prisma.maintenanceRequest.create({
        data: {
            id: crypto.randomUUID(),
            deviceId: device.id,
            reportedBy: admin.id,
            requestType: 'Routine Check',
            description: 'Initial routine maintenance check',
            priority: 'LOW'
        }
    });
    console.log('Sample maintenance request created:', maint.id);

    // Sample notifications
    const notif1 = await prisma.notification.create({
        data: {
            id: crypto.randomUUID(),
            userId: admin.id,
            type: 'INFO',
            title: 'Welcome to MaintenanceFlow',
            message: 'Your admin account has been created and activated.',
            isRead: false
        }
    });

    const notif2 = await prisma.notification.create({
        data: {
            id: crypto.randomUUID(),
            userId: admin.id,
            type: 'SUCCESS',
            title: 'Maintenance Request Created',
            message: `Maintenance request ${maint.id} was created for device ${device.code}`,
            relatedId: maint.id,
            isRead: true,
            readAt: new Date()
        }
    });

    console.log('Sample notifications created:', notif1.id, notif2.id);

    // Additional sample device
    const device2 = await prisma.device.upsert({
        where: { code: 'DEV-002' },
        update: {},
        create: {
            id: crypto.randomUUID(),
            code: 'DEV-002',
            name: 'Hydraulic Press B',
            category: 'Press',
            model: 'HP-500',
            serialNumber: 'SN-HP-0002',
            status: 'NEEDS_REPAIR'
        }
    });
    console.log('Additional device ensured:', device2.code);

    // Additional inventory item
    const item2 = await prisma.inventoryItem.upsert({
        where: { code: 'TOOL-001' },
        update: {},
        create: {
            id: crypto.randomUUID(),
            code: 'TOOL-001',
            name: 'Torque Wrench Set',
            category: 'Tooling',
            quantity: 12,
            minThreshold: 2,
            unit: 'SET'
        }
    });
    console.log('Additional inventory item ensured:', item2.code);

    // Another maintenance request for second device
    const maint2 = await prisma.maintenanceRequest.create({
        data: {
            id: crypto.randomUUID(),
            deviceId: device2.id,
            reportedBy: admin.id,
            requestType: 'Repair Needed',
            description: 'Hydraulic press showing pressure loss and unusual noise',
            priority: 'HIGH'
        }
    });
    console.log('Second maintenance request created:', maint2.id);

    // Sample AI consultation
    const ai1 = await prisma.aIConsultation.create({
        data: {
            id: crypto.randomUUID(),
            userId: admin.id,
            deviceId: device.id,
            issue: 'Compressor overheating under load',
            recommendation: 'Check cooling fins, verify oil level, replace worn bearings',
        }
    });
    console.log('Sample AI consultation created:', ai1.id);

    console.log('Seeding complete');
}

main()
    .catch(e => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
