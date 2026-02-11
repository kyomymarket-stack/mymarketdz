import { PrismaClient } from '@prisma/client';
import 'dotenv/config';

const prisma = new PrismaClient({
    datasources: {
        db: {
            url: process.env.DATABASE_URL || "postgresql://admin:password123@localhost:5432/crm_db?schema=public"
        }
    }
} as any);

async function main() {
    console.log('Attempting to connect to Prisma...');
    try {
        const users = await prisma.user.findMany();
        console.log('Success! Found users:', users.length);
    } catch (err) {
        console.error('Prisma Connection Failed:', err);
    } finally {
        await prisma.$disconnect();
    }
}

main();
