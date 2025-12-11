// Dynamic Background System
// Manages background image transitions based on weather and time of day

const BackgroundSystem = {
    container: null,
    layer1: null,
    layer2: null,
    currentLayer: 1,
    currentBackground: null,

    // Initialize the background system
    init: function () {
        this.container = document.getElementById('backgroundContainer');
        this.layer1 = document.getElementById('bgLayer1');
        this.layer2 = document.getElementById('bgLayer2');

        // Set initial layer as active
        if (this.layer1) {
            this.layer1.classList.add('active', 'zoom-in');
        }
    },

    // Update background based on weather and time
    update: function (weatherCode, timeOfDay, cloudCover = 0) {
        const weatherState = WeatherStates.getState(weatherCode);
        const backgroundKey = `${timeOfDay}_${weatherState}`;

        // Don't update if same background
        if (this.currentBackground === backgroundKey) {
            return;
        }

        console.log(`Updating background: ${timeOfDay} + ${weatherState}`);

        // Get the background image path
        const imagePath = this.getBackgroundPath(timeOfDay, weatherState);

        // Fade to new background
        this.transitionToBackground(imagePath);

        this.currentBackground = backgroundKey;
    },

    // Get background image path
    getBackgroundPath: function (timeOfDay, weatherState) {
        return `assets/backgrounds/${timeOfDay}/${weatherState}.jpg`;
    },

    // Transition to new background with smooth fade
    transitionToBackground: function (imagePath) {
        const nextLayer = this.currentLayer === 1 ? this.layer2 : this.layer1;
        const prevLayer = this.currentLayer === 1 ? this.layer1 : this.layer2;

        // Preload the new image
        const img = new Image();
        img.onload = () => {
            // Set background on inactive layer
            nextLayer.style.backgroundImage = `url('${imagePath}')`;

            // Fade in new layer
            requestAnimationFrame(() => {
                nextLayer.classList.add('active', 'zoom-in');
                prevLayer.classList.remove('active');

                // Remove zoom from previous layer after transition
                setTimeout(() => {
                    prevLayer.classList.remove('zoom-in');
                }, 700);
            });

            // Switch current layer
            this.currentLayer = this.currentLayer === 1 ? 2 : 1;
        };

        img.onerror = () => {
            console.error('Failed to load background image:', imagePath);
            // Use fallback gradient
            this.useFallbackBackground(timeOfDay, weatherState); // Pass timeOfDay and weatherState
        };

        img.src = imagePath;
    },

    // Use gradient fallback if image fails to load
    useFallbackBackground: function (timeOfDayParam, weatherState) {
        const layer = this.currentLayer === 1 ? this.layer2 : this.layer1; // Determine the next layer to apply fallback to

        // Define fallback gradients based on time of day
        const gradients = {
            early_morning: 'linear-gradient(180deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
            morning: 'linear-gradient(180deg, #4A90E2 0%, #5BA3F5 50%, #87CEEB 100%)',
            afternoon: 'linear-gradient(180deg, #87CEEB 0%, #4A90E2 50%, #2E5C8A 100%)',
            evening: 'linear-gradient(180deg, #FF6B6B 0%, #FFA07A 30%, #4A5568 70%, #1a202c 100%)',
            night: 'linear-gradient(180deg, #0a0e27 0%, #1a1a2e 50%, #16213e 100%)'
        };

        layer.style.background = gradients[timeOfDayParam] || gradients.night;
        layer.style.backgroundSize = 'cover';

        console.log(`Using fallback gradient for ${timeOfDayParam}`);

        // Activate the layer with the fallback gradient
        requestAnimationFrame(() => {
            const prevLayer = this.currentLayer === 1 ? this.layer1 : this.layer2;
            layer.classList.add('active', 'zoom-in');
            prevLayer.classList.remove('active');

            setTimeout(() => {
                prevLayer.classList.remove('zoom-in');
            }, 700);
        });

        // Switch current layer
        this.currentLayer = this.currentLayer === 1 ? 2 : 1;
    },

    // Add subtle parallax effect on mouse move
    addParallaxEffect: function () {
        let ticking = false;

        document.addEventListener('mousemove', (e) => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    const x = (e.clientX / window.innerWidth - 0.5) * 20;
                    const y = (e.clientY / window.innerHeight - 0.5) * 20;

                    if (this.layer1) {
                        this.layer1.style.transform = `translate(${x}px, ${y}px) scale(1.05)`;
                    }
                    if (this.layer2) {
                        this.layer2.style.transform = `translate(${x}px, ${y}px) scale(1.05)`;
                    }

                    ticking = false;
                });

                ticking = true;
            }
        });
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = BackgroundSystem;
}
