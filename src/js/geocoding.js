// Geocoding API Service
// Provides live location search using Open-Meteo Geocoding API

const GeocodingAPI = {
    baseUrl: 'https://geocoding-api.open-meteo.com/v1/search',

    /**
     * Search for locations by name
     * @param {string} query - Search query (city, town, village name)
     * @param {number} limit - Maximum number of results (default: 8)
     * @returns {Promise<Array>} Array of location objects
     */
    search: async function (query, limit = 8) {
        // Don't search for very short queries
        if (!query || query.trim().length < 1) {
            return [];
        }

        try {
            const params = new URLSearchParams({
                name: query.trim(),
                count: limit,
                language: 'en',
                format: 'json'
            });

            const url = `${this.baseUrl}?${params.toString()}`;
            console.log('Geocoding search:', query);

            const response = await fetch(url);

            if (!response.ok) {
                console.warn(`Geocoding API error: ${response.status}`);
                return [];
            }

            const data = await response.json();
            return data.results || [];

        } catch (error) {
            console.error('Geocoding search error:', error);
            return [];
        }
    },

    /**
     * Format location for display
     * Shows: City, Region, Country
     * Example: "Kolkata, West Bengal, India"
     */
    formatLocation: function (location) {
        const parts = [location.name];

        if (location.admin1) {
            parts.push(location.admin1);
        }

        if (location.country) {
            parts.push(location.country);
        }

        return parts.join(', ');
    },

    /**
     * Format location for short display
     * Shows: City, Country
     * Example: "Kolkata, India"
     */
    formatLocationShort: function (location) {
        const parts = [location.name];
        if (location.country) {
            parts.push(location.country);
        }
        return parts.join(', ');
    },

    /**
     * Reverse geocode coordinates to get nearest location
     * @param {number} lat - Latitude
     * @param {number} lon - Longitude
     * @returns {Promise<Array>} Array of location objects
     */
    reverseGeocode: async function (lat, lon) {
        try {
            // Use BigDataCloud's free reverse geocoding API
            // This provides accurate city name from coordinates
            const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`;
            
            const response = await fetch(url);

            if (!response.ok) {
                console.warn('Reverse geocoding API error, returning coordinates');
                return [];
            }

            const data = await response.json();
            
            // Convert BigDataCloud response to our format
            const location = {
                name: data.city || data.locality || data.principalSubdivision || 'Unknown Location',
                latitude: lat,
                longitude: lon,
                country: data.countryName || '',
                country_code: data.countryCode || '',
                admin1: data.principalSubdivision || '',
                population: 0
            };

            return [location];

        } catch (error) {
            console.error('Reverse geocoding error:', error);
            return [];
        }
    },

    /**
     * Convert geocoding result to city object
     * Compatible with existing weather API
     */
    toCityObject: function (location) {
        return {
            name: location.name,
            lat: location.latitude,
            lon: location.longitude,
            country: location.country || '',
            region: location.admin1 || '',
            display: this.formatLocation(location),
            population: location.population || 0,
            timezone: location.timezone || ''
        };
    }
};
