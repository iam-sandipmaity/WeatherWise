// Main Application Orchestrator
// Coordinates all modules and manages application state

const App = {
    currentCity: null,
    weatherData: null,

    // Initialize application
    init: async function () {
        console.log('Initializing WeatherWise...');

        // Initialize all modules
        BackgroundSystem.init();
        BackgroundSystem.addParallaxEffect();
        UIController.init();
        ForecastChart.init('forecastChart');

        // Initialize 3D Globe
        setTimeout(() => {
            if (typeof Globe3D !== 'undefined') {
                console.log('Initializing Globe3D...');
                Globe3D.init('globeContainer');

                // Set initial city after a brief delay
                setTimeout(() => {
                    if (Globe3D.isInitialized && this.currentCity) {
                        Globe3D.updateCity(this.currentCity);
                    }
                }, 500);

                // Add click handler to open modal
                const globeCard = document.getElementById('globeCard');
                if (globeCard) {
                    globeCard.addEventListener('click', () => {
                        console.log('Opening globe modal...');
                        Globe3D.openModal();
                    });
                    globeCard.style.cursor = 'pointer';
                }
            } else {
                console.warn('Globe3D not available');
            }
        }, 500);

        // Try to get user's location
        const userLocation = await this.requestUserLocation();

        if (userLocation) {
            // User granted location permission
            // Try to get country name via reverse geocoding
            let countryName = '';
            let cityName = 'Your Location';

            try {
                const locations = await GeocodingAPI.reverseGeocode(userLocation.lat, userLocation.lon);
                if (locations && locations.length > 0) {
                    countryName = locations[0].country || '';
                    // Use the actual city name if available
                    cityName = locations[0].name || 'Your Location';
                }
            } catch (error) {
                console.warn('Could not fetch location details:', error);
            }

            this.currentCity = {
                name: cityName,
                lat: userLocation.lat,
                lon: userLocation.lon,
                country: countryName,
                display: countryName ? `${cityName}, ${countryName}` : cityName
            };
            console.log('Using user location:', this.currentCity.display);
        } else {
            // Fallback to London if location denied or unavailable
            this.currentCity = {
                name: 'London',
                lat: 51.5074,
                lon: -0.1278,
                country: 'United Kingdom',
                display: 'London, United Kingdom'
            };
            console.log('Using default location: London');
        }

        // Update recent searches display
        UIController.updateRecentSearches();

        // Load weather data
        await this.loadWeatherData();
    },

    // Load weather data for current city
    loadWeatherData: async function () {
        if (!this.currentCity) {
            console.error('No city selected');
            return;
        }

        try {
            UIController.showLoading();

            console.log(`Loading weather for ${this.currentCity.name}...`);

            // Fetch weather data
            const data = await WeatherAPI.fetchWeatherData(
                this.currentCity.lat,
                this.currentCity.lon
            );

            this.weatherData = data;

            // Update all UI components
            this.updateUI();

            // Add to recent searches
            RecentSearches.add(this.currentCity);
            UIController.updateRecentSearches();

        } catch (error) {
            console.error('Failed to load weather data:', error);
            UIController.showError('Failed to load weather data. Please try again.');
        }
    },

    // Update all UI components with weather data
    updateUI: function () {
        if (!this.weatherData) return;

        const { current, forecast, location } = this.weatherData;

        // Get today's forecast for high/low
        const today = forecast.daily[0];

        // Store timezone for live clock
        if (location && location.timezone) {
            this.currentCity.timezone = location.timezone;
        }

        // Update main weather display
        UIController.updateWeatherDisplay(current, this.currentCity);
        UIController.updateTempRange(today.tempMax, today.tempMin);

        // Update weather details (humidity, pressure, visibility)
        UIController.updateWeatherDetails(current);

        // Update sun & moon information
        UIController.updateSunMoonInfo(forecast, current);

        UIController.updateStatus(current);

        // Calculate and update Outdoor Comfort Index with AQI and UV
        if (typeof ComfortIndex !== 'undefined') {
            // Get local hour for timezone-aware UV weighting
            let localHour;
            try {
                const locationTimezone = this.currentCity.timezone || location.timezone || 'UTC';
                const localTime = new Date().toLocaleString('en-US', {
                    timeZone: locationTimezone,
                    hour: 'numeric',
                    hour12: false
                });
                localHour = parseInt(localTime);
            } catch (error) {
                // Fallback to system time if timezone conversion fails
                localHour = new Date().getHours();
            }

            const comfortData = ComfortIndex.compute(current, current.aqi, current.uvIndex, localHour);
            console.log('Outdoor Comfort Index:', comfortData);
            UIController.updateComfortMeter(comfortData);
        }

        // Update forecast cards
        UIController.updateForecastCards(forecast.daily, forecast.hourly);

        // Update forecast chart
        ForecastChart.setData(forecast.daily);

        // Update 3D Globe with current city
        if (typeof Globe3D !== 'undefined' && Globe3D.isInitialized) {
            Globe3D.updateCity(this.currentCity);
        }

        // Update background based on weather and time
        const timeOfDay = WeatherAPI.getTimeOfDay(
            current.time,
            today.sunrise,
            today.sunset
        );

        BackgroundSystem.update(current.weatherCode, timeOfDay, current.cloudCover);

        console.log(`Weather updated: ${current.temperature}°C, ${timeOfDay}, code ${current.weatherCode}`);
    },

    // Search functionality with live geocoding API
    searchTimeout: null,
    SEARCH_DELAY: 300, // milliseconds

    handleSearch: function (query) {
        // Clear previous timeout
        clearTimeout(this.searchTimeout);

        // Clear results if query is too short
        if (!query || query.trim().length < 1) {
            UIController.clearSearchResults();
            return;
        }

        // Check if query is coordinates (format: "lat, lon" or "lat,lon")
        const coordsMatch = query.trim().match(/^(-?\d+\.?\d*)\s*,\s*(-?\d+\.?\d*)$/);
        
        if (coordsMatch) {
            const lat = parseFloat(coordsMatch[1]);
            const lon = parseFloat(coordsMatch[2]);
            
            // Validate coordinates
            if (lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180) {
                // Show loading state
                UIController.showSearchLoading();
                
                // Search by coordinates
                setTimeout(async () => {
                    try {
                        const locations = await GeocodingAPI.reverseGeocode(lat, lon);
                        if (locations && locations.length > 0) {
                            // Show the location found from coordinates
                            UIController.updateSearchResults(locations);
                        } else {
                            // If reverse geocoding fails, create a generic location
                            const genericLocation = [{
                                name: `Location at ${lat.toFixed(2)}°, ${lon.toFixed(2)}°`,
                                latitude: lat,
                                longitude: lon,
                                country: 'Coordinates',
                                admin1: '',
                                population: 0
                            }];
                            UIController.updateSearchResults(genericLocation);
                        }
                    } catch (error) {
                        console.error('Coordinate search error:', error);
                        UIController.showSearchError();
                    }
                }, 100);
                return;
            }
        }

        // Show loading state
        UIController.showSearchLoading();

        // Debounced search - wait for user to stop typing
        this.searchTimeout = setTimeout(async () => {
            try {
                const locations = await GeocodingAPI.search(query, 8);
                UIController.updateSearchResults(locations);
            } catch (error) {
                console.error('Search error:', error);
                UIController.showSearchError();
            }
        }, this.SEARCH_DELAY);
    },

    // Select a location from search results
    selectLocation: function (location) {
        console.log('Selected location:', location);

        // Convert to city object
        const city = GeocodingAPI.toCityObject(location);

        // Update current city
        this.currentCity = city;

        // Clear API cache when changing locations
        WeatherAPI.clearCache();

        // Close search modal
        UIController.closeSearchModal();

        // Load weather data
        this.loadWeatherData();

        // Update globe if available
        if (Globe3D.isInitialized) {
            Globe3D.updateCity(city);
        }
    },

    // Handle recent search click
    handleRecentClick: function (city) {
        this.currentCity = city;
        // Clear API cache when changing locations
        WeatherAPI.clearCache();
        this.loadWeatherData();

        if (Globe3D.isInitialized) {
            Globe3D.updateCity(city);
        }
    },

    // Refresh weather data
    refresh: async function () {
        WeatherAPI.clearCache();
        await this.loadWeatherData();
    },

    // Load weather for coordinates (from globe click)
    loadWeatherForCoordinates: async function (lat, lon) {
        console.log(`Loading weather for coordinates: ${lat}, ${lon}`);

        try {
            // Try to reverse geocode to get location name
            const locations = await GeocodingAPI.reverseGeocode(lat, lon);

            let cityName = 'Selected Location';
            let countryName = '';

            if (locations && locations.length > 0) {
                const location = locations[0];
                cityName = location.name || cityName;
                countryName = location.country || '';
                console.log('Reverse geocoded:', `${cityName}, ${countryName}`);
            } else {
                console.warn('No location found via reverse geocoding, using coordinates');
            }

            // Update current city
            this.currentCity = {
                name: cityName,
                lat: lat,
                lon: lon,
                country: countryName,
                display: countryName ? `${cityName}, ${countryName}` : `${cityName} (${lat.toFixed(2)}°, ${lon.toFixed(2)}°)`
            };

            console.log('Selected location:', this.currentCity.display);

            // Clear API cache
            WeatherAPI.clearCache();

            // Load weather data
            await this.loadWeatherData();

            // Update globe
            if (Globe3D.isInitialized) {
                Globe3D.updateCity(this.currentCity);
            }

        } catch (error) {
            console.error('Failed to load weather for coordinates:', error);
            UIController.showError('Failed to load weather for selected location');
        }
    },

    // Request user's geolocation
    requestUserLocation: function () {
        return new Promise((resolve) => {
            // Check if geolocation is supported
            if (!navigator.geolocation) {
                console.log('Geolocation not supported by browser');
                resolve(null);
                return;
            }

            console.log('Requesting user location...');

            // Request current position
            navigator.geolocation.getCurrentPosition(
                // Success callback
                (position) => {
                    console.log('Location granted:', position.coords);
                    resolve({
                        lat: position.coords.latitude,
                        lon: position.coords.longitude
                    });
                },
                // Error callback
                (error) => {
                    console.log('Location denied or unavailable:', error.message);
                    resolve(null);
                },
                // Options - increased timeout and allow cached position
                {
                    enableHighAccuracy: false,  // Faster response, less battery
                    timeout: 15000,              // 15 seconds timeout (was 5s)
                    maximumAge: 300000           // Allow cached position up to 5 minutes
                }
            );
        });
    }
};

// Make App globally accessible for UI interactions
window.App = App;

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        App.init();
    });
} else {
    App.init();
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = App;
}
