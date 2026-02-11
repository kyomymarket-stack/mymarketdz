import { Test, TestingModule } from '@nestjs/testing';
import { CustomersService } from './customers.service';
import { PrismaService } from '../prisma.service';

describe('CustomersService', () => {
    let service: CustomersService;
    let prisma: PrismaService;

    const mockPrismaService = {
        customer: {
            findMany: jest.fn().mockResolvedValue([{ id: 1, firstName: 'John', lastName: 'Doe' }]),
            create: jest.fn().mockResolvedValue({ id: 1, firstName: 'John', lastName: 'Doe' }),
        },
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                CustomersService,
                { provide: PrismaService, useValue: mockPrismaService },
            ],
        }).compile();

        service = module.get<CustomersService>(CustomersService);
        prisma = module.get<PrismaService>(PrismaService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    it('should return all customers', async () => {
        const customers = await service.findAll();
        expect(customers).toEqual([{ id: 1, firstName: 'John', lastName: 'Doe' }]);
        expect(prisma.customer.findMany).toHaveBeenCalled();
    });
});
