import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import apiRoutes from './routes/api.routes';
import WebSocket, { WebSocketServer } from 'ws';

// Configurar el servidor WebSocket
export const wss = new WebSocketServer({ port: 8080 });


const app = express();

// Middlewares
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api', apiRoutes);


// Ruta raíz
app.get('/', (req, res) => {
    res.json({
        message: 'Bienvenido a la API',
        documentation: '/api/docs',
        version: '1.0.0'    
    });
});

// Ruta para recibir nuevos pedidos en cocina
app.post('/api/cocina/nuevo-pedido', async (req, res) => {
  try {
    const pedido = req.body;
    
    console.log('🍽️ Nuevo pedido recibido en cocina:', pedido);
    
    
    // Si tienes WebSocket activo:
    wss.clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify({
          type: 'nuevo_pedido',
          pedido: pedido
        }));
      }
    });
    
    res.json({
      success: true,
      message: 'Pedido recibido en cocina'
    });
    
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success: false, error: 'Error procesando pedido' });
  }
});

export default app;