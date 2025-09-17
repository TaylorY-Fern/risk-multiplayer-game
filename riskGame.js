const Territory = require('./territory');
const Player = require('./player');
const { territories, continents, connections } = require('./mapData');

class RiskGame {
    constructor(roomId, io) {
        this.id = roomId;
        this.io = io;
        this.players = new Map();
        this.territories = new Map();
        this.continents = continents;
        this.connections = connections;
        this.gameState = 'waiting'; // waiting, setup, playing, finished
        this.currentPlayerIndex = 0;
        this.currentPhase = 'reinforcement'; // reinforcement, attack, fortify
        this.host = null;
        this.maxPlayers = 6;
        this.minPlayers = 2;
        this.turnOrder = [];
        this.cardDeck = [];
        this.discardPile = [];
        this.tradeInCount = 0;
        this.conqueredThisTurn = false;
        
        this.initializeTerritories();
        this.initializeCardDeck();
    }

    initializeTerritories() {
        territories.forEach(t => {
            this.territories.set(t.id, new Territory(t.id, t.name, t.continent));
        });
    }

    initializeCardDeck() {
        const cardTypes = ['infantry', 'cavalry', 'artillery'];
        let cardIndex = 0;
        
        this.territories.forEach((territory, id) => {
            this.cardDeck.push({
                id: cardIndex++,
                type: cardTypes[cardIndex % 3],
                territory: id
            });
        });
        
        // Add 2 wild cards
        this.cardDeck.push({ id: cardIndex++, type: 'wild', territory: null });
        this.cardDeck.push({ id: cardIndex++, type: 'wild', territory: null });
        
        this.shuffleDeck();
    }

    shuffleDeck() {
        for (let i = this.cardDeck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.cardDeck[i], this.cardDeck[j]] = [this.cardDeck[j], this.cardDeck[i]];
        }
    }

    addPlayer(playerId, playerName, socket) {
        if (this.players.size >= this.maxPlayers) {
            return false;
        }

        const playerColor = this.getAvailableColor();
        const player = new Player(playerId, playerName, playerColor);
        this.players.set(playerId, player);

        if (!this.host) {
            this.host = playerId;
        }

        this.broadcastGameState();
        this.io.to(this.id).emit('playerJoined', {
            playerId,
            playerName,
            color: playerColor,
            playerCount: this.players.size
        });

        return true;
    }

    removePlayer(playerId) {
        const player = this.players.get(playerId);
        if (player) {
            // If game is in progress, mark player as disconnected
            if (this.gameState === 'playing') {
                player.connected = false;
                this.io.to(this.id).emit('playerDisconnected', { playerId });
            } else {
                // Remove player if game hasn't started
                this.players.delete(playerId);
                
                // Assign new host if necessary
                if (this.host === playerId && this.players.size > 0) {
                    this.host = this.players.keys().next().value;
                }
                
                this.io.to(this.id).emit('playerLeft', { playerId });
            }
            
            this.broadcastGameState();
        }
    }

    startGame(playerId) {
        if (playerId !== this.host) {
            this.io.to(playerId).emit('error', { message: 'Only host can start the game' });
            return;
        }

        if (this.players.size < this.minPlayers) {
            this.io.to(this.id).emit('error', { message: `Need at least ${this.minPlayers} players to start` });
            return;
        }

        this.gameState = 'setup';
        this.turnOrder = Array.from(this.players.keys());
        this.shuffleArray(this.turnOrder);
        
        this.distributeInitialTerritories();
        this.distributeInitialArmies();
        
        this.io.to(this.id).emit('gameStarted', {
            turnOrder: this.turnOrder,
            currentPlayer: this.turnOrder[0]
        });
        
        this.broadcastGameState();
    }

    distributeInitialTerritories() {
        const territoryIds = Array.from(this.territories.keys());
        this.shuffleArray(territoryIds);
        
        let playerIndex = 0;
        territoryIds.forEach(territoryId => {
            const playerId = this.turnOrder[playerIndex];
            const territory = this.territories.get(territoryId);
            const player = this.players.get(playerId);
            
            territory.owner = playerId;
            territory.troops = 1;
            player.territories.add(territoryId);
            player.troopCount++;
            
            playerIndex = (playerIndex + 1) % this.turnOrder.length;
        });
    }

    distributeInitialArmies() {
        const armiesPerPlayer = this.getInitialArmyCount();
        
        this.players.forEach((player, playerId) => {
            player.reinforcements = armiesPerPlayer - player.territories.size;
        });
    }

    getInitialArmyCount() {
        const playerCount = this.players.size;
        const armyCounts = {
            2: 40,
            3: 35,
            4: 30,
            5: 25,
            6: 20
        };
        return armyCounts[playerCount] || 20;
    }

    placeInitialArmy(playerId, territoryId) {
        if (this.gameState !== 'setup') {
            return;
        }

        const player = this.players.get(playerId);
        const territory = this.territories.get(territoryId);

        if (!player || !territory) {
            return;
        }

        if (territory.owner !== playerId) {
            this.io.to(playerId).emit('error', { message: 'You don\'t own this territory' });
            return;
        }

        if (player.reinforcements <= 0) {
            this.io.to(playerId).emit('error', { message: 'No reinforcements left' });
            return;
        }

        territory.troops++;
        player.reinforcements--;
        player.troopCount++;

        this.broadcastGameState();

        // Check if all initial armies are placed
        let allPlaced = true;
        this.players.forEach(p => {
            if (p.reinforcements > 0) {
                allPlaced = false;
            }
        });

        if (allPlaced) {
            this.gameState = 'playing';
            this.currentPlayerIndex = 0;
            this.startTurn();
        }
    }

    startTurn() {
        const currentPlayerId = this.turnOrder[this.currentPlayerIndex];
        const player = this.players.get(currentPlayerId);
        
        this.currentPhase = 'reinforcement';
        this.conqueredThisTurn = false;
        
        // Calculate reinforcements
        const territoryBonus = Math.max(3, Math.floor(player.territories.size / 3));
        const continentBonus = this.calculateContinentBonus(currentPlayerId);
        player.reinforcements = territoryBonus + continentBonus;
        
        this.io.to(this.id).emit('turnStarted', {
            playerId: currentPlayerId,
            phase: 'reinforcement',
            reinforcements: player.reinforcements
        });
        
        this.broadcastGameState();
    }

    calculateContinentBonus(playerId) {
        let bonus = 0;
        
        for (const [continentName, continentData] of Object.entries(this.continents)) {
            let ownsContinent = true;
            
            for (const territoryId of continentData.territories) {
                const territory = this.territories.get(territoryId);
                if (territory.owner !== playerId) {
                    ownsContinent = false;
                    break;
                }
            }
            
            if (ownsContinent) {
                bonus += continentData.bonus;
            }
        }
        
        return bonus;
    }

    placeTroops(playerId, territoryId, troops) {
        const currentPlayerId = this.turnOrder[this.currentPlayerIndex];
        
        if (playerId !== currentPlayerId) {
            this.io.to(playerId).emit('error', { message: 'Not your turn' });
            return;
        }

        if (this.currentPhase !== 'reinforcement') {
            this.io.to(playerId).emit('error', { message: 'Not in reinforcement phase' });
            return;
        }

        const player = this.players.get(playerId);
        const territory = this.territories.get(territoryId);

        if (!territory || territory.owner !== playerId) {
            this.io.to(playerId).emit('error', { message: 'You don\'t own this territory' });
            return;
        }

        if (troops > player.reinforcements) {
            this.io.to(playerId).emit('error', { message: 'Not enough reinforcements' });
            return;
        }

        territory.troops += troops;
        player.reinforcements -= troops;
        player.troopCount += troops;

        this.broadcastGameState();

        if (player.reinforcements === 0) {
            this.currentPhase = 'attack';
            this.io.to(this.id).emit('phaseChanged', { phase: 'attack' });
        }
    }

    attack(playerId, fromTerritoryId, toTerritoryId, attackingDice) {
        const currentPlayerId = this.turnOrder[this.currentPlayerIndex];
        
        if (playerId !== currentPlayerId) {
            this.io.to(playerId).emit('error', { message: 'Not your turn' });
            return;
        }

        if (this.currentPhase !== 'attack') {
            this.io.to(playerId).emit('error', { message: 'Not in attack phase' });
            return;
        }

        const fromTerritory = this.territories.get(fromTerritoryId);
        const toTerritory = this.territories.get(toTerritoryId);

        if (!fromTerritory || !toTerritory) {
            this.io.to(playerId).emit('error', { message: 'Invalid territories' });
            return;
        }

        if (fromTerritory.owner !== playerId) {
            this.io.to(playerId).emit('error', { message: 'You don\'t own the attacking territory' });
            return;
        }

        if (toTerritory.owner === playerId) {
            this.io.to(playerId).emit('error', { message: 'Cannot attack your own territory' });
            return;
        }

        if (fromTerritory.troops <= 1) {
            this.io.to(playerId).emit('error', { message: 'Not enough troops to attack' });
            return;
        }

        if (!this.areTerritoriesConnected(fromTerritoryId, toTerritoryId)) {
            this.io.to(playerId).emit('error', { message: 'Territories are not connected' });
            return;
        }

        // Validate dice count
        const maxAttackingDice = Math.min(3, fromTerritory.troops - 1);
        const actualAttackingDice = Math.min(attackingDice, maxAttackingDice);
        const defendingDice = Math.min(2, toTerritory.troops);

        // Roll dice
        const attackRolls = this.rollDice(actualAttackingDice).sort((a, b) => b - a);
        const defendRolls = this.rollDice(defendingDice).sort((a, b) => b - a);

        // Compare dice
        let attackerLosses = 0;
        let defenderLosses = 0;
        
        for (let i = 0; i < Math.min(attackRolls.length, defendRolls.length); i++) {
            if (attackRolls[i] > defendRolls[i]) {
                defenderLosses++;
            } else {
                attackerLosses++;
            }
        }

        // Apply losses
        fromTerritory.troops -= attackerLosses;
        toTerritory.troops -= defenderLosses;
        
        this.players.get(fromTerritory.owner).troopCount -= attackerLosses;
        this.players.get(toTerritory.owner).troopCount -= defenderLosses;

        // Check if territory is conquered
        let conquered = false;
        if (toTerritory.troops === 0) {
            conquered = true;
            this.conquerTerritory(playerId, fromTerritoryId, toTerritoryId, actualAttackingDice);
        }

        this.io.to(this.id).emit('attackResult', {
            fromTerritory: fromTerritoryId,
            toTerritory: toTerritoryId,
            attackRolls,
            defendRolls,
            attackerLosses,
            defenderLosses,
            conquered
        });

        this.broadcastGameState();
        this.checkForElimination();
    }

    conquerTerritory(attackerId, fromTerritoryId, toTerritoryId, attackingDice) {
        const fromTerritory = this.territories.get(fromTerritoryId);
        const toTerritory = this.territories.get(toTerritoryId);
        const defender = this.players.get(toTerritory.owner);
        const attacker = this.players.get(attackerId);

        // Update ownership
        defender.territories.delete(toTerritoryId);
        attacker.territories.add(toTerritoryId);
        toTerritory.owner = attackerId;

        // Move troops (minimum of attacking dice used)
        const troopsToMove = Math.min(attackingDice, fromTerritory.troops - 1);
        fromTerritory.troops -= troopsToMove;
        toTerritory.troops = troopsToMove;

        this.conqueredThisTurn = true;

        // Award a card if this is the first conquest this turn
        if (this.conqueredThisTurn && this.cardDeck.length > 0) {
            const card = this.cardDeck.pop();
            attacker.cards.push(card);
            
            this.io.to(attackerId).emit('cardAwarded', { card });
        }
    }

    fortify(playerId, fromTerritoryId, toTerritoryId, troops) {
        const currentPlayerId = this.turnOrder[this.currentPlayerIndex];
        
        if (playerId !== currentPlayerId) {
            this.io.to(playerId).emit('error', { message: 'Not your turn' });
            return;
        }

        if (this.currentPhase !== 'fortify') {
            this.io.to(playerId).emit('error', { message: 'Not in fortify phase' });
            return;
        }

        const fromTerritory = this.territories.get(fromTerritoryId);
        const toTerritory = this.territories.get(toTerritoryId);

        if (!fromTerritory || !toTerritory) {
            this.io.to(playerId).emit('error', { message: 'Invalid territories' });
            return;
        }

        if (fromTerritory.owner !== playerId || toTerritory.owner !== playerId) {
            this.io.to(playerId).emit('error', { message: 'You must own both territories' });
            return;
        }

        if (fromTerritory.troops <= troops) {
            this.io.to(playerId).emit('error', { message: 'Must leave at least 1 troop' });
            return;
        }

        if (!this.canFortify(fromTerritoryId, toTerritoryId, playerId)) {
            this.io.to(playerId).emit('error', { message: 'No valid path between territories' });
            return;
        }

        fromTerritory.troops -= troops;
        toTerritory.troops += troops;

        this.io.to(this.id).emit('fortifyComplete', {
            fromTerritory: fromTerritoryId,
            toTerritory: toTerritoryId,
            troops
        });

        this.broadcastGameState();
        this.endTurn(playerId);
    }

    canFortify(fromId, toId, playerId) {
        // BFS to find if there's a path through owned territories
        const visited = new Set();
        const queue = [fromId];
        visited.add(fromId);

        while (queue.length > 0) {
            const current = queue.shift();
            
            if (current === toId) {
                return true;
            }

            const neighbors = this.connections[current] || [];
            for (const neighbor of neighbors) {
                if (!visited.has(neighbor)) {
                    const territory = this.territories.get(neighbor);
                    if (territory && territory.owner === playerId) {
                        visited.add(neighbor);
                        queue.push(neighbor);
                    }
                }
            }
        }

        return false;
    }

    endTurn(playerId) {
        const currentPlayerId = this.turnOrder[this.currentPlayerIndex];
        
        if (playerId !== currentPlayerId) {
            this.io.to(playerId).emit('error', { message: 'Not your turn' });
            return;
        }

        this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.turnOrder.length;
        
        // Skip disconnected players
        while (!this.players.get(this.turnOrder[this.currentPlayerIndex]).connected) {
            this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.turnOrder.length;
        }

        this.startTurn();
    }

    tradeCards(playerId, cardIndices) {
        const player = this.players.get(playerId);
        
        if (!player || cardIndices.length !== 3) {
            this.io.to(playerId).emit('error', { message: 'Invalid trade request' });
            return;
        }

        const cards = cardIndices.map(i => player.cards[i]);
        
        if (!this.isValidTrade(cards)) {
            this.io.to(playerId).emit('error', { message: 'Invalid card combination' });
            return;
        }

        // Remove cards from player's hand
        cardIndices.sort((a, b) => b - a);
        cardIndices.forEach(i => {
            const card = player.cards.splice(i, 1)[0];
            this.discardPile.push(card);
        });

        // Calculate bonus troops
        this.tradeInCount++;
        const bonusTroops = this.getTradeInBonus();
        player.reinforcements += bonusTroops;

        // Check for territory bonus
        cards.forEach(card => {
            if (card.territory && this.territories.get(card.territory).owner === playerId) {
                const territory = this.territories.get(card.territory);
                territory.troops += 2;
                player.troopCount += 2;
            }
        });

        this.io.to(playerId).emit('cardsTraded', {
            bonusTroops,
            reinforcements: player.reinforcements
        });

        this.broadcastGameState();
    }

    isValidTrade(cards) {
        if (cards.length !== 3) return false;

        const hasWild = cards.some(c => c.type === 'wild');
        
        if (hasWild) {
            return true;
        }

        const types = cards.map(c => c.type);
        const allSame = types.every(t => t === types[0]);
        const allDifferent = new Set(types).size === 3;

        return allSame || allDifferent;
    }

    getTradeInBonus() {
        const bonuses = [4, 6, 8, 10, 12, 15, 20, 25, 30, 35, 40, 45, 50];
        
        if (this.tradeInCount <= bonuses.length) {
            return bonuses[this.tradeInCount - 1];
        }
        
        return 50 + (this.tradeInCount - bonuses.length) * 5;
    }

    checkForElimination() {
        const activePlayers = [];
        
        this.players.forEach((player, playerId) => {
            if (player.territories.size > 0) {
                activePlayers.push(playerId);
            } else {
                player.eliminated = true;
                this.io.to(this.id).emit('playerEliminated', { playerId });
            }
        });

        if (activePlayers.length === 1) {
            this.gameState = 'finished';
            const winnerId = activePlayers[0];
            const winner = this.players.get(winnerId);
            
            this.io.to(this.id).emit('gameOver', {
                winner: winnerId,
                winnerName: winner.name
            });
        }
    }

    areTerritoriesConnected(territory1, territory2) {
        const neighbors = this.connections[territory1] || [];
        return neighbors.includes(territory2);
    }

    rollDice(count) {
        const rolls = [];
        for (let i = 0; i < count; i++) {
            rolls.push(Math.floor(Math.random() * 6) + 1);
        }
        return rolls;
    }

    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }

    getAvailableColor() {
        const colors = ['red', 'blue', 'green', 'yellow', 'orange', 'purple'];
        const usedColors = new Set();
        
        this.players.forEach(player => {
            usedColors.add(player.color);
        });
        
        for (const color of colors) {
            if (!usedColors.has(color)) {
                return color;
            }
        }
        
        return colors[0];
    }

    broadcastGameState() {
        const gameState = this.getGameState();
        this.io.to(this.id).emit('gameStateUpdate', gameState);
    }

    getGameState() {
        const territoriesData = {};
        this.territories.forEach((territory, id) => {
            territoriesData[id] = {
                id: territory.id,
                name: territory.name,
                continent: territory.continent,
                owner: territory.owner,
                troops: territory.troops
            };
        });

        const playersData = {};
        this.players.forEach((player, id) => {
            playersData[id] = {
                id: player.id,
                name: player.name,
                color: player.color,
                territories: Array.from(player.territories),
                troopCount: player.troopCount,
                reinforcements: player.reinforcements,
                cards: player.cards.length,
                connected: player.connected,
                eliminated: player.eliminated
            };
        });

        return {
            roomId: this.id,
            gameState: this.gameState,
            currentPlayer: this.turnOrder[this.currentPlayerIndex],
            currentPhase: this.currentPhase,
            territories: territoriesData,
            players: playersData,
            turnOrder: this.turnOrder
        };
    }

    getPublicInfo() {
        return {
            id: this.id,
            playerCount: this.players.size,
            maxPlayers: this.maxPlayers,
            gameState: this.gameState,
            host: this.host
        };
    }

    getPlayerCount() {
        return this.players.size;
    }

    isEmpty() {
        return this.players.size === 0;
    }

    isFull() {
        return this.players.size >= this.maxPlayers;
    }
}

module.exports = RiskGame;
