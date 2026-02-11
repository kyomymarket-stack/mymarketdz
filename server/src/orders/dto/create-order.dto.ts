export class CreateOrderDto {
    orderNumber: string;
    totalAmount: number;
    status: string;
    paymentMethod?: string;
    customerId: number;
}
