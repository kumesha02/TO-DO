const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    try {
        const accounts = await prisma.account.findMany({
            select: {
                providerId: true,
                accountId: true,
                userId: true
            }
        });
        console.log("Accounts:", JSON.stringify(accounts, null, 2));
    } catch (e) {
        console.error(e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
