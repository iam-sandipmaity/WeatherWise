// Interactive 3D Globe using Three.js
// Shows real Earth with markers for selected cities

const Globe3D = {
    scene: null,
    camera: null,
    renderer: null,
    globe: null,
    marker: null,
    container: null,
    animationId: null,
    isInitialized: false,
    isDragging: false,
    isRotatingToMarker: false, // Flag to track if rotating to show marker
    previousMousePosition: { x: 0, y: 0 },
    rotationVelocity: { x: 0, y: 0 },

    // Center point for rotation (longitude of selected location)
    rotationCenterLongitude: 0,

    // Modal globe properties
    modalScene: null,
    modalCamera: null,
    modalRenderer: null,
    modalGlobe: null,
    modalContainer: null,
    modalAnimationId: null,
    modalIsInitialized: false,
    modalIsDragging: false,
    raycaster: null,
    mouseVector: null,

    // Initialize the 3D globe
    init: function (containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) {
            console.error('Globe container not found');
            return;
        }

        // Check if Three.js is loaded
        if (typeof THREE === 'undefined') {
            console.error('Three.js not loaded');
            return;
        }

        console.log('Starting globe initialization...');

        const success = this.setupScene();
        if (!success) {
            console.warn('Setup scene failed, retrying in 100ms...');
            setTimeout(() => this.init(containerId), 100);
            return;
        }

        this.createGlobe();
        this.createMarker();
        this.setupLighting();

        // Set isInitialized BEFORE starting animation
        this.isInitialized = true;
        console.log('3D Globe initialized successfully!');

        this.setupControls();
        this.animate(); // Start animation loop AFTER isInitialized is true
        
        // Auto-fit globe after initialization
        setTimeout(() => safeFitGlobe(), 100);
    },

    // Setup Three.js scene
    setupScene: function () {
        // Get parent container (#globeCard) size for accurate dimensions
        const parent = this.container.parentElement;
        const size = parent ? Math.min(parent.clientWidth, parent.clientHeight) : this.container.clientWidth;
        
        console.log(`Globe size: ${size}x${size}`);

        // Validate container has size
        if (size === 0) {
            console.error('Globe container has zero size!');
            return false; // Return false to indicate failure
        }

        // Scene
        this.scene = new THREE.Scene();

        // Camera (use 1:1 aspect for perfect circle)
        this.camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
        this.camera.position.z = 3;

        // Renderer
        this.renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: true
        });
        this.renderer.setSize(size, size);
        this.renderer.setPixelRatio(window.devicePixelRatio);

        console.log('WebGL Renderer created successfully');

        // Clear existing canvas if any
        const existingCanvas = this.container.querySelector('canvas');
        if (existingCanvas) {
            existingCanvas.remove();
        }

        this.container.appendChild(this.renderer.domElement);
        console.log('Canvas appended to container');

        // Handle window resize
        window.addEventListener('resize', () => this.onWindowResize());

        return true; // Return true to indicate success
    },

    // Create the Earth globe
    createGlobe: function () {
        const geometry = new THREE.SphereGeometry(1, 64, 64);

        // Create material with Earth texture (using procedural texture as fallback)
        const material = new THREE.MeshPhongMaterial({
            color: 0x2233ff,
            emissive: 0x112244,
            shininess: 5,
            transparent: true,
            opacity: 0.9
        });

        // Try to load Earth texture
        const textureLoader = new THREE.TextureLoader();
        textureLoader.load(
            'https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg',
            (texture) => {
                material.map = texture;
                material.needsUpdate = true;
            },
            undefined,
            (error) => {
                console.log('Using fallback globe appearance');
            }
        );

        this.globe = new THREE.Mesh(geometry, material);
        this.scene.add(this.globe);

        // Add atmosphere glow
        this.createAtmosphere();

        // Add subtle grid lines
        this.addGridLines();
    },

    // Create atmosphere glow effect
    createAtmosphere: function () {
        const geometry = new THREE.SphereGeometry(1.05, 64, 64);
        const material = new THREE.MeshBasicMaterial({
            color: 0x4A90E2,
            transparent: true,
            opacity: 0.1,
            side: THREE.BackSide
        });
        const atmosphere = new THREE.Mesh(geometry, material);
        this.scene.add(atmosphere);
    },

    // Add latitude/longitude grid lines
    addGridLines: function () {
        const gridMaterial = new THREE.LineBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.15
        });

        // Latitude lines
        for (let lat = -80; lat <= 80; lat += 20) {
            const points = [];
            for (let lon = 0; lon <= 360; lon += 5) {
                const phi = (90 - lat) * (Math.PI / 180);
                const theta = lon * (Math.PI / 180);
                const x = Math.sin(phi) * Math.cos(theta);
                const y = Math.cos(phi);
                const z = Math.sin(phi) * Math.sin(theta);
                points.push(new THREE.Vector3(x, y, z));
            }
            const geometry = new THREE.BufferGeometry().setFromPoints(points);
            const line = new THREE.Line(geometry, gridMaterial);
            this.globe.add(line);
        }

        // Longitude lines
        for (let lon = 0; lon < 360; lon += 20) {
            const points = [];
            for (let lat = -90; lat <= 90; lat += 5) {
                const phi = (90 - lat) * (Math.PI / 180);
                const theta = lon * (Math.PI / 180);
                const x = Math.sin(phi) * Math.cos(theta);
                const y = Math.cos(phi);
                const z = Math.sin(phi) * Math.sin(theta);
                points.push(new THREE.Vector3(x, y, z));
            }
            const geometry = new THREE.BufferGeometry().setFromPoints(points);
            const line = new THREE.Line(geometry, gridMaterial);
            this.globe.add(line);
        }
    },

    // Create city marker
    createMarker: function () {
        // Marker sphere - using MeshStandardMaterial for emissive support
        const geometry = new THREE.SphereGeometry(0.02, 16, 16);
        const material = new THREE.MeshStandardMaterial({
            color: 0xff5555,
            emissive: 0xff3333,
            emissiveIntensity: 0.8,
            metalness: 0.5,
            roughness: 0.3
        });
        this.marker = new THREE.Mesh(geometry, material);

        // Add pulsing glow
        const glowGeometry = new THREE.SphereGeometry(0.04, 16, 16);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: 0xff5555,
            transparent: true,
            opacity: 0.3
        });
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        this.marker.add(glow);

        // Animate glow
        this.marker.userData.glowScale = 1;
        this.marker.userData.glowDirection = 1;

        this.globe.add(this.marker);
    },

    // Setup lighting
    setupLighting: function () {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambientLight);

        // Directional light (simulating sun)
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(5, 3, 5);
        this.scene.add(directionalLight);

        // Point light for highlight
        const pointLight = new THREE.PointLight(0x4A90E2, 0.5);
        pointLight.position.set(-5, 0, 5);
        this.scene.add(pointLight);
    },

    // Setup mouse controls
    setupControls: function () {
        const canvas = this.renderer.domElement;

        canvas.addEventListener('mousedown', (e) => {
            this.isDragging = true;
            this.previousMousePosition = { x: e.clientX, y: e.clientY };
        });

        canvas.addEventListener('mousemove', (e) => {
            if (this.isDragging) {
                const deltaX = e.clientX - this.previousMousePosition.x;
                const deltaY = e.clientY - this.previousMousePosition.y;

                this.rotationVelocity.y = deltaX * 0.005;
                this.rotationVelocity.x = deltaY * 0.005;

                this.globe.rotation.y += this.rotationVelocity.y;
                this.globe.rotation.x += this.rotationVelocity.x;

                this.previousMousePosition = { x: e.clientX, y: e.clientY };
            }
        });

        canvas.addEventListener('mouseup', () => {
            this.isDragging = false;
        });

        canvas.addEventListener('mouseleave', () => {
            this.isDragging = false;
        });

        // Touch controls for mobile
        canvas.addEventListener('touchstart', (e) => {
            if (e.touches.length === 1) {
                this.isDragging = true;
                this.previousMousePosition = {
                    x: e.touches[0].clientX,
                    y: e.touches[0].clientY
                };
            }
        });

        canvas.addEventListener('touchmove', (e) => {
            if (this.isDragging && e.touches.length === 1) {
                const deltaX = e.touches[0].clientX - this.previousMousePosition.x;
                const deltaY = e.touches[0].clientY - this.previousMousePosition.y;

                this.globe.rotation.y += deltaX * 0.005;
                this.globe.rotation.x += deltaY * 0.005;

                this.previousMousePosition = {
                    x: e.touches[0].clientX,
                    y: e.touches[0].clientY
                };
            }
        });

        canvas.addEventListener('touchend', () => {
            this.isDragging = false;
        });
    },

    // Update marker position based on lat/lon
    setMarkerPosition: function (latitude, longitude) {
        if (!this.marker) return;

        // Convert lat/lon to 3D coordinates
        const phi = (90 - latitude) * (Math.PI / 180);
        const theta = (longitude + 180) * (Math.PI / 180);

        const x = -Math.sin(phi) * Math.cos(theta);
        const y = Math.cos(phi);
        const z = Math.sin(phi) * Math.sin(theta);

        this.marker.position.set(x, y, z);

        // Store the longitude as the rotation center
        this.rotationCenterLongitude = longitude;

        // Smoothly rotate globe to show marker
        this.rotateToMarker(latitude, longitude);
        
        // Auto-fit globe after marker update
        setTimeout(() => safeFitGlobe(), 50);
    },

    // Rotate globe to show marker
    rotateToMarker: function (latitude, longitude) {
        // Disable auto-rotation during manual rotation to marker
        this.isRotatingToMarker = true;

        const targetRotationY = -(longitude * Math.PI / 180);
        const targetRotationX = (latitude * Math.PI / 180) * 0.3; // Reduced rotation on X axis

        // Animate rotation smoothly
        const animate = () => {
            const currentY = this.globe.rotation.y;
            const currentX = this.globe.rotation.x;

            const diffY = targetRotationY - currentY;
            const diffX = targetRotationX - currentX;

            if (Math.abs(diffY) > 0.01 || Math.abs(diffX) > 0.01) {
                this.globe.rotation.y += diffY * 0.1;
                this.globe.rotation.x += diffX * 0.1;
                requestAnimationFrame(animate);
            } else {
                // Animation complete - set final position and re-enable auto-rotation
                this.globe.rotation.y = targetRotationY;
                this.globe.rotation.x = targetRotationX;
                this.isRotatingToMarker = false;
                console.log('Globe rotation complete, auto-rotation resumed');
                
                // Auto-fit globe after rotation completes
                safeFitGlobe();
            }
        };

        animate();
    },

    // Animation loop
    animate: function () {
        if (!this.isInitialized) {
            console.warn('Animate called but globe not initialized');
            return;
        }

        this.animationId = requestAnimationFrame(() => this.animate());

        // Auto-rotate when not dragging AND not rotating to marker
        if (!this.isDragging && !this.isRotatingToMarker) {
            // Rotate around the selected location's longitude
            // This creates a gentle oscillating rotation centered on the marker
            const baseRotation = -(this.rotationCenterLongitude * Math.PI / 180);
            const timeOffset = Date.now() * 0.0001; // Slow oscillation
            const oscillationRange = 40 * (Math.PI / 180); // ±40 degrees

            // Smoothly oscillate around the center longitude
            this.globe.rotation.y = baseRotation + Math.sin(timeOffset) * oscillationRange;

            this.rotationVelocity.y *= 0.95;
            this.rotationVelocity.x *= 0.95;
        }

        // Animate marker glow
        if (this.marker && this.marker.children[0]) {
            const glow = this.marker.children[0];
            this.marker.userData.glowScale += 0.02 * this.marker.userData.glowDirection;

            if (this.marker.userData.glowScale > 1.5) {
                this.marker.userData.glowDirection = -1;
            } else if (this.marker.userData.glowScale < 1) {
                this.marker.userData.glowDirection = 1;
            }

            glow.scale.set(
                this.marker.userData.glowScale,
                this.marker.userData.glowScale,
                this.marker.userData.glowScale
            );
        }

        // Render the scene
        if (this.renderer && this.scene && this.camera) {
            this.renderer.render(this.scene, this.camera);
        } else {
            console.error('Missing renderer, scene, or camera for rendering');
        }
    },

    // Handle window resize
    onWindowResize: function () {
        if (!this.container || !this.camera || !this.renderer) return;

        // Get parent container size for accurate dimensions
        const parent = this.container.parentElement;
        const size = parent ? Math.min(parent.clientWidth, parent.clientHeight) : this.container.clientWidth;

        this.camera.aspect = 1; // Force square aspect
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(size, size);
    },

    // Update globe for new city
    updateCity: function (city) {
        if (!this.isInitialized) {
            console.log('Globe not initialized yet, will update when ready');
            return;
        }

        if (!city || !city.lat || !city.lon) {
            console.error('Invalid city data for globe update:', city);
            return;
        }

        console.log(`🌍 Updating globe for ${city.name}: ${city.lat}, ${city.lon}`);
        this.setMarkerPosition(city.lat, city.lon);
    },

    // Destroy globe and cleanup
    destroy: function () {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }

        if (this.renderer && this.container) {
            this.container.removeChild(this.renderer.domElement);
        }

        this.isInitialized = false;
    },

    // ============================================================================
    // MODAL GLOBE FUNCTIONSALITY
    // ============================================================================

    // Open globe modal
    openModal: function () {
        const modal = document.getElementById('globeModal');
        if (!modal) return;

        modal.classList.add('active');

        // Initialize modal globe if not already done
        if (!this.modalIsInitialized) {
            this.initModalGlobe();
        } else {
            // Resume animation if already initialized
            this.animateModalGlobe();
        }

        // Setup close handlers
        this.setupModalCloseHandlers();
    },

    // Close globe modal
    closeModal: function () {
        const modal = document.getElementById('globeModal');
        if (!modal) return;

        modal.classList.remove('active');

        // Stop modal animation
        if (this.modalAnimationId) {
            cancelAnimationFrame(this.modalAnimationId);
            this.modalAnimationId = null;
        }

        // Remove resize handler
        if (this.modalResizeHandler) {
            window.removeEventListener('resize', this.modalResizeHandler);
        }
    },

    // Handle modal globe resize
    onModalResize: function () {
        if (!this.modalContainer || !this.modalCamera || !this.modalRenderer) return;

        // Get square container size
        const size = this.modalContainer.clientWidth;

        // Camera always maintains 1:1 aspect ratio
        this.modalCamera.aspect = 1;
        this.modalCamera.updateProjectionMatrix();

        // Update renderer to square size
        this.modalRenderer.setSize(size, size);
    },

    // Initialize modal globe
    initModalGlobe: function () {
        this.modalContainer = document.getElementById('globeModalContainer');
        if (!this.modalContainer) {
            console.error('Modal container not found');
            return;
        }

        // Get actual container size (CSS will ensure it's square)
        const size = this.modalContainer.clientWidth;

        // Scene
        this.modalScene = new THREE.Scene();

        // Camera - use square aspect ratio (1:1)
        this.modalCamera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
        this.modalCamera.position.z = 3;

        // Renderer
        this.modalRenderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: true
        });
        this.modalRenderer.setSize(size, size);
        this.modalRenderer.setPixelRatio(window.devicePixelRatio);

        this.modalContainer.appendChild(this.modalRenderer.domElement);

        // Create globe
        this.createModalGlobe();
        this.setupModalLighting();

        // Initialize raycaster for click detection
        this.raycaster = new THREE.Raycaster();
        this.mouseVector = new THREE.Vector2();

        // Setup controls
        this.setupModalControls();

        // Handle window resize for modal globe
        this.modalResizeHandler = () => this.onModalResize();
        window.addEventListener('resize', this.modalResizeHandler);

        this.modalIsInitialized = true;
        this.animateModalGlobe();
    },

    // Create modal globe (same as small globe but without marker)
    createModalGlobe: function () {
        const geometry = new THREE.SphereGeometry(1, 64, 64);

        const material = new THREE.MeshPhongMaterial({
            color: 0x2233ff,
            emissive: 0x112244,
            shininess: 5,
            transparent: true,
            opacity: 0.9
        });

        // Load Earth texture
        const textureLoader = new THREE.TextureLoader();
        textureLoader.load(
            'https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg',
            (texture) => {
                material.map = texture;
                material.needsUpdate = true;
            }
        );

        this.modalGlobe = new THREE.Mesh(geometry, material);
        this.modalScene.add(this.modalGlobe);

        // Add atmosphere
        const atmosphereGeometry = new THREE.SphereGeometry(1.05, 64, 64);
        const atmosphereMaterial = new THREE.MeshBasicMaterial({
            color: 0x4A90E2,
            transparent: true,
            opacity: 0.1,
            side: THREE.BackSide
        });
        const atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
        this.modalScene.add(atmosphere);

        // Add grid lines (reusing same function logic)
        this.addModalGridLines();
    },

    // Add grid lines to modal globe
    addModalGridLines: function () {
        const gridMaterial = new THREE.LineBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.15
        });

        // Latitude lines
        for (let lat = -80; lat <= 80; lat += 20) {
            const points = [];
            for (let lon = 0; lon <= 360; lon += 5) {
                const phi = (90 - lat) * (Math.PI / 180);
                const theta = lon * (Math.PI / 180);
                const x = Math.sin(phi) * Math.cos(theta);
                const y = Math.cos(phi);
                const z = Math.sin(phi) * Math.sin(theta);
                points.push(new THREE.Vector3(x, y, z));
            }
            const geometry = new THREE.BufferGeometry().setFromPoints(points);
            const line = new THREE.Line(geometry, gridMaterial);
            this.modalGlobe.add(line);
        }

        // Longitude lines
        for (let lon = 0; lon < 360; lon += 20) {
            const points = [];
            for (let lat = -90; lat <= 90; lat += 5) {
                const phi = (90 - lat) * (Math.PI / 180);
                const theta = lon * (Math.PI / 180);
                const x = Math.sin(phi) * Math.cos(theta);
                const y = Math.cos(phi);
                const z = Math.sin(phi) * Math.sin(theta);
                points.push(new THREE.Vector3(x, y, z));
            }
            const geometry = new THREE.BufferGeometry().setFromPoints(points);
            const line = new THREE.Line(geometry, gridMaterial);
            this.modalGlobe.add(line);
        }
    },

    // Setup lighting for modal globe
    setupModalLighting: function () {
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.modalScene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(5, 3, 5);
        this.modalScene.add(directionalLight);

        const pointLight = new THREE.PointLight(0x4A90E2, 0.5);
        pointLight.position.set(-5, 0, 5);
        this.modalScene.add(pointLight);
    },

    // Setup modal controls
    setupModalControls: function () {
        const canvas = this.modalRenderer.domElement;

        // Click detection variables
        let clickTimeout = null;
        let isDoubleClick = false;

        // Mouse move for coordinate display
        canvas.addEventListener('mousemove', (e) => this.handleModalMouseMove(e));

        // Click for location selection (single click only, not double-click)
        canvas.addEventListener('click', (e) => {
            // If it's a double-click, ignore it
            if (isDoubleClick) {
                isDoubleClick = false;
                return;
            }

            // Set a timeout to detect if it's a single or double click
            if (clickTimeout) {
                clearTimeout(clickTimeout);
            }

            clickTimeout = setTimeout(() => {
                // It's a single click - select location
                if (!this.modalIsDragging) {
                    this.handleModalClick(e);
                }
                clickTimeout = null;
            }, 250); // Wait 250ms to see if double-click occurs
        });

        // Detect double-click to prevent location selection
        canvas.addEventListener('dblclick', (e) => {
            isDoubleClick = true;
            if (clickTimeout) {
                clearTimeout(clickTimeout);
                clickTimeout = null;
            }
        });

        // Drag controls
        let dragStartPos = null;

        canvas.addEventListener('mousedown', (e) => {
            this.modalIsDragging = false; // Reset
            dragStartPos = { x: e.clientX, y: e.clientY };
            this.previousMousePosition = { x: e.clientX, y: e.clientY };
        });

        canvas.addEventListener('mousemove', (e) => {
            if (dragStartPos) {
                const deltaX = e.clientX - this.previousMousePosition.x;
                const deltaY = e.clientY - this.previousMousePosition.y;

                // If mouse moved more than 5 pixels, consider it dragging
                if (Math.abs(e.clientX - dragStartPos.x) > 5 || Math.abs(e.clientY - dragStartPos.y) > 5) {
                    this.modalIsDragging = true;
                }

                if (this.modalIsDragging) {
                    this.modalGlobe.rotation.y += deltaX * 0.005;
                    this.modalGlobe.rotation.x += deltaY * 0.005;
                }

                this.previousMousePosition = { x: e.clientX, y: e.clientY };
            }
        });

        canvas.addEventListener('mouseup', () => {
            // Small delay before resetting drag state to allow click handler to check it
            setTimeout(() => {
                this.modalIsDragging = false;
                dragStartPos = null;
            }, 50);
        });

        canvas.addEventListener('mouseleave', () => {
            this.modalIsDragging = false;
            dragStartPos = null;
        });
    },

    // Handle mouse move in modal (show coordinates)
    handleModalMouseMove: function (event) {
        const coords = this.getLatLonFromClick(event);
        if (coords) {
            const coordsDisplay = document.getElementById('globeModalCoords');
            if (coordsDisplay) {
                coordsDisplay.textContent = `Latitude: ${coords.lat.toFixed(2)}°, Longitude: ${coords.lon.toFixed(2)}°`;
            }
        }
    },

    // Handle click in modal (select location)
    handleModalClick: function (event) {
        const coords = this.getLatLonFromClick(event);
        if (coords) {
            console.log('🌍 Selected location:', coords);

            // Close modal
            this.closeModal();

            // Rotate small globe to show selected location
            setTimeout(() => {
                if (this.isInitialized && this.marker) {
                    this.setMarkerPosition(coords.lat, coords.lon);
                }
            }, 300);

            // Trigger weather fetch for coordinates
            if (window.App && window.App.loadWeatherForCoordinates) {
                window.App.loadWeatherForCoordinates(coords.lat, coords.lon);
            }
        }
    },

    // Get lat/lon from click event using raycasting
    getLatLonFromClick: function (event) {
        if (!this.modalRenderer || !this.modalCamera || !this.modalGlobe) return null;

        const rect = this.modalRenderer.domElement.getBoundingClientRect();

        // Calculate mouse position in normalized device coordinates
        this.mouseVector.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        this.mouseVector.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

        // Update raycaster
        this.raycaster.setFromCamera(this.mouseVector, this.modalCamera);

        // Check intersection with globe
        const intersects = this.raycaster.intersectObject(this.modalGlobe);

        if (intersects.length > 0) {
            const point = intersects[0].point;

            // IMPORTANT: The intersection point is in world space
            // We need to transform it to the globe's local space to get correct lat/lon
            // Use the inverse of the globe's world matrix
            const localPoint = point.clone();
            
            // Get the inverse of the globe's world matrix
            const inverseMatrix = new THREE.Matrix4();
            inverseMatrix.copy(this.modalGlobe.matrixWorld).invert();
            
            // Transform the point from world space to local space
            localPoint.applyMatrix4(inverseMatrix);

            // Convert 3D point to lat/lon
            // Forward conversion: phi = (90 - lat) * π/180, theta = (lon + 180) * π/180
            // x = -sin(phi) * cos(theta), y = cos(phi), z = sin(phi) * sin(theta)

            // Calculate latitude from y coordinate
            const phi = Math.acos(Math.max(-1, Math.min(1, localPoint.y)));
            const lat = 90 - phi * (180 / Math.PI);

            // Calculate longitude from x and z coordinates
            // From x = -sin(phi) * cos(theta) and z = sin(phi) * sin(theta)
            // We get: theta = atan2(z, -x)
            const theta = Math.atan2(localPoint.z, -localPoint.x);
            let lon = theta * (180 / Math.PI) - 180;
            
            // Normalize longitude to [-180, 180] range
            while (lon > 180) lon -= 360;
            while (lon < -180) lon += 360;

            return { lat, lon };
        }

        return null;
    },

    // Modal animation loop
    animateModalGlobe: function () {
        if (!this.modalIsInitialized) return;

        this.modalAnimationId = requestAnimationFrame(() => this.animateModalGlobe());

        // Auto-rotate when not dragging
        if (!this.modalIsDragging) {
            this.modalGlobe.rotation.y += 0.001;
        }

        // Render
        if (this.modalRenderer && this.modalScene && this.modalCamera) {
            this.modalRenderer.render(this.modalScene, this.modalCamera);
        }
    },

    // Setup modal close handlers
    setupModalCloseHandlers: function () {
        const closeBtn = document.getElementById('globeModalClose');
        const backdrop = document.querySelector('.globe-modal-backdrop');
        const modal = document.getElementById('globeModal');

        if (closeBtn) {
            closeBtn.onclick = () => this.closeModal();
        }

        if (backdrop) {
            backdrop.onclick = () => this.closeModal();
        }

        // ESC key to close
        const handleEsc = (e) => {
            if (e.key === 'Escape' && modal && modal.classList.contains('active')) {
                this.closeModal();
                document.removeEventListener('keydown', handleEsc);
            }
        };
        document.addEventListener('keydown', handleEsc);
    }
};

// Auto-scale tiny amount if globe edges exceed visible container
function safeFitGlobe(selector = '.globe-container-3d') {
  const el = document.querySelector(selector);
  if (!el) return;

  // find the actual child renderer (canvas or renderer element)
  const child = el.querySelector('canvas, .threejs-canvas, .globe-renderer') || el.firstElementChild;
  if (!child) return;

  // reset transform before measuring
  child.style.transform = 'none';

  // small timeout to ensure layout/render settled (adjust if needed)
  requestAnimationFrame(() => {
    const parentRect = el.getBoundingClientRect();
    const childRect  = child.getBoundingClientRect();

    // if child's width/height bleed outside parent bounds (by more than 1px), scale down a tiny bit
    const bleedX = Math.max(0, (childRect.left - parentRect.left) * -1, childRect.right - parentRect.right);
    const bleedY = Math.max(0, (childRect.top - parentRect.top) * -1, childRect.bottom - parentRect.bottom);

    if (bleedX > 1 || bleedY > 1) {
      const scaleX = (parentRect.width - 2) / childRect.width;
      const scaleY = (parentRect.height - 2) / childRect.height;
      const scale = Math.min(1, scaleX, scaleY);

      // limit how much we scale (don't make it tiny)
      const safeScale = Math.max(scale, 0.88);

      child.style.transform = `scale(${safeScale})`;
      child.style.transformOrigin = 'center center';
      // add a class for debugging if you want
      el.classList.add('globe-auto-scaled');
    } else {
      child.style.transform = 'none';
      el.classList.remove('globe-auto-scaled');
    }
  });
}

// run on load + resize + when the globe is updated
window.addEventListener('load', () => safeFitGlobe());
window.addEventListener('resize', () => safeFitGlobe());
// if your globe updates after data loads, call safeFitGlobe() after render.

// Make Globe3D globally available
if (typeof window !== 'undefined') {
    window.Globe3D = Globe3D;
    window.safeFitGlobe = safeFitGlobe; // expose helper globally
}

// Export for use in other modules (CommonJS)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Globe3D;
}
