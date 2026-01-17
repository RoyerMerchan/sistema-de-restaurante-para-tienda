import 'dotenv/config';
import app from './app';
import { testConnection } from './config/database';
import http from 'http';
import { Server } from 'socket.io';

const PORT = process.env.PORT || 3000;
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

async function startServer() {
  try {
    // Probar conexión a MySQL
    const dbConnected = await testConnection();
    
    if (!dbConnected) {
      console.log('⚠️  Servidor iniciado sin base de datos');
    }
    
// ========== SOCKET.IO ==========
io.on('connection', (socket) => {
  console.log('🔌 Nuevo cliente conectado:', socket.id);

  // Unir al socket a una sala específica (ej: 'chef')
  socket.join('chef-room');
  
  // Escuchar cuando un cliente se une como chef
  socket.on('join-as-chef', () => {
    socket.join('chef-room');
    console.log(`👨‍🍳 Chef conectado: ${socket.id}`);
    socket.emit('chef-connected', { message: 'Conectado como chef' });
  });

  // Escuchar cuando se crea una nueva orden
  socket.on('new-order', (orderData) => {
    console.log('🆕 Nueva orden recibida:', orderData);
    
    // Notificar a TODOS los chefs
    io.to('chef-room').emit('order-for-chef', {
      ...orderData,
      timestamp: new Date().toISOString(),
      message: '¡Nueva orden para preparar!'
    });
  });

  // Escuchar confirmación del chef
  socket.on('order-accepted', (data) => {
    console.log(`✅ Orden ${data.orderId} aceptada por el chef`);
    
    // Notificar a todos que la orden fue aceptada
    io.emit('order-status-updated', {
      orderId: data.orderId,
      status: 'en_preparacion',
      chef: data.chefName,
      acceptedAt: new Date().toISOString()
    });
  });

  // Escuchar cuando la orden está lista
  socket.on('order-ready', (data) => {
    console.log(`🎉 Orden ${data.orderId} lista para servir`);
    
    io.emit('order-status-updated', {
      orderId: data.orderId,
      status: 'lista',
      readyAt: new Date().toISOString()
    });
  });

  // Desconexión
  socket.on('disconnect', () => {
    console.log('❌ Cliente desconectado:', socket.id);
  });
});


    app.listen(PORT, () => {
      console.log('='.repeat(50));
      console.log(`🚀 Servidor corriendo en: http://localhost:${PORT}`);
      console.log(`📊 MySQL: ${dbConnected ? '✅ Conectado' : '❌ Desconectado'}`);
      console.log('='.repeat(50));
    });
    
  } catch (error) {
    console.error('❌ Error al iniciar servidor:', error);
    process.exit(1);
  }
}

startServer();