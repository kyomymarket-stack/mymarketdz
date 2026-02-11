export class CreateTicketDto {
    title: string;
    description: string;
    status: string;
    priority: string;
    customerId: number;
    assignedTo?: number;
}
