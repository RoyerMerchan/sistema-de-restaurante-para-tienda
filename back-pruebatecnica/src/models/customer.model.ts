export interface Customer {
    customer_id?: number;
    customer_name: string;
    customer_lastname:string;
}

export interface CreateCustomerDTO {
    customer_name: string;
    customer_lastname:string;
}

