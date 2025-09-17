# 🎲 Risk - Online Multiplayer Board Game

[![Play Now](https://img.shields.io/badge/Play%20Now-Live%20Demo-success)](https://risk-frontend-morphvm-dmtwug7c.http.cloud.morph.so)
[![Backend API](https://img.shields.io/badge/Backend-API-blue)](https://risk-backend-morphvm-dmtwug7c.http.cloud.morph.so)

A fully-featured online multiplayer implementation of the classic Risk board game, built with Node.js, Socket.IO, and vanilla JavaScript.

## 🎮 Play Now!

**Live Game:** https://risk-frontend-morphvm-dmtwug7c.http.cloud.morph.so

Just open the link, create a room, and share the code with friends!

## 📷 Screenshots

*Classic Risk gameplay with 42 territories across 6 continents, supporting 2-6 players in real-time multiplayer battles!*

## ✨ Features

- **Real-time Multiplayer**: 2-6 players per game room
- **Room System**: Create/join games with 6-character room codes  
- **Full Risk Rules**: Complete implementation of classic Risk board game
- **Interactive Map**: SVG-based world map with 42 territories
- **Live Updates**: All moves instantly visible to all players
- **Card System**: Trade cards for bonus armies
- **Continent Bonuses**: Control continents for extra reinforcements
- **Battle Animations**: Visual feedback for attacks
- **Responsive Design**: Works on desktop and tablet
- **No Login Required**: Jump straight into the action

## 🎯 How to Play

### Quick Start
1. Go to the [live game](https://risk-frontend-morphvm-dmtwug7c.http.cloud.morph.so)
2. Enter your name
3. Create a new room or join with a code
4. Share the room code with friends
5. Start conquering when 2+ players join!

### Game Overview
This is the backend server for an online multiplayer Risk game. It handles game logic, room management, and real-time communication between players using Socket.IO.

## Features
- **Multiplayer Support**: 2-6 players per game room
- **Room Management**: Create and join game rooms with unique codes
- **Full Risk Rules Implementation**:
  - Territory distribution
  - Reinforcement calculation (territory count + continent bonuses)
  - Combat system with dice rolls
  - Card trading for bonus troops
  - Fortification phase
  - Win conditions
- **Real-time Updates**: All game state changes broadcast to all players
- **Disconnection Handling**: Players can reconnect to ongoing games

## API Endpoints

### REST API
- `GET /api/health` - Server health check
- `GET /api/rooms` - List all active game rooms
- `GET /api/room/:roomId` - Get specific room details

### WebSocket Events

#### Client -> Server Events
- `createRoom` - Create a new game room
  ```js
  { playerName: string }
  ```
- `joinRoom` - Join an existing room
  ```js
  { roomId: string, playerName: string }
  ```
- `startGame` - Start the game (host only)
  ```js
  { roomId: string }
  ```
- `placeInitialArmy` - Place initial armies during setup
  ```js
  { roomId: string, territoryId: string }
  ```
- `placeTroops` - Place reinforcement troops
  ```js
  { roomId: string, territoryId: string, troops: number }
  ```
- `attack` - Attack a territory
  ```js
  { roomId: string, fromTerritory: string, toTerritory: string, attackingDice: number }
  ```
- `fortify` - Move troops between owned territories
  ```js
  { roomId: string, fromTerritory: string, toTerritory: string, troops: number }
  ```
- `endTurn` - End current turn
  ```js
  { roomId: string }
  ```
- `tradeCards` - Trade cards for bonus troops
  ```js
  { roomId: string, cardIndices: number[] }
  ```

#### Server -> Client Events
- `gameStateUpdate` - Full game state update
- `playerJoined` - New player joined room
- `playerLeft` - Player left room
- `gameStarted` - Game has started
- `turnStarted` - New turn started
- `phaseChanged` - Game phase changed
- `attackResult` - Result of an attack
- `cardAwarded` - Card awarded for conquest
- `playerEliminated` - Player eliminated from game
- `gameOver` - Game ended with winner
- `error` - Error message

## Game Rules

### Setup Phase
1. Territories are randomly distributed among players
2. Each player gets initial armies based on player count:
   - 2 players: 40 armies each
   - 3 players: 35 armies each
   - 4 players: 30 armies each
   - 5 players: 25 armies each
   - 6 players: 20 armies each
3. Players place armies one at a time on their territories

### Turn Phases
1. **Reinforcement**: Receive and place new troops
   - Base: max(3, territories/3)
   - Continent bonuses
   - Card trade bonuses
2. **Attack**: Attack enemy territories
   - Attacker rolls 1-3 dice (must leave 1 troop behind)
   - Defender rolls 1-2 dice
   - Highest dice are compared
3. **Fortify**: Move troops between connected owned territories

### Continent Bonuses
- North America: 5 troops
- South America: 2 troops
- Europe: 5 troops
- Africa: 3 troops
- Asia: 7 troops
- Australia: 2 troops

### Card Trading
- 3 of same type: Bonus troops
- 1 of each type: Bonus troops
- Any with wild card: Bonus troops
- Trade values: 4, 6, 8, 10, 12, 15, 20, 25, 30, 35, 40, 45, 50, then +5 each

## Server URL
Backend is running at: https://risk-backend-morphvm-dmtwug7c.http.cloud.morph.so

## Installation & Running Locally
```bash
npm install
npm start
```

Server runs on port 3001 by default.
