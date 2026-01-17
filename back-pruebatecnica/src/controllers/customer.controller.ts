import { Request, Response } from 'express';
import { pool } from '../config/database';
import { 
  CreateCustomerDTO, 

} from '../models/customer.model';

export const customerController = {
  // GET /api/customers - Obtener todos los clientes
  async getAll(req: Request, res: Response) {
    try {
      const [rows] = await pool.execute(
        'SELECT customer_id, customer_name, customer_lastname FROM customer ORDER BY customer_id DESC'
      );
      
      res.json({
        success: true,
        data: rows,
        count: Array.isArray(rows) ? rows.length : 0
      });
    } catch (error: any) {
      console.error('Error getting customers:', error);
      res.status(500).json({
        success: false,
        error: 'Error al obtener los clientes'
      });
    }
  },

  
 
  // POST /api/customers - Crear un nuevo cliente
  async create(req: Request, res: Response) {
    try {
      const customerData: CreateCustomerDTO = req.body;
      
      // Validaciones
      if (!customerData.customer_name || customerData.customer_name.trim() === '') {
        return res.status(400).json({
          success: false,
          error: 'El nombre del cliente es requerido'
        });
      }
      
      if (!customerData.customer_lastname || customerData.customer_lastname.trim() === '') {
        return res.status(400).json({
          success: false,
          error: 'El apellido del cliente es requerido'
        });
      }
      
      // Verificar si ya existe un cliente con el mismo nombre y apellido
      const [existing]: any = await pool.execute(
        'SELECT customer_id FROM customer WHERE customer_name = ? AND customer_lastname = ?',
        [customerData.customer_name.trim(), customerData.customer_lastname.trim()]
      );
      
      if (existing.length > 0) {
        return res.status(409).json({
          success: false,
          error: 'Ya existe un cliente con este nombre y apellido'
        });
      }
      
      // Crear el cliente
      const [result]: any = await pool.execute(
        `INSERT INTO customer (customer_name, customer_lastname) 
         VALUES (?, ?)`,
        [customerData.customer_name.trim(), customerData.customer_lastname.trim()]
      );
      
      // Obtener el cliente creado
      const [createdCustomer]: any = await pool.execute(
        'SELECT customer_id, customer_name, customer_lastname FROM customer WHERE customer_id = ?',
        [result.insertId]
      );
      
      res.status(201).json({
        success: true,
        message: 'Cliente creado exitosamente',
        data: createdCustomer[0]
      });
      
    } catch (error: any) {
      console.error('Error creating customer:', error);
      res.status(500).json({
        success: false,
        error: 'Error al crear el cliente'
      });
    }
  },

  // PUT /api/customers/:id - Actualizar un cliente
  

  
};