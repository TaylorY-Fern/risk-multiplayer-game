// Game client logic
const BACKEND_URL = 'https://risk-backend-morphvm-dmtwug7c.http.cloud.morph.so';

class RiskGame {
    constructor() {
        this.socket = null;
        this.currentScreen = 'menu';
        this.roomId = null;
        this.playerId = null;
        this.playerName = null;
        this.gameState = null;
        this.isHost = false;
        this.mapRenderer = null;
        this.selectedFromTerritory = null;
        this.selectedToTerritory = null;
        this.playerColors = {};
        
        this.initializeUI();
        this.connectSocket();
    }
    
    connectSocket() {
        this.socket = io(BACKEND_URL, {
            transports: ['websocket', 'polling']
        });
        
        this.socket.on('connect', () => {
            console.log('Connected to server');
            this.showMessage('Connected to game server', 'system');
        });
        
        this.socket.on('disconnect', () => {
            console.log('Disconnected from server');
            this.showMessage('Disconnected from server', 'system');
        });
        
        // Room events
        this.socket.on('playerJoined', (data) => {
            this.showMessage(`${data.playerName} joined the room`, 'system');
            this.updateLobby();
        });
        
        this.socket.on('playerLeft', (data) => {
            this.showMessage(`Player left the room`, 'system');
            this.updateLobby();
        });
        
        this.socket.on('gameStarted', (data) => {
            this.showMessage('Game started!', 'system');
            this.switchScreen('game');
            this.initializeGameBoard();
        });
        
        // Game events
        this.socket.on('gameStateUpdate', (state) => {
            this.gameState = state;
            this.updateGameUI();
        });
        
        this.socket.on('turnStarted', (data) => {
            const player = this.gameState?.players[data.playerId];
            if (player) {
                this.showMessage(`${player.name}'s turn - ${data.phase} phase`, 'system');
            }
            this.updateGameControls();
        });
        
        this.socket.on('phaseChanged', (data) => {
            this.showMessage(`Phase changed to ${data.phase}`, 'system');
            this.updateGameControls();
        });
        
        this.socket.on('attackResult', (data) => {
            const message = `Attack: ${data.attackRolls.join(',')} vs ${data.defendRolls.join(',')}. ` +
                          `Losses: Attacker ${data.attackerLosses}, Defender ${data.defenderLosses}`;
            this.showMessage(message, 'attack');
            
            if (data.conquered) {
                this.showMessage(`Territory conquered!`, 'attack');
                this.mapRenderer.animateBattle(data.fromTerritory, data.toTerritory);
            }
            
            this.updateBattleResults(data);
        });
        
        this.socket.on('cardAwarded', (data) => {
            this.showMessage('You received a card for conquering a territory!', 'reinforcement');
        });
        
        this.socket.on('playerEliminated', (data) => {
            const player = this.gameState?.players[data.playerId];
            if (player) {
                this.showMessage(`${player.name} has been eliminated!`, 'system');
            }
        });
        
        this.socket.on('gameOver', (data) => {
            this.showVictory(data.winnerName);
        });
        
        this.socket.on('error', (data) => {
            this.showError(data.message);
        });
    }
    
    initializeUI() {
        // Menu screen
        document.getElementById('createRoomBtn').addEventListener('click', () => this.createRoom());
        document.getElementById('joinRoomBtn').addEventListener('click', () => this.joinRoom());
        document.getElementById('playerName').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.createRoom();
        });
        document.getElementById('roomCode').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.joinRoom();
        });
        
        // Lobby screen
        document.getElementById('startGameBtn').addEventListener('click', () => this.startGame());
        document.getElementById('leaveLobbyBtn').addEventListener('click', () => this.leaveLobby());
        document.getElementById('copyCodeBtn').addEventListener('click', () => this.copyRoomCode());
        
        // Game controls
        document.getElementById('placeReinforcementsBtn').addEventListener('click', () => this.placeReinforcements());
        document.getElementById('attackBtn').addEventListener('click', () => this.performAttack());
        document.getElementById('cancelAttackBtn').addEventListener('click', () => this.cancelAttack());
        document.getElementById('fortifyBtn').addEventListener('click', () => this.performFortify());
        document.getElementById('cancelFortifyBtn').addEventListener('click', () => this.cancelFortify());
        document.getElementById('endPhaseBtn').addEventListener('click', () => this.handleEndPhase());
        document.getElementById('tradeCardsBtn').addEventListener('click', () => this.openCardModal());
        
        // Card modal
        document.getElementById('confirmTradeBtn').addEventListener('click', () => this.tradeCards());
        document.getElementById('cancelTradeBtn').addEventListener('click', () => this.closeCardModal());
        
        // Victory modal
        document.getElementById('returnToMenuBtn').addEventListener('click', () => this.returnToMenu());
    }
    
    createRoom() {
        const name = document.getElementById('playerName').value.trim();
        if (!name) {
            this.showError('Please enter your name');
            return;
        }
        
        this.playerName = name;
        this.socket.emit('createRoom', { playerName: name }, (response) => {
            if (response.success) {
                this.roomId = response.roomId;
                this.playerId = response.playerId;
                this.isHost = true;
                this.switchScreen('lobby');
                this.updateLobby();
            } else {
                this.showError(response.error || 'Failed to create room');
            }
        });
    }
    
    joinRoom() {
        const name = document.getElementById('playerName').value.trim();
        const code = document.getElementById('roomCode').value.trim().toUpperCase();
        
        if (!name) {
            this.showError('Please enter your name');
            return;
        }
        
        if (!code) {
            this.showError('Please enter a room code');
            return;
        }
        
        this.playerName = name;
        this.socket.emit('joinRoom', { roomId: code, playerName: name }, (response) => {
            if (response.success) {
                this.roomId = code;
                this.playerId = response.playerId;
                this.isHost = false;
                this.switchScreen('lobby');
                this.updateLobby();
            } else {
                this.showError(response.error || 'Failed to join room');
            }
        });
    }
    
    startGame() {
        this.socket.emit('startGame', { roomId: this.roomId });
    }
    
    leaveLobby() {
        location.reload(); // Simple way to reset everything
    }
    
    copyRoomCode() {
        const code = document.getElementById('roomCodeDisplay').textContent;
        navigator.clipboard.writeText(code).then(() => {
            const btn = document.getElementById('copyCodeBtn');
            btn.textContent = 'Copied!';
            setTimeout(() => {
                btn.textContent = 'Copy';
            }, 2000);
        });
    }
    
    updateLobby() {
        // Fetch room info and update lobby display
        fetch(`${BACKEND_URL}/api/room/${this.roomId}`)
            .then(res => res.json())
            .then(room => {
                document.getElementById('roomCodeDisplay').textContent = this.roomId;
                document.getElementById('playerCount').textContent = room.playerCount;
                
                // Show start button for host
                if (this.isHost && room.playerCount >= 2) {
                    document.getElementById('startGameBtn').style.display = 'block';
                }
                
                // Update status
                if (room.playerCount < 2) {
                    document.getElementById('lobbyStatus').textContent = 'Waiting for more players...';
                } else {
                    document.getElementById('lobbyStatus').textContent = 'Ready to start!';
                }
            });
    }
    
    initializeGameBoard() {
        const svg = document.getElementById('gameMap');
        this.mapRenderer = new MapRenderer(svg);
        this.mapRenderer.initialize();
        
        this.mapRenderer.onTerritoryClick = (territoryId) => {
            this.handleTerritoryClick(territoryId);
        };
        
        document.getElementById('gameRoomCode').textContent = this.roomId;
    }
    
    updateGameUI() {
        if (!this.gameState) return;
        
        // Update header info
        document.getElementById('currentPhase').textContent = this.gameState.currentPhase || 'Setup';
        
        const currentPlayer = this.gameState.players[this.gameState.currentPlayer];
        if (currentPlayer) {
            document.getElementById('currentPlayerTurn').textContent = currentPlayer.name;
        }
        
        // Update player stats
        const myPlayer = this.gameState.players[this.playerId];
        if (myPlayer) {
            document.getElementById('territoryCount').textContent = myPlayer.territories.length;
            document.getElementById('troopCount').textContent = myPlayer.troopCount;
            document.getElementById('cardCount').textContent = myPlayer.cards;
            document.getElementById('reinforcementCount').textContent = myPlayer.reinforcements;
            
            // Show trade cards button if player has 3+ cards
            const tradeBtn = document.getElementById('tradeCardsBtn');
            if (myPlayer.cards >= 3) {
                tradeBtn.style.display = 'inline-block';
            } else {
                tradeBtn.style.display = 'none';
            }
        }
        
        // Update map
        if (this.mapRenderer) {
            Object.entries(this.gameState.territories).forEach(([id, territory]) => {
                const owner = this.gameState.players[territory.owner];
                if (owner) {
                    // Store player colors
                    if (!this.playerColors[territory.owner]) {
                        this.playerColors[territory.owner] = this.getPlayerColor(owner.color);
                    }
                    this.mapRenderer.updateTerritory(id, territory.owner, territory.troops, this.playerColors[territory.owner]);
                }
            });
        }
        
        // Update players panel
        this.updatePlayersPanel();
        
        // Update game controls
        this.updateGameControls();
    }
    
    updatePlayersPanel() {
        const panel = document.getElementById('gamePlayersList');
        panel.innerHTML = '';
        
        if (!this.gameState) return;
        
        this.gameState.turnOrder.forEach(playerId => {
            const player = this.gameState.players[playerId];
            if (!player) return;
            
            const div = document.createElement('div');
            div.className = 'player-item';
            
            if (playerId === this.gameState.currentPlayer) {
                div.classList.add('current-turn');
            }
            
            if (player.eliminated) {
                div.classList.add('eliminated');
            }
            
            div.innerHTML = `
                <div class="player-info">
                    <span style="display:inline-block;width:20px;height:20px;background:${this.getPlayerColor(player.color)};border-radius:50%;"></span>
                    <span>${player.name} ${playerId === this.playerId ? '(You)' : ''}</span>
                </div>
                <div class="player-stats-small">
                    T:${player.territories.length} A:${player.troopCount}
                </div>
            `;
            
            panel.appendChild(div);
        });
    }
    
    updateGameControls() {
        if (!this.gameState) return;
        
        const isMyTurn = this.gameState.currentPlayer === this.playerId;
        const phase = this.gameState.currentPhase;
        const myPlayer = this.gameState.players[this.playerId];
        
        // Hide all control panels
        document.getElementById('reinforcementControls').style.display = 'none';
        document.getElementById('attackControls').style.display = 'none';
        document.getElementById('fortifyControls').style.display = 'none';
        
        if (!isMyTurn || this.gameState.gameState === 'setup') {
            document.getElementById('endPhaseBtn').style.display = 'none';
            return;
        }
        
        document.getElementById('endPhaseBtn').style.display = 'inline-block';
        
        if (phase === 'reinforcement' && myPlayer.reinforcements > 0) {
            this.showReinforcementControls();
        } else if (phase === 'attack') {
            document.getElementById('endPhaseBtn').textContent = 'End Attack Phase';
        } else if (phase === 'fortify') {
            document.getElementById('endPhaseBtn').textContent = 'End Turn';
        }
    }
    
    showReinforcementControls() {
        const myPlayer = this.gameState.players[this.playerId];
        document.getElementById('reinforcementControls').style.display = 'block';
        document.getElementById('availableReinforcements').textContent = myPlayer.reinforcements;
        
        // Populate territory dropdown
        const select = document.getElementById('reinforcementTerritory');
        select.innerHTML = '';
        
        myPlayer.territories.forEach(territoryId => {
            const territory = this.gameState.territories[territoryId];
            const option = document.createElement('option');
            option.value = territoryId;
            option.textContent = `${this.formatTerritoryName(territoryId)} (${territory.troops} troops)`;
            select.appendChild(option);
        });
        
        // Set max reinforcements
        const input = document.getElementById('reinforcementAmount');
        input.max = myPlayer.reinforcements;
        input.value = Math.min(1, myPlayer.reinforcements);
    }
    
    handleTerritoryClick(territoryId) {
        if (!this.gameState || this.gameState.currentPlayer !== this.playerId) return;
        
        const territory = this.gameState.territories[territoryId];
        const phase = this.gameState.currentPhase;
        
        if (this.gameState.gameState === 'setup') {
            // Place initial army
            if (territory.owner === this.playerId) {
                this.socket.emit('placeInitialArmy', {
                    roomId: this.roomId,
                    territoryId: territoryId
                });
            }
        } else if (phase === 'attack') {
            this.handleAttackSelection(territoryId);
        } else if (phase === 'fortify') {
            this.handleFortifySelection(territoryId);
        }
    }
    
    handleAttackSelection(territoryId) {
        const territory = this.gameState.territories[territoryId];
        
        if (!this.selectedFromTerritory) {
            // Select attacking territory
            if (territory.owner === this.playerId && territory.troops > 1) {
                this.selectedFromTerritory = territoryId;
                this.mapRenderer.selectTerritory(territoryId);
                
                // Highlight possible targets
                const targets = this.getAttackableTerritoriesFrom(territoryId);
                this.mapRenderer.highlightTerritories(targets, 'can-attack');
            }
        } else {
            // Select target territory
            if (territory.owner !== this.playerId && this.canAttack(this.selectedFromTerritory, territoryId)) {
                this.selectedToTerritory = territoryId;
                this.showAttackControls();
            } else if (territory.owner === this.playerId && territory.troops > 1) {
                // Change attacking territory
                this.cancelAttack();
                this.handleAttackSelection(territoryId);
            }
        }
    }
    
    handleFortifySelection(territoryId) {
        const territory = this.gameState.territories[territoryId];
        
        if (!this.selectedFromTerritory) {
            // Select source territory
            if (territory.owner === this.playerId && territory.troops > 1) {
                this.selectedFromTerritory = territoryId;
                this.mapRenderer.selectTerritory(territoryId);
                
                // Highlight connected territories
                const targets = this.getFortifiableTerritoriesFrom(territoryId);
                this.mapRenderer.highlightTerritories(targets, 'can-fortify');
            }
        } else {
            // Select destination territory
            if (territory.owner === this.playerId && territoryId !== this.selectedFromTerritory) {
                this.selectedToTerritory = territoryId;
                this.showFortifyControls();
            }
        }
    }
    
    getAttackableTerritoriesFrom(territoryId) {
        const targets = [];
        const connections = this.getConnections(territoryId);
        
        connections.forEach(connectedId => {
            const territory = this.gameState.territories[connectedId];
            if (territory && territory.owner !== this.playerId) {
                targets.push(connectedId);
            }
        });
        
        return targets;
    }
    
    getFortifiableTerritoriesFrom(territoryId) {
        const targets = [];
        const visited = new Set();
        const queue = [territoryId];
        visited.add(territoryId);
        
        while (queue.length > 0) {
            const current = queue.shift();
            const connections = this.getConnections(current);
            
            connections.forEach(connectedId => {
                if (!visited.has(connectedId)) {
                    const territory = this.gameState.territories[connectedId];
                    if (territory && territory.owner === this.playerId) {
                        visited.add(connectedId);
                        targets.push(connectedId);
                        queue.push(connectedId);
                    }
                }
            });
        }
        
        return targets;
    }
    
    getConnections(territoryId) {
        const connections = [];
        MAP_DATA.connections.forEach(([from, to]) => {
            if (from === territoryId) connections.push(to);
            if (to === territoryId) connections.push(from);
        });
        return connections;
    }
    
    canAttack(fromId, toId) {
        const connections = this.getConnections(fromId);
        return connections.includes(toId);
    }
    
    showAttackControls() {
        const fromTerritory = this.gameState.territories[this.selectedFromTerritory];
        const toTerritory = this.gameState.territories[this.selectedToTerritory];
        
        document.getElementById('attackControls').style.display = 'block';
        document.getElementById('attackFrom').textContent = this.formatTerritoryName(this.selectedFromTerritory);
        document.getElementById('attackFromTroops').textContent = fromTerritory.troops;
        document.getElementById('attackTo').textContent = this.formatTerritoryName(this.selectedToTerritory);
        document.getElementById('attackToTroops').textContent = toTerritory.troops;
        
        // Set max dice
        const maxDice = Math.min(3, fromTerritory.troops - 1);
        const select = document.getElementById('attackDiceCount');
        select.innerHTML = '';
        
        for (let i = 1; i <= maxDice; i++) {
            const option = document.createElement('option');
            option.value = i;
            option.textContent = `${i} ${i === 1 ? 'Die' : 'Dice'}`;
            select.appendChild(option);
        }
        
        select.value = maxDice;
    }
    
    showFortifyControls() {
        const fromTerritory = this.gameState.territories[this.selectedFromTerritory];
        
        document.getElementById('fortifyControls').style.display = 'block';
        document.getElementById('fortifyFrom').textContent = this.formatTerritoryName(this.selectedFromTerritory);
        document.getElementById('fortifyFromTroops').textContent = fromTerritory.troops;
        document.getElementById('fortifyTo').textContent = this.formatTerritoryName(this.selectedToTerritory);
        
        const input = document.getElementById('fortifyAmount');
        input.max = fromTerritory.troops - 1;
        input.value = 1;
    }
    
    placeReinforcements() {
        const territoryId = document.getElementById('reinforcementTerritory').value;
        const amount = parseInt(document.getElementById('reinforcementAmount').value);
        
        this.socket.emit('placeTroops', {
            roomId: this.roomId,
            territoryId: territoryId,
            troops: amount
        });
    }
    
    performAttack() {
        const diceCount = parseInt(document.getElementById('attackDiceCount').value);
        
        this.socket.emit('attack', {
            roomId: this.roomId,
            fromTerritory: this.selectedFromTerritory,
            toTerritory: this.selectedToTerritory,
            attackingDice: diceCount
        });
    }
    
    performFortify() {
        const amount = parseInt(document.getElementById('fortifyAmount').value);
        
        this.socket.emit('fortify', {
            roomId: this.roomId,
            fromTerritory: this.selectedFromTerritory,
            toTerritory: this.selectedToTerritory,
            troops: amount
        });
        
        this.cancelFortify();
    }
    
    cancelAttack() {
        this.selectedFromTerritory = null;
        this.selectedToTerritory = null;
        this.mapRenderer.clearHighlights();
        document.getElementById('attackControls').style.display = 'none';
        document.getElementById('battleResults').innerHTML = '';
    }
    
    cancelFortify() {
        this.selectedFromTerritory = null;
        this.selectedToTerritory = null;
        this.mapRenderer.clearHighlights();
        document.getElementById('fortifyControls').style.display = 'none';
    }
    
    handleEndPhase() {
        const phase = this.gameState.currentPhase;
        
        if (phase === 'attack') {
            // Move to fortify phase
            this.currentPhase = 'fortify';
            this.cancelAttack();
            document.getElementById('endPhaseBtn').textContent = 'End Turn';
            this.showMessage('Fortify phase - Move troops between connected territories', 'system');
        } else {
            // End turn
            this.socket.emit('endTurn', {
                roomId: this.roomId
            });
            this.cancelFortify();
        }
    }
    
    updateBattleResults(data) {
        const resultsDiv = document.getElementById('battleResults');
        resultsDiv.innerHTML = `
            <div>Attack Rolls: ${data.attackRolls.join(', ')}</div>
            <div>Defense Rolls: ${data.defendRolls.join(', ')}</div>
            <div>Attacker lost ${data.attackerLosses} troops</div>
            <div>Defender lost ${data.defenderLosses} troops</div>
            ${data.conquered ? '<div style="color: #27ae60; font-weight: bold;">Territory Conquered!</div>' : ''}
        `;
        
        if (data.conquered) {
            this.cancelAttack();
        }
    }
    
    openCardModal() {
        // This would need to be implemented with actual card data from the server
        document.getElementById('cardModal').classList.add('active');
    }
    
    closeCardModal() {
        document.getElementById('cardModal').classList.remove('active');
    }
    
    tradeCards() {
        // Get selected cards and emit trade event
        // This would need proper implementation
        this.closeCardModal();
    }
    
    showVictory(winnerName) {
        document.getElementById('winnerName').textContent = winnerName;
        document.getElementById('victoryModal').classList.add('active');
    }
    
    returnToMenu() {
        location.reload();
    }
    
    switchScreen(screen) {
        // Hide all screens
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        
        // Show target screen
        document.getElementById(`${screen}Screen`).classList.add('active');
        this.currentScreen = screen;
    }
    
    showMessage(message, type = 'info') {
        const messagesDiv = document.getElementById('gameMessages');
        if (messagesDiv) {
            const msgDiv = document.createElement('div');
            msgDiv.className = `message ${type}`;
            msgDiv.textContent = `[${new Date().toLocaleTimeString()}] ${message}`;
            messagesDiv.appendChild(msgDiv);
            messagesDiv.scrollTop = messagesDiv.scrollHeight;
        }
        console.log(message);
    }
    
    showError(message) {
        if (this.currentScreen === 'menu') {
            document.getElementById('menuError').textContent = message;
            setTimeout(() => {
                document.getElementById('menuError').textContent = '';
            }, 3000);
        } else {
            this.showMessage(message, 'error');
        }
    }
    
    formatTerritoryName(id) {
        return id.split('_').map(word => 
            word.charAt(0).toUpperCase() + word.slice(1)
        ).join(' ');
    }
    
    getPlayerColor(colorName) {
        const colors = {
            red: '#e74c3c',
            blue: '#3498db',
            green: '#27ae60',
            yellow: '#f39c12',
            orange: '#e67e22',
            purple: '#9b59b6'
        };
        return colors[colorName] || '#95a5a6';
    }
}

// Initialize game when page loads
document.addEventListener('DOMContentLoaded', () => {
    const game = new RiskGame();
});
