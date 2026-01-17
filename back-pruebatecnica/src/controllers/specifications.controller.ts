import { Request, Response } from 'express';
import { pool } from '../config/database';
import { 
  CreateSpecificationDTO, 
} from '../models/specifications.model';

export const specificationController = {
  // GET /api/specifications - Obtener todas las especificaciones
  async getAll(req: Request, res: Response) {
    try {
      const [rows] = await pool.execute(
        'SELECT specification_id, specification_name, specification_price FROM specification ORDER BY specification_id DESC'
      );
      
      res.json({
        success: true,
        data: rows,
        count: Array.isArray(rows) ? rows.length : 0
      });
    } catch (error: any) {
      console.error('Error getting specifications:', error);
      res.status(500).json({
        success: false,
        error: 'Error al obtener las especificaciones'
      });
    }
  },


 
  // POST /api/specifications - Crear una nueva especificación
  async create(req: Request, res: Response) {
    try {
      const specData: CreateSpecificationDTO = req.body;
      
      // Validaciones
      if (!specData.specification_name || specData.specification_name.trim() === '') {
        return res.status(400).json({
          success: false,
          error: 'El nombre de la especificación es requerido'
        });
      }
      
      if (specData.specification_price === undefined || specData.specification_price === null) {
        return res.status(400).json({
          success: false,
          error: 'El precio de la especificación es requerido'
        });
      }
      
      if (specData.specification_price < 0) {
        return res.status(400).json({
          success: false,
          error: 'El precio no puede ser negativo'
        });
      }
      
      // Verificar si ya existe una especificación con el mismo nombre
      const [existing]: any = await pool.execute(
        'SELECT specification_id FROM specification WHERE specification_name = ?',
        [specData.specification_name.trim()]
      );
      
      if (existing.length > 0) {
        return res.status(409).json({
          success: false,
          error: 'Ya existe una especificación con este nombre'
        });
      }
      
      // Crear la especificación
      const [result]: any = await pool.execute(
        `INSERT INTO specification (specification_name, specification_price) 
         VALUES (?, ?)`,
        [specData.specification_name.trim(), specData.specification_price]
      );
      
      // Obtener la especificación creada
      const [createdSpec]: any = await pool.execute(
        'SELECT specification_id, specification_name, specification_price FROM specification WHERE specification_id = ?',
        [result.insertId]
      );
      
      res.status(201).json({
        success: true,
        message: 'Especificación creada exitosamente',
        data: createdSpec[0]
      });
      
    } catch (error: any) {
      console.error('Error creating specification:', error);
      res.status(500).json({
        success: false,
        error: 'Error al crear la especificación'
      });
    }
  },


    
};