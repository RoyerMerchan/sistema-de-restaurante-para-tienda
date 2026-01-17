export interface MenuSpecification {
    menu_id?: number;
    specification_id?: number;
    total: number;
}

export interface CreateMenuSpecificationDTO {
    menu_id: number;
    specification_id: number;
    total: number;
}