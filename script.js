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
    const contactForm = document.getElementById('contactForm');
    const formResponse = document.getElementById('formResponse');

    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const formData = new FormData(contactForm);
            
            try {
                // Change submit button text
                const submitBtn = contactForm.querySelector('button[type="submit"]');
                const originalText = submitBtn.textContent;
                submitBtn.textContent = 'Sending...';
                submitBtn.disabled = true;

                // Send POST request to PHP script
                const response = await fetch('contact.php', {
                    method: 'POST',
                    body: formData
                });

                const data = await response.json();

                if (data.success) {
                    // Show success message
                    formResponse.textContent = data.message || 'Message sent successfully!';
                    formResponse.style.color = '#10b981'; // Green
                    contactForm.reset();
                } else {
                    // Show error message
                    formResponse.textContent = data.message || 'An error occurred. Please try again.';
                    formResponse.style.color = '#ef4444'; // Red
                }

                // Restore button
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;

                // Clear message after 5 seconds
                setTimeout(() => {
                    formResponse.textContent = '';
                }, 5000);

            } catch (error) {
                console.error('Error submitting form:', error);
                formResponse.textContent = 'Network error. Please try again later.';
                formResponse.style.color = '#ef4444'; // Red
                
                // Restore button
                const submitBtn = contactForm.querySelector('button[type="submit"]');
                submitBtn.textContent = 'Send Message';
                submitBtn.disabled = false;
            }
        });
    }
});
