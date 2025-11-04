// Main Application JavaScript
class WasteSmartApp {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.checkAuthState();
        this.initializeAnimations();
        this.initializeCounters();
    }

    setupEventListeners() {
        // Navigation
        const navToggle = document.getElementById('navToggle');
        const navMenu = document.getElementById('navMenu');
        
        if (navToggle) {
            navToggle.addEventListener('click', () => {
                navMenu.classList.toggle('active');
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
                    // Close mobile menu if open
                    navMenu.classList.remove('active');
                }
            });
        });

        // Close modals when clicking outside
        window.addEventListener('click', (e) => {
            const loginModal = document.getElementById('loginModal');
            const registerModal = document.getElementById('registerModal');
            
            if (e.target === loginModal) {
                this.closeLoginModal();
            }
            if (e.target === registerModal) {
                this.closeRegisterModal();
            }
        });

        // Form submissions
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');
        
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => this.handleRegister(e));
        }
    }

    checkAuthState() {
        const user = localStorage.getItem('wastesmart_user');
        if (user) {
            this.currentUser = JSON.parse(user);
            this.updateUIForAuth();
        }
    }

    updateUIForAuth() {
        const navAuth = document.getElementById('navAuth');
        const navUser = document.getElementById('navUser');
        const userName = document.getElementById('userName');

        if (navAuth && navUser && userName) {
            navAuth.style.display = 'none';
            navUser.style.display = 'flex';
            userName.textContent = this.currentUser.name;
        }
    }

    initializeAnimations() {
        // Intersection Observer for scroll animations
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });

        // Observe elements for animation
        document.querySelectorAll('.feature-card, .step, .waste-card, .pricing-card').forEach(el => {
            observer.observe(el);
        });
    }

    initializeCounters() {
        const usersCount = document.getElementById('usersCount');
        const pickupsCount = document.getElementById('pickupsCount');
        const recycledCount = document.getElementById('recycledCount');

        if (usersCount && pickupsCount && recycledCount) {
            this.animateCounter(usersCount, 12500, 2000);
            this.animateCounter(pickupsCount, 8450, 2000);
            this.animateCounter(recycledCount, 156200, 2000);
        }
    }

    animateCounter(element, target, duration) {
        let start = 0;
        const increment = target / (duration / 16);
        const timer = setInterval(() => {
            start += increment;
            if (start >= target) {
                element.textContent = this.formatNumber(target);
                clearInterval(timer);
            } else {
                element.textContent = this.formatNumber(Math.floor(start));
            }
        }, 16);
    }

    formatNumber(num) {
        if (num >= 1000000) {
            return (num / 1000000).toFixed(1) + 'M';
        } else if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'K';
        }
        return num.toString();
    }

    handleLogin(e) {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;

        // Mock authentication - replace with actual API call
        const mockUser = {
            id: 1,
            name: 'John Doe',
            email: email,
            role: 'resident',
            ecoPoints: 150
        };

        this.currentUser = mockUser;
        localStorage.setItem('wastesmart_user', JSON.stringify(mockUser));
        this.updateUIForAuth();
        this.closeLoginModal();
        
        // Show success message
        this.showNotification('Login successful!', 'success');
    }

    handleRegister(e) {
        e.preventDefault();
        const name = document.getElementById('registerName').value;
        const email = document.getElementById('registerEmail').value;
        const phone = document.getElementById('registerPhone').value;
        const password = document.getElementById('registerPassword').value;
        const role = document.getElementById('userRole').value;

        // Mock registration - replace with actual API call
        const mockUser = {
            id: Date.now(),
            name: name,
            email: email,
            phone: phone,
            role: role,
            ecoPoints: 50 // Welcome points
        };

        this.currentUser = mockUser;
        localStorage.setItem('wastesmart_user', JSON.stringify(mockUser));
        this.updateUIForAuth();
        this.closeRegisterModal();
        
        // Show success message
        this.showNotification('Account created successfully! Welcome to WasteSmart!', 'success');
    }

    logout() {
        this.currentUser = null;
        localStorage.removeItem('wastesmart_user');
        
        const navAuth = document.getElementById('navAuth');
        const navUser = document.getElementById('navUser');
        
        if (navAuth && navUser) {
            navAuth.style.display = 'flex';
            navUser.style.display = 'none';
        }
        
        this.showNotification('Logged out successfully', 'info');
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <span>${message}</span>
            <button onclick="this.parentElement.remove()">&times;</button>
        `;

        // Add styles
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
            z-index: 3000;
            display: flex;
            align-items: center;
            gap: 1rem;
            animation: slideInRight 0.3s ease;
        `;

        document.body.appendChild(notification);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }
}

// Global functions for HTML onclick attributes
function openLoginModal() {
    document.getElementById('loginModal').style.display = 'block';
}

function closeLoginModal() {
    document.getElementById('loginModal').style.display = 'none';
}

function openRegisterModal() {
    document.getElementById('registerModal').style.display = 'block';
}

function closeRegisterModal() {
    document.getElementById('registerModal').style.display = 'none';
}

function switchToRegister() {
    closeLoginModal();
    openRegisterModal();
}

function switchToLogin() {
    closeRegisterModal();
    openLoginModal();
}

function logout() {
    if (window.wasteSmartApp) {
        window.wasteSmartApp.logout();
    }
}

function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({ behavior: 'smooth' });
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.wasteSmartApp = new WasteSmartApp();
});