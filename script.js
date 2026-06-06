document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide Icons
    lucide.createIcons();

    // Hero Slider Logic
    const slides = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.dot');
    let currentSlide = 0;
    let slideInterval;

    function goToSlide(index) {
        slides.forEach(s => s.classList.remove('active'));
        dots.forEach(d => d.classList.remove('active'));
        
        slides[index].classList.add('active');
        dots[index].classList.add('active');
        currentSlide = index;
    }

    function nextSlide() {
        let next = (currentSlide + 1) % slides.length;
        goToSlide(next);
    }

    function startSlider() {
        if(slides.length > 0) {
            slideInterval = setInterval(nextSlide, 8000);
        }
    }

    function stopSlider() {
        clearInterval(slideInterval);
    }

    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            stopSlider();
            goToSlide(index);
            startSlider();
        });
    });

    // Initialize Slider
    startSlider();
    lucide.createIcons();

    // Stats Counting Logic
    const statsSection = document.querySelector('.stats-bar');
    const counters = document.querySelectorAll('.count-up');
    let hasCounted = false;

    if (statsSection && counters.length > 0) {
        const observer = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting && !hasCounted) {
                hasCounted = true;
                counters.forEach(counter => {
                    let currentFloat = 0;
                    const target = +counter.getAttribute('data-target');
                    
                    // Allow large numbers to take ~2.5s, small numbers ~2s
                    const duration = target > 1000 ? 2500 : 2000; 
                    const frames = duration / 30; // interval is 30ms
                    const inc = target / frames;
                    
                    const updateCount = () => {
                        if (currentFloat < target) {
                            currentFloat += inc;
                            counter.innerText = Math.ceil(currentFloat) > target ? target : Math.ceil(currentFloat);
                            setTimeout(updateCount, 30);
                        } else {
                            counter.innerText = target;
                        }
                    };
                    updateCount();
                });
            }
        }, { threshold: 0.5 });
        
        observer.observe(statsSection);
    }

    // Mobile Navigation Toggle
    const mobileToggle = document.querySelector('.mobile-toggle');
    const mobileNav = document.querySelector('.mobile-nav');

    if (mobileToggle && mobileNav) {
        mobileToggle.addEventListener('click', () => {
            mobileNav.classList.toggle('active');
            
            // Toggle icon between menu and x
            const iconElement = mobileToggle.querySelector('i');
            if (mobileNav.classList.contains('active')) {
                iconElement.setAttribute('data-lucide', 'x');
            } else {
                iconElement.setAttribute('data-lucide', 'menu');
            }
            lucide.createIcons();
        });
    }

    // Tabs Logic
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabPanes = document.querySelectorAll('.tab-pane');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all buttons and panes
            tabBtns.forEach(b => b.classList.remove('active'));
            tabPanes.forEach(p => p.classList.remove('active'));

            // Add active class to clicked button
            btn.classList.add('active');

            // Find matching pane and add active class
            const targetId = btn.getAttribute('data-tab');
            const targetPane = document.getElementById(targetId);
            if (targetPane) {
                targetPane.classList.add('active');
            }
        });
    });

    // Form Submission Handler
    const formsToHandle = ['contactForm', 'trainingInquiryForm', 'aiInquiryForm'];
    
    formsToHandle.forEach(formId => {
        const form = document.getElementById(formId);
        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                
                const formData = new FormData(form);
                
                // Dynamically inject anti-spam properties expected by mailer.php & engagement_mailer.php
                if (!formData.has('form_time')) {
                    formData.append('form_time', Math.floor(Date.now() / 1000) - 5);
                }
                if (!formData.has('hp_token')) {
                    formData.append('hp_token', '');
                }
                
                const formAction = form.getAttribute('action') || 'contact.php';
                const formMethod = form.getAttribute('method') || 'POST';
                
                const submitBtn = form.querySelector('button[type="submit"]') || form.querySelector('.submit-btn');
                const originalText = submitBtn.innerHTML;
                submitBtn.innerHTML = 'Sending...';
                submitBtn.disabled = true;
                
                let responseDiv = form.querySelector('.form-response') || document.getElementById('formResponse');
                if (!responseDiv) {
                    responseDiv = document.createElement('div');
                    responseDiv.className = 'form-response';
                    responseDiv.style.marginTop = '1rem';
                    responseDiv.style.fontWeight = '600';
                    responseDiv.style.fontSize = '0.95rem';
                    form.appendChild(responseDiv);
                }
                
                try {
                    const response = await fetch(formAction, {
                        method: formMethod,
                        body: formData
                    });
                    
                    const data = await response.json();
                    
                    if (data.success || data.status === 'success') {
                        responseDiv.textContent = data.message || 'Message sent successfully!';
                        responseDiv.style.color = '#10b981'; // Green
                        form.reset();
                    } else {
                        responseDiv.textContent = data.message || 'An error occurred. Please try again.';
                        responseDiv.style.color = '#ef4444'; // Red
                    }
                } catch (error) {
                    console.error('Error submitting form:', error);
                    responseDiv.textContent = 'Network error. Please try again later.';
                    responseDiv.style.color = '#ef4444'; // Red
                } finally {
                    submitBtn.innerHTML = originalText;
                    submitBtn.disabled = false;
                    
                    setTimeout(() => {
                        responseDiv.textContent = '';
                    }, 5000);
                }
            });
        }
    });

    // --- 3D Interactive Africa Globe ---
    // --- 3D Interactive Africa Map ---
    function initHomeGlobe() {
        const container = document.getElementById('interactive-africa-globe');
        if (!container) return;

        // Ensure we have non-zero dimensions at start
        let width = container.clientWidth || container.getBoundingClientRect().width || 350;
        let height = container.clientHeight || container.getBoundingClientRect().height || 350;

        const scene = new THREE.Scene();
        
        // Camera
        const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
        camera.position.z = 180;

        // Renderer
        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setSize(width, height);
        renderer.setPixelRatio(window.devicePixelRatio);
        container.appendChild(renderer.domElement);

        // Group to hold map and nodes
        const mapGroup = new THREE.Group();
        scene.add(mapGroup);

        // Interactive Nodes
        const nodeGeometry = new THREE.SphereGeometry(2.5, 16, 16);
        const nodes = [];
        const rings = [];

        const locations = [
            { name: 'South Africa', x: 8, y: -40 },
            { name: 'Zambia', x: 12, y: -20 },
            { name: 'Tanzania', x: 22, y: -10 },
            { name: 'Zimbabwe', x: 14, y: -27 },
            { name: 'Kenya', x: 24, y: 0 },
            { name: 'Nigeria', x: -20, y: 8 },
            { name: 'Botswana', x: 8, y: -32 },
            { name: 'Namibia', x: -4, y: -32 },
        ];

        // Load Africa Map Texture
        const textureLoader = new THREE.TextureLoader();
        const africaBase64 = 'data:image/png;base64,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';
        textureLoader.load(africaBase64, (texture) => {
            const mapGeometry = new THREE.PlaneGeometry(110, 110);
            const mapMaterial = new THREE.MeshBasicMaterial({
                map: texture,
                transparent: true,
                opacity: 0.95,
                side: THREE.DoubleSide
            });
            const mapMesh = new THREE.Mesh(mapGeometry, mapMaterial);
            mapGroup.add(mapMesh);

            // Add markers once the map is loaded
            locations.forEach(loc => {
                const nodeMesh = new THREE.Mesh(nodeGeometry, new THREE.MeshBasicMaterial({
                    color: 0xffffff,
                    transparent: true,
                    opacity: 0.9
                }));
                // Position slightly in front of the map (z = 1.5)
                nodeMesh.position.set(loc.x, loc.y, 1.5);
                nodeMesh.userData = { countryName: loc.name };
                mapGroup.add(nodeMesh);
                nodes.push(nodeMesh);

                // Pulsing Ring
                const ringGeo = new THREE.RingGeometry(3, 4.5, 16);
                const ringMat = new THREE.MeshBasicMaterial({
                    color: 0x14bed9,
                    side: THREE.DoubleSide,
                    transparent: true,
                    opacity: 0.8
                });
                const ring = new THREE.Mesh(ringGeo, ringMat);
                ring.position.set(loc.x, loc.y, 1.2);
                mapGroup.add(ring);
                rings.push({ ring, nodeMesh });
            });
        });

        // Set initial nice tilt for 3D perspective
        mapGroup.rotation.x = 0.35;
        mapGroup.rotation.y = -0.25;

        // Tooltip
        const tooltip = document.getElementById('globe-tooltip-home');

        // Mouse Drag / Tilt logic
        let isDragging = false;
        let previousMousePosition = { x: 0, y: 0 };
        let targetRotation = { x: 0.35, y: -0.25 };

        container.addEventListener('mousedown', (e) => {
            isDragging = true;
            previousMousePosition = { x: e.clientX, y: e.clientY };
            container.style.cursor = 'grabbing';
        });

        window.addEventListener('mouseup', () => {
            isDragging = false;
            if (container) container.style.cursor = 'grab';
        });

        container.addEventListener('mousemove', (e) => {
            const deltaMove = {
                x: e.clientX - previousMousePosition.x,
                y: e.clientY - previousMousePosition.y
            };

            if (isDragging) {
                // Limit the rotations to prevent flipping the flat map upside down or backward
                targetRotation.y = Math.max(-0.8, Math.min(0.8, targetRotation.y + deltaMove.x * 0.005));
                targetRotation.x = Math.max(-0.2, Math.min(0.8, targetRotation.x + deltaMove.y * 0.005));
            }
            previousMousePosition = { x: e.clientX, y: e.clientY };

            // Raycasting for hover selection
            const rect = renderer.domElement.getBoundingClientRect();
            const mouse = new THREE.Vector2(
                ((e.clientX - rect.left) / container.clientWidth) * 2 - 1,
                -((e.clientY - rect.top) / container.clientHeight) * 2 + 1
            );

            const raycaster = new THREE.Raycaster();
            raycaster.setFromCamera(mouse, camera);
            const intersects = raycaster.intersectObjects(nodes);

            if (intersects.length > 0) {
                const hoveredNode = intersects[0].object;
                const countryName = hoveredNode.userData.countryName;
                
                // Highlight
                hoveredNode.material.color.setHex(0xffc107); // yellow theme
                hoveredNode.scale.set(1.5, 1.5, 1.5);
                
                // Show tooltip
                if (tooltip) {
                    tooltip.innerHTML = countryName;
                    tooltip.style.display = 'block';
                    
                    const tempV = new THREE.Vector3();
                    hoveredNode.getWorldPosition(tempV);
                    tempV.project(camera);

                    const x = (tempV.x * 0.5 + 0.5) * container.clientWidth;
                    const y = (tempV.y * -0.5 + 0.5) * container.clientHeight;

                    tooltip.style.left = `${x}px`;
                    tooltip.style.top = `${y - 10}px`;
                }
            } else {
                nodes.forEach(node => {
                    node.material.color.setHex(0xffffff);
                    node.scale.set(1, 1, 1);
                });
                if (tooltip && !isDragging) {
                    tooltip.style.display = 'none';
                }
            }
        });

        // Touch support for mobiles
        container.addEventListener('touchstart', (e) => {
            if (e.touches.length === 1) {
                isDragging = true;
                previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
            }
        });

        container.addEventListener('touchmove', (e) => {
            if (isDragging && e.touches.length === 1) {
                const deltaMove = {
                    x: e.touches[0].clientX - previousMousePosition.x,
                    y: e.touches[0].clientY - previousMousePosition.y
                };
                targetRotation.y = Math.max(-0.8, Math.min(0.8, targetRotation.y + deltaMove.x * 0.005));
                targetRotation.x = Math.max(-0.2, Math.min(0.8, targetRotation.x + deltaMove.y * 0.005));
                previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
            }
        });

        container.addEventListener('touchend', () => {
            isDragging = false;
        });

        // Resize handler
        const resizeObserver = new ResizeObserver(() => {
            if (container.clientWidth > 0 && container.clientHeight > 0) {
                camera.aspect = container.clientWidth / container.clientHeight;
                camera.updateProjectionMatrix();
                renderer.setSize(container.clientWidth, container.clientHeight);
            }
        });
        resizeObserver.observe(container);

        // Animation Loop
        let autoTime = 0;
        function animate() {
            requestAnimationFrame(animate);

            // Smooth interpolation to target rotation
            mapGroup.rotation.x += (targetRotation.x - mapGroup.rotation.x) * 0.1;
            mapGroup.rotation.y += (targetRotation.y - mapGroup.rotation.y) * 0.1;

            // Subtle floating effect when not dragging
            if (!isDragging) {
                autoTime += 0.01;
                mapGroup.position.y = Math.sin(autoTime) * 1.5;
            }

            // Pulse rings
            const time = Date.now() * 0.003;
            rings.forEach(r => {
                const pulse = 1 + Math.sin(time) * 0.15;
                r.ring.scale.set(pulse, pulse, pulse);
            });

            renderer.render(scene, camera);
        }

        animate();
    }

    initHomeGlobe();
});
