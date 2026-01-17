import { Request, Response } from 'express';
import { pool } from '../config/database';
import { 
  CreateRowDTO, 
  Row 
} from '../models/row.model';

export const rowController = {
  // GET /api/rows - Obtener todas las filas (rows)
  async getAll(req: Request, res: Response) {
    try {
      const [rows] = await pool.execute(
        `SELECT r.row_id, r.customer_id, r.table_zone_id, r.date, r.hour, r.state, r.total,
                c.customer_name, c.customer_lastname,
                tz.table_id, tz.zone_id,
                t.table_numr,
                z.zone_name
         FROM pedido r
         LEFT JOIN customer c ON r.customer_id = c.customer_id
         LEFT JOIN table_zone tz ON r.table_zone_id = tz.table_zone_id
         LEFT JOIN tablee t ON tz.table_id = t.table_id
         LEFT JOIN zone z ON tz.zone_id = z.zone_id
         ORDER BY r.row_id DESC`
      );
      
      res.json({
        success: true,
        data: rows,
        count: Array.isArray(rows) ? rows.length : 0
      });
    } catch (error: any) {
      console.error('Error getting rows:', error);
      res.status(500).json({
        success: false,
        error: 'Error al obtener las filas'
      });
    }
  },

  // GET /api/rows/:id - Obtener una fila por ID
  async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      
      const [rows]: any = await pool.execute(
        `SELECT r.row_id, r.customer_id, r.table_zone_id, r.date, r.hour, r.state, r.total,
                c.customer_name, c.customer_lastname,
                tz.table_id, tz.zone_id,
                t.table_num,
                z.zone_name
         FROM pedido r
         LEFT JOIN customer c ON r.customer_id = c.customer_id
         LEFT JOIN table_zone tz ON r.table_zone_id = tz.table_zone_id
         LEFT JOIN tablee t ON tz.table_id = t.table_id
         LEFT JOIN zone z ON tz.zone_id = z.zone_id
         WHERE r.row_id = ?`,
        [id]
      );
      
      if (rows.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Fila no encontrada'
        });
      }
      
      res.json({
        success: true,
        data: rows[0]
      });
    } catch (error: any) {
      console.error('Error getting row:', error);
      res.status(500).json({
        success: false,
        error: 'Error al obtener la fila'
      });
    }
  },

  // GET /api/rows/customer/:customerId - Obtener filas por cliente
  async getByCustomerId(req: Request, res: Response) {
    try {
      const { customerId } = req.params;
      
      const [rows]: any = await pool.execute(
        `SELECT r.row_id, r.customer_id, r.table_zone_id, r.date, r.hour, r.state, r.total,
                c.customer_name, c.customer_lastname,
                tz.table_id, tz.zone_id,
                t.table_num,
                z.zone_name
         FROM pedido r
         LEFT JOIN customer c ON r.customer_id = c.customer_id
         LEFT JOIN table_zone tz ON r.table_zone_id = tz.table_zone_id
         LEFT JOIN tablee t ON tz.table_id = t.table_id
         LEFT JOIN zone z ON tz.zone_id = z.zone_id
         WHERE r.customer_id = ?
         ORDER BY r.date DESC, r.hour DESC`,
        [customerId]
      );
      
      res.json({
        success: true,
        data: rows,
        count: rows.length
      });
    } catch (error: any) {
      console.error('Error getting rows by customer:', error);
      res.status(500).json({
        success: false,
        error: 'Error al obtener las filas por cliente'
      });
    }
  },

  // GET /api/rows/table-zone/:tableZoneId - Obtener filas por mesa-zona
  async getByTableZoneId(req: Request, res: Response) {
    try {
      const { tableZoneId } = req.params;
      
      const [rows]: any = await pool.execute(
        `SELECT r.row_id, r.customer_id, r.table_zone_id, r.date, r.hour, r.state, r.total,
                c.customer_name, c.customer_lastname,
                tz.table_id, tz.zone_id,
                t.table_num,
                z.zone_name
         FROM pedido r
         LEFT JOIN customer c ON r.customer_id = c.customer_id
         LEFT JOIN table_zone tz ON r.table_zone_id = tz.table_zone_id
         LEFT JOIN tablee t ON tz.table_id = t.table_id
         LEFT JOIN zone z ON tz.zone_id = z.zone_id
         WHERE r.table_zone_id = ?
         ORDER BY r.date DESC, r.hour DESC`,
        [tableZoneId]
      );
      
      res.json({
        success: true,
        data: rows,
        count: rows.length
      });
    } catch (error: any) {
      console.error('Error getting rows by table-zone:', error);
      res.status(500).json({
        success: false,
        error: 'Error al obtener las filas por mesa-zona'
      });
    }
  },

  // GET /api/rows/state/:state - Obtener filas por estado
  async getByState(req: Request, res: Response) {
    try {
      const { state } = req.params;
      
      const [rows]: any = await pool.execute(
        `SELECT r.row_id, r.customer_id, r.table_zone_id, r.date, r.hour, r.state, r.total,
                c.customer_name, c.customer_lastname,
                tz.table_id, tz.zone_id,
                t.table_num,
                z.zone_name
         FROM pedido r
         LEFT JOIN customer c ON r.customer_id = c.customer_id
         LEFT JOIN table_zone tz ON r.table_zone_id = tz.table_zone_id
         LEFT JOIN tablee t ON tz.table_id = t.table_id
         LEFT JOIN zone z ON tz.zone_id = z.zone_id
         WHERE r.state = ?
         ORDER BY r.date, r.hour`,
        [state]
      );
      
      res.json({
        success: true,
        data: rows,
        count: rows.length
      });
    } catch (error: any) {
      console.error('Error getting rows by state:', error);
      res.status(500).json({
        success: false,
        error: 'Error al obtener las filas por estado'
      });
    }
  },

  // POST /api/rows - Crear una nueva fila
  async create(req: Request, res: Response) {
    try {
      const rowData: CreateRowDTO = req.body;
      
      // Validaciones
      if (!rowData.customer_id) {
        return res.status(400).json({
          success: false,
          error: 'El ID del cliente es requerido'
        });
      }
      
      if (!rowData.table_zone_id) {
        return res.status(400).json({
          success: false,
          error: 'El ID de mesa-zona es requerido'
        });
      }
      
      if (rowData.total === undefined || rowData.total === null) {
        return res.status(400).json({
          success: false,
          error: 'El total es requerido'
        });
      }
      
      if (rowData.total < 0) {
        return res.status(400).json({
          success: false,
          error: 'El total no puede ser negativo'
        });
      }
      
      // Verificar si el cliente existe
      const [customerExists]: any = await pool.execute(
        'SELECT customer_id FROM customer WHERE customer_id = ?',
        [rowData.customer_id]
      );
      
      if (customerExists.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'El cliente especificado no existe'
        });
      }
      
      // Verificar si la mesa-zona existe
      const [tableZoneExists]: any = await pool.execute(
        'SELECT table_zone_id FROM table_zone WHERE table_zone_id = ?',
        [rowData.table_zone_id]
      );
      
      if (tableZoneExists.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'La mesa-zona especificada no existe'
        });
      }
      
      // Crear la fila con valores por defecto si no se proporcionan
      const date = rowData.date || new Date().toISOString().split('T')[0]; // Fecha actual
      const hour = rowData.hour || new Date().toTimeString().split(' ')[0].substring(0, 5); // Hora actual
      const state = rowData.state || 'pendiente'; // Estado por defecto
      
      const [result]: any = await pool.execute(
        `INSERT INTO pedido (customer_id, table_zone_id, date, hour, state, total) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [rowData.customer_id, rowData.table_zone_id, date, hour, state, rowData.total]
      );
      
      // Obtener la fila creada con datos completos
      const [createdRow]: any = await pool.execute(
        `SELECT r.row_id, r.customer_id, r.table_zone_id, r.date, r.hour, r.state, r.total,
                c.customer_name, c.customer_lastname,
                tz.table_id, tz.zone_id,
                t.table_num,
                z.zone_name
         FROM pedido r
         LEFT JOIN customer c ON r.customer_id = c.customer_id
         LEFT JOIN table_zone tz ON r.table_zone_id = tz.table_zone_id
         LEFT JOIN tablee t ON tz.table_id = t.table_id
         LEFT JOIN zone z ON tz.zone_id = z.zone_id
         WHERE r.row_id = ?`,
        [result.insertId]
      );
      
      res.status(201).json({
        success: true,
        message: 'Fila creada exitosamente',
        data: createdRow[0]
      });
      
    } catch (error: any) {
      console.error('Error creating row:', error);
      res.status(500).json({
        success: false,
        error: 'Error al crear la fila'
      });
    }
  },

  // GET /api/rows/pendientes - Obtener pedidos pendientes (para cocina)
async getPendientes(req: Request, res: Response) {
  try {
    const [rows] = await pool.execute(
      `SELECT 
        r.row_id,
        r.customer_id,
        r.table_zone_id,
        r.date,
        r.hour,
        r.state,
        r.total,
        r.notes,
        CONCAT(c.customer_name, ' ', c.customer_lastname) as customer_name,
        t.table_num,
        z.zone_name
      FROM pedido r
      LEFT JOIN customer c ON r.customer_id = c.customer_id
      LEFT JOIN table_zone tz ON r.table_zone_id = tz.table_zone_id
      LEFT JOIN \`table\` t ON tz.table_id = t.table_id
      LEFT JOIN zone z ON tz.zone_id = z.zone_id
      WHERE r.state IN ('pendiente', 'preparando', 'listo')
      ORDER BY 
        CASE r.state 
          WHEN 'true' THEN 1
          WHEN 'false' THEN 2
          WHEN 'listo' THEN 3
          ELSE 4
        END,
        r.hour ASC`
    );
    
    res.json({
      success: true,
      data: rows,
      count: Array.isArray(rows) ? rows.length : 0,
      message: 'Pedidos pendientes obtenidos exitosamente'
    });
  } catch (error: any) {
    console.error('Error obteniendo pedidos pendientes:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener los pedidos pendientes'
    });
  }
},

// GET /api/rows/:id/items - Obtener items de un pedido específico
async getItemsByRowId(req: Request, res: Response) {
  try {
    const { id } = req.params;
    
    const [items] = await pool.execute(
      `SELECT 
        c.command_id,
        ms.menu_specifications_id,
        p.product_name,
        m.price,
        s.specification_name,
        s.specification_price,
        COUNT(*) as quantity
      FROM command c
      JOIN menu_specification ms ON c.menu_specifications_id = ms.menu_specifications_id
      JOIN menu m ON ms.menu_id = m.menu_id
      JOIN product p ON m.product_id = p.product_id
      LEFT JOIN specification s ON ms.specifications_id = s.specification_id
      WHERE c.row_id = ?
      GROUP BY 
        c.command_id, 
        ms.menu_specifications_id, 
        p.product_name, 
        m.price, 
        s.specification_name, 
        s.specification_price
      ORDER BY c.command_id`,
      [id]
    );
    
    res.json({
      success: true,
      data: items,
      count: Array.isArray(items) ? items.length : 0,
      message: 'Items del pedido obtenidos exitosamente'
    });
  } catch (error: any) {
    console.error('Error obteniendo items del pedido:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener los items del pedido'
    });
  }
},

// PUT /api/rows/:id - Actualizar estado de un pedido
async updateEstado(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { state } = req.body;
    
    // Validaciones
    if (!id) {
      return res.status(400).json({
        success: false,
        error: 'El ID del pedido es requerido'
      });
    }
    
    const estadosValidos = [true, false,];
    if (!state || !estadosValidos.includes(state)) {
      return res.status(400).json({
        success: false,
        error: `Estado inválido. Debe ser: ${estadosValidos.join(', ')}`
      });
    }
    
    // Verificar si el pedido existe
    const [pedidoExists]: any = await pool.execute(
      'SELECT row_id FROM pedido WHERE row_id = ?',
      [id]
    );
    
    if (pedidoExists.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'El pedido especificado no existe'
      });
    }
    
    // Actualizar el estado
    const [result]: any = await pool.execute(
      'UPDATE pedido SET state = ? WHERE row_id = ?',
      [state, id]
    );
    
    // Obtener el pedido actualizado
    const [updatedRow]: any = await pool.execute(
      `SELECT 
        r.row_id,
        r.customer_id,
        r.table_zone_id,
        r.date,
        r.hour,
        r.state,
        r.total,
        r.notes,
        CONCAT(c.customer_name, ' ', c.customer_lastname) as customer_name,
        t.table_num,
        z.zone_name
      FROM pedido r
      LEFT JOIN customer c ON r.customer_id = c.customer_id
      LEFT JOIN table_zone tz ON r.table_zone_id = tz.table_zone_id
      LEFT JOIN \`table\` t ON tz.table_id = t.table_id
      LEFT JOIN zone z ON tz.zone_id = z.zone_id
      WHERE r.row_id = ?`,
      [id]
    );
    
    res.json({
      success: true,
      message: `Estado del pedido actualizado a "${state}"`,
      data: updatedRow[0]
    });
    
  } catch (error: any) {
    console.error('Error actualizando estado del pedido:', error);
    res.status(500).json({
      success: false,
      error: 'Error al actualizar el estado del pedido'
    });
  }
}

  
  
};