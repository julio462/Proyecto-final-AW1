const express = require('express');
const http = require('http');
const { Client } = require('pg');
const socketIo = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = socketIo(server, {
  cors: { origin: '*' }
});

// conexión a PostgreSQL
const pgClient = new Client({
  user: 'postgres',
  host: 'localhost',
  database: 'my_friends',
  password: '123456',
  port: 5432
});

pgClient.connect()
  .then(() => console.log('Conectado a PostgreSQL'))
  .catch(err => console.error('Error de conexión', err));

// escuchar canal
pgClient.query('LISTEN friend_changes');

pgClient.on('notification', (msg) => {
  const data = JSON.parse(msg.payload);

  console.log('Cambio recibido:', data);

  // emitir a Angular
  io.emit('db_change', data);
});

io.on('connection', (socket) => {
  console.log('Cliente conectado');
});

server.listen(3000, () => {
  console.log('Servidor corriendo en http://localhost:3000');
});