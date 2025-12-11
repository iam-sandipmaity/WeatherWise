# WeatherWise 🌍

A premium weather forecasting web application with cinematic visuals, real-time data, interactive 3D globe, and comprehensive air quality monitoring.

![WeatherWise Preview](https://img.shields.io/badge/Status-Active-success)
![License](https://img.shields.io/badge/License-MIT-blue)

## 📁 Project Structure

```
weather/
├── assets/                    # Static assets
│   ├── backgrounds/          # Weather background images
│   │   ├── IMAGE_PROMPTS.md # Background generation prompts
│   │   ├── README.md        # Background documentation
│   │   ├── early_morning/   # Dawn backgrounds (5-7 AM)
│   │   ├── morning/         # Morning backgrounds (7-11 AM)
│   │   ├── afternoon/       # Afternoon backgrounds (11 AM-5 PM)
│   │   ├── evening/         # Evening backgrounds (5-8 PM)
│   │   └── night/           # Night backgrounds (8 PM-5 AM)
│   ├── icons/               # Weather icons
│   └── logo/                # Application logo
│
├── src/                      # Source files
│   ├── blog/                # Blog posts
│   │   ├── post1/           # Outdoor Comfort Index article
│   │   │   ├── index.html
│   │   │   ├── script.js
│   │   │   └── style.css
│   │   ├── post2/           # Interactive Globe article
│   │   │   ├── index.html
│   │   │   ├── script.js
│   │   │   └── style.css
│   │   └── post3/           # Air Quality Monitoring article
│   │       ├── index.html
│   │       ├── script.js
│   │       └── style.css
│   │
│   ├── html/                # HTML pages
│   │   ├── blog.html        # Feature documentation blog
│   │   ├── comfort-formula.html  # Comfort index explanation
│   │   └── aqi-calculator-demo.html # AQI calculator tool
│   │
│   ├── css/                 # Stylesheets
│   │   ├── styles.css       # Main application styles
│   │   ├── comfort-styles.css # Comfort page styles
│   │   └── responsive.css   # Responsive design styles
│   │
│   ├── js/                  # JavaScript modules
│   │   ├── api.js           # Weather API integration (Open-Meteo)
│   │   ├── app.js           # Main application controller
│   │   ├── ui.js            # UI updates and interactions
│   │   ├── background.js    # Dynamic background system
│   │   ├── chart.js         # Chart.js visualizations
│   │   ├── comfort.js       # Comfort index calculator
│   │   ├── geocoding.js     # City search & geocoding
│   │   ├── geolocation.js   # Browser geolocation
│   │   ├── weather-states.js # Weather condition mapping
│   │   ├── cities.js        # Global city database
│   │   ├── recent-searches.js # Search history
│   │   ├── aqi-integration.js # Air quality integration
│   │   ├── ui-comfort-update.js # Comfort UI updates
│   │   ├── responsive.js    # Responsive behavior
│   │   └── test-pollutant-scenarios.js # AQI testing
│   │
│   └── threejs/             # 3D visualization
│       └── globe.js         # Interactive Earth globe
│
├── index.html               # Root entry point
├── 404.html                 # Custom 404 error page
├── _redirects               # Netlify/Cloudflare 404 routing
├── vercel.json              # Vercel deployment configuration
├── .gitignore               # Git ignore rules
├── LICENSE                  # MIT License
└── README.md                # Project documentation
```

## ✨ Key Features

### 🌐 Interactive 3D Globe
- **Real Earth visualization** powered by Three.js
- **Click-to-explore** any location on the planet
- **Smooth rotation** with drag controls
- **Expandable full-screen mode** for easier navigation
- **Location markers** that highlight your selected city

### 📊 Outdoor Comfort Index
Intelligent comfort scoring system that analyzes 6 key factors:

1. **Temperature (Feels Like)** - Apparent temperature with humidity/wind adjustment
2. **Humidity** - Moisture levels affecting comfort
3. **Wind Speed** - Breeziness to strong winds
4. **Precipitation** - Rain/snow impact
5. **Air Quality (AQI)** - Dynamically weighted by severity (0-30% weight)
6. **UV Index** - Sun exposure levels (5-20% weight)

**Comfort Score Scale:**
- 🟢 **90-100 (Excellent)** - Perfect outdoor conditions
- 🟢 **70-89 (Good)** - Great for all activities
- 🟡 **50-69 (Fair)** - Acceptable with preparations
- 🟠 **30-49 (Poor)** - Uncomfortable for outdoor activities
- 🔴 **0-29 (Very Poor)** - Stay indoors

### 🌫️ Comprehensive Air Quality Monitoring
- **Dual AQI Standards:**
  - European AQI (0-100+)
  - US EPA AQI (0-500)
- **6 Tracked Pollutants:**
  - PM2.5 (Fine particles - 30% weight)
  - PM10 (Coarse particles - 20% weight)
  - Ozone (O₃ - 25% weight)
  - Nitrogen Dioxide (NO₂ - 10% weight)
  - Sulfur Dioxide (SO₂ - 10% weight)
  - Carbon Monoxide (CO - 5% weight)
- **Health-weighted algorithm** prioritizing most harmful pollutants
- **Real-time data integration** with comfort scoring

### 📈 Extended Weather Forecasting
- **15-day daily forecast** with comprehensive details
- **Hourly forecasts** with smart loading:
  - Initial 4-day hourly data auto-loaded
  - On-demand loading for additional days
  - Up to 15 days hourly precision
- **Interactive charts** with multiple views:
  - 🌡️ Temperature trends
  - 💧 Humidity levels
  - 💨 Wind speeds
  - 🌧️ Precipitation forecasts
- **Detailed metrics per hour:**
  - Temperature and feels-like
  - Weather conditions
  - Precipitation intensity
  - Wind speed
  - Humidity percentage
  - UV index

### 🎨 Cinematic UI/UX
- **Glassmorphism design** with frosted glass effects
- **Dynamic backgrounds** that change based on:
  - Weather conditions (clear, cloudy, rainy, snowy, etc.)
  - Time of day (5 periods: early morning, morning, afternoon, evening, night)
- **Smooth transitions** and animations
- **Responsive design** for all devices
- **Live clock** showing local time at selected location
- **Sun & Moon tracking** with rise/set times and moon phases

### 🔍 Powerful Search System
- **City name search** from global database (40+ major cities)
- **Coordinate search** - Enter lat/lon directly (e.g., "28.7, 77.1")
- **Recent searches** - Auto-saved with localStorage
- **Live autocomplete** - Instant results as you type
- **Globe integration** - Click anywhere on Earth for weather

### 📝 Documentation Blog
Three comprehensive articles covering:
1. **Outdoor Comfort Index** - How the scoring works and comfort factors
2. **Interactive Globe** - Exploring weather globally with 3D visualization
3. **Air Quality Monitoring** - Understanding AQI and pollutants

Each blog post is self-contained with its own HTML, CSS, and JavaScript files for optimal performance.

---

## 🚀 Getting Started

### Prerequisites
- Modern web browser (Chrome, Firefox, Edge, Safari)
- Internet connection for API calls
- No installation required - runs directly in browser

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/weatherwise.git
cd weatherwise
```

2. **Open in browser**
- Simply open `index.html` in your browser

### For Development

If you want to run a local server:

```bash
# Using Python 3
python -m http.server 8000

# Using Node.js
npx http-server

# Using PHP
php -S localhost:8000
```

Then visit `http://localhost:8000`

---

## � Deployment

The application is ready to deploy to any static hosting platform. All necessary configuration files are included.

### Deployment Platforms

#### GitHub Pages (Recommended)
1. Push your code to a GitHub repository
2. Go to repository **Settings** → **Pages**
3. Select branch (usually `main`) and root folder
4. Click **Save** - your site will be live at `https://username.github.io/repo-name`
5. Custom 404 page works automatically ✅

#### Netlify
1. Sign up at [netlify.com](https://netlify.com)
2. Click **Add new site** → **Deploy manually**
3. Drag and drop your project folder
4. Or connect your Git repository for auto-deployment
5. The `_redirects` file handles 404 routing automatically ✅

#### Vercel
1. Install Vercel CLI: `npm i -g vercel`
2. Run `vercel` in your project directory
3. Or connect your Git repository at [vercel.com](https://vercel.com)
4. The `vercel.json` file configures 404 handling ✅

#### Cloudflare Pages
1. Sign up at [pages.cloudflare.com](https://pages.cloudflare.com)
2. Connect your Git repository
3. Build settings: Leave empty (static site)
4. Output directory: `/` (root)
5. The `_redirects` file handles custom 404 page ✅

### Post-Deployment Checklist
- ✅ Test the main page loads correctly
- ✅ Verify weather data fetches properly
- ✅ Check 3D globe renders and is interactive
- ✅ Test search functionality
- ✅ Confirm 404 page appears for invalid URLs
- ✅ Test on mobile devices

---

## �🛠️ Technology Stack

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Modern styling with glassmorphism
- **Vanilla JavaScript** - No framework dependencies
- **Three.js** - 3D globe visualization
- **Chart.js** - Weather data charts

### APIs
- **Open-Meteo Weather API** - Free weather forecasting
  - Current conditions
  - 15-day daily forecasts
  - Hourly data
  - UV index
- **Open-Meteo Air Quality API** - Pollutant data
  - European AQI
  - 6 individual pollutants
  - Hourly updates

### Data Storage
- **localStorage** - Recent searches persistence
- **In-memory caching** - 15-minute cache for API responses

---

## 📋 File Reference

### Core HTML Files
- **index.html** - Main weather application interface (root)
- **404.html** - Custom error page for missing routes
- **src/html/blog.html** - Feature documentation and guides
- **src/html/comfort-formula.html** - Detailed comfort calculation explanation
- **src/html/aqi-calculator-demo.html** - Interactive AQI calculator

### Blog Post Files
- **src/blog/post1/** - Outdoor Comfort Index article
- **src/blog/post2/** - Interactive Globe article
- **src/blog/post3/** - Air Quality Monitoring article

### Core JavaScript Modules
- **api.js** - All API calls and data fetching
- **app.js** - Application initialization and coordination
- **ui.js** - DOM manipulation and user interactions
- **comfort.js** - Comfort index calculation engine
- **globe.js** - Three.js globe implementation
- **background.js** - Dynamic background system
- **chart.js** - Chart.js integration for forecasts
- **responsive.js** - Mobile and tablet responsive behavior

### Core CSS Files
- **styles.css** - Main application styling with glassmorphism
- **comfort-styles.css** - Comfort formula page styles
- **responsive.css** - Mobile-first responsive design rules

### Utility Modules
- **cities.js** - Hardcoded city database
- **geocoding.js** - City search and coordinate handling
- **weather-states.js** - Weather condition descriptions
- **recent-searches.js** - Search history management
- **aqi-integration.js** - Air quality calculations
- **ui-comfort-update.js** - Comfort card UI updates
- **test-pollutant-scenarios.js** - AQI testing scenarios

---

## 🎯 Usage Guide

### Searching for Weather
1. Click the **search icon** (🔍) in top-right
2. Type a city name or coordinates
3. Select from autocomplete results
4. Weather loads instantly

### Using the Globe
1. Click the **globe card** to expand full-screen
2. **Drag to rotate** the Earth
3. **Click any location** to load weather there
4. View coordinates in real-time as you hover

### Viewing Hourly Forecasts
1. Scroll to the 15-day forecast section
2. **Click any day card** to see hourly breakdown
3. If data isn't loaded, click the **↻ button** to load more days
4. View hour-by-hour temperature, conditions, and precipitation

### Understanding Air Quality
- Check the **Comfort Card** on the left panel
- View both **European AQI** and **US AQI**
- Color indicators show severity:
  - 🟢 Green = Good
  - 🟡 Yellow = Moderate
  - 🟠 Orange = Unhealthy for sensitive groups
  - 🔴 Red = Unhealthy
  - 🟣 Purple = Very unhealthy
  - 🟤 Maroon = Hazardous

---

## 🌍 API Information

### Open-Meteo Weather API
- **Endpoint:** `https://api.open-meteo.com/v1/forecast`
- **Free tier:** Unlimited requests
- **No API key required**
- **Data freshness:** Updates every 15 minutes

### Open-Meteo Air Quality API
- **Endpoint:** `https://air-quality-api.open-meteo.com/v1/air-quality`
- **Free tier:** Unlimited requests
- **Pollutants:** PM2.5, PM10, NO₂, O₃, SO₂, CO
- **Standards:** European AQI

---

## 🔧 Configuration

### Cache Settings
In `api.js`, adjust cache timeout:
```javascript
cacheTimeout: 15 * 60 * 1000 // 15 minutes (in milliseconds)
```

### Forecast Days
In `api.js`:
```javascript
forecast_days: 15  // Daily forecast
forecastDays = 4   // Default hourly data
```

### Background Images
Add new weather backgrounds in:
```
assets/backgrounds/{time_of_day}/{weather_condition}.jpg
```

---

## 🐛 Troubleshooting

### Weather Not Loading
- Check internet connection
- Verify browser console for API errors
- Try refreshing the page

### Globe Not Appearing
- Ensure Three.js CDN is accessible
- Check browser WebGL support
- Clear browser cache

### Images Not Loading
- Verify `assets/backgrounds/` structure
- Check file paths are relative to HTML location
- Ensure image files exist for all conditions

---

## 📱 Browser Support

| Browser | Version | Support |
|---------|---------|---------|
| Chrome  | 90+     | ✅ Full |
| Firefox | 88+     | ✅ Full |
| Safari  | 14+     | ✅ Full |
| Edge    | 90+     | ✅ Full |
| Opera   | 76+     | ✅ Full |

---

## 🤝 Contributing

Contributions are welcome! If you'd like to contribute, please contact me at [sandipmaity.me/contact](https://sandipmaity.me/contact).

To contribute, follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

**Sandip Maity**
- Website: [sandipmaity.me](https://sandipmaity.me)
- GitHub: [@iam-sandipmaity](https://github.com/iam-sandipmaity)

---

## 🙏 Acknowledgments

- **Open-Meteo** - Free weather and air quality API
- **Three.js** - 3D globe visualization
- **Chart.js** - Data visualization
- Weather background images - [Source attribution if applicable]

---

## 🗺️ Roadmap

### Completed ✅
- [x] Interactive 3D globe
- [x] 15-day forecast
- [x] Hourly forecasts with smart loading
- [x] Outdoor comfort index
- [x] Air quality monitoring (dual AQI)
- [x] Dynamic backgrounds
- [x] Feature blog
- [x] Recent search history

### Future Enhancements 🚀
- [ ] Weather alerts and warnings
- [ ] Radar/satellite imagery
- [ ] Multiple location comparison
- [ ] Weather widgets
- [ ] PWA support for offline access
- [ ] Dark/light mode toggle
- [ ] Multi-language support
- [ ] Weather sharing features

---

**⭐ If you find this project useful, please consider giving it a star!**


