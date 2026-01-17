import { Request, Response } from 'express';
import { pool } from '../config/database';
import { 
  CreateTableZoneDTO, 
} from '../models/tablezone.model';



export const tableZoneController = {
  // GET /api/table-zones - Obtener todas las relaciones mesa-zona
  async getAll(req: Request, res: Response) {
    try {
      const [rows] = await pool.execute(
        `SELECT tz.table_zone_id, tz.status, tz.zone_id, tz.table_id, 
                z.zone_name, t.table_num
         FROM table_zone tz
         JOIN zone z ON tz.zone_id = z.zone_id
         JOIN tablee t ON tz.table_id = t.table_id`
      );
      
      res.json({
        success: true,
        data: rows,
        count: Array.isArray(rows) ? rows.length : 0
      });
    } catch (error: any) {
      console.error('Error getting table-zones:', error);
      res.status(500).json({
        success: false,
        error: 'Error al obtener las relaciones mesa-zona'
      });
    }
  },

 

  // POST /api/table-zones - Crear una nueva relación mesa-zona
  async create(req: Request, res: Response) {
    try {
      const tableZoneData: CreateTableZoneDTO = req.body;
      
      // Validaciones
      if (!tableZoneData.zone_id) {
        return res.status(400).json({
          success: false,
          error: 'El ID de la zona es requerido'
        });
      }
      
      if (!tableZoneData.table_id) {
        return res.status(400).json({
          success: false,
          error: 'El ID de la mesa es requerido'
        });
      }
      
      // Verificar si la zona existe
      const [zoneExists]: any = await pool.execute(
        'SELECT zone_id FROM zone WHERE zone_id = ?',
        [tableZoneData.zone_id]
      );
      
      if (zoneExists.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'La zona especificada no existe'
        });
      }
      
      // Verificar si la mesa existe
      const [tableExists]: any = await pool.execute(
        'SELECT table_id FROM tablee WHERE table_id = ?',
        [tableZoneData.table_id]
      );
      
      if (tableExists.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'La mesa especificada no existe'
        });
      }
      
      // Verificar si ya existe la relación
      const [existing]: any = await pool.execute(
        'SELECT table_zone_id FROM table_zone WHERE zone_id = ? AND table_id = ?',
        [tableZoneData.zone_id, tableZoneData.table_id]
      );
      
      if (existing.length > 0) {
        return res.status(409).json({
          success: false,
          error: 'Esta mesa ya está asignada a esta zona'
        });
      }
      
      // Crear la relación
      const [result]: any = await pool.execute(
        `INSERT INTO table_zone (zone_id, table_id) 
         VALUES (?, ?)`,
        [tableZoneData.zone_id, tableZoneData.table_id]
      );
      
      // Obtener la relación creada con datos de zona y mesa
      const [createdTableZone]: any = await pool.execute(
        `SELECT tz.table_zone_id, tz.zone_id, tz.table_id, 
                z.zone_name, t.table_number
         FROM table_zone tz
         JOIN zone z ON tz.zone_id = z.zone_id
         JOIN tablee t ON tz.table_id = t.table_id
         WHERE tz.table_zone_id = ?`,
        [result.insertId]
      );
      
      res.status(201).json({
        success: true,
        message: 'Relación mesa-zona creada exitosamente',
        data: createdTableZone[0]
      });
      
    } catch (error: any) {
      console.error('Error creating table-zone:', error);
      res.status(500).json({
        success: false,
        error: 'Error al crear la relación mesa-zona'
      });
    }
  },

    // PUT /api/table-zones/:id - Actualizar estado de una mesa-zona
  async updateStatus(req: Request, res: Response) {
    try {
      const { id } = req.params; // table_zone_id
      const { status } = req.body;
      
      // Validaciones
      if (!id) {
        return res.status(400).json({
          success: false,
          error: 'El ID de la mesa-zona es requerido'
        });
      }
      
      if (status === undefined || status === null) {
        return res.status(400).json({
          success: false,
          error: 'El estado (status) es requerido'
        });
      }
      
      // Convertir a número y validar
      const statusNumber = Number(status);
      if (isNaN(statusNumber) || (statusNumber !== 0 && statusNumber !== 1)) {
        return res.status(400).json({
          success: false,
          error: 'El estado debe ser 0 (ocupada) o 1 (disponible)'
        });
      }
      
      // Verificar si la mesa-zona existe
      const [tableZoneExists]: any = await pool.execute(
        'SELECT table_zone_id FROM table_zone WHERE table_zone_id = ?',
        [id]
      );
      
      if (tableZoneExists.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'La mesa-zona especificada no existe'
        });
      }
      
      // Actualizar el estado
      const [result]: any = await pool.execute(
        'UPDATE table_zone SET status = ? WHERE table_zone_id = ?',
        [statusNumber, id]
      );
      
      // Obtener los datos actualizados
      const [updatedTableZone]: any = await pool.execute(
        `SELECT tz.table_zone_id, tz.status, tz.zone_id, tz.table_id, 
                z.zone_name, t.table_num
         FROM table_zone tz
         JOIN zone z ON tz.zone_id = z.zone_id
         JOIN tablee t ON tz.table_id = t.table_id
         WHERE tz.table_zone_id = ?`,
        [id]
      );
      
      if (updatedTableZone.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'No se pudo obtener la mesa-zona actualizada'
        });
      }
      
      res.json({
        success: true,
        message: `Estado de mesa actualizado a ${statusNumber === 1 ? 'disponible' : 'ocupada'}`,
        data: updatedTableZone[0]
      });
      
    } catch (error: any) {
      console.error('Error updating table-zone status:', error);
      res.status(500).json({
        success: false,
        error: 'Error al actualizar el estado de la mesa'
      });
    }
  },

};