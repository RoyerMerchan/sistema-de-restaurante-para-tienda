// websocket-server.js
const WebSocket = require('ws');

// Crear servidor WebSocket en puerto 3002
const wss = new WebSocket.Server({ port: 3002 });

console.log('✅ WebSocket Server en puerto 3002');
console.log('📡 URL: ws://localhost:3002');

// Array para guardar pedidos
let pedidos = [];

wss.on('connection', (ws) => {
  console.log('🔗 Nueva conexión');
  
  // Enviar todos los pedidos al conectar
  ws.send(JSON.stringify({
    type: 'pedidos',
    pedidos: pedidos
  }));

  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message.toString());
      
      // Si es un nuevo pedido
      if (data.type === 'nuevo_pedido') {
        console.log('🍔 Nuevo pedido:', data.pedido.row_id);
        
        // Agregar pedido al array
        pedidos.unshift(data.pedido);
        
        // Enviar a TODOS los conectados
        wss.clients.forEach((client) => {
          if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify({
              type: 'nuevo_pedido',
              pedido: data.pedido
            }));
          }
        });
      }
    } catch (error) {
      console.log('❌ Error:', error.message);
    }
  });

  ws.on('close', () => {
    console.log('👋 Conexión cerrada');
  });
});