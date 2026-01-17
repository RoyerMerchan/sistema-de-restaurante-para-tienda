import { Router } from 'express';
import { specificationController } from '../controllers/specifications.controller';
import { customerController } from '../controllers/customer.controller';
import { tableZoneController } from '../controllers/tablezone.controller';
import { menuSpecificationController } from '../controllers/menu.controller';
import {commandController} from '../controllers/command.controller';
import { rowController } from '../controllers/row.controller';

const router = Router();

// ========== RUTAS DE ESPECIFICACIONES ==========

router.get('/spec', specificationController.getAll);
router.post('/spec', specificationController.create);

// ========== RUTAS DE CLIENTES ==========

router.get('/customers', customerController.getAll);
router.post('/customers', customerController.create);

// ========== RUTAS DE RELACIONES MESA-ZONA ==========

router.get('/tablezones', tableZoneController.getAll);
router.post('/tablezones', tableZoneController.create);
router.put('/tablezones/:id', tableZoneController.updateStatus);

// ========== RUTAS DE RELACIONES MENÚ-ESPECIFICACIÓN ==========

router.get('/menuespecification', menuSpecificationController.getAll);
router.post('/menuespecification', menuSpecificationController.create);
router.get('/menu', menuSpecificationController.selectmenu);

// ========== RUTAS DE COMANDOS ==========

router.get('/commands', commandController.getAll);
router.get('/commands/:id', commandController.getById);
router.get('/commands/row/:rowId', commandController.getByRowId);
router.get('/commands/menu-spec/:menuSpecId', commandController.getByMenuSpecificationId);
router.post('/commands', commandController.create);

// ========== RUTAS DE FILAS (ROWS) ==========  
router.get('/rows', rowController.getAll);
router.get('/rows/:id', rowController.getById);
router.post('/rows', rowController.create);
router.get('/rows/pendientes', rowController.getPendientes); 
router.get('/:id/items', rowController.getItemsByRowId); 
router.put('/:id', rowController.updateEstado); 
    


export default router;