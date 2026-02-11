export class CreateCustomerDto {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    address?: string;
    city?: string;
    country?: string;
    status?: string;
    ltv?: number;
    tags?: string[];
}
