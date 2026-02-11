import { Injectable } from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { PrismaService } from '../prisma.service';

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) { }

  create(createOrderDto: CreateOrderDto) {
    return this.prisma.order.create({
      data: createOrderDto as any,
    });
  }

  findAll() {
    return this.prisma.order.findMany({
      include: { customer: true },
    });
  }

  findOne(id: number) {
    return this.prisma.order.findUnique({
      where: { id },
      include: { customer: true },
    });
  }

  update(id: number, updateOrderDto: UpdateOrderDto) {
    return this.prisma.order.update({
      where: { id },
      data: updateOrderDto as any,
    });
  }

  remove(id: number) {
    return this.prisma.order.delete({ where: { id } });
  }

  // Placeholder for syncing logic
  async syncOrders() {
    // Logic to pull from Shopify/Magento would go here
    return { message: 'Orders synced successfully (Mock)' };
  }
}
