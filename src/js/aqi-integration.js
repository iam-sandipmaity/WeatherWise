// US AQI Calculator Integration
// Handles opening the AQI calculator with current pollutant data

document.addEventListener('DOMContentLoaded', function () {
    const aqiCalculatorLink = document.getElementById('aqiCalculatorLink');

    if (aqiCalculatorLink) {
        aqiCalculatorLink.addEventListener('click', function (e) {
            e.preventDefault();

            // Get current weather data from WeatherAPI cache
            const currentData = WeatherAPI && WeatherAPI.cache ? WeatherAPI.cache.current : null;

            if (currentData && currentData.pollutants) {
                const pollutants = currentData.pollutants;

                // Build URL with parameters
                const params = new URLSearchParams();

                if (pollutants.pm25 != null) params.set('pm25', pollutants.pm25);
                if (pollutants.pm10 != null) params.set('pm10', pollutants.pm10);
                if (pollutants.o3 != null) params.set('o3', pollutants.o3);
                if (pollutants.no2 != null) params.set('no2', pollutants.no2);

                // Convert CO from µg/m³ to ppm (approximate: CO µg/m³ / 1145 = ppm)
                if (pollutants.co != null) {
                    const coPpm = (pollutants.co / 1145).toFixed(3);
                    params.set('co', coPpm);
                }

                if (pollutants.so2 != null) params.set('so2', pollutants.so2);

                // Open calculator page with parameters
                window.open('aqi-calculator-demo.html?' + params.toString(), '_blank');
            } else {
                // Open without parameters if no data available
                window.open('aqi-calculator-demo.html', '_blank');
            }
        });
    }
});
