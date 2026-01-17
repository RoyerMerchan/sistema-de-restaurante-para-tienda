export interface Specification {
  specification_id?: number;
  specification_name: string;
  specification_price: number;
}

export interface CreateSpecificationDTO {
  specification_name: string;
  specification_price: number;
}

