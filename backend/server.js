const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { GameLogic } = require('./gameLogic');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

const game = new GameLogic(io);

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  game.handleConnection(socket);

  socket.on('claim_territory', (data) => {
    game.claimTerritory(socket.id, data);
  });

  socket.on('defend_territory', (data) => {
    game.defendTerritory(socket.id, data);
  });

  socket.on('attack_territory', (data) => {
    game.attackTerritory(socket.id, data);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    game.handleDisconnect(socket);
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});
