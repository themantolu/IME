document.addEventListener('DOMContentLoaded', function () {
    const freqBtns = document.querySelectorAll('.freq-btn');
    const amountBtns = document.querySelectorAll('.amount-btn');
    const customAmountInput = document.getElementById('customAmount');
    const finalAmountInput = document.getElementById('finalAmount');
    const donationForm = document.getElementById('stripeDonationForm');

    // Handle Frequency selection
    freqBtns.forEach(btn => {
        btn.addEventListener('click', function () {
            // Remove active from all
            freqBtns.forEach(b => b.classList.remove('active'));
            // Add active to current
            this.classList.add('active');
            
            // Check the radio input inside it
            const radio = this.querySelector('input[type="radio"]');
            if (radio) radio.checked = true;
        });
    });

    // Handle Amount selection
    amountBtns.forEach(btn => {
        btn.addEventListener('click', function () {
            // Remove selected class from all buttons
            amountBtns.forEach(b => b.classList.remove('selected'));
            
            // Add selected to clicked button
            this.classList.add('selected');
            
            // Clear custom amount
            customAmountInput.value = '';
            
            // Update hidden input
            finalAmountInput.value = this.getAttribute('data-amount');
        });
    });

    // Handle Custom Amount input
    customAmountInput.addEventListener('input', function () {
        if (this.value) {
            // If user types in custom amount, clear selected buttons
            amountBtns.forEach(b => b.classList.remove('selected'));
            finalAmountInput.value = this.value;
        }
    });

    // Form submission validation
    donationForm.addEventListener('submit', function (e) {
        if (!finalAmountInput.value || finalAmountInput.value <= 0) {
            e.preventDefault();
            alert('Please select or enter a valid donation amount.');
        }
        // Submit proceeds normally to process-donation.php
    });

    // Stats Counting Logic
    const impactStats = document.querySelector('.impact-stats');
    const donateCounters = document.querySelectorAll('.donate-count');
    let impactCounted = false;

    if (impactStats && donateCounters.length > 0) {
        const observer = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting && !impactCounted) {
                impactCounted = true;
                donateCounters.forEach(counter => {
                    let currentFloat = 0;
                    const target = parseFloat(counter.getAttribute('data-target'));
                    const decimals = parseInt(counter.getAttribute('data-decimals')) || 0;
                    
                    const duration = 2000; 
                    const frames = duration / 30; // interval is 30ms
                    const inc = target / frames;
                    
                    const updateCount = () => {
                        if (currentFloat < target) {
                            currentFloat += inc;
                            if (currentFloat > target) currentFloat = target;
                            counter.innerText = currentFloat.toFixed(decimals);
                            
                            if (currentFloat < target) {
                                setTimeout(updateCount, 30);
                            }
                        } else {
                            counter.innerText = target.toFixed(decimals);
                        }
                    };
                    updateCount();
                });
            }
        }, { threshold: 0.5 });
        
        observer.observe(impactStats);
    }
});
