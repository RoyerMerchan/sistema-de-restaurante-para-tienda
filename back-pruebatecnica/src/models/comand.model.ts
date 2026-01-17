// models/command.model.ts

export interface Command {
  command_id: number;
  menu_specifications_id: number;
  row_id: number;
  menutotal?: number;       // Campo opcional para JOIN con menu_specification
  menu_name?: string;             // Campo opcional para JOIN con menu
  menu_price?: number;            // Campo opcional para JOIN con menu
  specification_name?: string;    // Campo opcional para JOIN con specification
  specification_price?: number;   // Campo opcional para JOIN con specification
  date?: number;            // Campo opcional para JOIN con row
  hour?: number;             // Campo opcional para JOIN con row
  state?: boolean;            // Campo opcional para JOIN con row
  total?: number;            // Campo opcional para JOIN con row
}

export interface CreateCommandDTO {
  menu_specifications_id: number;
  row_id: number;
}

// Si necesitas UPDATE en el futuro, puedes agregar:
// export interface UpdateCommandDTO {
//   menu_specifications_id?: number;
//   row_id?: number;
// }