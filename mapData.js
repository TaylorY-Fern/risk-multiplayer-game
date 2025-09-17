const territories = [
    // North America (9 territories)
    { id: 'alaska', name: 'Alaska', continent: 'North America' },
    { id: 'northwest_territory', name: 'Northwest Territory', continent: 'North America' },
    { id: 'greenland', name: 'Greenland', continent: 'North America' },
    { id: 'alberta', name: 'Alberta', continent: 'North America' },
    { id: 'ontario', name: 'Ontario', continent: 'North America' },
    { id: 'quebec', name: 'Quebec', continent: 'North America' },
    { id: 'western_united_states', name: 'Western United States', continent: 'North America' },
    { id: 'eastern_united_states', name: 'Eastern United States', continent: 'North America' },
    { id: 'central_america', name: 'Central America', continent: 'North America' },

    // South America (4 territories)
    { id: 'venezuela', name: 'Venezuela', continent: 'South America' },
    { id: 'peru', name: 'Peru', continent: 'South America' },
    { id: 'brazil', name: 'Brazil', continent: 'South America' },
    { id: 'argentina', name: 'Argentina', continent: 'South America' },

    // Europe (7 territories)
    { id: 'iceland', name: 'Iceland', continent: 'Europe' },
    { id: 'scandinavia', name: 'Scandinavia', continent: 'Europe' },
    { id: 'great_britain', name: 'Great Britain', continent: 'Europe' },
    { id: 'northern_europe', name: 'Northern Europe', continent: 'Europe' },
    { id: 'western_europe', name: 'Western Europe', continent: 'Europe' },
    { id: 'southern_europe', name: 'Southern Europe', continent: 'Europe' },
    { id: 'ukraine', name: 'Ukraine', continent: 'Europe' },

    // Africa (6 territories)
    { id: 'north_africa', name: 'North Africa', continent: 'Africa' },
    { id: 'egypt', name: 'Egypt', continent: 'Africa' },
    { id: 'east_africa', name: 'East Africa', continent: 'Africa' },
    { id: 'congo', name: 'Congo', continent: 'Africa' },
    { id: 'south_africa', name: 'South Africa', continent: 'Africa' },
    { id: 'madagascar', name: 'Madagascar', continent: 'Africa' },

    // Asia (12 territories)
    { id: 'ural', name: 'Ural', continent: 'Asia' },
    { id: 'siberia', name: 'Siberia', continent: 'Asia' },
    { id: 'yakutsk', name: 'Yakutsk', continent: 'Asia' },
    { id: 'kamchatka', name: 'Kamchatka', continent: 'Asia' },
    { id: 'irkutsk', name: 'Irkutsk', continent: 'Asia' },
    { id: 'mongolia', name: 'Mongolia', continent: 'Asia' },
    { id: 'japan', name: 'Japan', continent: 'Asia' },
    { id: 'afghanistan', name: 'Afghanistan', continent: 'Asia' },
    { id: 'china', name: 'China', continent: 'Asia' },
    { id: 'middle_east', name: 'Middle East', continent: 'Asia' },
    { id: 'india', name: 'India', continent: 'Asia' },
    { id: 'siam', name: 'Siam', continent: 'Asia' },

    // Australia (4 territories)
    { id: 'indonesia', name: 'Indonesia', continent: 'Australia' },
    { id: 'new_guinea', name: 'New Guinea', continent: 'Australia' },
    { id: 'western_australia', name: 'Western Australia', continent: 'Australia' },
    { id: 'eastern_australia', name: 'Eastern Australia', continent: 'Australia' }
];

const continents = {
    'North America': {
        territories: ['alaska', 'northwest_territory', 'greenland', 'alberta', 'ontario', 'quebec', 'western_united_states', 'eastern_united_states', 'central_america'],
        bonus: 5
    },
    'South America': {
        territories: ['venezuela', 'peru', 'brazil', 'argentina'],
        bonus: 2
    },
    'Europe': {
        territories: ['iceland', 'scandinavia', 'great_britain', 'northern_europe', 'western_europe', 'southern_europe', 'ukraine'],
        bonus: 5
    },
    'Africa': {
        territories: ['north_africa', 'egypt', 'east_africa', 'congo', 'south_africa', 'madagascar'],
        bonus: 3
    },
    'Asia': {
        territories: ['ural', 'siberia', 'yakutsk', 'kamchatka', 'irkutsk', 'mongolia', 'japan', 'afghanistan', 'china', 'middle_east', 'india', 'siam'],
        bonus: 7
    },
    'Australia': {
        territories: ['indonesia', 'new_guinea', 'western_australia', 'eastern_australia'],
        bonus: 2
    }
};

const connections = {
    // North America connections
    'alaska': ['northwest_territory', 'alberta', 'kamchatka'],
    'northwest_territory': ['alaska', 'alberta', 'ontario', 'greenland'],
    'greenland': ['northwest_territory', 'ontario', 'quebec', 'iceland'],
    'alberta': ['alaska', 'northwest_territory', 'ontario', 'western_united_states'],
    'ontario': ['northwest_territory', 'greenland', 'quebec', 'alberta', 'western_united_states', 'eastern_united_states'],
    'quebec': ['greenland', 'ontario', 'eastern_united_states'],
    'western_united_states': ['alberta', 'ontario', 'eastern_united_states', 'central_america'],
    'eastern_united_states': ['ontario', 'quebec', 'western_united_states', 'central_america'],
    'central_america': ['western_united_states', 'eastern_united_states', 'venezuela'],

    // South America connections
    'venezuela': ['central_america', 'peru', 'brazil'],
    'peru': ['venezuela', 'brazil', 'argentina'],
    'brazil': ['venezuela', 'peru', 'argentina', 'north_africa'],
    'argentina': ['peru', 'brazil'],

    // Europe connections
    'iceland': ['greenland', 'scandinavia', 'great_britain'],
    'scandinavia': ['iceland', 'great_britain', 'northern_europe', 'ukraine'],
    'great_britain': ['iceland', 'scandinavia', 'northern_europe', 'western_europe'],
    'northern_europe': ['scandinavia', 'great_britain', 'western_europe', 'southern_europe', 'ukraine'],
    'western_europe': ['great_britain', 'northern_europe', 'southern_europe', 'north_africa'],
    'southern_europe': ['northern_europe', 'western_europe', 'ukraine', 'north_africa', 'egypt', 'middle_east'],
    'ukraine': ['scandinavia', 'northern_europe', 'southern_europe', 'ural', 'afghanistan', 'middle_east'],

    // Africa connections
    'north_africa': ['brazil', 'western_europe', 'southern_europe', 'egypt', 'east_africa', 'congo'],
    'egypt': ['southern_europe', 'north_africa', 'east_africa', 'middle_east'],
    'east_africa': ['north_africa', 'egypt', 'congo', 'south_africa', 'madagascar', 'middle_east'],
    'congo': ['north_africa', 'east_africa', 'south_africa'],
    'south_africa': ['congo', 'east_africa', 'madagascar'],
    'madagascar': ['east_africa', 'south_africa'],

    // Asia connections
    'ural': ['ukraine', 'siberia', 'afghanistan', 'china'],
    'siberia': ['ural', 'yakutsk', 'irkutsk', 'mongolia', 'china'],
    'yakutsk': ['siberia', 'kamchatka', 'irkutsk'],
    'kamchatka': ['alaska', 'yakutsk', 'irkutsk', 'mongolia', 'japan'],
    'irkutsk': ['siberia', 'yakutsk', 'kamchatka', 'mongolia'],
    'mongolia': ['siberia', 'irkutsk', 'kamchatka', 'japan', 'china'],
    'japan': ['kamchatka', 'mongolia'],
    'afghanistan': ['ukraine', 'ural', 'china', 'india', 'middle_east'],
    'china': ['ural', 'siberia', 'mongolia', 'afghanistan', 'india', 'siam'],
    'middle_east': ['ukraine', 'southern_europe', 'egypt', 'east_africa', 'afghanistan', 'india'],
    'india': ['afghanistan', 'china', 'middle_east', 'siam'],
    'siam': ['china', 'india', 'indonesia'],

    // Australia connections
    'indonesia': ['siam', 'new_guinea', 'western_australia'],
    'new_guinea': ['indonesia', 'western_australia', 'eastern_australia'],
    'western_australia': ['indonesia', 'new_guinea', 'eastern_australia'],
    'eastern_australia': ['new_guinea', 'western_australia']
};

module.exports = {
    territories,
    continents,
    connections
};
