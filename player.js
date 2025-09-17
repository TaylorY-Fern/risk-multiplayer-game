class Player {
    constructor(id, name, color) {
        this.id = id;
        this.name = name;
        this.color = color;
        this.territories = new Set();
        this.troopCount = 0;
        this.reinforcements = 0;
        this.cards = [];
        this.connected = true;
        this.eliminated = false;
    }

    addTerritory(territoryId) {
        this.territories.add(territoryId);
    }

    removeTerritory(territoryId) {
        this.territories.delete(territoryId);
    }

    getTerritoryCount() {
        return this.territories.size;
    }

    addCard(card) {
        this.cards.push(card);
    }

    removeCard(cardIndex) {
        if (cardIndex >= 0 && cardIndex < this.cards.length) {
            return this.cards.splice(cardIndex, 1)[0];
        }
        return null;
    }

    getCardCount() {
        return this.cards.length;
    }

    setReinforcements(count) {
        this.reinforcements = count;
    }

    useReinforcements(count) {
        this.reinforcements = Math.max(0, this.reinforcements - count);
    }
}

module.exports = Player;
