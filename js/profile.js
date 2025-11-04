// Profile Management functionality
class ProfileManager {
    constructor() {
        this.currentUser = null;
        this.isEditing = {
            personal: false,
            location: false
        };
        this.init();
    }

    init() {
        this.checkAuth();
        this.loadUserProfile();
        this.setupEventListeners();
        this.initializeForms();
    }

    checkAuth() {
        const user = localStorage.getItem('wastesmart_user');
        if (!user) {
            window.location.href = '../index.html';
            return;
        }
        this.currentUser = JSON.parse(user);
        this.updateUserInfo();
    }

    updateUserInfo() {
        const userNameElement = document.getElementById('userName');
        if (userNameElement) {
            userNameElement.textContent = this.currentUser.name;
        }
    }

    loadUserProfile() {
        // Simulate loading user profile data
        setTimeout(() => {
            // This data would normally come from your backend
            const profileData = {
                name: 'John Doe',
                email: 'john.doe@example.com',
                phone: '+254712345678',
                idNumber: '12345678',
                address: '123 Main Street, Nairobi, Kenya',
                pickupLocation: '123 Main Street, Nairobi',
                gpsCoordinates: '-1.2921, 36.8219',
                locationInstructions: 'Gate code: 1234. Please ring bell.',
                subscription: 'premium',
                nextBilling: '2024-02-15'
            };

            this.populateProfileData(profileData);
        }, 1000);
    }

    populateProfileData(data) {
        // Populate personal information
        document.getElementById('fullName').value = data.name;
        document.getElementById('email').value = data.email;
        document.getElementById('phone').value = data.phone;
        document.getElementById('idNumber').value = data.idNumber;
        document.getElementById('address').value = data.address;

        // Populate location information
        document.getElementById('pickupLocation').value = data.pickupLocation;
        document.getElementById('gpsCoordinates').value = data.gpsCoordinates;
        document.getElementById('locationInstructions').value = data.locationInstructions;

        // Update subscription display
        this.updateSubscriptionDisplay(data.subscription, data.nextBilling);
    }

    updateSubscriptionDisplay(plan, nextBilling) {
        const badge = document.querySelector('.subscription-badge');
        const planType = document.querySelector('.subscription-details .detail-item:nth-child(1) .value');
        const nextBillingElement = document.querySelector('.subscription-details .detail-item:nth-child(3) .value');

        if (badge && planType && nextBillingElement) {
            badge.className = `subscription-badge ${plan}`;
            badge.innerHTML = `
                <i class="fas fa-${plan === 'premium' ? 'crown' : plan === 'commercial' ? 'building' : 'user'}"></i>
                <span>${plan.charAt(0).toUpperCase() + plan.slice(1)} Plan</span>
            `;
            
            planType.textContent = `${plan.charAt(0).toUpperCase() + plan.slice(1)} Monthly`;
            nextBillingElement.textContent = new Date(nextBilling).toLocaleDateString();
        }
    }

    setupEventListeners() {
        // Personal form submission
        const personalForm = document.getElementById('personalForm');
        if (personalForm) {
            personalForm.addEventListener('submit', (e) => this.handlePersonalFormSubmit(e));
        }

        // Notifications form submission
        const notificationsForm = document.getElementById('notificationsForm');
        if (notificationsForm) {
            notificationsForm.addEventListener('submit', (e) => this.handleNotificationsSubmit(e));
        }

        // Password form submission
        const passwordForm = document.getElementById('passwordForm');
        if (passwordForm) {
            passwordForm.addEventListener('submit', (e) => this.handlePasswordChange(e));
        }

        // Payment form submission
        const paymentForm = document.getElementById('paymentForm');
        if (paymentForm) {
            paymentForm.addEventListener('submit', (e) => this.handlePaymentMethodAdd(e));
        }

        // Payment type change
        const paymentType = document.getElementById('paymentType');
        if (paymentType) {
            paymentType.addEventListener('change', (e) => this.handlePaymentTypeChange(e));
        }

        // Two-factor authentication toggle
        const twoFactorToggle = document.getElementById('twoFactorToggle');
        if (twoFactorToggle) {
            twoFactorToggle.addEventListener('change', (e) => this.handleTwoFactorToggle(e));
        }

        // Password strength indicator
        const newPassword = document.getElementById('newPassword');
        if (newPassword) {
            newPassword.addEventListener('input', (e) => this.updatePasswordStrength(e));
        }
    }

    initializeForms() {
        // Load saved notification preferences
        this.loadNotificationPreferences();
    }

    enableEdit(section) {
        this.isEditing[section] = true;
        const form = document.getElementById(`${section}Form`);
        const actions = document.getElementById(`${section}Actions`);

        if (form && actions) {
            const inputs = form.querySelectorAll('input, textarea, select');
            inputs.forEach(input => {
                input.disabled = false;
            });
            actions.style.display = 'flex';
        }

        // Hide edit button and show cancel/save
        const editButton = document.querySelector(`[onclick="enableEdit('${section}')"]`);
        if (editButton) {
            editButton.style.display = 'none';
        }
    }

    cancelEdit(section) {
        this.isEditing[section] = false;
        const form = document.getElementById(`${section}Form`);
        const actions = document.getElementById(`${section}Actions`);

        if (form && actions) {
            const inputs = form.querySelectorAll('input, textarea, select');
            inputs.forEach(input => {
                input.disabled = true;
            });
            actions.style.display = 'none';

            // Reset form values (in a real app, you'd reload from server)
            this.loadUserProfile();
        }

        // Show edit button again
        const editButton = document.querySelector(`[onclick="enableEdit('${section}')"]`);
        if (editButton) {
            editButton.style.display = 'flex';
        }
    }

    async handlePersonalFormSubmit(e) {
        e.preventDefault();
        
        const formData = {
            name: document.getElementById('fullName').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            idNumber: document.getElementById('idNumber').value,
            address: document.getElementById('address').value
        };

        // Show loading state
        const submitBtn = e.target.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
        submitBtn.disabled = true;

        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            // Update current user data
            this.currentUser.name = formData.name;
            this.currentUser.email = formData.email;
            localStorage.setItem('wastesmart_user', JSON.stringify(this.currentUser));
            
            this.updateUserInfo();
            this.cancelEdit('personal');
            
            this.showNotification('Profile updated successfully!', 'success');
        } catch (error) {
            this.showNotification('Failed to update profile. Please try again.', 'error');
        } finally {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }

    async handleNotificationsSubmit(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const preferences = Object.fromEntries(formData.entries());

        // Show loading state
        const submitBtn = e.target.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
        submitBtn.disabled = true;

        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            // Save preferences to localStorage (in real app, send to backend)
            localStorage.setItem('wastesmart_notifications', JSON.stringify(preferences));
            
            this.showNotification('Notification preferences saved!', 'success');
        } catch (error) {
            this.showNotification('Failed to save preferences. Please try again.', 'error');
        } finally {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }

    loadNotificationPreferences() {
        const savedPreferences = localStorage.getItem('wastesmart_notifications');
        if (savedPreferences) {
            const preferences = JSON.parse(savedPreferences);
            const form = document.getElementById('notificationsForm');
            
            Object.keys(preferences).forEach(key => {
                const input = form.querySelector(`[name="${key}"]`);
                if (input) {
                    input.checked = preferences[key] === 'on';
                }
            });
        }
    }

    changeAvatar() {
        // In a real app, this would open a file picker
        this.showNotification('Avatar change functionality would be implemented here', 'info');
    }

    useCurrentLocation() {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const lat = position.coords.latitude;
                    const lng = position.coords.longitude;
                    
                    document.getElementById('gpsCoordinates').value = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
                    this.showNotification('Location updated using GPS!', 'success');
                },
                (error) => {
                    this.showNotification('Unable to get current location. Please enable location services.', 'error');
                }
            );
        } else {
            this.showNotification('Geolocation is not supported by your browser', 'error');
        }
    }

    changeSubscription() {
        this.showNotification('Subscription change modal would open here', 'info');
    }

    viewBillingHistory() {
        this.showNotification('Billing history page would open here', 'info');
    }

    addPaymentMethod() {
        document.getElementById('paymentModal').style.display = 'block';
    }

    editPaymentMethod(methodId) {
        // In real app, load payment method data and open edit modal
        this.showNotification(`Edit payment method ${methodId}`, 'info');
    }

    removePaymentMethod(methodId) {
        if (confirm('Are you sure you want to remove this payment method?')) {
            this.showNotification(`Payment method ${methodId} removed`, 'success');
        }
    }

    handlePaymentTypeChange(e) {
        const type = e.target.value;
        const mpesaFields = document.getElementById('mpesaFields');
        const cardFields = document.getElementById('cardFields');

        if (mpesaFields && cardFields) {
            mpesaFields.style.display = type === 'mpesa' ? 'block' : 'none';
            cardFields.style.display = type === 'card' ? 'block' : 'none';
        }
    }

    async handlePaymentMethodAdd(e) {
        e.preventDefault();
        
        const type = document.getElementById('paymentType').value;
        let paymentData = {};

        if (type === 'mpesa') {
            paymentData = {
                type: 'mpesa',
                phone: document.getElementById('mpesaPhone').value
            };
        } else if (type === 'card') {
            paymentData = {
                type: 'card',
                cardNumber: document.getElementById('cardNumber').value,
                expiryDate: document.getElementById('expiryDate').value,
                cvv: document.getElementById('cvv').value,
                cardholderName: document.getElementById('cardholderName').value
            };
        }

        // Show loading state
        const submitBtn = e.target.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Adding...';
        submitBtn.disabled = true;

        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            this.closePaymentModal();
            this.showNotification('Payment method added successfully!', 'success');
            
            // Reset form
            e.target.reset();
        } catch (error) {
            this.showNotification('Failed to add payment method. Please try again.', 'error');
        } finally {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }

    changePassword() {
        document.getElementById('passwordModal').style.display = 'block';
    }

    async handlePasswordChange(e) {
        e.preventDefault();
        
        const currentPassword = document.getElementById('currentPassword').value;
        const newPassword = document.getElementById('newPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

        if (newPassword !== confirmPassword) {
            this.showNotification('New passwords do not match', 'error');
            return;
        }

        if (newPassword.length < 8) {
            this.showNotification('Password must be at least 8 characters long', 'error');
            return;
        }

        // Show loading state
        const submitBtn = e.target.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Changing...';
        submitBtn.disabled = true;

        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            this.closePasswordModal();
            this.showNotification('Password changed successfully!', 'success');
            
            // Reset form
            e.target.reset();
        } catch (error) {
            this.showNotification('Failed to change password. Please check your current password.', 'error');
        } finally {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }

    updatePasswordStrength(e) {
        const password = e.target.value;
        const strengthBar = document.querySelector('.strength-bar');
        const strengthText = document.querySelector('.strength-text');

        if (!strengthBar || !strengthText) return;

        let strength = 0;
        let color = '#dc2626';
        let text = 'Weak';

        if (password.length >= 8) strength += 25;
        if (/[A-Z]/.test(password)) strength += 25;
        if (/[0-9]/.test(password)) strength += 25;
        if (/[^A-Za-z0-9]/.test(password)) strength += 25;

        if (strength >= 75) {
            color = '#16a34a';
            text = 'Strong';
        } else if (strength >= 50) {
            color = '#f59e0b';
            text = 'Medium';
        }

        strengthBar.style.setProperty('--strength-width', `${strength}%`);
        strengthBar.style.setProperty('--strength-color', color);
        strengthText.textContent = text;
        strengthText.style.color = color;
    }

    handleTwoFactorToggle(e) {
        const enabled = e.target.checked;
        
        if (enabled) {
            this.showNotification('Two-factor authentication enabled', 'success');
        } else {
            this.showNotification('Two-factor authentication disabled', 'info');
        }
    }

    viewLoginActivity() {
        this.showNotification('Login activity page would open here', 'info');
    }

    downloadData() {
        // In real app, this would generate and download a data export
        this.showNotification('Preparing your data download...', 'info');
        
        setTimeout(() => {
            this.showNotification('Your data has been prepared and will be sent to your email', 'success');
        }, 2000);
    }

    deleteAccount() {
        if (confirm('Are you sure you want to delete your account? This action cannot be undone and all your data will be permanently lost.')) {
            if (confirm('This is your final warning. All your pickup history, rewards, and personal data will be deleted permanently. Type "DELETE" to confirm.')) {
                const userInput = prompt('Please type "DELETE" to confirm account deletion:');
                if (userInput === 'DELETE') {
                    this.performAccountDeletion();
                } else {
                    this.showNotification('Account deletion cancelled', 'info');
                }
            }
        }
    }

    async performAccountDeletion() {
        // Show loading state
        this.showNotification('Deleting your account...', 'info');

        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 3000));
            
            // Clear local data
            localStorage.removeItem('wastesmart_user');
            localStorage.removeItem('wastesmart_token');
            localStorage.removeItem('wastesmart_notifications');
            
            this.showNotification('Account deleted successfully', 'success');
            
            // Redirect to home page
            setTimeout(() => {
                window.location.href = '../index.html';
            }, 2000);
        } catch (error) {
            this.showNotification('Failed to delete account. Please try again.', 'error');
        }
    }

    closePasswordModal() {
        document.getElementById('passwordModal').style.display = 'none';
        document.getElementById('passwordForm').reset();
    }

    closePaymentModal() {
        document.getElementById('paymentModal').style.display = 'none';
        document.getElementById('paymentForm').reset();
        
        // Reset field visibility
        document.getElementById('mpesaFields').style.display = 'none';
        document.getElementById('cardFields').style.display = 'none';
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

// Initialize profile manager
document.addEventListener('DOMContentLoaded', () => {
    if (document.querySelector('.profile-main')) {
        window.profileManager = new ProfileManager();
    }
});

// Global functions for HTML onclick attributes
function enableEdit(section) {
    if (window.profileManager) {
        window.profileManager.enableEdit(section);
    }
}

function cancelEdit(section) {
    if (window.profileManager) {
        window.profileManager.cancelEdit(section);
    }
}

function changeAvatar() {
    if (window.profileManager) {
        window.profileManager.changeAvatar();
    }
}

function useCurrentLocation() {
    if (window.profileManager) {
        window.profileManager.useCurrentLocation();
    }
}

function changeSubscription() {
    if (window.profileManager) {
        window.profileManager.changeSubscription();
    }
}

function viewBillingHistory() {
    if (window.profileManager) {
        window.profileManager.viewBillingHistory();
    }
}

function addPaymentMethod() {
    if (window.profileManager) {
        window.profileManager.addPaymentMethod();
    }
}

function editPaymentMethod(methodId) {
    if (window.profileManager) {
        window.profileManager.editPaymentMethod(methodId);
    }
}

function removePaymentMethod(methodId) {
    if (window.profileManager) {
        window.profileManager.removePaymentMethod(methodId);
    }
}

function changePassword() {
    if (window.profileManager) {
        window.profileManager.changePassword();
    }
}

function closePasswordModal() {
    if (window.profileManager) {
        window.profileManager.closePasswordModal();
    }
}

function closePaymentModal() {
    if (window.profileManager) {
        window.profileManager.closePaymentModal();
    }
}

function viewLoginActivity() {
    if (window.profileManager) {
        window.profileManager.viewLoginActivity();
    }
}

function downloadData() {
    if (window.profileManager) {
        window.profileManager.downloadData();
    }
}

function deleteAccount() {
    if (window.profileManager) {
        window.profileManager.deleteAccount();
    }
}

function logout() {
    localStorage.removeItem('wastesmart_user');
    window.location.href = '../index.html';
}