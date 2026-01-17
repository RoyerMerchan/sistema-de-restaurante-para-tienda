// models/row.model.ts

export interface Row {
  row_id: number;
  customer_id: number;
  table_zone_id: number;
  date?: string;                 // Opcional según el diagrama (⭕)
  hour?: string;                 // Opcional según el diagrama (⭕)
  state?: string;                // Opcional según el diagrama (⭕)
  total: number;
  customer_name?: string;        // Campo opcional para JOIN con customer
  customer_lastname?: string;    // Campo opcional para JOIN con customer
  table_id?: number;             // Campo opcional para JOIN con table_zone -> table
  zone_id?: number;              // Campo opcional para JOIN con table_zone -> zone
  table_number?: number;         // Campo opcional para JOIN con table
  zone_name?: string;            // Campo opcional para JOIN con zone
}

export interface CreateRowDTO {
  customer_id: number;
  table_zone_id: number;
  date?: string;                 // Opcional
  hour?: string;                 // Opcional
  state?: string;                // Opcional
  total: number;
}

