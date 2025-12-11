// Weather States Configuration and Mapping
// Maps Open-Meteo weather codes to our custom weather states

const WeatherStates = {
  // Weather code to state mapping based on WMO Weather interpretation codes
  codeToState: {
    0: 'clear',
    1: 'clear',
    2: 'partly_cloudy',
    3: 'overcast',
    45: 'fog',
    48: 'fog',
    51: 'rain',
    53: 'rain',
    55: 'rain',
    56: 'rain',
    57: 'rain',
    61: 'rain',
    63: 'rain',
    65: 'rain',
    66: 'rain',
    67: 'rain',
    71: 'snow',
    73: 'snow',
    75: 'snow',
    77: 'snow',
    80: 'rain',
    81: 'rain',
    82: 'rain',
    85: 'snow',
    86: 'snow',
    95: 'thunderstorm',
    96: 'thunderstorm',
    99: 'thunderstorm'
  },

  // Human-readable descriptions for each state
  descriptions: {
    clear: 'Clear skies with excellent visibility',
    partly_cloudy: 'Partly cloudy with pleasant conditions',
    overcast: 'Overcast skies with cloud coverage',
    rain: 'Rainy conditions expected',
    thunderstorm: 'Stormy with thunderstorms',
    snow: 'Snowy conditions',
    fog: 'Foggy with reduced visibility',
    haze: 'Hazy atmospheric conditions'
  },

  // Weather icons as emoji (can be replaced with SVG paths)
  icons: {
    clear: '☀️',
    partly_cloudy: '⛅',
    overcast: '☁️',
    rain: '🌧️',
    thunderstorm: '⛈️',
    snow: '❄️',
    fog: '🌫️',
    haze: '🌁'
  },

  // Night time icon variants
  nightIcons: {
    clear: '🌙',
    partly_cloudy: '🌙☁️',
    overcast: '☁️',
    rain: '🌧️',
    thunderstorm: '⛈️',
    snow: '❄️',
    fog: '🌫️',
    haze: '🌁'
  },

  // Safety level calculation based on weather conditions
  getSafetyLevel: function(weatherCode, windSpeed = 0, precipitation = 0) {
    const state = this.getState(weatherCode);
    
    // Dangerous conditions
    if (state === 'thunderstorm' || windSpeed > 50 || precipitation > 20) {
      return { level: 'danger', text: 'Dangerous Conditions', color: '#FF5E5E' };
    }
    
    // Warning conditions
    if (state === 'snow' || state === 'fog' || windSpeed > 30 || precipitation > 10) {
      return { level: 'warning', text: 'Use Caution', color: '#FFC85E' };
    }
    
    // Safe conditions
    return { level: 'safe', text: 'Safe Conditions', color: '#5EFF9D' };
  },

  // Get weather state from code
  getState: function(weatherCode) {
    return this.codeToState[weatherCode] || 'partly_cloudy';
  },

  // Get description
  getDescription: function(weatherCode) {
    const state = this.getState(weatherCode);
    return this.descriptions[state] || 'Weather conditions';
  },

  // Get icon
  getIcon: function(weatherCode, isNight = false) {
    const state = this.getState(weatherCode);
    if (isNight) {
      return this.nightIcons[state] || '🌙';
    }
    return this.icons[state] || '⛅';
  },

  // Check if a given hour is nighttime based on sunrise/sunset
  isNightTime: function(hour, sunrise, sunset) {
    if (!sunrise || !sunset) {
      // Default fallback: 6 PM to 6 AM is night
      const hourNum = typeof hour === 'number' ? hour : hour.getHours();
      return hourNum < 6 || hourNum >= 18;
    }
    
    const hourTime = typeof hour === 'number' ? hour : hour.getHours();
    const sunriseHour = sunrise.getHours();
    const sunsetHour = sunset.getHours();
    
    return hourTime < sunriseHour || hourTime >= sunsetHour;
  },

  // Get detailed weather description with temperature
  getDetailedDescription: function(weatherCode, temp, cloudCover = 0) {
    const state = this.getState(weatherCode);
    let description = '';
    
    switch(state) {
      case 'clear':
        description = cloudCover < 10 ? 'Clear skies' : 'Mostly clear';
        break;
      case 'partly_cloudy':
        description = 'Partly cloudy';
        break;
      case 'overcast':
        description = 'Overcast';
        break;
      case 'rain':
        description = 'Rainy';
        break;
      case 'thunderstorm':
        description = 'Stormy with thunderstorms';
        break;
      case 'snow':
        description = 'Snowy';
        break;
      case 'fog':
        description = 'Foggy';
        break;
      case 'haze':
        description = 'Hazy';
        break;
      default:
        description = 'Variable conditions';
    }
    
    // Add temperature feel
    if (temp < 0) {
      description += ' and very cold';
    } else if (temp < 10) {
      description += ' and cold';
    } else if (temp < 20) {
      description += ' and cool';
    } else if (temp < 28) {
      description += ' and pleasant';
    } else {
      description += ' and warm';
    }
    
    return description;
  }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = WeatherStates;
}
