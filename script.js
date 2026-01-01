// Qwip Website JavaScript

// Initialize Lucide icons
document.addEventListener('DOMContentLoaded', function() {
    lucide.createIcons();
});

// Mobile menu functionality
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const navLinks = document.querySelector('.nav-links');

if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', function() {
        navLinks.classList.toggle('active');
        
        // Toggle menu icon
        const icon = mobileMenuBtn.querySelector('[data-lucide]');
        const isOpen = navLinks.classList.contains('active');
        icon.setAttribute('data-lucide', isOpen ? 'x' : 'menu');
        lucide.createIcons();
    });
}

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Intersection Observer for scroll animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe elements for scroll animations
document.querySelectorAll('.feature-card, .community-card, .step').forEach(el => {
    if (window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
        observer.observe(el);
    }
});

// Demo animation for hero section
function animateDemo() {
    const overlay = document.querySelector('.detection-overlay');
    if (!overlay) return;
    
    // Simulate processing
    overlay.innerHTML = '<div class="overlay-badge">🔄 Analyzing...</div>';
    
    setTimeout(() => {
        overlay.innerHTML = `
            <div class="overlay-badge">🤖 AI Generated</div>
            <div class="overlay-confidence">94% confidence</div>
        `;
        overlay.classList.add('ai');
    }, 2000);
}

// Start demo animation after page load
setTimeout(animateDemo, 3000);

// Restart demo animation every 10 seconds
setInterval(animateDemo, 10000);

// Navigation background opacity based on scroll
let lastScrollY = window.scrollY;

function updateNavBackground() {
    const nav = document.querySelector('.nav');
    const scrollY = window.scrollY;
    
    if (scrollY > 50) {
        nav.style.background = 'rgba(255, 255, 255, 0.98)';
    } else {
        nav.style.background = 'rgba(255, 255, 255, 0.95)';
    }
    
    lastScrollY = scrollY;
}

window.addEventListener('scroll', updateNavBackground, { passive: true });

// Download button tracking (placeholder for analytics)
document.querySelectorAll('.btn-primary, .download-btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
        // Analytics tracking would go here
        console.log('Download button clicked:', this.textContent.trim());
        
        // For now, prevent default since we don't have actual download links
        if (this.getAttribute('href').startsWith('#')) {
            e.preventDefault();
            
            // Show coming soon message
            showNotification('Browser extension coming soon! Join our beta waitlist.', 'info');
        }
    });
});

// Beta signup functionality (placeholder)
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span>${message}</span>
            <button class="notification-close">&times;</button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        notification.remove();
    }, 5000);
    
    // Manual close
    notification.querySelector('.notification-close').addEventListener('click', () => {
        notification.remove();
    });
}

// Add notification styles dynamically
const notificationStyles = `
    .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 10000;
        background: white;
        border: 1px solid rgba(0, 0, 0, 0.1);
        border-radius: 12px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
        animation: slideInRight 0.3s ease-out;
        max-width: 400px;
    }
    
    .notification-info {
        border-left: 4px solid #007bff;
    }
    
    .notification-content {
        padding: 16px 20px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
    }
    
    .notification-close {
        background: none;
        border: none;
        font-size: 20px;
        cursor: pointer;
        color: #666;
        width: 24px;
        height: 24px;
        display: flex;
        align-items: center;
        justify-content: center;
    }
    
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;

// Add styles to document
const styleSheet = document.createElement('style');
styleSheet.textContent = notificationStyles;
document.head.appendChild(styleSheet);

// Performance optimization: Debounce scroll events
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Apply debouncing to scroll handler
window.addEventListener('scroll', debounce(updateNavBackground, 10), { passive: true });

// Email signup for beta waitlist
document.addEventListener('DOMContentLoaded', function() {
    const emailForms = document.querySelectorAll('.newsletter-form, form[action*="subscribe"]');

    emailForms.forEach(form => {
        form.addEventListener('submit', async function(e) {
            e.preventDefault();

            const emailInput = form.querySelector('input[type="email"]');
            const submitBtn = form.querySelector('button[type="submit"]');

            if (!emailInput || !submitBtn) return;

            const email = emailInput.value.trim();

            // Basic validation
            if (!email || !email.includes('@')) {
                showNotification('Please enter a valid email address', 'error');
                return;
            }

            // Show loading state
            const originalBtnText = submitBtn.textContent;
            submitBtn.textContent = 'Subscribing...';
            submitBtn.disabled = true;

            try {
                const response = await fetch('/api/subscribe', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ email })
                });

                const data = await response.json();

                if (response.ok) {
                    showNotification(data.message || 'Thanks! Check your email to confirm.', 'success');
                    emailInput.value = '';
                } else {
                    showNotification(data.message || 'Subscription failed. Please try again.', 'error');
                }
            } catch (error) {
                console.error('Subscription error:', error);
                showNotification('Network error. Please try again.', 'error');
            } finally {
                submitBtn.textContent = originalBtnText;
                submitBtn.disabled = false;
            }
        });
    });
});

// Update notification styles to include success and error variants
const additionalNotificationStyles = `
    .notification-success {
        border-left: 4px solid #16a34a;
    }

    .notification-error {
        border-left: 4px solid #dc2626;
    }
`;

const additionalStyleSheet = document.createElement('style');
additionalStyleSheet.textContent = additionalNotificationStyles;
document.head.appendChild(additionalStyleSheet);