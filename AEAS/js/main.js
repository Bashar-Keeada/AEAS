// Main JavaScript for Arab Entrepreneur Awards Sweden
// Organized by Keeada Foundation

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', function() {
    initializeLanguage();
    initializeNavigation();
    initializeAnimations();
    initializeFormValidation();
});

// ==================== NAVIGATION ====================
function initializeNavigation() {
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    
    if (navToggle) {
        navToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            const icon = navToggle.querySelector('i');
            icon.classList.toggle('fa-bars');
            icon.classList.toggle('fa-times');
        });
    }
    
    // Language switcher
    const langButtons = document.querySelectorAll('.lang-btn');
    langButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const lang = btn.getAttribute('data-lang');
            setCurrentLanguage(lang);
            translatePage(lang);
            
            // Update active state
            langButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Close mobile menu if open
            if (navMenu && navMenu.classList.contains('active')) {
                navMenu.classList.remove('active');
            }
        });
    });
    
    // Navbar scroll effect
    window.addEventListener('scroll', () => {
        const navbar = document.getElementById('navbar');
        if (navbar) {
            if (window.scrollY > 50) {
                navbar.style.background = 'rgba(26, 71, 42, 1)';
            } else {
                navbar.style.background = 'rgba(26, 71, 42, 0.95)';
            }
        }
    });
    
    // Close mobile menu when clicking outside
    document.addEventListener('click', (e) => {
        if (navMenu && navToggle) {
            if (!navMenu.contains(e.target) && !navToggle.contains(e.target)) {
                navMenu.classList.remove('active');
                const icon = navToggle.querySelector('i');
                if (icon) {
                    icon.classList.add('fa-bars');
                    icon.classList.remove('fa-times');
                }
            }
        }
    });
}

// ==================== ANIMATIONS ====================
function initializeAnimations() {
    // Counter animation for stats
    const statNumbers = document.querySelectorAll('.stat-number');
    const observerOptions = {
        threshold: 0.5,
        rootMargin: '0px'
    };
    
    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = parseInt(entry.target.getAttribute('data-count'));
                animateCounter(entry.target, target);
                counterObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    statNumbers.forEach(stat => counterObserver.observe(stat));
    
    // Fade-in animation for cards
    const cards = document.querySelectorAll('.about-card, .timeline-item, .category-card, .finalist-card');
    const cardObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '0';
                entry.target.style.transform = 'translateY(30px)';
                setTimeout(() => {
                    entry.target.style.transition = 'all 0.6s ease-out';
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }, 100);
                cardObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    cards.forEach(card => cardObserver.observe(card));
}

function animateCounter(element, target) {
    let current = 0;
    const increment = target / 50;
    const duration = 2000;
    const stepTime = duration / 50;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            current = target;
            clearInterval(timer);
        }
        element.textContent = Math.floor(current);
    }, stepTime);
}

// ==================== FORM VALIDATION ====================
function initializeFormValidation() {
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', handleFormSubmit);
        
        // Real-time validation
        const inputs = form.querySelectorAll('input, textarea, select');
        inputs.forEach(input => {
            input.addEventListener('blur', () => validateField(input));
            input.addEventListener('input', () => {
                if (input.classList.contains('invalid')) {
                    validateField(input);
                }
            });
        });
    });
}

function validateField(field) {
    const value = field.value.trim();
    let isValid = true;
    let errorMessage = '';
    
    // Required validation
    if (field.hasAttribute('required') && !value) {
        isValid = false;
        errorMessage = 'This field is required';
    }
    
    // Email validation
    if (field.type === 'email' && value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
            isValid = false;
            errorMessage = 'Please enter a valid email address';
        }
    }
    
    // Phone validation
    if (field.type === 'tel' && value) {
        const phoneRegex = /^[\d\s\-\+\(\)]+$/;
        if (!phoneRegex.test(value)) {
            isValid = false;
            errorMessage = 'Please enter a valid phone number';
        }
    }
    
    // URL validation
    if (field.type === 'url' && value) {
        try {
            new URL(value);
        } catch {
            isValid = false;
            errorMessage = 'Please enter a valid URL';
        }
    }
    
    // Display validation result
    const errorElement = field.nextElementSibling;
    if (isValid) {
        field.classList.remove('invalid');
        field.classList.add('valid');
        if (errorElement && errorElement.classList.contains('error-message')) {
            errorElement.remove();
        }
    } else {
        field.classList.remove('valid');
        field.classList.add('invalid');
        if (!errorElement || !errorElement.classList.contains('error-message')) {
            const error = document.createElement('span');
            error.className = 'error-message';
            error.textContent = errorMessage;
            error.style.color = '#d32f2f';
            error.style.fontSize = '0.85rem';
            error.style.marginTop = '4px';
            error.style.display = 'block';
            field.parentNode.insertBefore(error, field.nextSibling);
        } else {
            errorElement.textContent = errorMessage;
        }
    }
    
    return isValid;
}

function handleFormSubmit(e) {
    e.preventDefault();
    
    const form = e.target;
    const inputs = form.querySelectorAll('input, textarea, select');
    let isFormValid = true;
    
    // Validate all fields
    inputs.forEach(input => {
        if (!validateField(input)) {
            isFormValid = false;
        }
    });
    
    if (!isFormValid) {
        showNotification('Please fix the errors in the form', 'error');
        return;
    }
    
    // Collect form data
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    
    // Show loading state
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Processing...';
    
    // Simulate API call (demo mode)
    setTimeout(() => {
        console.log('Form submitted:', data);
        
        // Save to localStorage for demo
        const formType = form.getAttribute('data-form-type');
        if (formType) {
            saveFormData(formType, data);
        }
        
        // Reset form
        form.reset();
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
        
        // Show success message
        showNotification('Form submitted successfully! (Demo Mode)', 'success');
        
        // Redirect if needed
        const redirectUrl = form.getAttribute('data-redirect');
        if (redirectUrl) {
            setTimeout(() => {
                window.location.href = redirectUrl;
            }, 2000);
        }
    }, 1500);
}

// ==================== DATA MANAGEMENT (DEMO) ====================
function saveFormData(type, data) {
    const key = `awards_${type}`;
    let stored = JSON.parse(localStorage.getItem(key) || '[]');
    
    // Add timestamp and ID
    data.id = generateId();
    data.timestamp = new Date().toISOString();
    data.status = 'pending';
    
    stored.push(data);
    localStorage.setItem(key, JSON.stringify(stored));
}

function getFormData(type) {
    const key = `awards_${type}`;
    return JSON.parse(localStorage.getItem(key) || '[]');
}

function updateFormData(type, id, updates) {
    const key = `awards_${type}`;
    let stored = JSON.parse(localStorage.getItem(key) || '[]');
    const index = stored.findIndex(item => item.id === id);
    
    if (index !== -1) {
        stored[index] = { ...stored[index], ...updates };
        localStorage.setItem(key, JSON.stringify(stored));
        return true;
    }
    return false;
}

function deleteFormData(type, id) {
    const key = `awards_${type}`;
    let stored = JSON.parse(localStorage.getItem(key) || '[]');
    stored = stored.filter(item => item.id !== id);
    localStorage.setItem(key, JSON.stringify(stored));
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// ==================== NOTIFICATIONS ====================
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existing = document.querySelector('.notification');
    if (existing) {
        existing.remove();
    }
    
    // Create notification
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // Styling
    Object.assign(notification.style, {
        position: 'fixed',
        top: '100px',
        right: '20px',
        padding: '16px 24px',
        background: type === 'success' ? '#4caf50' : type === 'error' ? '#f44336' : '#2196f3',
        color: 'white',
        borderRadius: '8px',
        boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
        zIndex: '10000',
        animation: 'slideInRight 0.3s ease-out',
        maxWidth: '400px',
        fontWeight: '500'
    });
    
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}

// Add notification animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
    
    .form-field {
        margin-bottom: 1.5rem;
    }
    
    .form-field label {
        display: block;
        margin-bottom: 0.5rem;
        font-weight: 600;
        color: var(--text-dark);
    }
    
    .form-field input,
    .form-field textarea,
    .form-field select {
        width: 100%;
        padding: 12px 16px;
        border: 2px solid var(--border-color);
        border-radius: 8px;
        font-family: var(--font-body);
        font-size: 1rem;
        transition: var(--transition);
    }
    
    .form-field input:focus,
    .form-field textarea:focus,
    .form-field select:focus {
        outline: none;
        border-color: var(--primary-gold);
    }
    
    .form-field input.valid {
        border-color: #4caf50;
    }
    
    .form-field input.invalid {
        border-color: #d32f2f;
    }
    
    .form-field textarea {
        min-height: 120px;
        resize: vertical;
    }
    
    .required::after {
        content: '*';
        color: #d32f2f;
        margin-left: 4px;
    }
`;
document.head.appendChild(style);

// ==================== QR CODE GENERATION ====================
function generateQRCode(data, containerId) {
    // Simple QR code placeholder (in production, use a library like qrcode.js)
    const container = document.getElementById(containerId);
    if (!container) return;
    
    container.innerHTML = `
        <div style="width: 200px; height: 200px; background: white; border: 2px solid #ddd; display: flex; align-items: center; justify-content: center; border-radius: 8px; margin: 20px auto;">
            <div style="text-align: center; padding: 20px;">
                <div style="font-size: 48px; margin-bottom: 10px;">📱</div>
                <div style="font-size: 12px; color: #666;">QR Code</div>
                <div style="font-size: 10px; color: #999; margin-top: 5px;">${data.substring(0, 20)}...</div>
            </div>
        </div>
    `;
}

// ==================== MODAL SYSTEM ====================
function showModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }
}

function hideModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

// Close modal on outside click
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
});

// ==================== SEARCH & FILTER ====================
function initializeSearch(inputId, containerId, itemClass) {
    const searchInput = document.getElementById(inputId);
    if (!searchInput) return;
    
    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const container = document.getElementById(containerId);
        if (!container) return;
        
        const items = container.querySelectorAll(`.${itemClass}`);
        items.forEach(item => {
            const text = item.textContent.toLowerCase();
            if (text.includes(searchTerm)) {
                item.style.display = '';
            } else {
                item.style.display = 'none';
            }
        });
    });
}

// ==================== UTILITY FUNCTIONS ====================
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
}

function formatTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit' 
    });
}

// Export functions for use in other scripts
if (typeof window !== 'undefined') {
    window.AwardsApp = {
        saveFormData,
        getFormData,
        updateFormData,
        deleteFormData,
        generateId,
        showNotification,
        generateQRCode,
        showModal,
        hideModal,
        initializeSearch,
        formatDate,
        formatTime
    };
}