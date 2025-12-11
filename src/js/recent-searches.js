// Recent Searches Manager
// Manages localStorage for recent location searches

const RecentSearches = {
    STORAGE_KEY: 'weatherwise_recent_searches',
    MAX_RECENT: 4,

    /**
     * Get recent searches from localStorage
     * @returns {Array} Array of recent city objects
     */
    get: function () {
        try {
            const stored = localStorage.getItem(this.STORAGE_KEY);
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.warn('Failed to load recent searches:', error);
            return [];
        }
    },

    /**
     * Add a city to recent searches
     * @param {Object} city - City object with name, lat, lon, country
     */
    add: function (city) {
        if (!city || !city.name || !city.lat || !city.lon) {
            console.warn('Invalid city object for recent searches');
            return;
        }

        try {
            let recents = this.get();

            // Remove duplicates (same coordinates)
            recents = recents.filter(r =>
                !(Math.abs(r.lat - city.lat) < 0.01 && Math.abs(r.lon - city.lon) < 0.01)
            );

            // Add to beginning
            recents.unshift({
                name: city.name,
                lat: city.lat,
                lon: city.lon,
                country: city.country || '',
                region: city.region || '',
                display: city.display || `${city.name}, ${city.country}`,
                timestamp: Date.now()
            });

            // Keep only MAX_RECENT items
            recents = recents.slice(0, this.MAX_RECENT);

            // Save to localStorage
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(recents));
        } catch (error) {
            console.error('Failed to save recent search:', error);
        }
    },

    /**
     * Clear all recent searches
     */
    clear: function () {
        try {
            localStorage.removeItem(this.STORAGE_KEY);
        } catch (error) {
            console.error('Failed to clear recent searches:', error);
        }
    },

    /**
     * Remove a specific city from recent searches
     * @param {number} lat - Latitude
     * @param {number} lon - Longitude
     */
    remove: function (lat, lon) {
        try {
            let recents = this.get();
            recents = recents.filter(r =>
                !(Math.abs(r.lat - lat) < 0.01 && Math.abs(r.lon - lon) < 0.01)
            );
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(recents));
        } catch (error) {
            console.error('Failed to remove recent search:', error);
        }
    }
};
