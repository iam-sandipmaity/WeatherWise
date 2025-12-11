// Cities Database with Coordinates
// Popular cities around the world for quick access

const CitiesDB = {
    cities: [
        // Europe
        { name: 'London', country: 'United Kingdom', lat: 51.5074, lon: -0.1278, timezone: 'Europe/London' },
        { name: 'Paris', country: 'France', lat: 48.8566, lon: 2.3522, timezone: 'Europe/Paris' },
        { name: 'Berlin', country: 'Germany', lat: 52.5200, lon: 13.4050, timezone: 'Europe/Berlin' },
        { name: 'Madrid', country: 'Spain', lat: 40.4168, lon: -3.7038, timezone: 'Europe/Madrid' },
        { name: 'Rome', country: 'Italy', lat: 41.9028, lon: 12.4964, timezone: 'Europe/Rome' },
        { name: 'Amsterdam', country: 'Netherlands', lat: 52.3676, lon: 4.9041, timezone: 'Europe/Amsterdam' },
        { name: 'Vienna', country: 'Austria', lat: 48.2082, lon: 16.3738, timezone: 'Europe/Vienna' },
        { name: 'Prague', country: 'Czech Republic', lat: 50.0755, lon: 14.4378, timezone: 'Europe/Prague' },
        { name: 'Stockholm', country: 'Sweden', lat: 59.3293, lon: 18.0686, timezone: 'Europe/Stockholm' },
        { name: 'Copenhagen', country: 'Denmark', lat: 55.6761, lon: 12.5683, timezone: 'Europe/Copenhagen' },

        // North America
        { name: 'New York', country: 'United States', lat: 40.7128, lon: -74.0060, timezone: 'America/New_York' },
        { name: 'Los Angeles', country: 'United States', lat: 34.0522, lon: -118.2437, timezone: 'America/Los_Angeles' },
        { name: 'Chicago', country: 'United States', lat: 41.8781, lon: -87.6298, timezone: 'America/Chicago' },
        { name: 'San Francisco', country: 'United States', lat: 37.7749, lon: -122.4194, timezone: 'America/Los_Angeles' },
        { name: 'Miami', country: 'United States', lat: 25.7617, lon: -80.1918, timezone: 'America/New_York' },
        { name: 'Toronto', country: 'Canada', lat: 43.6532, lon: -79.3832, timezone: 'America/Toronto' },
        { name: 'Vancouver', country: 'Canada', lat: 49.2827, lon: -123.1207, timezone: 'America/Vancouver' },
        { name: 'Mexico City', country: 'Mexico', lat: 19.4326, lon: -99.1332, timezone: 'America/Mexico_City' },

        // Asia
        { name: 'Tokyo', country: 'Japan', lat: 35.6762, lon: 139.6503, timezone: 'Asia/Tokyo' },
        { name: 'Seoul', country: 'South Korea', lat: 37.5665, lon: 126.9780, timezone: 'Asia/Seoul' },
        { name: 'Beijing', country: 'China', lat: 39.9042, lon: 116.4074, timezone: 'Asia/Shanghai' },
        { name: 'Shanghai', country: 'China', lat: 31.2304, lon: 121.4737, timezone: 'Asia/Shanghai' },
        { name: 'Hong Kong', country: 'China', lat: 22.3193, lon: 114.1694, timezone: 'Asia/Hong_Kong' },
        { name: 'Singapore', country: 'Singapore', lat: 1.3521, lon: 103.8198, timezone: 'Asia/Singapore' },
        { name: 'Bangkok', country: 'Thailand', lat: 13.7563, lon: 100.5018, timezone: 'Asia/Bangkok' },
        { name: 'Dubai', country: 'United Arab Emirates', lat: 25.2048, lon: 55.2708, timezone: 'Asia/Dubai' },
        { name: 'Mumbai', country: 'India', lat: 19.0760, lon: 72.8777, timezone: 'Asia/Kolkata' },
        { name: 'Delhi', country: 'India', lat: 28.7041, lon: 77.1025, timezone: 'Asia/Kolkata' },
        { name: 'Bangalore', country: 'India', lat: 12.9716, lon: 77.5946, timezone: 'Asia/Kolkata' },
        { name: 'Kolkata', country: 'India', lat: 22.5726, lon: 88.3639, timezone: 'Asia/Kolkata' },

        // Oceania
        { name: 'Sydney', country: 'Australia', lat: -33.8688, lon: 151.2093, timezone: 'Australia/Sydney' },
        { name: 'Melbourne', country: 'Australia', lat: -37.8136, lon: 144.9631, timezone: 'Australia/Melbourne' },
        { name: 'Auckland', country: 'New Zealand', lat: -36.8485, lon: 174.7633, timezone: 'Pacific/Auckland' },

        // South America
        { name: 'São Paulo', country: 'Brazil', lat: -23.5505, lon: -46.6333, timezone: 'America/Sao_Paulo' },
        { name: 'Rio de Janeiro', country: 'Brazil', lat: -22.9068, lon: -43.1729, timezone: 'America/Sao_Paulo' },
        { name: 'Buenos Aires', country: 'Argentina', lat: -34.6037, lon: -58.3816, timezone: 'America/Argentina/Buenos_Aires' },
        { name: 'Lima', country: 'Peru', lat: -12.0464, lon: -77.0428, timezone: 'America/Lima' },

        // Africa
        { name: 'Cairo', country: 'Egypt', lat: 30.0444, lon: 31.2357, timezone: 'Africa/Cairo' },
        { name: 'Cape Town', country: 'South Africa', lat: -33.9249, lon: 18.4241, timezone: 'Africa/Johannesburg' },
        { name: 'Lagos', country: 'Nigeria', lat: 6.5244, lon: 3.3792, timezone: 'Africa/Lagos' },
        { name: 'Nairobi', country: 'Kenya', lat: -1.2864, lon: 36.8172, timezone: 'Africa/Nairobi' }
    ],

    // Search cities by name
    search: function (query) {
        const lowerQuery = query.toLowerCase().trim();
        if (lowerQuery.length < 2) return [];

        return this.cities.filter(city =>
            city.name.toLowerCase().includes(lowerQuery) ||
            city.country.toLowerCase().includes(lowerQuery)
        ).slice(0, 8); // Limit to 8 results
    },

    // Get city by exact name
    getCityByName: function (name) {
        return this.cities.find(city =>
            city.name.toLowerCase() === name.toLowerCase()
        );
    },

    // Get default city (London)
    getDefault: function () {
        return this.cities[0];
    },

    // Format city display name
    formatCityName: function (city) {
        return `${city.name}, ${city.country}`;
    }
};

// Recent searches management (localStorage)
const RecentSearches = {
    storageKey: 'weatherwise_recent_searches',
    maxItems: 5,

    // Get recent searches
    get: function () {
        try {
            const stored = localStorage.getItem(this.storageKey);
            return stored ? JSON.parse(stored) : [];
        } catch (e) {
            console.error('Error reading recent searches:', e);
            return [];
        }
    },

    // Add a city to recent searches
    add: function (city) {
        try {
            let recent = this.get();

            // Remove if already exists
            recent = recent.filter(item =>
                item.name !== city.name || item.country !== city.country
            );

            // Add to beginning
            recent.unshift(city);

            // Limit to maxItems
            recent = recent.slice(0, this.maxItems);

            localStorage.setItem(this.storageKey, JSON.stringify(recent));
        } catch (e) {
            console.error('Error saving recent search:', e);
        }
    },

    // Clear recent searches
    clear: function () {
        try {
            localStorage.removeItem(this.storageKey);
        } catch (e) {
            console.error('Error clearing recent searches:', e);
        }
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CitiesDB, RecentSearches };
}
