import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class AnalyticsService {
    constructor(private prisma: PrismaService) { }

    async getDashboardStats() {
        const totalCustomers = await this.prisma.customer.count();
        const totalOrders = await this.prisma.order.count();

        const orders = await this.prisma.order.findMany();
        const totalRevenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);
        const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

        const tickets = await this.prisma.ticket.count({ where: { status: 'OPEN' } });

        // Customer segmentation counts
        const vipCount = await this.prisma.customer.count({ where: { status: 'VIP' } });
        const activeCount = await this.prisma.customer.count({ where: { status: 'ACTIVE' } });
        const inactiveCount = await this.prisma.customer.count({ where: { status: 'INACTIVE' } });

        return {
            totalCustomers,
            totalOrders,
            totalRevenue,
            avgOrderValue,
            openTickets: tickets,
            segmentation: {
                vip: vipCount,
                active: activeCount,
                inactive: inactiveCount,
            }
        };
    }

    async getRevenueOverTime() {
        // Simple mock grouping by date for the implementation
        const orders = await this.prisma.order.findMany({
            orderBy: { createdAt: 'asc' },
        });

        const dailyRevenue = orders.reduce((acc, order) => {
            const date = order.createdAt.toISOString().split('T')[0];
            acc[date] = (acc[date] || 0) + order.totalAmount;
            return acc;
        }, {} as Record<string, number>);

        return Object.entries(dailyRevenue).map(([date, amount]) => ({
            date,
            amount,
        }));
    }
}
