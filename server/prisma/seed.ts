import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import 'dotenv/config';

const prisma = new PrismaClient();

async function main() {
    const hashedPassword = await bcrypt.hash('password123', 10);

    // Admin User
    const admin = await prisma.user.upsert({
        where: { email: 'admin@crm.com' },
        update: {},
        create: {
            email: 'admin@crm.com',
            password: hashedPassword,
            name: 'Admin User',
            role: 'ADMIN',
        },
    });

    // Customers
    const customer1 = await prisma.customer.upsert({
        where: { email: 'john@doe.com' },
        update: {},
        create: {
            firstName: 'John',
            lastName: 'Doe',
            email: 'john@doe.com',
            phone: '123-456-7890',
            city: 'New York',
            country: 'USA',
            status: 'VIP',
            ltv: 2500.50,
            tags: ['repeat', 'tech-enthusiast'],
        },
    });

    const customer2 = await prisma.customer.upsert({
        where: { email: 'jane@smith.com' },
        update: {},
        create: {
            firstName: 'Jane',
            lastName: 'Smith',
            email: 'jane@smith.com',
            phone: '987-654-3210',
            city: 'London',
            country: 'UK',
            status: 'ACTIVE',
            ltv: 450.00,
            tags: ['new'],
        },
    });

    // Orders
    await prisma.order.createMany({
        data: [
            { orderNumber: 'ORD-001', totalAmount: 1200.00, status: 'DELIVERED', customerId: customer1.id, paymentMethod: 'Credit Card' },
            { orderNumber: 'ORD-002', totalAmount: 1300.50, status: 'PAID', customerId: customer1.id, paymentMethod: 'PayPal' },
            { orderNumber: 'ORD-003', totalAmount: 450.00, status: 'SHIPPED', customerId: customer2.id, paymentMethod: 'Stripe' },
        ],
    });

    // Tickets
    await prisma.ticket.create({
        data: {
            title: 'Missing item in order ORD-001',
            description: 'The package arrived but was missing one item.',
            status: 'OPEN',
            priority: 'HIGH',
            customerId: customer1.id,
        },
    });

    console.log('Seed data created successfully');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
