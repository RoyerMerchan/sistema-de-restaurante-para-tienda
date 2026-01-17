import { Request, Response } from 'express';
import { pool } from '../config/database';
import { 
  CreateCommandDTO, 
  Command 
} from '../models/comand.model';

export const commandController = {
  // GET /api/commands - Obtener todos los comandos
  async getAll(req: Request, res: Response) {
    try {
      const [rows] = await pool.execute(
        `SELECT c.command_id, c.menu_specifications_id, c.row_id,
                ms.total as menu_spec_total,
                 m.price,
                s.specification_name, s.specification_price,
                r.total
         FROM command c
         LEFT JOIN menu_specification ms ON c.menu_specifications_id = ms.menu_specifications_id
         LEFT JOIN menu m ON ms.menu_id = m.menu_id
         LEFT JOIN specification s ON ms.specifications_id = s.specification_id
         LEFT JOIN pedido r ON c.row_id = r.row_id
         ORDER BY c.command_id DESC`
      );
      
      res.json({
        success: true,
        data: rows,
        count: Array.isArray(rows) ? rows.length : 0
      });
    } catch (error: any) {
      console.error('Error getting commands:', error);
      res.status(500).json({
        success: false,
        error: 'Error al obtener los comandos'
      });
    }
  },

  // GET /api/commands/:id - Obtener un comando por ID
  async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      
      const [rows]: any = await pool.execute(
        `SELECT c.command_id, c.menu_specifications_id, c.row_id,
                ms.total as menu_spec_total,
                price,
                s.specification_name, s.specification_price,
                 r.total
         FROM command c
         LEFT JOIN menu_specification ms ON c.menu_specifications_id = ms.menu_specifications_id
         LEFT JOIN menu m ON ms.menu_id = m.menu_id
         LEFT JOIN specification s ON ms.specifications_id = s.specification_id
         LEFT JOIN pedido r ON c.row_id = r.row_id
         WHERE c.command_id = ?`,
        [id]
      );
      
      if (rows.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Comando no encontrado'
        });
      }
      
      res.json({
        success: true,
        data: rows[0]
      });
    } catch (error: any) {
      console.error('Error getting command:', error);
      res.status(500).json({
        success: false,
        error: 'Error al obtener el comando'
      });
    }
  },

  // GET /api/commands/row/:rowId - Obtener comandos por fila (row)
  async getByRowId(req: Request, res: Response) {
    try {
      const { rowId } = req.params;
      
      const [rows]: any = await pool.execute(
        `SELECT c.command_id, c.menu_specifications_id, c.row_id,
                ms.total as menu_spec_total,
                price,
                s.specification_name, s.specification_price,
                r.total
         FROM command c
         LEFT JOIN menu_specification ms ON c.menu_specifications_id = ms.menu_specifications_id
         LEFT JOIN menu m ON ms.menu_id = m.menu_id
         LEFT JOIN specification s ON ms.specifications_id = s.specification_id
         LEFT JOIN pedido r ON c.row_id = r.row_id
         WHERE c.row_id = ?
         ORDER BY c.command_id`,
        [rowId]
      );
      
      res.json({
        success: true,
        data: rows,
        count: rows.length
      });
    } catch (error: any) {
      console.error('Error getting commands by row:', error);
      res.status(500).json({
        success: false,
        error: 'Error al obtener los comandos por fila'
      });
    }
  },

  // GET /api/commands/menu-spec/:menuSpecId - Obtener comandos por menú-especificación
  async getByMenuSpecificationId(req: Request, res: Response) {
    try {
      const { menuSpecId } = req.params;
      
      const [rows]: any = await pool.execute(
        `SELECT c.command_id, c.menu_specifications_id, c.row_id,
                ms.total as menu_spec_total,
                m.price,
                s.specification_name, s.specification_price,
                total
         FROM command c
         LEFT JOIN menu_specification ms ON c.menu_specifications_id = ms.menu_specifications_id
         LEFT JOIN menu m ON ms.menu_id = m.menu_id
         LEFT JOIN specification s ON ms.specifications_id = s.specification_id
         LEFT JOIN pedido r ON c.row_id = r.row_id
         WHERE c.menu_specifications_id = ?
         ORDER BY c.command_id`,
        [menuSpecId]
      );
      
      res.json({
        success: true,
        data: rows,
        count: rows.length
      });
    } catch (error: any) {
      console.error('Error getting commands by menu-specification:', error);
      res.status(500).json({
        success: false,
        error: 'Error al obtener los comandos por menú-especificación'
      });
    }
  },

  // POST /api/commands - Crear un nuevo comando
  async create(req: Request, res: Response) {
    try {
      const commandData: CreateCommandDTO = req.body;
      
      // Validaciones
      if (!commandData.menu_specifications_id) {
        return res.status(400).json({
          success: false,
          error: 'El ID de menú-especificación es requerido'
        });
      }
      
      if (!commandData.row_id) {
        return res.status(400).json({
          success: false,
          error: 'El ID de fila (row) es requerido'
        });
      }
      
      // Verificar si el menú-especificación existe
      const [menuSpecExists]: any = await pool.execute(
        'SELECT menu_specifications_id FROM menu_specification WHERE menu_specifications_id = ?',
        [commandData.menu_specifications_id]
      );
      
      if (menuSpecExists.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'La relación menú-especificación especificada no existe'
        });
      }
      
      // Verificar si la fila (row) existe
      const [rowExists]: any = await pool.execute(
        'SELECT row_id FROM pedido WHERE row_id = ?',
        [commandData.row_id]
      );
      
      if (rowExists.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'La fila (row) especificada no existe'
        });
      }
      
      // Verificar si ya existe el comando para evitar duplicados (si es necesario)
      // Esto depende de tus reglas de negocio - ¿puede haber múltiples comandos iguales en la misma fila?
      // Si NO debe haber duplicados:
      const [existing]: any = await pool.execute(
        'SELECT command_id FROM command WHERE menu_specifications_id = ? AND row_id = ?',
        [commandData.menu_specifications_id, commandData.row_id]
      );
      
      if (existing.length > 0) {
        return res.status(409).json({
          success: false,
          error: 'Ya existe un comando con esta relación menú-especificación en esta fila'
        });
      }
      
      // Crear el comando
      const [result]: any = await pool.execute(
        `INSERT INTO command (menu_specifications_id, row_id) 
         VALUES (?, ?)`,
        [commandData.menu_specifications_id, commandData.row_id]
      );
      
      // Obtener el comando creado con datos completos
      const [createdCommand]: any = await pool.execute(
        `SELECT c.command_id, c.menu_specifications_id, c.row_id,
                ms.total as menu_spec_total,
                m.price,
                s.specification_name, s.specification_price,
                r.total
         FROM command c
         LEFT JOIN menu_specification ms ON c.menu_specifications_id = ms.menu_specifications_id
         LEFT JOIN menu m ON ms.menu_id = m.menu_id
         LEFT JOIN specification s ON ms.specifications_id = s.specification_id
         LEFT JOIN pedido r ON c.row_id = r.row_id
         WHERE c.command_id = ?`,
        [result.insertId]
      );
      
      res.status(201).json({
        success: true,
        message: 'Comando creado exitosamente',
        data: createdCommand[0]
      });
      
    } catch (error: any) {
      console.error('Error creating command:', error);
      res.status(500).json({
        success: false,
        error: 'Error al crear el comando'
      });
    }
  }
};