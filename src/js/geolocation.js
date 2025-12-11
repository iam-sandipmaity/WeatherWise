// Geolocation Service
// Provides location detection and reverse geocoding

const GeolocationService = {
    /**
     * Get user's current location with permission
     * @returns {Promise<Object|null>} Location object or null if denied
     */
    getUserLocation: function () {
        return new Promise((resolve) => {
            if (!navigator.geolocation) {
                console.warn('Geolocation not supported');
                resolve(null);
                return;
            }

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    resolve({
                        lat: position.coords.latitude,
                        lon: position.coords.longitude,
                        accuracy: position.coords.accuracy
                    });
                },
                (error) => {
                    console.warn('Geolocation error:', error.message);
                    resolve(null);
                },
                {
                    enableHighAccuracy: false,
                    timeout: 5000,
                    maximumAge: 300000 // Cache for 5 minutes
                }
            );
        });
    },

    /**
     * Reverse geocode coordinates to get location name
     * Uses BigDataCloud API via GeocodingAPI service
     * @param {number} lat - Latitude
     * @param {number} lon - Longitude
     * @returns {Promise<string>} Location name or empty string
     */
    reverseGeocode: async function (lat, lon) {
        try {
            // Use GeocodingAPI's reverse geocode function
            const locations = await GeocodingAPI.reverseGeocode(lat, lon);
            
            if (locations && locations.length > 0) {
                return GeocodingAPI.formatLocationShort(locations[0]);
            }

            return '';
        } catch (error) {
            console.error('Reverse geocoding error:', error);
            return '';
        }
    }
};
