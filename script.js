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
});
