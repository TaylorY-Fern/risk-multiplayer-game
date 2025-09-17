// Map coordinates and rendering for Risk territories
const MAP_DATA = {
    territories: {
        // North America
        alaska: { x: 70, y: 100, color: '#4CAF50' },
        northwest_territory: { x: 140, y: 80, color: '#4CAF50' },
        greenland: { x: 280, y: 60, color: '#4CAF50' },
        alberta: { x: 120, y: 140, color: '#4CAF50' },
        ontario: { x: 180, y: 140, color: '#4CAF50' },
        quebec: { x: 240, y: 140, color: '#4CAF50' },
        western_united_states: { x: 120, y: 200, color: '#4CAF50' },
        eastern_united_states: { x: 200, y: 200, color: '#4CAF50' },
        central_america: { x: 160, y: 280, color: '#4CAF50' },
        
        // South America
        venezuela: { x: 220, y: 350, color: '#FFC107' },
        peru: { x: 200, y: 420, color: '#FFC107' },
        brazil: { x: 280, y: 420, color: '#FFC107' },
        argentina: { x: 240, y: 500, color: '#FFC107' },
        
        // Europe
        iceland: { x: 420, y: 80, color: '#2196F3' },
        great_britain: { x: 420, y: 140, color: '#2196F3' },
        scandinavia: { x: 500, y: 80, color: '#2196F3' },
        northern_europe: { x: 500, y: 140, color: '#2196F3' },
        western_europe: { x: 450, y: 200, color: '#2196F3' },
        southern_europe: { x: 520, y: 200, color: '#2196F3' },
        ukraine: { x: 580, y: 140, color: '#2196F3' },
        
        // Africa
        north_africa: { x: 450, y: 300, color: '#FF5722' },
        egypt: { x: 520, y: 300, color: '#FF5722' },
        east_africa: { x: 570, y: 360, color: '#FF5722' },
        congo: { x: 500, y: 400, color: '#FF5722' },
        south_africa: { x: 520, y: 480, color: '#FF5722' },
        madagascar: { x: 600, y: 480, color: '#FF5722' },
        
        // Asia
        ural: { x: 680, y: 120, color: '#9C27B0' },
        siberia: { x: 760, y: 100, color: '#9C27B0' },
        yakutsk: { x: 840, y: 80, color: '#9C27B0' },
        kamchatka: { x: 920, y: 100, color: '#9C27B0' },
        afghanistan: { x: 680, y: 200, color: '#9C27B0' },
        china: { x: 780, y: 220, color: '#9C27B0' },
        middle_east: { x: 620, y: 260, color: '#9C27B0' },
        india: { x: 720, y: 280, color: '#9C27B0' },
        siam: { x: 800, y: 320, color: '#9C27B0' },
        irkutsk: { x: 840, y: 160, color: '#9C27B0' },
        mongolia: { x: 840, y: 200, color: '#9C27B0' },
        japan: { x: 920, y: 220, color: '#9C27B0' },
        
        // Australia
        indonesia: { x: 840, y: 400, color: '#795548' },
        new_guinea: { x: 920, y: 380, color: '#795548' },
        western_australia: { x: 860, y: 480, color: '#795548' },
        eastern_australia: { x: 940, y: 480, color: '#795548' }
    },
    
    connections: [
        // North America connections
        ['alaska', 'northwest_territory'],
        ['alaska', 'alberta'],
        ['alaska', 'kamchatka'],
        ['northwest_territory', 'alberta'],
        ['northwest_territory', 'ontario'],
        ['northwest_territory', 'greenland'],
        ['greenland', 'ontario'],
        ['greenland', 'quebec'],
        ['greenland', 'iceland'],
        ['alberta', 'ontario'],
        ['alberta', 'western_united_states'],
        ['ontario', 'quebec'],
        ['ontario', 'western_united_states'],
        ['ontario', 'eastern_united_states'],
        ['quebec', 'eastern_united_states'],
        ['western_united_states', 'eastern_united_states'],
        ['western_united_states', 'central_america'],
        ['eastern_united_states', 'central_america'],
        ['central_america', 'venezuela'],
        
        // South America connections
        ['venezuela', 'peru'],
        ['venezuela', 'brazil'],
        ['peru', 'brazil'],
        ['peru', 'argentina'],
        ['brazil', 'argentina'],
        ['brazil', 'north_africa'],
        
        // Europe connections
        ['iceland', 'great_britain'],
        ['iceland', 'scandinavia'],
        ['great_britain', 'scandinavia'],
        ['great_britain', 'northern_europe'],
        ['great_britain', 'western_europe'],
        ['scandinavia', 'northern_europe'],
        ['scandinavia', 'ukraine'],
        ['northern_europe', 'western_europe'],
        ['northern_europe', 'southern_europe'],
        ['northern_europe', 'ukraine'],
        ['western_europe', 'southern_europe'],
        ['western_europe', 'north_africa'],
        ['southern_europe', 'ukraine'],
        ['southern_europe', 'north_africa'],
        ['southern_europe', 'egypt'],
        ['southern_europe', 'middle_east'],
        ['ukraine', 'ural'],
        ['ukraine', 'afghanistan'],
        ['ukraine', 'middle_east'],
        
        // Africa connections
        ['north_africa', 'egypt'],
        ['north_africa', 'east_africa'],
        ['north_africa', 'congo'],
        ['egypt', 'east_africa'],
        ['egypt', 'middle_east'],
        ['east_africa', 'congo'],
        ['east_africa', 'south_africa'],
        ['east_africa', 'madagascar'],
        ['east_africa', 'middle_east'],
        ['congo', 'south_africa'],
        ['south_africa', 'madagascar'],
        
        // Asia connections
        ['ural', 'siberia'],
        ['ural', 'afghanistan'],
        ['ural', 'china'],
        ['siberia', 'yakutsk'],
        ['siberia', 'irkutsk'],
        ['siberia', 'mongolia'],
        ['siberia', 'china'],
        ['yakutsk', 'kamchatka'],
        ['yakutsk', 'irkutsk'],
        ['kamchatka', 'irkutsk'],
        ['kamchatka', 'mongolia'],
        ['kamchatka', 'japan'],
        ['irkutsk', 'mongolia'],
        ['mongolia', 'japan'],
        ['mongolia', 'china'],
        ['afghanistan', 'china'],
        ['afghanistan', 'india'],
        ['afghanistan', 'middle_east'],
        ['china', 'india'],
        ['china', 'siam'],
        ['middle_east', 'india'],
        ['india', 'siam'],
        ['siam', 'indonesia'],
        
        // Australia connections
        ['indonesia', 'new_guinea'],
        ['indonesia', 'western_australia'],
        ['new_guinea', 'western_australia'],
        ['new_guinea', 'eastern_australia'],
        ['western_australia', 'eastern_australia']
    ]
};

class MapRenderer {
    constructor(svgElement) {
        this.svg = svgElement;
        this.territories = new Map();
        this.connections = [];
        this.selectedTerritory = null;
        this.onTerritoryClick = null;
    }
    
    initialize() {
        // Clear existing content
        this.svg.innerHTML = '';
        
        // Create connections layer
        const connectionsGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        connectionsGroup.setAttribute('id', 'connections');
        this.svg.appendChild(connectionsGroup);
        
        // Draw connections
        MAP_DATA.connections.forEach(([from, to]) => {
            const fromData = MAP_DATA.territories[from];
            const toData = MAP_DATA.territories[to];
            
            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.setAttribute('x1', fromData.x);
            line.setAttribute('y1', fromData.y);
            line.setAttribute('x2', toData.x);
            line.setAttribute('y2', toData.y);
            line.setAttribute('stroke', '#ccc');
            line.setAttribute('stroke-width', '1');
            line.setAttribute('opacity', '0.3');
            connectionsGroup.appendChild(line);
        });
        
        // Create territories layer
        const territoriesGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        territoriesGroup.setAttribute('id', 'territories');
        this.svg.appendChild(territoriesGroup);
        
        // Draw territories
        Object.entries(MAP_DATA.territories).forEach(([id, data]) => {
            // Territory circle
            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('cx', data.x);
            circle.setAttribute('cy', data.y);
            circle.setAttribute('r', '25');
            circle.setAttribute('fill', data.color);
            circle.setAttribute('stroke', '#333');
            circle.setAttribute('stroke-width', '2');
            circle.setAttribute('class', 'territory');
            circle.setAttribute('data-territory', id);
            circle.style.cursor = 'pointer';
            
            // Territory name
            const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            text.setAttribute('x', data.x);
            text.setAttribute('y', data.y - 30);
            text.setAttribute('class', 'territory-label');
            text.textContent = this.formatTerritoryName(id);
            
            // Troop count
            const troopText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            troopText.setAttribute('x', data.x);
            troopText.setAttribute('y', data.y + 5);
            troopText.setAttribute('class', 'troop-count');
            troopText.setAttribute('id', `troops-${id}`);
            troopText.textContent = '0';
            
            territoriesGroup.appendChild(circle);
            territoriesGroup.appendChild(text);
            territoriesGroup.appendChild(troopText);
            
            this.territories.set(id, {
                element: circle,
                troopText: troopText,
                data: data
            });
            
            // Add click handler
            circle.addEventListener('click', () => {
                if (this.onTerritoryClick) {
                    this.onTerritoryClick(id);
                }
            });
        });
    }
    
    formatTerritoryName(id) {
        return id.split('_').map(word => 
            word.charAt(0).toUpperCase() + word.slice(1)
        ).join(' ');
    }
    
    updateTerritory(territoryId, owner, troops, playerColor) {
        const territory = this.territories.get(territoryId);
        if (territory) {
            // Update color based on owner
            if (playerColor) {
                territory.element.setAttribute('fill', playerColor);
            }
            
            // Update troop count
            territory.troopText.textContent = troops.toString();
        }
    }
    
    selectTerritory(territoryId) {
        // Clear previous selection
        this.territories.forEach((territory, id) => {
            territory.element.classList.remove('selected');
        });
        
        // Select new territory
        if (territoryId && this.territories.has(territoryId)) {
            this.territories.get(territoryId).element.classList.add('selected');
            this.selectedTerritory = territoryId;
        } else {
            this.selectedTerritory = null;
        }
    }
    
    highlightTerritories(territoryIds, className) {
        // Clear all highlights of this class
        this.territories.forEach((territory) => {
            territory.element.classList.remove(className);
        });
        
        // Add highlights
        territoryIds.forEach(id => {
            if (this.territories.has(id)) {
                this.territories.get(id).element.classList.add(className);
            }
        });
    }
    
    clearHighlights() {
        this.territories.forEach((territory) => {
            territory.element.classList.remove('can-attack', 'can-fortify', 'selected');
        });
        this.selectedTerritory = null;
    }
    
    animateBattle(fromId, toId) {
        const from = this.territories.get(fromId);
        const to = this.territories.get(toId);
        
        if (from && to) {
            // Create animation effect
            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.setAttribute('x1', from.data.x);
            line.setAttribute('y1', from.data.y);
            line.setAttribute('x2', to.data.x);
            line.setAttribute('y2', to.data.y);
            line.setAttribute('stroke', '#e74c3c');
            line.setAttribute('stroke-width', '4');
            line.setAttribute('opacity', '1');
            line.style.strokeDasharray = '10, 5';
            line.style.animation = 'dash 0.5s linear infinite';
            
            this.svg.appendChild(line);
            
            // Remove after animation
            setTimeout(() => {
                line.remove();
            }, 1000);
        }
    }
}

// Add CSS for battle animation
const style = document.createElement('style');
style.textContent = `
    @keyframes dash {
        to {
            stroke-dashoffset: -15;
        }
    }
`;
document.head.appendChild(style);
