import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import { sequelize } from './db.js';
import { Message } from './models/Message.js';
import cors from 'cors';

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' },
});

app.use(cors());
app.use(express.json());

await sequelize.sync();

app.get('/mensajes', async (req, res) => {
  const mensajes = await Message.findAll({ order: [['createdAt', 'DESC']] });
  res.json(mensajes);
});

app.post('/mensajes', async (req, res) => {
  const { texto, creadorId } = req.body;
  const mensaje = await Message.create({ texto, creadorId });
  io.emit('nuevo-mensaje', mensaje);
  res.json(mensaje);
});

app.put('/mensajes/:id', async (req, res) => {
  const { id } = req.params;
  const { texto } = req.body;
  const mensaje = await Message.findByPk(id);
  if (mensaje) {
    mensaje.texto = texto;
    await mensaje.save();
    io.emit('editar-mensaje', mensaje);
    res.json(mensaje);
  } else {
    res.status(404).json({ error: 'Mensaje no encontrado' });
  }
});

app.delete('/mensajes/:id', async (req, res) => {
  const { id } = req.params;
  const mensaje = await Message.findByPk(id);
  if (mensaje) {
    await mensaje.destroy();
    io.emit('borrar-mensaje', { id });
    res.json({ eliminado: true });
  } else {
    res.status(404).json({ error: 'Mesnaje no encontrado' });
  }
});

io.on('connection', (socket) => {
  console.log('Cliente conectado', socket.id);
  socket.on('disconnect', () =>
    console.log('Cliente desconectado: ', socket.id)
  );
});

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
