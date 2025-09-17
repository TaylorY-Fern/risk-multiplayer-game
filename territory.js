class Territory {
    constructor(id, name, continent) {
        this.id = id;
        this.name = name;
        this.continent = continent;
        this.owner = null;
        this.troops = 0;
    }

    setOwner(playerId) {
        this.owner = playerId;
    }

    addTroops(count) {
        this.troops += count;
    }

    removeTroops(count) {
        this.troops = Math.max(0, this.troops - count);
    }

    getTroops() {
        return this.troops;
    }

    getOwner() {
        return this.owner;
    }
}

module.exports = Territory;
