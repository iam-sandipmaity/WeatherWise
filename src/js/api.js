// Open-Meteo API Integration
// Handles all weather data fetching and processing

const WeatherAPI = {
    baseUrl: 'https://api.open-meteo.com/v1/forecast',
    airQualityUrl: 'https://air-quality-api.open-meteo.com/v1/air-quality',

    // Current weather data cache
    cache: {
        data: null, // Store complete processed weather object
        hourly: null,
        airQuality: null,
        timestamp: null,
        location: null, // Track which location is cached
        cacheTimeout: 15 * 60 * 1000 // 15 minutes
    },

    // Check if cache is valid for a location
    isCacheValid: function (latitude, longitude) {
        if (!this.cache.timestamp || !this.cache.location) return false;
        
        // Check if location matches (within 0.01 degree tolerance)
        const latMatch = Math.abs(this.cache.location.lat - latitude) < 0.01;
        const lonMatch = Math.abs(this.cache.location.lon - longitude) < 0.01;
        
        if (!latMatch || !lonMatch) return false;
        
        return (Date.now() - this.cache.timestamp) < this.cache.cacheTimeout;
    },

    // Fetch Air Quality Index data with individual pollutants
    fetchAirQuality: async function (latitude, longitude) {
        try {
            const params = new URLSearchParams({
                latitude: latitude.toFixed(4),
                longitude: longitude.toFixed(4),
                // Fetch individual pollutants for health-weighted scoring
                hourly: 'european_aqi,pm2_5,pm10,nitrogen_dioxide,ozone,sulphur_dioxide,carbon_monoxide',
                timezone: 'auto'
            });

            const url = `${this.airQualityUrl}?${params.toString()}`;
            console.log('Fetching AQI data from:', url);

            const response = await fetch(url);
            if (!response.ok) {
                console.warn(`AQI API request failed: ${response.status}`);
                return null;
            }

            const data = await response.json();

            // AQI API only provides hourly data, get the most recent (current hour)
            if (data.hourly && data.hourly.european_aqi && data.hourly.european_aqi.length > 0) {
                // The first value in the hourly array is the current hour
                const pollutants = {
                    europeanAQI: data.hourly.european_aqi[0],
                    pm25: data.hourly.pm2_5 ? data.hourly.pm2_5[0] : null,
                    pm10: data.hourly.pm10 ? data.hourly.pm10[0] : null,
                    no2: data.hourly.nitrogen_dioxide ? data.hourly.nitrogen_dioxide[0] : null,
                    o3: data.hourly.ozone ? data.hourly.ozone[0] : null,
                    so2: data.hourly.sulphur_dioxide ? data.hourly.sulphur_dioxide[0] : null,
                    co: data.hourly.carbon_monoxide ? data.hourly.carbon_monoxide[0] : null
                };

                console.log('Pollutant data:', pollutants);
                return pollutants;
            }

            return null;
        } catch (error) {
            console.warn('Error fetching AQI data:', error);
            return null;
        }
    },

    // Fetch current weather and 16-day forecast (CORE DATA - initial load)
    fetchWeatherData: async function (latitude, longitude, includeHourly = false) {
        try {
            // Check cache first - return complete cached object
            if (this.isCacheValid(latitude, longitude) && this.cache.data) {
                console.log('✅ Using cached weather data');
                return this.cache.data;
            }

            console.log('📡 Fetching fresh weather data...');

            // Fetch weather and AQI in parallel (both needed for initial view)
            const [weatherResponse, aqi] = await Promise.all([
                this.fetchWeather(latitude, longitude, includeHourly),
                this.fetchAirQuality(latitude, longitude)
            ]);

            if (!weatherResponse.ok) {
                throw new Error(`Weather API request failed: ${weatherResponse.status}`);
            }

            const data = await weatherResponse.json();

            // Extract current hour UV index from hourly data (if available)
            let currentUV = null;
            if (data.hourly && data.hourly.uv_index && data.hourly.time) {
                const currentTime = new Date(data.current.time);
                const currentHourIndex = data.hourly.time.findIndex(timeStr => {
                    const hourTime = new Date(timeStr);
                    return hourTime.getFullYear() === currentTime.getFullYear() &&
                        hourTime.getMonth() === currentTime.getMonth() &&
                        hourTime.getDate() === currentTime.getDate() &&
                        hourTime.getHours() === currentTime.getHours();
                });

                if (currentHourIndex >= 0 && currentHourIndex < data.hourly.uv_index.length) {
                    currentUV = data.hourly.uv_index[currentHourIndex];
                }
            }

            // Process and cache the complete data object
            const processedData = this.processWeatherData(data, aqi, currentUV);

            // Cache the complete processed object
            this.cache.data = processedData;
            this.cache.airQuality = aqi;
            this.cache.timestamp = Date.now();
            this.cache.location = { lat: latitude, lon: longitude };

            console.log('✅ Weather data cached');

            return processedData;

        } catch (error) {
            console.error('Error fetching weather data:', error);
            throw error;
        }
    },

    // Fetch hourly data separately (ON-DEMAND - when user opens hourly panel)
    fetchHourlyData: async function (latitude, longitude, forecastDays = 4) {
        try {
            // Check if we have cached hourly data
            if (this.cache.hourly && this.isCacheValid(latitude, longitude)) {
                console.log('✅ Using cached hourly data');
                return this.cache.hourly;
            }

            console.log('📡 Fetching hourly forecast data...');

            const params = new URLSearchParams({
                latitude: latitude.toFixed(4),
                longitude: longitude.toFixed(4),
                hourly: 'temperature_2m,weather_code,precipitation,precipitation_probability,wind_speed_10m,relative_humidity_2m,apparent_temperature,uv_index',
                timezone: 'auto',
                forecast_days: forecastDays
            });

            const url = `${this.baseUrl}?${params.toString()}`;
            const response = await fetch(url);

            if (!response.ok) {
                throw new Error(`Hourly API request failed: ${response.status}`);
            }

            const data = await response.json();

            const hourlyData = {
                times: data.hourly.time.map(t => new Date(t)),
                temperatures: data.hourly.temperature_2m,
                weatherCodes: data.hourly.weather_code,
                precipitation: data.hourly.precipitation || [],
                precipitationProbability: data.hourly.precipitation_probability || [],
                windSpeed: data.hourly.wind_speed_10m || [],
                humidity: data.hourly.relative_humidity_2m || [],
                apparentTemperature: data.hourly.apparent_temperature || [],
                uvIndex: data.hourly.uv_index || []
            };

            // Cache hourly data
            this.cache.hourly = hourlyData;

            console.log(`✅ Hourly data cached (${forecastDays} days)`);

            return hourlyData;

        } catch (error) {
            console.error('Error fetching hourly data:', error);
            return null;
        }
    },

    fetchWeather: async function (latitude, longitude, includeHourly = false) {
        const params = new URLSearchParams({
            latitude: latitude.toFixed(4),
            longitude: longitude.toFixed(4),
            current: 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,weather_code,cloud_cover,wind_speed_10m,surface_pressure,visibility',
            // Only include minimal hourly for UV index on initial load
            hourly: includeHourly ? 'temperature_2m,weather_code,precipitation,wind_speed_10m,relative_humidity_2m,apparent_temperature,uv_index' : 'uv_index',
            daily: 'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,relative_humidity_2m_max',
            timezone: 'auto',
            forecast_days: 15
        });

        const url = `${this.baseUrl}?${params.toString()}`;

        return fetch(url);
    },

    // Process raw API data into usable format
    processWeatherData: function (data, pollutantsOrAQI = null, uv = null) {
        // Handle both new pollutant object format and legacy single AQI number
        let pollutants = null;
        let legacyAQI = null;

        if (pollutantsOrAQI !== null && typeof pollutantsOrAQI === 'object') {
            // New format: pollutant object
            pollutants = pollutantsOrAQI;
        } else if (pollutantsOrAQI !== null) {
            // Legacy format: single AQI number
            legacyAQI = pollutantsOrAQI;
        }

        const current = {
            temperature: Math.round(data.current.temperature_2m),
            apparentTemperature: Math.round(data.current.apparent_temperature),
            humidity: data.current.relative_humidity_2m,
            precipitation: data.current.precipitation || 0,
            weatherCode: data.current.weather_code,
            cloudCover: data.current.cloud_cover,
            windSpeed: data.current.wind_speed_10m,
            pressure: data.current.surface_pressure,
            visibility: data.current.visibility,
            // Store both pollutant breakdown and legacy AQI
            pollutants: pollutants,
            aqi: pollutants ? pollutants.europeanAQI : legacyAQI,
            uvIndex: uv,  // UV from hourly data
            timezone: data.timezone,
            time: new Date(data.current.time)
        };

        const forecast = {
            daily: data.daily.time.map((date, index) => ({
                date: new Date(date),
                weatherCode: data.daily.weather_code[index],
                tempMax: Math.round(data.daily.temperature_2m_max[index]),
                tempMin: Math.round(data.daily.temperature_2m_min[index]),
                sunrise: new Date(data.daily.sunrise[index]),
                sunset: new Date(data.daily.sunset[index]),
                precipitation: data.daily.precipitation_sum[index],
                precipitationProbability: data.daily.precipitation_probability_max ? data.daily.precipitation_probability_max[index] : 0,
                windSpeed: data.daily.wind_speed_10m_max ? Math.round(data.daily.wind_speed_10m_max[index]) : 0,
                humidity: data.daily.relative_humidity_2m_max ? Math.round(data.daily.relative_humidity_2m_max[index]) : 0
            })),
            // Only include hourly if it exists in full form (not just UV)
            hourly: data.hourly && data.hourly.temperature_2m ? {
                times: data.hourly.time.map(t => new Date(t)),
                temperatures: data.hourly.temperature_2m,
                weatherCodes: data.hourly.weather_code,
                precipitation: data.hourly.precipitation || [],
                windSpeed: data.hourly.wind_speed_10m || [],
                humidity: data.hourly.relative_humidity_2m || [],
                apparentTemperature: data.hourly.apparent_temperature || [],
                uvIndex: data.hourly.uv_index || []
            } : null
        };
        
        console.log('Daily forecast sample:', forecast.daily.slice(0, 2));

        return {
            location: { timezone: data.timezone || 'UTC' },
            current,
            forecast
        };
    },

    // Calculate moon phase based on date
    getMoonPhase: function (date = new Date()) {
        // Moon phase calculation using astronomical algorithm
        let year = date.getFullYear();
        let month = date.getMonth() + 1;
        const day = date.getDate();

        let c, e, jd, b;

        if (month < 3) {
            year--;
            month += 12;
        }

        ++month;
        c = 365.25 * year;
        e = 30.6 * month;
        jd = c + e + day - 694039.09; // Julian date relative to Jan 1, 2000
        jd /= 29.53058867; // Divide by the Moon cycle
        b = parseInt(jd); // Integer part
        jd -= b; // Decimal part
        b = Math.round(jd * 8); // Scale fraction from 0-8

        if (b >= 8) {
            b = 0; // 0 and 8 are the same phase
        }

        const phases = [
            { name: 'New Moon', icon: '🌑' },
            { name: 'Waxing Crescent', icon: '🌒' },
            { name: 'First Quarter', icon: '🌓' },
            { name: 'Waxing Gibbous', icon: '🌔' },
            { name: 'Full Moon', icon: '🌕' },
            { name: 'Waning Gibbous', icon: '🌖' },
            { name: 'Last Quarter', icon: '🌗' },
            { name: 'Waning Crescent', icon: '🌘' }
        ];

        return phases[b];
    },

    // Get time of day based on current time and sunrise/sunset
    getTimeOfDay: function (currentTime, sunrise, sunset) {
        const hour = currentTime.getHours();
        const sunriseHour = sunrise.getHours();
        const sunsetHour = sunset.getHours();

        // Early morning: 4am - sunrise
        if (hour >= 4 && hour < sunriseHour) {
            return 'early_morning';
        }
        // Morning: sunrise - 11am
        else if (hour >= sunriseHour && hour < 11) {
            return 'morning';
        }
        // Afternoon: 11am - 5pm
        else if (hour >= 11 && hour < 17) {
            return 'afternoon';
        }
        // Evening: 5pm - sunset+1
        else if (hour >= 17 && hour < sunsetHour + 1) {
            return 'evening';
        }
        // Night: sunset+1 - 4am
        else {
            return 'night';
        }
    },

    // Format date/time for display
    formatDateTime: function (date) {
        const options = {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };
        return date.toLocaleDateString('en-US', options);
    },

    // Format day name
    formatDayName: function (date) {
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        if (date.toDateString() === today.toDateString()) {
            return 'Today';
        } else if (date.toDateString() === tomorrow.toDateString()) {
            return 'Tomorrow';
        } else {
            return date.toLocaleDateString('en-US', { weekday: 'short' });
        }
    },

    // Clear cache (useful when changing locations)
    clearCache: function () {
        this.cache.current = null;
        this.cache.forecast = null;
        this.cache.timestamp = null;
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = WeatherAPI;
}
