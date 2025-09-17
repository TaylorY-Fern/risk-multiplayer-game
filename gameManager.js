const { v4: uuidv4 } = require('uuid');
const RiskGame = require('./riskGame');

class GameManager {
    constructor(io) {
        this.io = io;
        this.rooms = new Map();
        this.playerToRoom = new Map();
    }

    createRoom(playerName, socket) {
        const roomId = this.generateRoomId();
        const room = new RiskGame(roomId, this.io);
        
        this.rooms.set(roomId, room);
        
        const playerId = socket.id;
        room.addPlayer(playerId, playerName, socket);
        this.playerToRoom.set(playerId, roomId);
        
        socket.join(roomId);
        
        console.log(`Room ${roomId} created by ${playerName}`);
        return room;
    }

    joinRoom(roomId, playerName, socket) {
        const room = this.rooms.get(roomId);
        if (!room) {
            return false;
        }

        if (room.isFull()) {
            socket.emit('error', { message: 'Room is full' });
            return false;
        }

        const playerId = socket.id;
        const success = room.addPlayer(playerId, playerName, socket);
        
        if (success) {
            this.playerToRoom.set(playerId, roomId);
            socket.join(roomId);
            console.log(`${playerName} joined room ${roomId}`);
        }
        
        return success;
    }

    startGame(roomId, playerId) {
        const room = this.rooms.get(roomId);
        if (room) {
            room.startGame(playerId);
        }
    }

    placeInitialArmy(roomId, playerId, territoryId) {
        const room = this.rooms.get(roomId);
        if (room) {
            room.placeInitialArmy(playerId, territoryId);
        }
    }

    placeTroops(roomId, playerId, territoryId, troops) {
        const room = this.rooms.get(roomId);
        if (room) {
            room.placeTroops(playerId, territoryId, troops);
        }
    }

    attack(roomId, playerId, fromTerritory, toTerritory, attackingDice) {
        const room = this.rooms.get(roomId);
        if (room) {
            room.attack(playerId, fromTerritory, toTerritory, attackingDice);
        }
    }

    fortify(roomId, playerId, fromTerritory, toTerritory, troops) {
        const room = this.rooms.get(roomId);
        if (room) {
            room.fortify(playerId, fromTerritory, toTerritory, troops);
        }
    }

    endTurn(roomId, playerId) {
        const room = this.rooms.get(roomId);
        if (room) {
            room.endTurn(playerId);
        }
    }

    tradeCards(roomId, playerId, cardIndices) {
        const room = this.rooms.get(roomId);
        if (room) {
            room.tradeCards(playerId, cardIndices);
        }
    }

    handleDisconnect(playerId) {
        const roomId = this.playerToRoom.get(playerId);
        if (roomId) {
            const room = this.rooms.get(roomId);
            if (room) {
                room.removePlayer(playerId);
                
                // If room is empty, delete it
                if (room.isEmpty()) {
                    this.rooms.delete(roomId);
                    console.log(`Room ${roomId} deleted (empty)`);
                }
            }
            this.playerToRoom.delete(playerId);
        }
    }

    getRoom(roomId) {
        return this.rooms.get(roomId);
    }

    getRoomsList() {
        const roomsList = [];
        this.rooms.forEach((room, id) => {
            roomsList.push({
                id: id,
                players: room.getPlayerCount(),
                maxPlayers: room.maxPlayers,
                status: room.gameState,
                host: room.host
            });
        });
        return roomsList;
    }

    generateRoomId() {
        // Generate a 6-character room code
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let result = '';
        for (let i = 0; i < 6; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
    }
}

module.exports = GameManager;
