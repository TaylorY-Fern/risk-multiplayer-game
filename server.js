const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const GameManager = require('./gameManager');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const gameManager = new GameManager(io);

// API Routes
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Risk Game Server Running' });
});

app.get('/api/rooms', (req, res) => {
    const rooms = gameManager.getRoomsList();
    res.json(rooms);
});

app.get('/api/room/:roomId', (req, res) => {
    const room = gameManager.getRoom(req.params.roomId);
    if (room) {
        res.json(room.getPublicInfo());
    } else {
        res.status(404).json({ error: 'Room not found' });
    }
});

// Socket.io connection handling
io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);

    socket.on('createRoom', (data, callback) => {
        const room = gameManager.createRoom(data.playerName, socket);
        if (room) {
            callback({ success: true, roomId: room.id, playerId: socket.id });
        } else {
            callback({ success: false, error: 'Failed to create room' });
        }
    });

    socket.on('joinRoom', (data, callback) => {
        const success = gameManager.joinRoom(data.roomId, data.playerName, socket);
        if (success) {
            callback({ success: true, playerId: socket.id });
        } else {
            callback({ success: false, error: 'Failed to join room' });
        }
    });

    socket.on('startGame', (data) => {
        gameManager.startGame(data.roomId, socket.id);
    });

    socket.on('placeInitialArmy', (data) => {
        gameManager.placeInitialArmy(data.roomId, socket.id, data.territoryId);
    });

    socket.on('placeTroops', (data) => {
        gameManager.placeTroops(data.roomId, socket.id, data.territoryId, data.troops);
    });

    socket.on('attack', (data) => {
        gameManager.attack(data.roomId, socket.id, data.fromTerritory, data.toTerritory, data.attackingDice);
    });

    socket.on('fortify', (data) => {
        gameManager.fortify(data.roomId, socket.id, data.fromTerritory, data.toTerritory, data.troops);
    });

    socket.on('endTurn', (data) => {
        gameManager.endTurn(data.roomId, socket.id);
    });

    socket.on('tradeCards', (data) => {
        gameManager.tradeCards(data.roomId, socket.id, data.cardIndices);
    });

    socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
        gameManager.handleDisconnect(socket.id);
    });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, '0.0.0.0', () => {
    console.log(`Risk Game Server running on port ${PORT}`);
});
