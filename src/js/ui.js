// UI Controller - Handles all DOM updates and user interactions

const UIController = {
    elements: {},

    // Initialize and cache DOM elements
    init: function () {
        this.elements = {
            // Location and temperature
            locationName: document.getElementById('locationName'),
            localDateTime: document.getElementById('localDateTime'),
            currentTemp: document.getElementById('currentTemp'),
            weatherCondition: document.getElementById('weatherCondition'),
            tempHigh: document.getElementById('tempHigh'),
            tempLow: document.getElementById('tempLow'),

            // Comfort meter
            comfortScore: document.getElementById('comfortScore'),
            comfortLabel: document.getElementById('comfortLabel'),
            comfortExplanation: document.getElementById('comfortExplanation'),
            comfortFeels: document.getElementById('comfortFeels'),
            comfortWind: document.getElementById('comfortWind'),
            comfortRain: document.getElementById('comfortRain'),
            comfortAqi: document.getElementById('comfortAqi'),
            comfortAqiUS: document.getElementById('comfortAqiUS'),
            comfortUV: document.getElementById('comfortUV'),
            meterArc: document.getElementById('meterArc'),
            meterNeedle: document.getElementById('meterNeedle'),

            // Search and recent
            searchBtn: document.getElementById('searchBtn'),
            searchBtnMobile: document.getElementById('searchBtnMobile'),
            locateMeBtn: document.getElementById('locateMeBtn'),
            searchModal: document.getElementById('searchModal'),
            searchInput: document.getElementById('searchInput'),
            searchResults: document.getElementById('searchResults'),
            recentList: document.getElementById('recentList'),

            // Location permission modal
            locationPermissionModal: document.getElementById('locationPermissionModal'),
            allowLocationBtn: document.getElementById('allowLocationBtn'),
            denyLocationBtn: document.getElementById('denyLocationBtn'),

            // Forecast
            forecastDays: document.getElementById('forecastDays')
        };

        this.setupEventListeners();
    },

    // Setup all event listeners
    setupEventListeners: function () {
        // Search button (desktop)
        if (this.elements.searchBtn) {
            this.elements.searchBtn.addEventListener('click', () => this.openSearchModal());
        }

        // Search button (mobile)
        if (this.elements.searchBtnMobile) {
            this.elements.searchBtnMobile.addEventListener('click', () => this.openSearchModal());
        }

        // Locate Me button
        if (this.elements.locateMeBtn) {
            this.elements.locateMeBtn.addEventListener('click', () => this.handleLocateMe());
        }

        // Location permission modal buttons
        if (this.elements.allowLocationBtn) {
            this.elements.allowLocationBtn.addEventListener('click', () => this.requestLocationPermission());
        }

        if (this.elements.denyLocationBtn) {
            this.elements.denyLocationBtn.addEventListener('click', () => this.closeLocationPermissionModal());
        }

        // Close permission modal on click outside
        if (this.elements.locationPermissionModal) {
            this.elements.locationPermissionModal.addEventListener('click', (e) => {
                if (e.target === this.elements.locationPermissionModal) {
                    this.closeLocationPermissionModal();
                }
            });
        }

        // Close search modal on click outside
        if (this.elements.searchModal) {
            this.elements.searchModal.addEventListener('click', (e) => {
                if (e.target === this.elements.searchModal) {
                    this.closeSearchModal();
                }
            });
        }

        // Search input with live autocomplete
        if (this.elements.searchInput) {
            this.elements.searchInput.addEventListener('input', (e) => {
                App.handleSearch(e.target.value);
            });

            this.elements.searchInput.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') {
                    this.closeSearchModal();
                }
            });
        }

        // Hourly panel close button
        const hourlyCloseBtn = document.getElementById('hourlyCloseBtn');
        if (hourlyCloseBtn) {
            hourlyCloseBtn.addEventListener('click', () => this.closeHourlyForecast());
        }
    },

    // Update main weather display (location, temp, condition, date/time)
    updateWeatherDisplay: function (current, city) {
        // Update location name
        const locationEl = document.getElementById('locationName');
        if (locationEl) {
            locationEl.textContent = `${city.name}, ${city.country}`;
        }

        // Start live clock for this timezone
        this.startLiveClock(city.timezone || 'UTC');

        // Update current temperature
        const tempEl = document.getElementById('currentTemp');
        if (tempEl) {
            tempEl.textContent = Math.round(current.temperature);
        }

        // Update weather condition with AI-like description
        const conditionEl = document.getElementById('weatherCondition');
        if (conditionEl) {
            const description = WeatherStates.getDetailedDescription(
                current.weatherCode,
                current.temperature,
                current.windSpeed
            );
            conditionEl.textContent = description;
        }
    },

    // Live clock that updates every second
    liveClockInterval: null,

    startLiveClock: function (timezone) {
        // Clear any existing interval
        if (this.liveClockInterval) {
            clearInterval(this.liveClockInterval);
        }

        const dateTimeEl = document.getElementById('localDateTime');
        if (!dateTimeEl) return;

        const updateClock = () => {
            try {
                const now = new Date();
                const options = {
                    timeZone: timezone,
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit',
                    second: '2-digit',
                    hour12: true
                };
                const formattedDate = now.toLocaleString('en-US', options);
                dateTimeEl.textContent = formattedDate;
            } catch (error) {
                console.warn('Timezone error:', error);
                // Fallback to local time if timezone is invalid
                const now = new Date();
                dateTimeEl.textContent = now.toLocaleString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit',
                    second: '2-digit',
                    hour12: true
                });
            }
        };

        // Update immediately
        updateClock();

        // Update every second
        this.liveClockInterval = setInterval(updateClock, 1000);
    },

    // Update high/low temperatures
    updateTempRange: function (high, low) {
        if (this.elements.tempHigh) {
            this.elements.tempHigh.textContent = `${high}°`;
        }
        if (this.elements.tempLow) {
            this.elements.tempLow.textContent = `${low}°`;
        }
    },

    // Update weather details grid (humidity, pressure, visibility)
    updateWeatherDetails: function (current) {
        // Humidity
        const humidityEl = document.getElementById('humidityValue');
        if (humidityEl && current.humidity !== undefined) {
            humidityEl.textContent = `${Math.round(current.humidity)}%`;
        }

        // Pressure
        const pressureEl = document.getElementById('pressureValue');
        if (pressureEl && current.pressure !== undefined) {
            pressureEl.textContent = `${Math.round(current.pressure)} hPa`;
        }

        // Visibility
        const visibilityEl = document.getElementById('visibilityValue');
        if (visibilityEl && current.visibility !== undefined) {
            const visibilityKm = (current.visibility / 1000).toFixed(1);
            visibilityEl.textContent = `${visibilityKm} km`;
        }
    },

    // Update Sun & Moon section
    updateSunMoonInfo: function (forecast, current) {
        if (!forecast || !forecast.daily || forecast.daily.length === 0) return;

        const today = forecast.daily[0];

        // Sun Information
        if (today.sunrise && today.sunset) {
            // Calculate daylight duration
            const sunrise = today.sunrise;
            const sunset = today.sunset;
            const daylightMs = sunset - sunrise;
            const hours = Math.floor(daylightMs / (1000 * 60 * 60));
            const minutes = Math.floor((daylightMs % (1000 * 60 * 60)) / (1000 * 60));

            const daylightEl = document.getElementById('daylightDuration');
            if (daylightEl) {
                daylightEl.textContent = `${hours} hrs ${minutes} mins`;
            }

            // Daylight duration (mobile)
            const daylightMobileEl = document.getElementById('daylightDurationMobile');
            if (daylightMobileEl) {
                daylightMobileEl.textContent = `${hours} hrs ${minutes} mins`;
            }

            // Sunrise time
            const sunriseEl = document.getElementById('sunriseTime');
            if (sunriseEl) {
                sunriseEl.textContent = sunrise.toLocaleTimeString('en-US', {
                    hour: 'numeric',
                    minute: '2-digit',
                    hour12: true
                });
            }

            // Sunrise time (mobile)
            const sunriseMobileEl = document.getElementById('sunriseTimeMobile');
            if (sunriseMobileEl) {
                sunriseMobileEl.textContent = sunrise.toLocaleTimeString('en-US', {
                    hour: 'numeric',
                    minute: '2-digit',
                    hour12: true
                });
            }

            // Sunset time
            const sunsetEl = document.getElementById('sunsetTime');
            if (sunsetEl) {
                sunsetEl.textContent = sunset.toLocaleTimeString('en-US', {
                    hour: 'numeric',
                    minute: '2-digit',
                    hour12: true
                });
            }

            // Sunset time (mobile)
            const sunsetMobileEl = document.getElementById('sunsetTimeMobile');
            if (sunsetMobileEl) {
                sunsetMobileEl.textContent = sunset.toLocaleTimeString('en-US', {
                    hour: 'numeric',
                    minute: '2-digit',
                    hour12: true
                });
            }
        }

        // Moon Information
        const moonPhase = WeatherAPI.getMoonPhase(current.time);

        const moonIconEl = document.getElementById('moonIcon');
        if (moonIconEl) {
            moonIconEl.textContent = moonPhase.icon;
        }

        const moonLabelEl = document.getElementById('moonLabel');
        if (moonLabelEl) {
            moonLabelEl.textContent = moonPhase.name;
        }

        // Moon phase (mobile)
        const moonPhaseMobileEl = document.getElementById('moonPhaseTextMobile');
        if (moonPhaseMobileEl) {
            moonPhaseMobileEl.textContent = moonPhase.name;
        }

        // Moon icon (mobile)
        const moonIconMobileEl = document.getElementById('moonIconMobile');
        if (moonIconMobileEl) {
            moonIconMobileEl.textContent = moonPhase.icon;
        }

        // Calculate approximate moonrise/moonset using simplified astronomical formulas
        // For a more accurate implementation, you'd use astronomical libraries
        // This provides reasonable estimates based on moon phase
        const moonriseEl = document.getElementById('moonriseTime');
        const moonsetEl = document.getElementById('moonsetTime');

        if (moonriseEl && moonsetEl && today.sunrise && today.sunset) {
            // Simplified: Moonrise/set times shift ~50 minutes per day
            // Full moon rises around sunset, new moon rises around sunrise
            const phaseIndex = [0, 1, 2, 3, 4, 5, 6, 7].indexOf(
                parseInt((today.sunrise.getTime() / (29.53 * 24 * 60 * 60 * 1000)) % 8)
            );

            const sunriseTime = today.sunrise.getTime();
            const sunsetTime = today.sunset.getTime();
            const moonOffset = (phaseIndex / 8) * (sunsetTime - sunriseTime);

            const moonrise = new Date(sunriseTime + moonOffset);
            const moonset = new Date(moonrise.getTime() + (12 * 60 * 60 * 1000)); // ~12 hours later

            moonriseEl.textContent = moonrise.toLocaleTimeString('en-US', {
                hour: 'numeric',
                minute: '2-digit',
                hour12: true
            });

            moonsetEl.textContent = moonset.toLocaleTimeString('en-US', {
                hour: 'numeric',
                minute: '2-digit',
                hour12: true
            });

            // Moonrise/set (mobile)
            const moonriseMobileEl = document.getElementById('moonriseTimeMobile');
            const moonsetMobileEl = document.getElementById('moonsetTimeMobile');
            
            if (moonriseMobileEl) {
                moonriseMobileEl.textContent = moonrise.toLocaleTimeString('en-US', {
                    hour: 'numeric',
                    minute: '2-digit',
                    hour12: true
                });
            }
            
            if (moonsetMobileEl) {
                moonsetMobileEl.textContent = moonset.toLocaleTimeString('en-US', {
                    hour: 'numeric',
                    minute: '2-digit',
                    hour12: true
                });
            }
        }
    },

    // Update comfort meter with outdoor comfort index
    updateComfortMeter: function (comfortData) {
        if (!comfortData) return;

        const { score, label, color, explanation, details, aqiInfo, usAQI, usAqiInfo, uvInfo } = comfortData;

        // Update score display
        if (this.elements.comfortScore) {
            this.elements.comfortScore.textContent = score;
        }

        // Update label
        if (this.elements.comfortLabel) {
            this.elements.comfortLabel.textContent = label;
        }

        // Update explanation
        if (this.elements.comfortExplanation && explanation) {
            this.elements.comfortExplanation.textContent = explanation;
        }

        // Update meter arc
        if (this.elements.meterArc) {
            // Calculate arc fill (0-100 mapped to 220-0 dashoffset)
            const dashOffset = 220 - (score / 100) * 220;
            this.elements.meterArc.style.strokeDashoffset = dashOffset;
            this.elements.meterArc.style.stroke = color;
        }

        // Update needle rotation (-90deg to +90deg for 0-100)
        if (this.elements.meterNeedle) {
            const angle = -90 + (score / 100) * 180;
            this.elements.meterNeedle.style.transform = `rotate(${angle}deg)`;
        }

        // Update details
        if (details) {
            if (this.elements.comfortFeels) {
                this.elements.comfortFeels.textContent = `${details.temperature}°C`;
            }
            if (this.elements.comfortWind) {
                this.elements.comfortWind.textContent = `${details.wind} km/h`;
            }
            if (this.elements.comfortRain) {
                const rainText = details.precipitation === 0 ? 'None' : `${details.precipitation.toFixed(1)} mm`;
                this.elements.comfortRain.textContent = rainText;
            }
            // Update European AQI badge with pollutant info
            if (this.elements.comfortAqi && aqiInfo) {
                const aqiValue = details.aqi !== null && details.aqi !== undefined ? Math.round(details.aqi) : null;
                if (aqiValue !== null) {
                    // Build AQI text with pollutant info
                    let aqiText = `EU: ${aqiValue} - ${aqiInfo.label}`;

                    // Add dominant pollutant if available
                    if (details.healthWeightedAQI && details.healthWeightedAQI.dominantPollutant && details.healthWeightedAQI.dominantPollutant !== 'None') {
                        aqiText += ` (${details.healthWeightedAQI.dominantPollutant})`;
                    }

                    this.elements.comfortAqi.textContent = aqiText;
                    this.elements.comfortAqi.style.backgroundColor = aqiInfo.color + '40'; // 40 = 25% opacity in hex
                    this.elements.comfortAqi.style.color = aqiInfo.color;
                } else {
                    this.elements.comfortAqi.textContent = 'EU: Unknown';
                    this.elements.comfortAqi.style.backgroundColor = 'rgba(255,255,255,0.15)';
                    this.elements.comfortAqi.style.color = '#999';
                }
            }
            // Update US AQI badge
            if (this.elements.comfortAqiUS && usAqiInfo) {
                if (usAQI !== null && usAQI !== undefined) {
                    this.elements.comfortAqiUS.textContent = `US: ${usAQI} - ${usAqiInfo.label}`;
                    this.elements.comfortAqiUS.style.backgroundColor = usAqiInfo.color + '40';
                    this.elements.comfortAqiUS.style.color = usAqiInfo.color;
                } else {
                    this.elements.comfortAqiUS.textContent = 'US: Unknown';
                    this.elements.comfortAqiUS.style.backgroundColor = 'rgba(255,255,255,0.15)';
                    this.elements.comfortAqiUS.style.color = '#999';
                }
            }
            // Update UV badge
            if (this.elements.comfortUV && uvInfo) {
                const uvValue = details.uvIndex !== null && details.uvIndex !== undefined ? details.uvIndex.toFixed(1) : null;
                if (uvValue !== null) {
                    this.elements.comfortUV.textContent = `${uvValue} - ${uvInfo.label}`;
                    this.elements.comfortUV.style.backgroundColor = uvInfo.color + '40'; // 40 = 25% opacity in hex
                    this.elements.comfortUV.style.color = uvInfo.color;
                } else {
                    this.elements.comfortUV.textContent = 'Unknown';
                    this.elements.comfortUV.style.backgroundColor = 'rgba(255,255,255,0.15)';
                    this.elements.comfortUV.style.color = '#999';
                }
            }
        }
    },

    // Update status card
    updateStatus: function (current) {
        const safety = WeatherStates.getSafetyLevel(
            current.weatherCode,
            current.windSpeed,
            current.precipitation
        );

        if (this.elements.statusDot) {
            this.elements.statusDot.className = `status-dot ${safety.level}`;
        }

        if (this.elements.statusText) {
            this.elements.statusText.textContent = safety.text;
        }

        // Update status graph (simple wave pattern)
        if (this.elements.statusPath) {
            const points = this.generateStatusGraphPoints();
            this.elements.statusPath.setAttribute('d', points);
        }
    },

    // Generate SVG path for status graph
    generateStatusGraphPoints: function () {
        const width = 300;
        const height = 80;
        const points = 20;
        let path = `M 0,${height / 2}`;

        for (let i = 1; i <= points; i++) {
            const x = (width / points) * i;
            const y = height / 2 + Math.sin(i * 0.5) * 15 + Math.random() * 10;
            path += ` L ${x},${y}`;
        }

        return path;
    },

    // Update 16-day forecast cards
    updateForecastCards: function (forecastData, hourlyData) {
        if (!this.elements.forecastDays) return;

        // Store hourly data for later use
        this.hourlyData = hourlyData;
        this.forecastData = forecastData;

        this.elements.forecastDays.innerHTML = '';

        forecastData.slice(0, 16).forEach((day, dayIndex) => {
            const card = this.createCompactDayCard(day, dayIndex);
            this.elements.forecastDays.appendChild(card);
        });

        // Hide hourly panel initially
        const hourlyPanel = document.getElementById('hourlyForecastPanel');
        if (hourlyPanel) {
            hourlyPanel.style.display = 'none';
        }
    },

    // Create a compact day card (no embedded hourly data)
    createCompactDayCard: function (day, dayIndex) {
        const card = document.createElement('div');
        card.className = 'day-card fade-in';
        card.dataset.dayIndex = dayIndex;

        const dayName = WeatherAPI.formatDayName(day.date);
        const icon = WeatherStates.getIcon(day.weatherCode);
        const avgTemp = Math.round((day.tempMax + day.tempMin) / 2);
        const weatherDesc = WeatherStates.getDescription(day.weatherCode);

        // Format date
        const dateStr = day.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        
        // Debug: Log precipitation probability
        if (dayIndex < 2) {
            console.log(`Day ${dayIndex} (${dayName}): Rain probability = ${day.precipitationProbability}%`);
        }

        card.innerHTML = `
            <div class="day-card-header">
                <div class="day-name">${dayName}</div>
                <div class="day-date">${dateStr}</div>
                <div class="weather-icon">${icon}</div>
                <div class="day-temp">${avgTemp}°C</div>
                <div class="temp-range-small">
                    <span>↓${day.tempMin}°</span>
                    <span>↑${day.tempMax}°</span>
                </div>
                <div class="weather-description">${weatherDesc}</div>
                
                <div class="quick-stats">
                    <div class="stat-item">
                        <div class="stat-icon">💧</div>
                        <div>${day.humidity || 0}%</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-icon">💨</div>
                        <div>${day.windSpeed || 0}km/h</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-icon">🌧️</div>
                        <div>${(day.precipitation || 0).toFixed(1)}mm</div>
                    </div>
                    <div class="stat-item rain-chance" title="Rain probability">
                        <div class="stat-icon">☔</div>
                        <div>${day.precipitationProbability || 0}%</div>
                    </div>
                </div>
            </div>
        `;

        // Add click handler to show hourly panel
        card.addEventListener('click', () => {
            this.showHourlyForecast(day, dayIndex);

            // Update active state
            document.querySelectorAll('.day-card').forEach(c => c.classList.remove('active'));
            card.classList.add('active');
        });

        return card;
    },

    // Show hourly forecast panel for selected day
    showHourlyForecast: async function (day, dayIndex) {
        const hourlyPanel = document.getElementById('hourlyForecastPanel');
        const hourlyPanelTitle = document.getElementById('hourlyPanelTitle');
        const hourlyPanelContent = document.getElementById('hourlyPanelContent');

        if (!hourlyPanel || !hourlyPanelContent) return;

        // Update title
        const dayName = WeatherAPI.formatDayName(day.date);
        const dateStr = day.date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
        hourlyPanelTitle.textContent = `${dayName} - ${dateStr}`;

        // Show loading state
        hourlyPanelContent.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 2rem; opacity: 0.7;">
                <div style="font-size: 2rem; margin-bottom: 1rem;">⏳</div>
                <div>Loading hourly forecast...</div>
            </div>
        `;

        // Show panel with animation
        hourlyPanel.style.display = 'block';
        setTimeout(() => {
            hourlyPanel.classList.add('visible');
        }, 10);


        // ============================================================================
        // Hourly Data preloads Days 0-6 only, fetch more on-demand
        // ============================================================================



        // Fetch hourly data if not available
        if (!this.hourlyData) {
            console.log('📡 Fetching hourly data on-demand...');
            const currentCity = window.App?.currentCity;
            if (currentCity) {
                // Fetch 7 days by default (today + next 6 days)
                this.hourlyData = await WeatherAPI.fetchHourlyData(currentCity.lat, currentCity.lon, 7);
            }
        }

        // Get hourly data for this day
        const dayHourly = this.getHourlyDataForDay(day.date, this.hourlyData);

        if (dayHourly.length === 0) {
            // Check if this day is beyond our current hourly data range
            const daysDiff = Math.floor((day.date - new Date()) / (1000 * 60 * 60 * 24));
            const canLoadMore = daysDiff >= 0 && daysDiff < 15; // Within forecast range

            hourlyPanelContent.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 2rem; opacity: 0.7;">
                    <div style="font-size: 2rem; margin-bottom: 1rem;">😔</div>
                    <div>No hourly data available for this day</div>
                    ${canLoadMore ? `
                        <button id="loadMoreHourlyBtn" style="margin-top: 1rem; padding: 0.5rem 1rem; background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.3); border-radius: 8px; color: white; cursor: pointer; font-size: 0.9rem;">
                            ↻
                        </button>
                    ` : ''}
                </div>
            `;

            // Add event listener for load more button
            if (canLoadMore) {
                const loadMoreBtn = document.getElementById('loadMoreHourlyBtn');
                if (loadMoreBtn) {
                    loadMoreBtn.addEventListener('click', async () => {
                        await this.loadMoreHourlyData(day, dayIndex);
                    });
                }
            }
            return;
        }

        // Generate hourly items HTML
        const hourlyHTML = dayHourly.map(hour => `
            <div class="hourly-item">
                <div class="hourly-time">${hour.time}</div>
                <div class="hourly-icon">${hour.icon}</div>
                <div class="hourly-temp">${hour.temp}°C</div>
                <div class="hourly-stats">
                    <div class="hourly-stat-item">
                        <div class="stat-icon">💧</div>
                        <div>${hour.humidity}%</div>
                    </div>
                    <div class="hourly-stat-item">
                        <div class="stat-icon">💨</div>
                        <div>${hour.wind}km/h</div>
                    </div>
                    <div class="hourly-stat-item">
                        <div class="stat-icon">🌧️</div>
                        <div>${hour.precipitation}mm</div>
                    </div>
                    <div class="hourly-stat-item rain-chance" title="Rain probability">
                        <div class="stat-icon">☔</div>
                        <div>${hour.precipitationProbability}%</div>
                    </div>
                </div>
            </div>
        `).join('');

        hourlyPanelContent.innerHTML = hourlyHTML;

        // Scroll to hourly panel smoothly
        setTimeout(() => {
            hourlyPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 300);
    },

    // Load more hourly data when user requests it
    loadMoreHourlyData: async function (day, dayIndex) {
        const hourlyPanelContent = document.getElementById('hourlyPanelContent');
        if (!hourlyPanelContent) return;

        // Show loading state
        hourlyPanelContent.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 2rem; opacity: 0.7;">
                <div style="font-size: 2rem; margin-bottom: 1rem;">⏳</div>
                <div>Loading more hourly data...</div>
            </div>
        `;

        const currentCity = window.App?.currentCity;
        if (currentCity) {
            // Calculate how many days we need to cover
            const targetDayIndex = Math.floor((day.date - new Date()) / (1000 * 60 * 60 * 24));
            const daysNeeded = Math.min(Math.max(targetDayIndex + 2, 7), 15); // Load up to 15 days max

            console.log(`📡 Loading ${daysNeeded} days of hourly data...`);

            // Force refresh hourly data with more days
            this.hourlyData = await WeatherAPI.fetchHourlyData(currentCity.lat, currentCity.lon, daysNeeded);

            // Re-show the hourly forecast for this day
            await this.showHourlyForecast(day, dayIndex);
        }
    },

    // Close hourly forecast panel
    closeHourlyForecast: function () {
        const hourlyPanel = document.getElementById('hourlyForecastPanel');
        if (!hourlyPanel) return;

        hourlyPanel.classList.remove('visible');
        setTimeout(() => {
            hourlyPanel.style.display = 'none';
        }, 300);

        // Remove active state from all cards
        document.querySelectorAll('.day-card').forEach(c => c.classList.remove('active'));
    },

    // Extract hourly data for a specific day
    getHourlyDataForDay: function (targetDate, hourlyData) {
        if (!hourlyData || !hourlyData.times) return [];

        const dayStart = new Date(targetDate);
        dayStart.setHours(0, 0, 0, 0);
        const dayEnd = new Date(targetDate);
        dayEnd.setHours(23, 59, 59, 999);

        // Find sunrise and sunset for this day from forecast data
        let sunrise = null;
        let sunset = null;
        if (this.forecastData) {
            const matchingDay = this.forecastData.find(d =>
                d.date.toDateString() === targetDate.toDateString()
            );
            if (matchingDay) {
                sunrise = matchingDay.sunrise;
                sunset = matchingDay.sunset;
            }
        }

        const hourlyForDay = [];

        for (let i = 0; i < hourlyData.times.length; i++) {
            const hourTime = hourlyData.times[i];

            if (hourTime >= dayStart && hourTime <= dayEnd) {
                // Check if this hour is nighttime
                const isNight = WeatherStates.isNightTime(hourTime, sunrise, sunset);

                const hour = {
                    time: hourTime.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true }),
                    temp: Math.round(hourlyData.temperatures[i]),
                    icon: WeatherStates.getIcon(hourlyData.weatherCodes[i], isNight),
                    condition: WeatherStates.getDescription(hourlyData.weatherCodes[i]),
                    humidity: Math.round(hourlyData.humidity[i] || 0),
                    wind: Math.round(hourlyData.windSpeed[i] || 0),
                    precipitation: (hourlyData.precipitation[i] || 0).toFixed(1),
                    precipitationProbability: Math.round(hourlyData.precipitationProbability[i] || 0)
                };
                hourlyForDay.push(hour);
            }
        }

        return hourlyForDay;
    },

    // Update recent searches
    updateRecentSearches: function () {
        if (!this.elements.recentList) return;

        const recent = RecentSearches.get();

        this.elements.recentList.innerHTML = '';

        if (recent.length === 0) {
            this.elements.recentList.innerHTML = `
                <div style="text-align: center; opacity: 0.5; padding: 1rem;">
                    No recent searches
                </div>
            `;
            return;
        }

        recent.forEach((city) => {
            const card = document.createElement('div');
            card.className = 'recent-card';

            card.innerHTML = `
                <div class="city-name">${city.name}</div>
                <div class="weather-info">${city.display || `${city.name}, ${city.country}`}</div>
            `;

            // Fixed click handler - use App.handleRecentClick
            card.addEventListener('click', () => {
                if (window.App && window.App.handleRecentClick) {
                    window.App.handleRecentClick(city);
                }
            });

            this.elements.recentList.appendChild(card);
        });
    },

    // Open search modal
    openSearchModal: function () {
        if (this.elements.searchModal) {
            this.elements.searchModal.classList.add('active');
            if (this.elements.searchInput) {
                this.elements.searchInput.focus();
            }
        }
    },

    // Close search modal
    closeSearchModal: function () {
        if (this.elements.searchModal) {
            this.elements.searchModal.classList.remove('active');
            if (this.elements.searchInput) {
                this.elements.searchInput.value = '';
            }
            if (this.elements.searchResults) {
                this.elements.searchResults.innerHTML = '';
            }
        }
    },

    // Handle Locate Me button click
    handleLocateMe: async function () {
        const btn = this.elements.locateMeBtn;
        if (!btn) return;

        // Check if geolocation is supported
        if (!navigator.geolocation) {
            if (this.elements.searchResults) {
                this.elements.searchResults.innerHTML = `
                    <div class="search-error">
                        Geolocation is not supported by your browser.
                    </div>
                `;
            }
            return;
        }

        // Check if permission was already denied
        if (navigator.permissions) {
            try {
                const permissionStatus = await navigator.permissions.query({ name: 'geolocation' });
                
                if (permissionStatus.state === 'denied') {
                    // Show permission modal
                    this.showLocationPermissionModal();
                    return;
                }
            } catch (error) {
                // permissions API not supported, continue with normal flow
            }
        }

        // Show loading state
        const originalContent = btn.innerHTML;
        btn.disabled = true;
        btn.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="animation: spin 1s linear infinite;">
                <circle cx="12" cy="12" r="10" />
            </svg>
            <span>Locating...</span>
        `;

        try {
            // Get user location
            const location = await GeolocationService.getUserLocation();
            
            if (location) {
                // Close modal
                this.closeSearchModal();
                
                // Load weather for this location using the correct App method
                await App.loadWeatherForCoordinates(location.lat, location.lon);
            } else {
                // Show permission modal instead of error
                btn.disabled = false;
                btn.innerHTML = originalContent;
                this.showLocationPermissionModal();
            }
        } catch (error) {
            console.error('Location error:', error);
            btn.disabled = false;
            btn.innerHTML = originalContent;
            this.showLocationPermissionModal();
        }
    },

    // Show location permission modal
    showLocationPermissionModal: function () {
        if (this.elements.locationPermissionModal) {
            this.elements.locationPermissionModal.classList.add('active');
        }
    },

    // Close location permission modal
    closeLocationPermissionModal: function () {
        if (this.elements.locationPermissionModal) {
            this.elements.locationPermissionModal.classList.remove('active');
        }
    },

    // Request location permission
    requestLocationPermission: async function () {
        const btn = this.elements.allowLocationBtn;
        if (!btn) return;

        // Show loading state
        const originalContent = btn.innerHTML;
        btn.disabled = true;
        btn.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="animation: spin 1s linear infinite;">
                <circle cx="12" cy="12" r="10" />
            </svg>
            <span>Requesting...</span>
        `;

        try {
            // Try to get location (this will trigger the browser's permission prompt)
            const location = await GeolocationService.getUserLocation();
            
            if (location) {
                // Close both modals
                this.closeLocationPermissionModal();
                this.closeSearchModal();
                
                // Load weather
                await App.loadWeatherForCoordinates(location.lat, location.lon);
            } else {
                // Permission denied or blocked, show instructions
                btn.disabled = false;
                btn.innerHTML = originalContent;
                
                this.showLocationInstructions();
            }
        } catch (error) {
            console.error('Permission request error:', error);
            btn.disabled = false;
            btn.innerHTML = originalContent;
            this.showLocationInstructions();
        }
    },

    // Show browser-specific instructions for enabling location
    showLocationInstructions: function () {
        const description = document.querySelector('.permission-description');
        if (!description) return;

        // Detect browser
        const isChrome = /Chrome/.test(navigator.userAgent) && /Google Inc/.test(navigator.vendor);
        const isFirefox = /Firefox/.test(navigator.userAgent);
        const isSafari = /Safari/.test(navigator.userAgent) && /Apple Computer/.test(navigator.vendor);
        const isEdge = /Edg/.test(navigator.userAgent);

        let instructions = '';
        
        if (isChrome || isEdge) {
            instructions = `
                <strong style="color: var(--color-danger);">Location access is blocked.</strong><br><br>
                <div style="text-align: left; margin: 1rem 0;">
                    <strong>To enable location:</strong><br>
                    1. Click the 🔒 lock icon in the address bar<br>
                    2. Find "Location" and set it to "Allow"<br>
                    3. Refresh the page and try again
                </div>
                Or you can search for your city manually below.
            `;
        } else if (isFirefox) {
            instructions = `
                <strong style="color: var(--color-danger);">Location access is blocked.</strong><br><br>
                <div style="text-align: left; margin: 1rem 0;">
                    <strong>To enable location:</strong><br>
                    1. Click the 🔒 icon in the address bar<br>
                    2. Click "X" next to "Blocked Temporarily"<br>
                    3. Refresh and try again
                </div>
                Or you can search for your city manually below.
            `;
        } else if (isSafari) {
            instructions = `
                <strong style="color: var(--color-danger);">Location access is blocked.</strong><br><br>
                <div style="text-align: left; margin: 1rem 0;">
                    <strong>To enable location:</strong><br>
                    1. Go to Safari → Settings → Websites<br>
                    2. Click "Location"<br>
                    3. Set this website to "Allow"<br>
                    4. Refresh and try again
                </div>
                Or you can search for your city manually below.
            `;
        } else {
            instructions = `
                <strong style="color: var(--color-danger);">Location access is blocked.</strong><br><br>
                <div style="text-align: left; margin: 1rem 0;">
                    <strong>To enable location:</strong><br>
                    1. Click the icon in your address bar<br>
                    2. Enable location permissions<br>
                    3. Refresh the page and try again
                </div>
                Or you can search for your city manually below.
            `;
        }

        description.innerHTML = instructions;
    },

    // Handle search input
    // Show search loading state
    showSearchLoading: function () {
        if (!this.elements.searchResults) return;
        this.elements.searchResults.innerHTML = `
                < div class="search-loading" >
                <div class="loading-spinner"></div>
                <div>Searching locations...</div>
            </div >
    `;
    },

    // Show search error
    showSearchError: function () {
        if (!this.elements.searchResults) return;
        this.elements.searchResults.innerHTML = `
    < div class="search-error" >
                <div>❌ Search failed</div>
                <div style="font-size: 0.85rem; opacity: 0.7; margin-top: 0.5rem;">Please try again</div>
            </div >
    `;
    },

    // Clear search results
    clearSearchResults: function () {
        if (!this.elements.searchResults) return;
        this.elements.searchResults.innerHTML = '';
    },

    // Update search results with geocoding data
    updateSearchResults: function (locations) {
        if (!this.elements.searchResults) return;

        this.elements.searchResults.innerHTML = '';

        if (!locations || locations.length === 0) {
            this.elements.searchResults.innerHTML = `
    < div class="no-results" >
                    <div style="font-size: 2rem; margin-bottom: 0.5rem;">🔍</div>
                    <div>No locations found</div>
                    <div style="font-size: 0.85rem; opacity: 0.7; margin-top: 0.5rem;">Try a different search term</div>
                </div >
    `;
            return;
        }

        locations.forEach(location => {
            const item = document.createElement('div');
            item.className = 'search-result-item';

            const locationName = document.createElement('div');
            locationName.className = 'location-name';
            locationName.textContent = location.name;

            const locationMeta = document.createElement('div');
            locationMeta.className = 'location-meta';
            const metaParts = [];
            if (location.admin1) metaParts.push(location.admin1);
            if (location.country) metaParts.push(location.country);
            if (location.population) metaParts.push(`Pop: ${(location.population / 1000).toFixed(0)} k`);
            locationMeta.textContent = metaParts.join(' • ');

            item.appendChild(locationName);
            item.appendChild(locationMeta);
            item.onclick = () => App.selectLocation(location);

            this.elements.searchResults.appendChild(item);
        });
    },

    // Show loading state
    showLoading: function () {
        if (this.elements.currentTemp) {
            this.elements.currentTemp.innerHTML = '<div class="loading-spinner"></div>';
        }
    },

    // Show error message
    showError: function (message) {
        if (this.elements.weatherCondition) {
            this.elements.weatherCondition.textContent = `Error: ${message} `;
        }
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UIController;
}
