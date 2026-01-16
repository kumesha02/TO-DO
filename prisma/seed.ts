import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    const userPassword = await bcrypt.hash('password123', 10);

    // Create users
    const user = await prisma.user.upsert({
        where: { email: 'user@example.com' },
        update: {},
        create: {
            email: 'user@example.com',
            name: 'Regular User',
            role: 'USER',
            emailVerified: true,
            accounts: {
                create: {
                    id: 'acc_user',
                    providerId: 'credential',
                    accountId: 'user@example.com',
                    password: userPassword,
                    userId: 'user_id_placeholder' // Prisma handles this via nested create? No need if nested.
                }
            }
        },
    });

    const manager = await prisma.user.upsert({
        where: { email: 'manager@example.com' },
        update: {},
        create: {
            email: 'manager@example.com',
            name: 'Manager User',
            role: 'MANAGER',
            emailVerified: true,
            accounts: {
                create: {
                    id: 'acc_manager',
                    providerId: 'credential',
                    accountId: 'manager@example.com',
                    password: userPassword
                }
            }
        },
    });

    const admin = await prisma.user.upsert({
        where: { email: 'admin@example.com' },
        update: {},
        create: {
            email: 'admin@example.com',
            name: 'Admin User',
            role: 'ADMIN',
            emailVerified: true,
            accounts: {
                create: {
                    id: 'acc_admin',
                    providerId: 'credential',
                    accountId: 'admin@example.com',
                    password: userPassword
                }
            }
        },
    });

    // Create sample todos
    await prisma.todo.createMany({
        data: [
            {
                title: 'User Draft Todo',
                description: 'This is a draft todo - can be deleted by the user',
                status: 'DRAFT',
                userId: user.id,
            },
            {
                title: 'User In Progress Todo',
                description: 'This is in progress - cannot be deleted by the user',
                status: 'IN_PROGRESS',
                userId: user.id,
            },
            {
                title: 'User Completed Todo',
                description: 'This is completed - cannot be deleted by the user',
                status: 'COMPLETED',
                userId: user.id,
            },
            {
                title: 'Another User Draft',
                description: 'Testing ABAC with multiple draft todos',
                status: 'DRAFT',
                userId: user.id,
            },
        ],
        skipDuplicates: true,
    });

    console.log('✅ Database seeded successfully!');
    console.log('\n📝 Test accounts:');
    console.log('User: user@example.com / password123');
    console.log('Manager: manager@example.com / password123');
    console.log('Admin: admin@example.com / password123');
    console.log('\n🔐 ABAC Test Scenarios:');
    console.log('1. Login as USER: Can create, update, and delete DRAFT todos only');
    console.log('2. Login as MANAGER: Can view all todos but cannot modify');
    console.log('3. Login as ADMIN: Can view and delete any todo');
}

main()
    .catch((e) => {
        console.error('❌ Error seeding database:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
