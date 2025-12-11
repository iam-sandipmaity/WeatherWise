// Dynamic Outdoor Comfort Index Calculator
// Real-world focused scoring with interconnected parameter weighting
// With AQI share dominance + pollutant-aware health weighting

const ComfortIndex = {

    // ============================================================================
    // DERIVED METRICS - Heat Index & Wind Chill
    // ============================================================================

    /**
     * Calculate Heat Index (feels-like temperature in hot, humid conditions)
     * Based on NOAA formula
     */
    calculateHeatIndex: function (temp, humidity) {
        if (temp < 27) return temp; // Heat index only relevant in hot weather

        const T = temp;
        const RH = humidity;

        // Simplified heat index formula
        let HI = -8.78469475556 +
            1.61139411 * T +
            2.33854883889 * RH +
            -0.14611605 * T * RH +
            -0.012308094 * T * T +
            -0.0164248277778 * RH * RH +
            0.002211732 * T * T * RH +
            0.00072546 * T * RH * RH +
            -0.000003582 * T * T * RH * RH;

        return Math.max(T, HI);
    },

    /**
     * Calculate Wind Chill (feels-like temperature in cold, windy conditions)
     * Based on NOAA formula
     */
    calculateWindChill: function (temp, windKmh) {
        if (temp > 10 || windKmh < 4.8) return temp; // Wind chill only relevant in cold + wind

        const windMph = windKmh * 0.621371; // Convert to mph for formula
        const tempF = (temp * 9 / 5) + 32; // Convert to Fahrenheit

        const windChill = 35.74 + (0.6215 * tempF) - (35.75 * Math.pow(windMph, 0.16)) +
            (0.4275 * tempF * Math.pow(windMph, 0.16));

        const windChillC = (windChill - 32) * 5 / 9; // Convert back to Celsius
        return Math.min(temp, windChillC);
    },

    // ============================================================================
    // SEVERITY DETECTION
    // ============================================================================

    /**
     * Get temperature severity multiplier based on effective temperature
     */
    getTemperatureSeverity: function (effectiveTemp) {
        if (effectiveTemp < 0) return { multiplier: 2.0, level: 'Extreme Cold' };
        if (effectiveTemp < 5) return { multiplier: 1.7, level: 'Very Cold' };
        if (effectiveTemp < 10) return { multiplier: 1.3, level: 'Cold' };
        if (effectiveTemp < 18) return { multiplier: 1.1, level: 'Cool' };
        if (effectiveTemp <= 26) return { multiplier: 1.0, level: 'Ideal' };
        if (effectiveTemp <= 30) return { multiplier: 1.2, level: 'Warm' };
        if (effectiveTemp <= 35) return { multiplier: 1.6, level: 'Hot' };
        return { multiplier: 2.2, level: 'Extreme Heat' };
    },

    /**
     * Get humidity severity (context-dependent on temperature)
     */
    getHumiditySeverity: function (effectiveTemp, humidity) {
        if (effectiveTemp < 20) {
            return { multiplier: 0.7, impact: 'Low' }; // Humidity less relevant in cool weather
        }

        if (effectiveTemp > 28) {
            // Humidity critical in hot weather
            if (humidity >= 80) return { multiplier: 2.5, impact: 'Extreme' };
            if (humidity >= 70) return { multiplier: 2.0, impact: 'High' };
            if (humidity >= 60) return { multiplier: 1.5, impact: 'Moderate' };
        }

        return { multiplier: 1.0, impact: 'Normal' };
    },

    /**
     * Get wind severity (context-dependent on temperature)
     */
    getWindSeverity: function (temp, windKmh) {
        // Very strong wind is uncomfortable regardless
        if (windKmh > 50) return { multiplier: 1.8, impact: 'Dangerous' };
        if (windKmh > 40) return { multiplier: 1.5, impact: 'Very Windy' };

        // Wind chill scenario (cold + wind)
        if (temp < 10 && windKmh > 15) {
            return { multiplier: 1.8, impact: 'Wind Chill' };
        }

        // Cooling breeze in heat (let high wind score show through)
        if (temp > 30 && windKmh >= 10 && windKmh <= 25) {
            return { multiplier: 1.0, impact: 'Cooling Breeze' };
        }

        return { multiplier: 1.0, impact: 'Normal' };
    },

    /**
     * Get precipitation severity
     */
    getPrecipitationSeverity: function (precipMm, weatherCode) {
        // Check for snow/freezing conditions
        const snowCodes = [71, 73, 75, 77, 85, 86];
        const isSnow = snowCodes.includes(weatherCode);

        if (isSnow) return { multiplier: 2.5, level: 'Snow/Ice' };

        if (precipMm < 0.1) return { multiplier: 1.0, level: 'Dry' };
        if (precipMm < 2.5) return { multiplier: 1.4, level: 'Light Rain' };
        if (precipMm < 10) return { multiplier: 2.0, level: 'Moderate Rain' };
        return { multiplier: 3.0, level: 'Heavy Rain' };
    },

    /**
     * Get AQI severity with weather interdependence
     * (Used for context + normal mode, not for AQIShare itself)
     * Assumes European-like AQI scale (0–100 typical)
     */
    getAQISeverity: function (aqi, windKmh, precipMm) {
        if (aqi == null || aqi < 60) {
            return { multiplier: 1.0, adjustment: 'Normal' };
        }

        // High AQI scenarios
        let multiplier = 1.0;
        let adjustment = 'High AQI';

        // Stagnant air makes pollution worse
        if (windKmh < 5 && precipMm < 0.1) {
            multiplier = 1.8;
            adjustment = 'Stagnant Air';
        }
        // Rain helps clear pollution
        else if (precipMm > 1) {
            multiplier = 0.6;
            adjustment = 'Rain Washout';
        }
        // Strong wind helps disperse
        else if (windKmh > 20) {
            multiplier = 0.7;
            adjustment = 'Wind Dispersal';
        }

        return { multiplier, adjustment };
    },

    /**
     * Get UV severity with context awareness
     */
    getUVSeverity: function (uvIndex, cloudCover = 0, hour = 12) {
        if (uvIndex == null || uvIndex < 3) {
            return { multiplier: 0.5, context: 'Low UV' };
        }

        // High UV during midday with clear sky
        const isMidDay = hour >= 10 && hour <= 16;
        const isClearSky = cloudCover < 40;

        if (uvIndex >= 6 && isMidDay && isClearSky) {
            return { multiplier: 2.0, context: 'Peak Sun Exposure' };
        }

        // Early morning/evening or cloudy
        if (!isMidDay || cloudCover > 60) {
            return { multiplier: 0.5, context: 'Reduced UV' };
        }

        return { multiplier: 1.0, context: 'Moderate UV' };
    },

    // ============================================================================
    // POLLUTANT-SPECIFIC SCORING (WHO/EPA-ish Thresholds)
    // ============================================================================

    scorePM25: function (pm25) {
        if (pm25 == null) return null;
        if (pm25 <= 12) return 100;
        if (pm25 <= 25) return 80;
        if (pm25 <= 35) return 55;
        if (pm25 <= 50) return 30;
        if (pm25 <= 75) return 15;
        if (pm25 <= 150) return 8;
        return 2;
    },

    scorePM10: function (pm10) {
        if (pm10 == null) return null;
        if (pm10 <= 25) return 100;
        if (pm10 <= 50) return 75;
        if (pm10 <= 90) return 50;
        if (pm10 <= 180) return 25;
        return 10;
    },

    scoreNO2: function (no2) {
        if (no2 == null) return null;
        if (no2 <= 20) return 100;
        if (no2 <= 40) return 80;
        if (no2 <= 70) return 55;
        if (no2 <= 100) return 30;
        if (no2 <= 150) return 15;
        return 5;
    },

    scoreO3: function (o3) {
        if (o3 == null) return null;
        if (o3 <= 50) return 100;
        if (o3 <= 70) return 75;
        if (o3 <= 85) return 50;
        if (o3 <= 105) return 25;
        if (o3 <= 200) return 10;
        return 3;
    },

    scoreSO2: function (so2) {
        if (so2 == null) return null;
        if (so2 <= 20) return 100;
        if (so2 <= 50) return 75;
        if (so2 <= 100) return 50;
        if (so2 <= 200) return 25;
        return 10;
    },

    scoreCO: function (co) {
        if (co == null) return null;
        if (co <= 2000) return 100;
        if (co <= 5000) return 80;
        if (co <= 10000) return 50;
        if (co <= 15000) return 25;
        return 10;
    },

    // ============================================================================
    // US EPA AQI CALCULATION
    // ============================================================================

    /**
     * EPA AQI breakpoints for all pollutants
     */
    US_AQI_BREAKPOINTS: {
        pm25: [
            { cpLow: 0.0, cpHigh: 12.0, ihLow: 0, ihHigh: 50 },
            { cpLow: 12.1, cpHigh: 35.4, ihLow: 51, ihHigh: 100 },
            { cpLow: 35.5, cpHigh: 55.4, ihLow: 101, ihHigh: 150 },
            { cpLow: 55.5, cpHigh: 150.4, ihLow: 151, ihHigh: 200 },
            { cpLow: 150.5, cpHigh: 250.4, ihLow: 201, ihHigh: 300 },
            { cpLow: 250.5, cpHigh: 350.4, ihLow: 301, ihHigh: 400 },
            { cpLow: 350.5, cpHigh: 500.4, ihLow: 401, ihHigh: 500 }
        ],
        pm10: [
            { cpLow: 0, cpHigh: 54, ihLow: 0, ihHigh: 50 },
            { cpLow: 55, cpHigh: 154, ihLow: 51, ihHigh: 100 },
            { cpLow: 155, cpHigh: 254, ihLow: 101, ihHigh: 150 },
            { cpLow: 255, cpHigh: 354, ihLow: 151, ihHigh: 200 },
            { cpLow: 355, cpHigh: 424, ihLow: 201, ihHigh: 300 },
            { cpLow: 425, cpHigh: 504, ihLow: 301, ihHigh: 400 },
            { cpLow: 505, cpHigh: 604, ihLow: 401, ihHigh: 500 }
        ],
        o3: [ // 8-hour O3 (ppb), convert µg/m3 to ppb = µg/m3 * 0.5 approx
            { cpLow: 0, cpHigh: 54, ihLow: 0, ihHigh: 50 },
            { cpLow: 55, cpHigh: 70, ihLow: 51, ihHigh: 100 },
            { cpLow: 71, cpHigh: 85, ihLow: 101, ihHigh: 150 },
            { cpLow: 86, cpHigh: 105, ihLow: 151, ihHigh: 200 },
            { cpLow: 106, cpHigh: 200, ihLow: 201, ihHigh: 300 }
        ],
        no2: [
            { cpLow: 0, cpHigh: 53, ihLow: 0, ihHigh: 50 },
            { cpLow: 54, cpHigh: 100, ihLow: 51, ihHigh: 100 },
            { cpLow: 101, cpHigh: 360, ihLow: 101, ihHigh: 150 },
            { cpLow: 361, cpHigh: 649, ihLow: 151, ihHigh: 200 },
            { cpLow: 650, cpHigh: 1249, ihLow: 201, ihHigh: 300 },
            { cpLow: 1250, cpHigh: 1649, ihLow: 301, ihHigh: 400 },
            { cpLow: 1650, cpHigh: 2049, ihLow: 401, ihHigh: 500 }
        ],
        co: [ // 8-hour CO (ppm)
            { cpLow: 0.0, cpHigh: 4.4, ihLow: 0, ihHigh: 50 },
            { cpLow: 4.5, cpHigh: 9.4, ihLow: 51, ihHigh: 100 },
            { cpLow: 9.5, cpHigh: 12.4, ihLow: 101, ihHigh: 150 },
            { cpLow: 12.5, cpHigh: 15.4, ihLow: 151, ihHigh: 200 },
            { cpLow: 15.5, cpHigh: 30.4, ihLow: 201, ihHigh: 300 },
            { cpLow: 30.5, cpHigh: 40.4, ihLow: 301, ihHigh: 400 },
            { cpLow: 40.5, cpHigh: 50.4, ihLow: 401, ihHigh: 500 }
        ],
        so2: [ // 1-hour SO2 (ppb)
            { cpLow: 0, cpHigh: 35, ihLow: 0, ihHigh: 50 },
            { cpLow: 36, cpHigh: 75, ihLow: 51, ihHigh: 100 },
            { cpLow: 76, cpHigh: 185, ihLow: 101, ihHigh: 150 },
            { cpLow: 186, cpHigh: 304, ihLow: 151, ihHigh: 200 },
            { cpLow: 305, cpHigh: 604, ihLow: 201, ihHigh: 300 },
            { cpLow: 605, cpHigh: 804, ihLow: 301, ihHigh: 400 },
            { cpLow: 805, cpHigh: 1004, ihLow: 401, ihHigh: 500 }
        ]
    },

    /**
     * Calculate AQI for a single pollutant using EPA formula
     */
    calculatePollutantAQI: function (concentration, breakpoints) {
        for (const bp of breakpoints) {
            if (concentration >= bp.cpLow && concentration <= bp.cpHigh) {
                return ((bp.ihHigh - bp.ihLow) / (bp.cpHigh - bp.cpLow)) *
                    (concentration - bp.cpLow) + bp.ihLow;
            }
        }
        return null;
    },

    /**
     * Calculate US EPA AQI from pollutant data
     * Returns the maximum AQI value across all pollutants
     */
    calculateUSAQI: function (pollutants) {
        if (!pollutants) return null;

        const aqiValues = [];

        // PM2.5
        if (pollutants.pm25 != null) {
            aqiValues.push(this.calculatePollutantAQI(pollutants.pm25, this.US_AQI_BREAKPOINTS.pm25));
        }

        // PM10
        if (pollutants.pm10 != null) {
            aqiValues.push(this.calculatePollutantAQI(pollutants.pm10, this.US_AQI_BREAKPOINTS.pm10));
        }

        // O3 (convert µg/m³ to ppb)
        if (pollutants.o3 != null) {
            const o3_ppb = pollutants.o3 * 0.5;
            aqiValues.push(this.calculatePollutantAQI(o3_ppb, this.US_AQI_BREAKPOINTS.o3));
        }

        // NO2
        if (pollutants.no2 != null) {
            aqiValues.push(this.calculatePollutantAQI(pollutants.no2, this.US_AQI_BREAKPOINTS.no2));
        }

        // CO (convert µg/m³ to ppm)
        if (pollutants.co != null) {
            const co_ppm = pollutants.co / 1145;
            aqiValues.push(this.calculatePollutantAQI(co_ppm, this.US_AQI_BREAKPOINTS.co));
        }

        // SO2
        if (pollutants.so2 != null) {
            aqiValues.push(this.calculatePollutantAQI(pollutants.so2, this.US_AQI_BREAKPOINTS.so2));
        }

        const valid = aqiValues.filter(v => v !== null);
        return valid.length > 0 ? Math.round(Math.max(...valid)) : null;
    },

    /**
     * Get US AQI category information
     */
    getUSAqiInfo: function (aqi) {
        if (aqi == null) return { label: 'Unknown', color: '#999' };
        if (aqi <= 50) return { label: 'Good', color: '#00e400' };
        if (aqi <= 100) return { label: 'Moderate', color: '#ffff00' };
        if (aqi <= 150) return { label: 'Unhealthy (Sensitive)', color: '#ff7e00' };
        if (aqi <= 200) return { label: 'Unhealthy', color: '#ff0000' };
        if (aqi <= 300) return { label: 'Very Unhealthy', color: '#8f3f97' };
        return { label: 'Hazardous', color: '#7e0023' };
    },

    /**
     * Calculate health-weighted pollutant comfort score (0–100)
     * Returns the worst (lowest) comfort score, adjusted by toxicity weights.
     */
    calculateHealthWeightedAQI: function (pollutants) {
        if (!pollutants) return null;

        // Toxicity weights (most harmful = 1.0)
        const toxicityWeights = {
            pm25: 1.0,
            o3: 0.9,
            no2: 0.8,
            pm10: 0.5,
            so2: 0.4,
            co: 0.3
        };

        const scores = {
            pm25: this.scorePM25(pollutants.pm25),
            pm10: this.scorePM10(pollutants.pm10),
            no2: this.scoreNO2(pollutants.no2),
            o3: this.scoreO3(pollutants.o3),
            so2: this.scoreSO2(pollutants.so2),
            co: this.scoreCO(pollutants.co)
        };

        let bestWeighted = Infinity;
        let bestScore = 100;
        let dominantPollutant = 'None';

        for (const [pollutant, score] of Object.entries(scores)) {
            if (score !== null) {
                const toxicity = toxicityWeights[pollutant] ?? 1.0;
                const weighted = score / toxicity; // lower = worse
                if (weighted < bestWeighted) {
                    bestWeighted = weighted;
                    bestScore = score;
                    dominantPollutant = pollutant.toUpperCase();
                }
            }
        }

        return {
            score: Math.round(bestScore), // 0–100 comfort from pollutants
            dominantPollutant,
            pollutantScores: scores
        };
    },

    /**
     * Get AQI reserved share based on AQI value (0–500-ish)
     * Only applies when AQI >= 60
     */
    getAQIShare: function (aqiValue, wind, precip) {
        if (aqiValue == null || aqiValue < 60) {
            return null;  // Normal weighting mode when AQI is good/moderate
        }

        let aqiShare;
        if (aqiValue >= 300) aqiShare = 0.95;
        else if (aqiValue >= 200) aqiShare = 0.90;
        else if (aqiValue >= 150) aqiShare = 0.80;
        else if (aqiValue >= 100) aqiShare = 0.70;
        else if (aqiValue >= 90) aqiShare = 0.60;
        else if (aqiValue >= 80) aqiShare = 0.50;
        else if (aqiValue >= 70) aqiShare = 0.40;
        else aqiShare = 0.30;  // 60-70 range

        // Weather interdependence tweaks
        if (wind < 5 && precip < 0.1) {
            // Stagnant air
            aqiShare *= 1.1;
        } else if (wind > 20) {
            // Wind dispersal
            aqiShare *= 0.90;
        } else if (precip > 1) {
            // Rain washout
            aqiShare *= 0.85;
        }

        // Clamp
        return Math.min(Math.max(aqiShare, 0.15), 0.95);
    },

    // ============================================================================
    // PARAMETER SCORING (0-100 comfort scale)
    // ============================================================================

    scoreTemperature: function (effectiveTemp) {
        if (effectiveTemp >= 20 && effectiveTemp <= 24) return 100;
        if (effectiveTemp >= 18 && effectiveTemp <= 26) return 95;
        if (effectiveTemp >= 15 && effectiveTemp <= 28) return 80;
        if (effectiveTemp >= 10 && effectiveTemp <= 30) return 60;
        if (effectiveTemp >= 5 && effectiveTemp <= 32) return 35;
        if (effectiveTemp >= 0 && effectiveTemp <= 35) return 15;
        return 5;
    },

    scoreHumidity: function (humidity) {
        if (humidity >= 40 && humidity <= 60) return 100;
        if (humidity >= 30 && humidity <= 70) return 80;
        if (humidity >= 20 && humidity <= 80) return 60;
        if (humidity >= 10 && humidity <= 90) return 35;
        return 15;
    },

    scoreWind: function (windKmh) {
        if (windKmh < 10) return 100;
        if (windKmh < 20) return 85;
        if (windKmh < 30) return 60;
        if (windKmh < 40) return 35;
        if (windKmh < 50) return 15;
        return 5;
    },

    scorePrecipitation: function (precipMm) {
        if (precipMm < 0.1) return 100;
        if (precipMm < 1) return 70;
        if (precipMm < 2.5) return 45;
        if (precipMm < 5) return 25;
        if (precipMm < 10) return 10;
        return 3;
    },

    scoreWeatherCode: function (code) {
        const conditions = {
            clear: [0, 1],
            mostlyClear: [2],
            overcast: [3],
            fog: [45, 48],
            drizzle: [51, 53, 55, 56, 57],
            lightRain: [61, 80],
            rain: [63, 81],
            heavyRain: [65, 82],
            snow: [71, 73, 85],
            heavySnow: [75, 77, 86],
            thunderstorm: [95, 96, 99]
        };

        for (const [condition, codes] of Object.entries(conditions)) {
            if (codes.includes(code)) {
                const scores = {
                    clear: 100, mostlyClear: 95, overcast: 80, fog: 65,
                    drizzle: 50, lightRain: 40, rain: 25, heavyRain: 15,
                    snow: 20, heavySnow: 10, thunderstorm: 5
                };
                return scores[condition];
            }
        }
        return 60;
    },

    scoreAQI: function (aqi) {
        if (aqi == null) return 70;
        if (aqi <= 20) return 100;
        if (aqi <= 40) return 80;
        if (aqi <= 60) return 55;
        if (aqi <= 80) return 30;
        if (aqi <= 100) return 15;
        if (aqi <= 150) return 8;
        if (aqi <= 200) return 4;
        if (aqi <= 300) return 2;
        return 1;
    },

    scoreUV: function (uvIndex) {
        if (uvIndex == null) return 70;
        if (uvIndex <= 2) return 100;
        if (uvIndex <= 5) return 75;
        if (uvIndex <= 7) return 45;
        if (uvIndex <= 10) return 20;
        return 5;
    },

    // ============================================================================
    // DYNAMIC WEIGHT CALCULATION
    // ============================================================================

    getDynamicWeights: function (context, aqiShare = null) {
        // Base weights (neutral conditions)
        let weights = {
            temp: 0.30,
            humidity: 0.10,
            wind: 0.15,
            precip: 0.20,
            aqi: 0.15,
            uv: 0.05,
            weather: 0.05
        };

        // Severity objects
        const tempSev = this.getTemperatureSeverity(context.effectiveTemp);
        const humidSev = this.getHumiditySeverity(context.effectiveTemp, context.humidity);
        const windSev = this.getWindSeverity(context.temp, context.wind);
        const precipSev = this.getPrecipitationSeverity(context.precip, context.weatherCode);
        const aqiSev = this.getAQISeverity(context.aqi, context.wind, context.precip);
        const uvSev = this.getUVSeverity(context.uv, context.cloudCover, context.hour);

        // Apply multipliers (non-AQI)
        weights.temp *= tempSev.multiplier;
        weights.humidity *= humidSev.multiplier;
        weights.wind *= windSev.multiplier;
        weights.precip *= precipSev.multiplier;

        // Weather visual discomfort
        let weatherMultiplier = 1.0;
        const badWeatherCodes = [45, 48, 51, 53, 55, 56, 57, 61, 63, 65, 80, 81, 82, 71, 73, 75, 77, 85, 86, 95, 96, 99];
        if (badWeatherCodes.includes(context.weatherCode)) {
            weatherMultiplier = 1.5;
        }
        weights.weather *= weatherMultiplier;

        // UV weighting only if we actually have UV
        if (context.uv != null) {
            weights.uv *= uvSev.multiplier;
        } else {
            weights.uv = 0;
        }

        // AQI presence
        if (context.aqi == null) {
            weights.aqi = 0;
        }

        // RESERVED SHARE MODE vs NORMAL MODE
        if (aqiShare != null && context.aqi != null) {
            // Reserved share mode (AQI >= 60)
            const otherShare = 1 - aqiShare;
            weights.aqi = aqiShare;

            // Sum non-AQI weights
            const otherTotal =
                weights.temp + weights.humidity + weights.wind +
                weights.precip + weights.weather + weights.uv;

            if (otherTotal > 0) {
                // Redistribute others proportionally into otherShare
                weights.temp = (weights.temp / otherTotal) * otherShare;
                weights.humidity = (weights.humidity / otherTotal) * otherShare;
                weights.wind = (weights.wind / otherTotal) * otherShare;
                weights.precip = (weights.precip / otherTotal) * otherShare;
                weights.weather = (weights.weather / otherTotal) * otherShare;
                weights.uv = (weights.uv / otherTotal) * otherShare;
            }
        } else {
            // Normal dynamic weighting mode (AQI < 60 or no AQI)
            if (context.aqi != null) {
                weights.aqi *= aqiSev.multiplier;
            }

            const total = Object.values(weights).reduce((sum, w) => sum + w, 0) || 1;
            for (const key in weights) {
                weights[key] /= total;
            }
        }

        return {
            weights,
            context: {
                tempSev: tempSev.level,
                humidSev: humidSev.impact,
                windSev: windSev.impact,
                precipSev: precipSev.level,
                aqiSev: context.aqi != null ? aqiSev.adjustment : 'No Data',
                uvSev: context.uv != null ? uvSev.context : 'No Data'
            }
        };
    },

    // ============================================================================
    // MAIN COMPUTE FUNCTION
    // ============================================================================

    compute: function (current, aqi, uvIndex, localHourOverride) {
        if (!current) {
            return { score: 50, label: 'Unable to calculate', details: {} };
        }

        // Extract values from current weather
        const temp = current.apparent_temperature ?? current.apparentTemperature ?? current.temperature ?? 20;
        const humidity = current.relative_humidity_2m ?? current.humidity ?? 50;
        const wind = current.wind_speed_10m ?? current.windSpeed ?? 0;
        const precip = current.precipitation ?? current.rain ?? 0;
        const weatherCode = current.weather_code ?? current.weatherCode ?? 0;
        const cloudCover = current.cloud_cover ?? current.cloudCover ?? 50;

        // Local hour for UV context
        const now = new Date();
        const hour = typeof localHourOverride === 'number' ? localHourOverride : now.getHours();

        // Derived metrics
        const heatIndex = this.calculateHeatIndex(temp, humidity);
        const windChill = this.calculateWindChill(temp, wind);
        const effectiveTemp = temp > 27 ? heatIndex : (temp < 10 ? windChill : temp);

        // Pollutant-based AQI
        let healthWeightedAQIData = null;
        let usAQI = null;

        // 1) AQI VALUE for risk (0–500-ish) – used for AQIShare + labels
        let finalAQI = (typeof aqi === 'number')
            ? aqi
            : (current.pollutants && typeof current.pollutants.europeanAQI === 'number'
                ? current.pollutants.europeanAQI
                : null);

        // 2) Health-weighted POLLUTANT COMFORT (0–100)
        if (current.pollutants) {
            healthWeightedAQIData = this.calculateHealthWeightedAQI(current.pollutants);
            // 3) Calculate US EPA AQI
            usAQI = this.calculateUSAQI(current.pollutants);
        }

        // AQI reserved share (only if AQI value says "bad")
        const aqiShare = this.getAQIShare(finalAQI, wind, precip);

        // Build context for weights
        const context = {
            temp,
            effectiveTemp,
            humidity,
            wind,
            precip,
            weatherCode,
            aqi: finalAQI ?? null,
            uv: uvIndex ?? null,
            cloudCover,
            hour
        };

        // Dynamic weights
        const { weights, context: severityContext } = this.getDynamicWeights(context, aqiShare);

        // Individual parameter scores
        const scores = {
            temp: this.scoreTemperature(effectiveTemp),
            humidity: this.scoreHumidity(humidity),
            wind: this.scoreWind(wind),
            precip: this.scorePrecipitation(precip),
            weather: this.scoreWeatherCode(weatherCode),
            aqi: healthWeightedAQIData
                ? healthWeightedAQIData.score
                : this.scoreAQI(finalAQI),
            uv: this.scoreUV(uvIndex)
        };

        // Final weighted comfort score
        let finalScore = Math.round(
            scores.temp * weights.temp +
            scores.humidity * weights.humidity +
            scores.wind * weights.wind +
            scores.precip * weights.precip +
            scores.weather * weights.weather +
            scores.aqi * weights.aqi +
            scores.uv * weights.uv
        );

        // Hard caps for dangerous conditions
        const isThunderstorm = [95, 96, 99].includes(weatherCode);
        const isHazardousAQI = finalAQI != null && finalAQI > 200;

        if (isThunderstorm) finalScore = Math.min(finalScore, 40);
        if (isHazardousAQI) finalScore = Math.min(finalScore, 35);

        // Label + color
        let label, color;
        if (finalScore >= 80) {
            label = 'Very Comfortable';
            color = '#5EFF9D';
        } else if (finalScore >= 60) {
            label = 'Comfortable';
            color = '#B3D89C';
        } else if (finalScore >= 40) {
            label = 'Mixed Conditions';
            color = '#FFD93D';
        } else if (finalScore >= 20) {
            label = 'Uncomfortable';
            color = '#FFB84D';
        } else {
            label = 'Avoid Outdoor Activity';
            color = '#FF6B6B';
        }

        const aqiInfo = this.getAqiInfo(finalAQI);
        const uvInfo = this.getUVInfo(uvIndex);

        console.log(
            `[Dynamic Comfort] Score: ${finalScore} | Temp: ${effectiveTemp.toFixed(1)}°C (${severityContext.tempSev})` +
            ` | AQI: ${finalAQI ?? 'N/A'}${healthWeightedAQIData ? ` (${healthWeightedAQIData.dominantPollutant})` : ''}` +
            ` | AQI Share: ${aqiShare != null ? (aqiShare * 100).toFixed(0) + '%' : 'Normal'}`
        );

        // Build details object first
        const details = {
            temperature: Math.round(temp),
            effectiveTemp: Math.round(effectiveTemp),
            humidity,
            wind: Math.round(wind),
            precipitation: precip,
            weatherCode,
            aqi: finalAQI ?? null,
            uvIndex: uvIndex ?? null,
            healthWeightedAQI: healthWeightedAQIData,
            aqiShare: aqiShare != null ? (aqiShare * 100).toFixed(0) + '%' : null,
            derivedMetrics: {
                heatIndex: temp > 27 ? Math.round(heatIndex) : null,
                windChill: temp < 10 ? Math.round(windChill) : null
            },
            weights: {
                temp: `${(weights.temp * 100).toFixed(1)}%`,
                humidity: `${(weights.humidity * 100).toFixed(1)}%`,
                wind: `${(weights.wind * 100).toFixed(1)}%`,
                precip: `${(weights.precip * 100).toFixed(1)}%`,
                weather: `${(weights.weather * 100).toFixed(1)}%`,
                aqi: `${(weights.aqi * 100).toFixed(1)}%`,
                uv: `${(weights.uv * 100).toFixed(1)}%`
            },
            scores,
            severityContext
        };

        // Generate explanation after details is created
        const explanation = this.generateExplanation(finalScore, severityContext, details);

        const usAqiInfo = this.getUSAqiInfo(usAQI);

        return {
            score: finalScore,
            label,
            color,
            explanation,
            aqiInfo,
            usAQI,
            usAqiInfo,
            uvInfo,
            details
        };
    },

    // ============================================================================
    // HELPER FUNCTIONS FOR UI DISPLAY
    // ============================================================================

    /**
     * Generate human-readable explanation for comfort score
     */
    generateExplanation: function (score, severityContext, details) {
        const issues = [];
        const positives = [];

        // Temperature analysis
        if (severityContext.tempSev === 'Extreme Cold') issues.push('extremely cold');
        else if (severityContext.tempSev === 'Very Cold') issues.push('very cold');
        else if (severityContext.tempSev === 'Cold') issues.push('cold');
        else if (severityContext.tempSev === 'Cool') issues.push('slightly cool');
        else if (severityContext.tempSev === 'Warm') issues.push('warm');
        else if (severityContext.tempSev === 'Hot') issues.push('hot');
        else if (severityContext.tempSev === 'Extreme Heat') issues.push('extremely hot');
        else if (severityContext.tempSev === 'Ideal') positives.push('ideal temperature');

        // Humidity
        if (severityContext.humidSev === 'Sticky Heat') issues.push('very humid');
        else if (severityContext.humidSev === 'Humid') issues.push('humid');

        // Wind
        if (severityContext.windSev === 'Wind Chill') issues.push('strong cold wind');
        else if (severityContext.windSev === 'Dangerous Wind') issues.push('dangerous wind');
        else if (severityContext.windSev === 'Cooling Breeze') positives.push('nice breeze');

        // Precipitation
        if (severityContext.precipSev === 'Heavy Rain') issues.push('heavy rain');
        else if (severityContext.precipSev === 'Moderate Rain') issues.push('rain');
        else if (severityContext.precipSev === 'Light Rain') issues.push('light rain');
        else if (severityContext.precipSev === 'Snow/Ice') issues.push('snow');
        else if (severityContext.precipSev === 'Dry') positives.push('dry');

        // AQI (European-style thresholds)
        if (severityContext.aqiSev !== 'No Data' && details.aqi) {
            if (details.aqi > 100) {
                const pollutant = details.healthWeightedAQI?.dominantPollutant;
                issues.push(pollutant ? `poor air (${pollutant})` : 'poor air quality');
            } else if (details.aqi > 60) {
                issues.push('moderate air quality');
            } else if (details.aqi <= 40) {
                positives.push('clean air');
            }
        }

        // UV
        if (severityContext.uvSev === 'Peak Sun Exposure' && details.uvIndex > 7) {
            issues.push('strong UV');
        }

        // Build explanation based on score range
        if (score >= 80) {
            return positives.length > 0 ? `Perfect! ${positives.join(', ')}.` : 'Perfect conditions!';
        } else if (score >= 60) {
            if (issues.length === 0) return 'Great conditions overall.';
            return `${issues.slice(0, 2).join(' & ')}${positives.length > 0 ? ', but ' + positives[0] : ''}.`;
        } else if (score >= 40) {
            return issues.length > 0 ? `${issues.slice(0, 2).join(' & ')}.` : 'Mixed conditions.';
        } else if (score >= 20) {
            return issues.length > 0 ? `${issues.slice(0, 3).join(', ')}.` : 'Multiple discomfort factors.';
        } else {
            const mainIssues = issues.slice(0, 2);
            return mainIssues.length > 0 ? `Harsh conditions: ${mainIssues.join(' & ')}.` : 'Extreme weather conditions.';
        }
    },

    getAqiInfo: function (aqi) {
        if (aqi == null) return { label: 'Unknown', color: '#999' };
        if (aqi <= 20) return { label: 'Good', color: '#5EFF9D' };
        if (aqi <= 40) return { label: 'Fair', color: '#B3D89C' };
        if (aqi <= 60) return { label: 'Moderate', color: '#FFD93D' };
        if (aqi <= 80) return { label: 'Poor', color: '#FFB84D' };
        if (aqi <= 100) return { label: 'Very Poor', color: '#FF8066' };
        if (aqi <= 150) return { label: 'Extremely Poor', color: '#FF6B6B' };
        if (aqi <= 200) return { label: 'Hazardous', color: '#E34234' };
        if (aqi <= 300) return { label: 'Very Hazardous', color: '#C1292E' };
        if (aqi <= 500) return { label: 'Severe', color: '#8B0000' };
        return { label: 'Beyond Index', color: '#4A0000' };
    },

    getUVInfo: function (uvIndex) {
        if (uvIndex == null) return { label: 'Unknown', color: '#999' };
        if (uvIndex <= 2) return { label: 'Low', color: '#5EFF9D' };
        if (uvIndex <= 5) return { label: 'Moderate', color: '#FFD93D' };
        if (uvIndex <= 7) return { label: 'High', color: '#FFB84D' };
        if (uvIndex <= 10) return { label: 'Very High', color: '#FF6B6B' };
        return { label: 'Extreme', color: '#8B0000' };
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ComfortIndex;
}
