# 🎮 Risk Online Multiplayer Game

## 🌐 Live URLs

### Play the Game
**Frontend URL:** https://risk-frontend-morphvm-dmtwug7c.http.cloud.morph.so

### Backend API
**Backend URL:** https://risk-backend-morphvm-dmtwug7c.http.cloud.morph.so

## 🎯 How to Play

### Starting a Game
1. **Open the game** at the frontend URL above
2. **Enter your name**
3. Either:
   - Click "Create Room" to start a new game room
   - Enter a room code and click "Join Room" to join an existing game
4. **Share the room code** with friends (2-6 players total)
5. **Host starts the game** when enough players have joined

### Game Rules

#### Objective
Conquer all territories on the map by eliminating all other players!

#### Setup Phase
- Territories are randomly distributed among players
- Each player receives initial armies based on player count
- Players place their remaining armies on their territories one at a time

#### Turn Structure
Each turn has three phases:

1. **Reinforcement Phase**
   - Receive new troops: max(3, territories/3) + continent bonuses
   - Place troops on your territories
   - Trade cards if you have 3+ (optional)

2. **Attack Phase** 
   - Attack adjacent enemy territories
   - Attacker rolls 1-3 dice (must leave 1 army behind)
   - Defender rolls 1-2 dice
   - Highest dice are compared, loser loses armies
   - Conquer territory if defender reaches 0 armies
   - Get a card for conquering at least one territory per turn

3. **Fortify Phase**
   - Move armies between your connected territories (once per turn)
   - Must leave at least 1 army in each territory

#### Continent Bonuses
Control all territories in a continent for bonus armies:
- **North America:** 5 armies
- **South America:** 2 armies  
- **Europe:** 5 armies
- **Africa:** 3 armies
- **Asia:** 7 armies
- **Australia:** 2 armies

#### Cards
- Earn 1 card per turn when you conquer at least one territory
- Trade 3 cards for bonus armies:
  - 3 of same type (infantry/cavalry/artillery)
  - 1 of each type
  - Any combination with a wild card
- Trade values increase: 4, 6, 8, 10, 12, 15, 20, 25, 30...

### Controls

#### Territory Selection
- **Click territories** to select them during different phases
- Selected territories are highlighted in yellow
- Valid target territories pulse with animation

#### Attack Controls
1. Click your territory with 2+ armies
2. Click an adjacent enemy territory
3. Choose number of attacking dice
4. Click "Attack!" button
5. Continue attacking or click "Cancel"

#### Fortify Controls
1. Click your territory with 2+ armies
2. Click another connected territory you own
3. Enter number of armies to move
4. Click "Move Troops"

#### Phase Controls
- **"End Phase"** button advances to next phase or ends turn
- **"Trade Cards"** button appears when you have 3+ cards

### Winning
- Last player with territories wins!
- Eliminated players can spectate

## 🛠️ Technical Features

### Backend (Node.js + Socket.IO)
- Real-time multiplayer with WebSocket communication
- Room-based game sessions (6-character codes)
- Full Risk rule implementation
- Automatic disconnection handling
- RESTful API for room information

### Frontend (HTML5 + JavaScript)
- Interactive SVG world map
- Real-time game state updates
- Responsive design for various screen sizes
- Visual feedback for all actions
- Battle animations
- Player color coding

### Game Features
- **2-6 players** per game
- **42 territories** across 6 continents
- **Classic Risk rules** fully implemented
- **Real-time updates** for all players
- **Spectator mode** for eliminated players
- **Automatic turn management**
- **Card trading system**
- **Victory detection**

## 🎨 Visual Features

### Map Visualization
- Color-coded continents
- Territory connections shown as lines
- Troop counts displayed on each territory
- Player colors override continent colors when owned
- Hover effects for better interactivity

### UI Elements
- Clean, modern interface
- Gradient backgrounds
- Animated transitions
- Status badges for game information
- Player panels with statistics
- Message log for game events

## 🔧 Architecture

### Backend Structure
```
/root/risk-game/
├── server.js          # Main server file
├── gameManager.js     # Room and game management
├── riskGame.js        # Core game logic
├── territory.js       # Territory class
├── player.js          # Player class
├── mapData.js         # Map configuration
└── README.md          # Backend documentation
```

### Frontend Structure
```
/root/risk-game/frontend/
├── index.html         # Main HTML structure
├── styles.css         # All styling
├── map.js            # Map rendering logic
└── game.js           # Game client logic
```

## 📡 API Endpoints

### REST API
- `GET /api/health` - Server health check
- `GET /api/rooms` - List all active rooms
- `GET /api/room/:roomId` - Get specific room details

### WebSocket Events
See backend README for complete list of socket events

## 🚀 Deployment

Both frontend and backend are deployed and accessible via:
- **Frontend:** https://risk-frontend-morphvm-dmtwug7c.http.cloud.morph.so
- **Backend:** https://risk-backend-morphvm-dmtwug7c.http.cloud.morph.so

The game is fully playable with multiple players connecting from different browsers/devices!

## 🎮 Quick Start Guide

1. Go to https://risk-frontend-morphvm-dmtwug7c.http.cloud.morph.so
2. Enter your name
3. Create a room or join with a code
4. Wait for players (minimum 2)
5. Start conquering the world!

Enjoy playing Risk online with your friends! 🌍⚔️
