import { Request, Response } from 'express';
import { pool } from '../config/database';
import { 
  CreateMenuSpecificationDTO, 
  MenuSpecification 
} from '../models/menu-specification.model';

export const menuSpecificationController = {
  // GET /api/menu-specifications - Obtener todas las relaciones menú-especificación
  async getAll(req: Request, res: Response) {
    try {
      const [rows] = await pool.execute(
        `SELECT ms.menu_specifications_id, ms.menu_id, ms.specifications_id, ms.total,
                m.menu_name, m.menu_price,
                s.specification_name, s.specification_price
         FROM menu_specification ms
         JOIN menu m ON ms.menu_id = m.menu_id
         JOIN specification s ON ms.specifications_id = s.specification_id
         ORDER BY ms.menu_specifications_id DESC`
      );
      
      res.json({
        success: true,
        data: rows,
        count: Array.isArray(rows) ? rows.length : 0
      });
    } catch (error: any) {
      console.error('Error getting menu-specifications:', error);
      res.status(500).json({
        success: false,
        error: 'Error al obtener las relaciones menú-especificación'
      });
    }
  },

 
  // POST /api/menu-specifications - Crear una nueva relación menú-especificación
  async create(req: Request, res: Response) {
    try {
      const menuSpecData: CreateMenuSpecificationDTO = req.body;
      
      // Validaciones
      if (!menuSpecData.menu_id) {
        return res.status(400).json({
          success: false,
          error: 'El ID del menú es requerido'
        });
      }
      
      if (!menuSpecData.specification_id) {
        return res.status(400).json({
          success: false,
          error: 'El ID de la especificación es requerido'
        });
      }
      
      if (menuSpecData.total === undefined || menuSpecData.total === null) {
        return res.status(400).json({
          success: false,
          error: 'El total es requerido'
        });
      }
      
      if (menuSpecData.total < 0) {
        return res.status(400).json({
          success: false,
          error: 'El total no puede ser negativo'
        });
      }
      
      // Verificar si el menú existe
      const [menuExists]: any = await pool.execute(
        'SELECT menu_id FROM menu WHERE menu_id = ?',
        [menuSpecData.menu_id]
      );
      
      if (menuExists.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'El menú especificado no existe'
        });
      }
      
      // Verificar si la especificación existe
      const [specExists]: any = await pool.execute(
        'SELECT specification_id FROM specification WHERE specification_id = ?',
        [menuSpecData.specification_id]
      );
      
      if (specExists.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'La especificación especificada no existe'
        });
      }
      
      // Verificar si ya existe la relación
      const [existing]: any = await pool.execute(
        'SELECT menu_specifications_id FROM menu_specification WHERE menu_id = ? AND specifications_id = ?',
        [menuSpecData.menu_id, menuSpecData.specification_id]
      );
      
      if (existing.length > 0) {
        return res.status(409).json({
          success: false,
          error: 'Esta especificación ya está asignada a este menú'
        });
      }
      
      // Crear la relación
      const [result]: any = await pool.execute(
        `INSERT INTO menu_specification (menu_id, specifications_id, total) 
         VALUES (?, ?, ?)`,
        [menuSpecData.menu_id, menuSpecData.specification_id, menuSpecData.total]
      );
      
      // Obtener la relación creada con datos completos
      const [createdMenuSpec]: any = await pool.execute(
        `SELECT ms.menu_specifications_id, ms.menu_id, ms.specifications_id, ms.total,
                 m.price,
                s.specification_name, s.specification_price
         FROM menu_specification ms
         JOIN menu m ON ms.menu_id = m.menu_id
         JOIN specification s ON ms.specifications_id = s.specification_id
         WHERE ms.menu_specifications_id = ?`,
        [result.insertId]
      );
      
      res.status(201).json({
        success: true,
        message: 'Relación menú-especificación creada exitosamente',
        data: createdMenuSpec[0]
      });
      
    } catch (error: any) {
      console.error('Error creating menu-specification:', error);
      res.status(500).json({
        success: false,
        error: 'Error al crear la relación menú-especificación'
      });
    }
  },

  async selectmenu(req: Request, res: Response) {
    try {
      // Este endpoint devuelve el menú completo para seleccionar
      const [rows] = await pool.execute(
        `SELECT 
          m.menu_id,
          m.price,
          p.product_id,
          p.product_name,
          c.category_id,
          c.category_name
        FROM menu m
        JOIN product p ON m.product_id = p.product_id
        JOIN category c ON m.category_id = c.category_id
        ORDER BY c.category_name, p.product_name`
      );
      
      res.json({
        success: true,
        data: rows,
        count: Array.isArray(rows) ? rows.length : 0,
        message: 'Menú obtenido exitosamente'
      });
    } catch (error: any) {
      console.error('Error obteniendo menú:', error);
      res.status(500).json({
        success: false,
        error: 'Error al obtener el menú'
      });
    }
  }


};