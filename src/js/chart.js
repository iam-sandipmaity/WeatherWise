// Custom Chart Implementation for Forecast
// Generic chart for temperature / humidity / wind / rain

const ForecastChart = {
    canvas: null,
    ctx: null,
    data: [],
    tooltip: null,
    hoveredPoint: null,
    activeChartType: 'temperature',
    pixelRatio: 1,

    // Initialize chart
    init: function (canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.tooltip = document.getElementById('tooltip');

        if (!this.canvas) {
            console.error('Canvas element not found');
            return;
        }

        this.ctx = this.canvas.getContext('2d');
        this.setupCanvas();
        this.addEventListeners();
        this.setupChartToggle();
    },

    // Setup canvas with proper resolution
    setupCanvas: function () {
        const rect = this.canvas.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;
        this.pixelRatio = dpr;

        this.canvas.width = rect.width * dpr;
        this.canvas.height = rect.height * dpr;

        // reset and scale
        this.ctx.setTransform(1, 0, 0, 1, 0, 0);
        this.ctx.scale(dpr, dpr);

        this.canvas.style.width = rect.width + 'px';
        this.canvas.style.height = rect.height + 'px';
    },

    // Set chart data
    setData: function (forecastData) {
        this.data = forecastData.map((day) => ({
            day: new Date(day.date),
            // Date object
            dayName: WeatherAPI.formatDayName(day.date),
            temp: (day.tempMax + day.tempMin) / 2,
            tempMax: day.tempMax,
            tempMin: day.tempMin,
            weatherCode: day.weatherCode,
            icon: WeatherStates.getIcon(day.weatherCode),
            windSpeed: day.windSpeed || 0,
            humidity: day.humidity || 0,
            precipitation: day.precipitation || 0,
            x: 0,
            y: 0
        }));

        this.draw();
    },

    // Configs per metric
    getChartConfig: function () {
        const configs = {
            temperature: {
                key: 'temperature',
                label: 'Average Temperature',
                unit: '°C',
                color: '#4A90E2',
                getValue: (p) => p.temp,
                getDisplayValue: (p) => Math.round(p.temp) + '°C'
            },
            humidity: {
                key: 'humidity',
                label: 'Humidity',
                unit: '%',
                color: '#48C9B0',
                getValue: (p) => p.humidity,
                getDisplayValue: (p) => p.humidity + '%',
                forceMin: 0,
                forceMax: 100
            },
            wind: {
                key: 'wind',
                label: 'Wind Speed',
                unit: ' km/h',
                color: '#9B59B6',
                getValue: (p) => p.windSpeed,
                getDisplayValue: (p) => p.windSpeed + ' km/h',
                forceMin: 0
            },
            rain: {
                key: 'rain',
                label: 'Precipitation',
                unit: ' mm',
                color: '#3498DB',
                getValue: (p) => p.precipitation,
                getDisplayValue: (p) => p.precipitation.toFixed(1) + ' mm',
                forceMin: 0
            }
        };

        return configs[this.activeChartType] || configs.temperature;
    },

    // Toggle buttons
    setupChartToggle: function () {
        const toggleButtons = document.querySelectorAll('.chart-toggle-btn');
        toggleButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                toggleButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.activeChartType = btn.dataset.type;
                this.hoveredPoint = null;
                this.draw();
            });
        });
    },

    // Generic draw
    draw: function () {
        if (!this.ctx || this.data.length === 0) return;

        const width = this.canvas.width / this.pixelRatio;
        const height = this.canvas.height / this.pixelRatio;

        this.ctx.clearRect(0, 0, width, height);

        const padding = { top: 40, right: 30, bottom: 50, left: 60 }; // more left/bottom for axes
        const config = this.getChartConfig();

        this.drawChartForMetric(config, width, height, padding);
    },

    // MAIN: used for all metrics
    drawChartForMetric: function (config, width, height, padding) {
        const chartWidth = width - padding.left - padding.right;
        const chartHeight = height - padding.top - padding.bottom;
        const chartBottomY = padding.top + chartHeight;

        if (this.data.length === 0 || chartWidth <= 0 || chartHeight <= 0) return;

        // 1. compute value range
        const values = this.data.map(d => config.getValue(d));
        let dataMin = Math.min(...values);
        let dataMax = Math.max(...values);

        let minValue = dataMin;
        let maxValue = dataMax;
        let range = maxValue - minValue;

        if (range === 0) {
            if (dataMax === 0) {
                minValue = 0;
                maxValue = 1;
            } else {
                const pad = Math.abs(dataMax) * 0.1 || 1;
                minValue = dataMax - pad;
                maxValue = dataMax + pad;
            }
            range = maxValue - minValue;
        }

        const paddingRange = range * 0.15;
        minValue -= paddingRange;
        maxValue += paddingRange;

        if (config.forceMin !== undefined && minValue < config.forceMin) {
            minValue = config.forceMin;
        }
        if (config.forceMax !== undefined && maxValue > config.forceMax) {
            maxValue = config.forceMax;
        }

        const valueRange = maxValue - minValue || 1;

        // 2. compute points
        const xStep = this.data.length > 1 ? chartWidth / (this.data.length - 1) : 0;

        this.data.forEach((point, i) => {
            const value = config.getValue(point);
            const x = padding.left + (i * xStep);
            const normalized = (value - minValue) / valueRange;
            const y = padding.top + chartHeight - (normalized * chartHeight);

            point.x = x;
            point.y = y;
        });

        const points = this.data;
        const last = points[points.length - 1];

        // 3. axes + grid (drawn behind fill)
        this.drawAxes(config, width, height, padding, minValue, maxValue, valueRange);

        // 4. gradient (vertical)
        const gradient = this.ctx.createLinearGradient(
            0,
            padding.top,
            0,
            chartBottomY
        );
        gradient.addColorStop(0, this.toRgba(config.color, 0.35));
        gradient.addColorStop(1, this.toRgba(config.color, 0));

        // 5. AREA FILL with flat bottom baseline and SAME curve as stroke
        this.ctx.fillStyle = gradient;
        this.ctx.beginPath();
        // start at baseline under first point
        this.ctx.moveTo(points[0].x, chartBottomY);
        // up to first point
        this.ctx.lineTo(points[0].x, points[0].y);
        // smooth curve through all points
        this.buildSmoothPath(points);
        // at last point now → down to baseline
        this.ctx.lineTo(last.x, chartBottomY);
        this.ctx.closePath();
        this.ctx.fill();

        // 6. title label
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        this.ctx.font = '600 13px Inter, sans-serif';
        this.ctx.textAlign = 'left';
        this.ctx.fillText(config.label, padding.left, padding.top - 12);

        // 7. stroke line (uses EXACT same curve)
        this.ctx.strokeStyle = config.color;
        this.ctx.lineWidth = 3;
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';

        this.ctx.beginPath();
        this.ctx.moveTo(points[0].x, points[0].y);
        this.buildSmoothPath(points);
        this.ctx.stroke();

        // 8. points + X-axis labels (day + date)
        this.data.forEach((point, i) => {
            const isHovered = this.hoveredPoint === i;
            const radius = isHovered ? 8 : 5;

            if (isHovered) {
                this.ctx.fillStyle = this.toRgba(config.color, 0.3);
                this.ctx.beginPath();
                this.ctx.arc(point.x, point.y, radius + 4, 0, Math.PI * 2);
                this.ctx.fill();
            }

            this.ctx.fillStyle = isHovered ? '#FFFFFF' : config.color;
            this.ctx.beginPath();
            this.ctx.arc(point.x, point.y, radius, 0, Math.PI * 2);
            this.ctx.fill();

            // X-axis labels: day + date
            const dateStr = point.day.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric'
            });

            const baseY = height - padding.bottom + 16;

            this.ctx.textAlign = 'center';
            // Day (e.g. Fri)
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
            this.ctx.font = '12px Inter, sans-serif';
            this.ctx.fillText(point.dayName, point.x, baseY);

            // Date (e.g. Dec 13)
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
            this.ctx.font = '11px Inter, sans-serif';
            this.ctx.fillText(dateStr, point.x, baseY + 14);
        });
    },

    // Build a smooth quadratic path that passes through ALL points
    buildSmoothPath: function (points) {
        if (!points || points.length < 2) return;

        for (let i = 0; i < points.length - 1; i++) {
            const current = points[i];
            const next = points[i + 1];
            const controlX = (current.x + next.x) / 2;
            const controlY = (current.y + next.y) / 2;
            this.ctx.quadraticCurveTo(current.x, current.y, controlX, controlY);
        }

        const last = points[points.length - 1];
        this.ctx.lineTo(last.x, last.y);
    },

    // Draw X & Y axes with ticks and light gridlines
    drawAxes: function (config, width, height, padding, minValue, maxValue, valueRange) {
        const ctx = this.ctx;
        const chartWidth = width - padding.left - padding.right;
        const chartHeight = height - padding.top - padding.bottom;
        const chartBottomY = padding.top + chartHeight;

        // Axis styles
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
        ctx.lineWidth = 1;

        // Y-axis line
        ctx.beginPath();
        ctx.moveTo(padding.left, padding.top - 4);
        ctx.lineTo(padding.left, chartBottomY);
        ctx.stroke();

        // X-axis line
        ctx.beginPath();
        ctx.moveTo(padding.left, chartBottomY);
        ctx.lineTo(width - padding.right, chartBottomY);
        ctx.stroke();

        // Y-axis ticks + grid
        const tickCount = 4; // 4 segments → 5 ticks
        const rawStep = valueRange / tickCount;

        // "Nice" step (round to 1, 2, 5, 10 etc)
        const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
        let niceStep = Math.round(rawStep / magnitude) * magnitude;
        if (niceStep === 0) niceStep = rawStep || 1;

        ctx.textAlign = 'right';
        ctx.font = '11px Inter, sans-serif';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';

        for (let v = minValue; v <= maxValue + 0.0001; v += niceStep) {
            const clampedV = Math.min(Math.max(v, minValue), maxValue);
            const normalized = (clampedV - minValue) / valueRange;
            const y = padding.top + chartHeight - (normalized * chartHeight);

            // horizontal grid line
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.10)';
            ctx.beginPath();
            ctx.moveTo(padding.left, y);
            ctx.lineTo(width - padding.right, y);
            ctx.stroke();

            // tick on Y-axis
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
            ctx.beginPath();
            ctx.moveTo(padding.left - 4, y);
            ctx.lineTo(padding.left, y);
            ctx.stroke();

            // label
            const label = Math.round(clampedV) + config.unit;
            ctx.fillText(label, padding.left - 8, y + 3);
        }

        // X-axis ticks under each point
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
        this.data.forEach(point => {
            ctx.beginPath();
            ctx.moveTo(point.x, chartBottomY);
            ctx.lineTo(point.x, chartBottomY + 4);
            ctx.stroke();
        });
    },

    // Events
    addEventListeners: function () {
        this.canvas.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            let closestIndex = -1;
            let closestDist = Infinity;

            this.data.forEach((point, i) => {
                const dx = x - point.x;
                const dy = y - point.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 20 && dist < closestDist) {
                    closestDist = dist;
                    closestIndex = i;
                }
            });

            if (closestIndex !== this.hoveredPoint) {
                this.hoveredPoint = closestIndex;
                this.draw();

                if (closestIndex >= 0) {
                    this.showTooltip(e, this.data[closestIndex]);
                } else {
                    this.hideTooltip();
                }
            }
        });

        this.canvas.addEventListener('mouseleave', () => {
            this.hoveredPoint = null;
            this.draw();
            this.hideTooltip();
        });

        window.addEventListener('resize', () => {
            this.setupCanvas();
            this.draw();
        });
    },

    // Tooltip
    // Show tooltip
    showTooltip: function (e, point) {
        if (!this.tooltip) return;

        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        const fullDate = point.day.toLocaleDateString('en-US', options);

        this.tooltip.innerHTML = `
      <div style="font-weight: 600; margin-bottom: 4px;">${point.dayName}</div>
      <div style="font-size: 0.75rem; opacity: 0.7; margin-bottom: 6px;">${fullDate}</div>
      <div style="font-size: 0.875rem; margin-bottom: 4px;">
        <strong>Average:</strong> ${Math.round(point.temp)}°C
      </div>
      <div style="font-size: 0.875rem;">
        High: ${point.tempMax}°C | Low: ${point.tempMin}°C
      </div>
      <div style="font-size: 0.875rem; opacity: 0.8; margin-top: 4px;">
        ${WeatherStates.getDescription(point.weatherCode)}
      </div>
      <div style="border-top: 1px solid rgba(255,255,255,0.2); margin-top: 8px; padding-top: 8px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; font-size: 0.8rem;">
        <div style="text-align: center;">
          <div style="opacity: 0.7;">💨 Wind</div>
          <div style="font-weight: 600;">${point.windSpeed} km/h</div>
        </div>
        <div style="text-align: center;">
          <div style="opacity: 0.7;">💧 Humidity</div>
          <div style="font-weight: 600;">${point.humidity}%</div>
        </div>
        <div style="text-align: center;">
          <div style="opacity: 0.7;">🌧️ Rain</div>
          <div style="font-weight: 600;">${point.precipitation.toFixed(1)} mm</div>
        </div>
      </div>
    `;

        const rect = this.canvas.getBoundingClientRect();

        const scrollX = window.pageXOffset || document.documentElement.scrollLeft || 0;
        const scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;

        // Force layout so we can read real size
        this.tooltip.style.visibility = 'hidden';
        this.tooltip.style.display = 'block';

        const tooltipWidth = this.tooltip.offsetWidth || 220;
        const tooltipHeight = this.tooltip.offsetHeight || 140;
        const margin = 12; // gap between point and tooltip

        let left = scrollX + rect.left + point.x - tooltipWidth / 2;
        // place tooltip fully above the point with a small margin
        let top = scrollY + rect.top + point.y - tooltipHeight - margin;

        // Clamp inside viewport
        left = Math.max(8, Math.min(left, scrollX + window.innerWidth - tooltipWidth - 8));
        top = Math.max(8, top);

        this.tooltip.style.transform = 'none';
        this.tooltip.style.left = `${left}px`;
        this.tooltip.style.top = `${top}px`;
        this.tooltip.style.visibility = 'visible';
        this.tooltip.classList.add('active');
    },




    hideTooltip: function () {
        if (this.tooltip) {
            this.tooltip.classList.remove('active');
        }
    },

    // hex/rgb -> rgba helper
    toRgba: function (color, alpha) {
        if (color.startsWith('rgb')) {
            const noAlpha = color.replace(/rgba?\(/, '').replace(')', '');
            const parts = noAlpha.split(',').map(p => p.trim());
            const [r, g, b] = parts;
            return `rgba(${r}, ${g}, ${b}, ${alpha})`;
        }

        if (color[0] === '#') {
            let hex = color.slice(1);
            if (hex.length === 3) {
                hex = hex.split('').map(c => c + c).join('');
            }
            const r = parseInt(hex.slice(0, 2), 16);
            const g = parseInt(hex.slice(2, 4), 16);
            const b = parseInt(hex.slice(4, 6), 16);
            return `rgba(${r}, ${g}, ${b}, ${alpha})`;
        }

        return color;
    }
};

// Export for Node modules (if needed)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ForecastChart;
}
