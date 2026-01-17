// models/table-zone.model.ts

export interface TableZone {
  table_zone_id: number;
  zone_id: number;
  table_id: number;
  zone_name?: string;     // Campo opcional para JOIN con zona
  table_number?: number;  // Campo opcional para JOIN con mesa
}

export interface CreateTableZoneDTO {
  zone_id: number;
  table_id: number;
}

