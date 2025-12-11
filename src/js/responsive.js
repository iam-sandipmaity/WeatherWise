// Responsive Utilities for WeatherWise

const ResponsiveManager = {
    // Current breakpoint
    currentBreakpoint: null,

    // Breakpoint definitions
    breakpoints: {
        tiny: 300,
        mobile: 360,
        mobileSmall: 480,
        mobileLarge: 600,
        customLayout: 800,
        tablet: 1024,
        desktop: 1200,
        desktopLarge: 1920
    },

    // Initialize responsive manager
    init: function() {
        this.detectBreakpoint();
        this.setupResizeListener();
        this.handleOrientationChange();
        this.optimizeForTouch();
        console.log('📱 Responsive Manager initialized');
    },

    // Detect current breakpoint
    detectBreakpoint: function() {
        const width = window.innerWidth;
        let breakpoint = 'desktopLarge';

        if (width <= this.breakpoints.tiny) {
            breakpoint = 'tiny';
        } else if (width <= this.breakpoints.mobile) {
            breakpoint = 'mobile';
        } else if (width <= this.breakpoints.mobileSmall) {
            breakpoint = 'mobileSmall';
        } else if (width <= this.breakpoints.mobileLarge) {
            breakpoint = 'mobileLarge';
        } else if (width <= this.breakpoints.customLayout) {
            breakpoint = 'customLayout';
        } else if (width <= this.breakpoints.tablet) {
            breakpoint = 'tablet';
        } else if (width <= this.breakpoints.desktop) {
            breakpoint = 'desktop';
        }

        // Only update if breakpoint changed
        if (this.currentBreakpoint !== breakpoint) {
            const oldBreakpoint = this.currentBreakpoint;
            this.currentBreakpoint = breakpoint;
            this.onBreakpointChange(oldBreakpoint, breakpoint);
        }

        return breakpoint;
    },

    // Handle breakpoint changes
    onBreakpointChange: function(oldBreakpoint, newBreakpoint) {
        console.log(`📱 Breakpoint changed: ${oldBreakpoint} → ${newBreakpoint}`);
        
        // Add breakpoint class to body
        if (oldBreakpoint) {
            document.body.classList.remove(`breakpoint-${oldBreakpoint}`);
        }
        document.body.classList.add(`breakpoint-${newBreakpoint}`);

        // Adjust UI based on breakpoint
        this.adjustForecastDisplay(newBreakpoint);
        this.adjustChartDisplay(newBreakpoint);
        this.adjustGlobeSize(newBreakpoint);
        this.adjustModalSizes(newBreakpoint);
    },

    // Setup resize listener with debounce
    setupResizeListener: function() {
        let resizeTimer;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                this.detectBreakpoint();
                this.handleOrientationChange();
            }, 150);
        });
    },

    // Handle orientation changes
    handleOrientationChange: function() {
        const orientation = window.innerHeight > window.innerWidth ? 'portrait' : 'landscape';
        document.body.setAttribute('data-orientation', orientation);
        
        // Special handling for landscape on mobile
        if (orientation === 'landscape' && this.isMobile()) {
            this.optimizeForLandscape();
        }
    },

    // Check if device is mobile
    isMobile: function() {
        return this.currentBreakpoint === 'tiny' || 
               this.currentBreakpoint === 'mobile' ||
               this.currentBreakpoint === 'mobileSmall' ||
               this.currentBreakpoint === 'mobileLarge' ||
               this.currentBreakpoint === 'customLayout';
    },

    // Check if device is tablet
    isTablet: function() {
        return this.currentBreakpoint === 'tablet';
    },

    // Check if device is desktop
    isDesktop: function() {
        return this.currentBreakpoint === 'desktop' || 
               this.currentBreakpoint === 'desktopLarge';
    },

    // Optimize for touch devices
    optimizeForTouch: function() {
        const isTouchDevice = ('ontouchstart' in window) || 
                            (navigator.maxTouchPoints > 0) || 
                            (navigator.msMaxTouchPoints > 0);

        if (isTouchDevice) {
            document.body.classList.add('touch-device');
            
            // Add touch-specific event handlers
            this.setupTouchHandlers();
        } else {
            document.body.classList.add('no-touch');
        }
    },

    // Setup touch-specific handlers
    setupTouchHandlers: function() {
        // Prevent double-tap zoom on buttons
        const buttons = document.querySelectorAll('button, .day-card, .recent-item');
        buttons.forEach(button => {
            button.addEventListener('touchend', (e) => {
                e.preventDefault();
                button.click();
            }, { passive: false });
        });

        // Add touch feedback
        document.addEventListener('touchstart', (e) => {
            if (e.target.closest('button, .day-card, .glass-card, .recent-item')) {
                e.target.closest('button, .day-card, .glass-card, .recent-item')
                    .classList.add('touch-active');
            }
        });

        document.addEventListener('touchend', (e) => {
            const touchActive = document.querySelectorAll('.touch-active');
            touchActive.forEach(el => el.classList.remove('touch-active'));
        });
    },

    // Optimize for landscape mobile
    optimizeForLandscape: function() {
        // Reduce padding and spacing in landscape mode
        const centerSection = document.querySelector('.center-section');
        if (centerSection) {
            centerSection.style.padding = '0.5rem 0';
        }

        // Hide sun/moon on landscape mobile
        const sunMoonSection = document.querySelector('.sun-moon-section');
        if (sunMoonSection && window.innerHeight < 500) {
            sunMoonSection.style.display = 'none';
        }
    },

    // Adjust forecast display based on screen size
    adjustForecastDisplay: function(breakpoint) {
        const forecastDays = document.getElementById('forecastDays');
        if (!forecastDays) return;

        // Show fewer days on mobile
        const dayCards = forecastDays.querySelectorAll('.day-card');
        const visibleDays = this.getVisibleDaysCount(breakpoint);

        dayCards.forEach((card, index) => {
            if (index < visibleDays) {
                card.style.display = '';
            } else if (this.isMobile()) {
                card.style.display = 'none';
            }
        });

        // Add "Show more" button on mobile if hidden cards exist
        if (this.isMobile() && dayCards.length > visibleDays) {
            this.addShowMoreButton(forecastDays, dayCards, visibleDays);
        }
    },

    // Get number of visible days based on breakpoint
    getVisibleDaysCount: function(breakpoint) {
        const counts = {
            tiny: 5,
            mobile: 5,
            mobileSmall: 7,
            mobileLarge: 10,
            customLayout: 12,
            tablet: 15,
            desktop: 15,
            desktopLarge: 15
        };
        return counts[breakpoint] || 15;
    },

    // Add show more button for forecast
    addShowMoreButton: function(container, cards, visibleCount) {
        // Remove existing button if present
        const existingBtn = container.querySelector('.show-more-forecast');
        if (existingBtn) existingBtn.remove();

        const button = document.createElement('button');
        button.className = 'show-more-forecast';
        button.textContent = `Show ${cards.length - visibleCount} more days`;
        button.style.cssText = `
            width: 100%;
            padding: 1rem;
            margin-top: 1rem;
            background: rgba(255,255,255,0.1);
            border: 1px solid rgba(255,255,255,0.2);
            border-radius: 8px;
            color: white;
            cursor: pointer;
            font-size: 0.875rem;
        `;

        button.addEventListener('click', () => {
            cards.forEach(card => card.style.display = '');
            button.remove();
        });

        container.appendChild(button);
    },

    // Adjust chart display
    adjustChartDisplay: function(breakpoint) {
        const chartCanvas = document.getElementById('forecastChart');
        if (!chartCanvas) return;

        // Adjust chart height based on screen size
        const heights = {
            tiny: 120,
            mobile: 140,
            mobileSmall: 160,
            mobileLarge: 180,
            customLayout: 180,
            tablet: 200,
            desktop: 240,
            desktopLarge: 260
        };

        chartCanvas.style.height = `${heights[breakpoint] || 240}px`;

        // Trigger chart redraw if chart exists
        if (window.ChartManager && window.ChartManager.chart) {
            window.ChartManager.chart.resize();
        }
    },

    // Adjust globe size
    adjustGlobeSize: function(breakpoint) {
        const globeContainer = document.getElementById('globeContainer');
        if (!globeContainer) return;

        const sizes = {
            tiny: 200,
            mobile: 220,
            mobileSmall: 240,
            mobileLarge: 260,
            customLayout: 260,
            tablet: 280,
            desktop: 300,
            desktopLarge: 320
        };

        globeContainer.style.height = `${sizes[breakpoint] || 300}px`;

        // Notify globe to resize if it exists
        if (window.GlobeManager && window.GlobeManager.resize) {
            setTimeout(() => window.GlobeManager.resize(), 100);
        }
    },

    // Adjust modal sizes
    adjustModalSizes: function(breakpoint) {
        const modals = document.querySelectorAll('.search-modal, .globe-modal');
        
        modals.forEach(modal => {
            if (this.isMobile()) {
                modal.style.padding = '0.5rem';
            } else {
                modal.style.padding = '';
            }
        });
    },

    // Get optimal number of columns for forecast
    getOptimalColumns: function() {
        const width = window.innerWidth;
        if (width <= 300) return 1;
        if (width <= 360) return 1;
        if (width <= 480) return 2;
        if (width <= 600) return 2;
        if (width <= 800) return 3;
        if (width <= 1024) return 4;
        return 8;
    },

    // Check if reduced motion is preferred
    prefersReducedMotion: function() {
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    },

    // Get device pixel ratio
    getDevicePixelRatio: function() {
        return window.devicePixelRatio || 1;
    },

    // Check if high DPI display
    isHighDPI: function() {
        return this.getDevicePixelRatio() > 1;
    },

    // Get safe area insets (for notched devices)
    getSafeAreaInsets: function() {
        const style = getComputedStyle(document.documentElement);
        return {
            top: parseInt(style.getPropertyValue('--sat') || 0),
            right: parseInt(style.getPropertyValue('--sar') || 0),
            bottom: parseInt(style.getPropertyValue('--sab') || 0),
            left: parseInt(style.getPropertyValue('--sal') || 0)
        };
    },

    // Apply safe area padding
    applySafeAreaPadding: function() {
        const insets = this.getSafeAreaInsets();
        const container = document.querySelector('.app-container');
        
        if (container && (insets.top || insets.bottom)) {
            container.style.paddingTop = `calc(var(--space-lg) + ${insets.top}px)`;
            container.style.paddingBottom = `calc(var(--space-lg) + ${insets.bottom}px)`;
        }
    },

    // Log device info for debugging
    logDeviceInfo: function() {
        console.log('📱 Device Info:', {
            breakpoint: this.currentBreakpoint,
            width: window.innerWidth,
            height: window.innerHeight,
            orientation: window.innerHeight > window.innerWidth ? 'portrait' : 'landscape',
            pixelRatio: this.getDevicePixelRatio(),
            touch: 'ontouchstart' in window,
            reducedMotion: this.prefersReducedMotion()
        });
    }
};

// Auto-initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => ResponsiveManager.init());
} else {
    ResponsiveManager.init();
}

// Export for use in other modules
if (typeof window !== 'undefined') {
    window.ResponsiveManager = ResponsiveManager;
}
