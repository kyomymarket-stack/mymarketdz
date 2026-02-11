import { Injectable } from '@nestjs/common';
import { CreateInteractionDto } from './dto/create-interaction.dto';
import { UpdateInteractionDto } from './dto/update-interaction.dto';
import { PrismaService } from '../prisma.service';

@Injectable()
export class InteractionsService {
  constructor(private prisma: PrismaService) { }

  create(createInteractionDto: CreateInteractionDto) {
    return this.prisma.interaction.create({
      data: createInteractionDto as any,
    });
  }

  findAll() {
    return this.prisma.interaction.findMany({ include: { customer: true } });
  }

  findByCustomer(customerId: number) {
    return this.prisma.interaction.findMany({
      where: { customerId },
      orderBy: { createdAt: 'desc' },
    });
  }

  findOne(id: number) {
    return this.prisma.interaction.findUnique({ where: { id } });
  }

  update(id: number, updateInteractionDto: UpdateInteractionDto) {
    return this.prisma.interaction.update({
      where: { id },
      data: updateInteractionDto,
    });
  }

  remove(id: number) {
    return this.prisma.interaction.delete({ where: { id } });
  }
}
