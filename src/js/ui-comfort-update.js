// Update comfort meter with outdoor comfort index
updateComfortMeter: function(comfortData) {
    if (!comfortData) return;

    const { score, label, color, details } = comfortData;

    // Update score display
    if (this.elements.comfortScore) {
        this.elements.comfortScore.textContent = score;
    }

    // Update label
    if (this.elements.comfortLabel) {
        this.elements.comfortLabel.textContent = label;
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
    }
},
