// Pickup scheduling and management
class PickupManager {
    constructor() {
        this.selectedWasteTypes = [];
        this.currentStep = 1;
        this.pickupData = {};
        this.init();
    }

    init() {
        this.checkAuth();
        this.setupWasteTypeSelection();
        this.initializeDatePicker();
        this.loadPickupHistory();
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

    setupWasteTypeSelection() {
        const wasteCards = document.querySelectorAll('.waste-type-card');
        wasteCards.forEach(card => {
            card.addEventListener('click', () => {
                const type = card.dataset.type;
                this.toggleWasteType(type, card);
            });
        });
    }

    toggleWasteType(type, card) {
        if (this.selectedWasteTypes.includes(type)) {
            this.selectedWasteTypes = this.selectedWasteTypes.filter(t => t !== type);
            card.classList.remove('selected');
        } else {
            this.selectedWasteTypes.push(type);
            card.classList.add('selected');
        }
        this.updatePriceSummary();
    }

    initializeDatePicker() {
        const dateInput = document.getElementById('pickupDate');
        if (dateInput) {
            // Set minimum date to tomorrow
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            dateInput.min = tomorrow.toISOString().split('T')[0];
        }
    }

    nextStep(step) {
        if (step === 2 && this.selectedWasteTypes.length === 0) {
            this.showNotification('Please select at least one waste type', 'error');
            return;
        }

        if (step === 3) {
            this.updateReviewSummary();
        }

        document.querySelectorAll('.wizard-step').forEach(step => {
            step.classList.remove('active');
        });
        document.getElementById(`step${step}`).classList.add('active');
        this.currentStep = step;
    }

    prevStep(step) {
        document.querySelectorAll('.wizard-step').forEach(step => {
            step.classList.remove('active');
        });
        document.getElementById(`step${step}`).classList.add('active');
        this.currentStep = step;
    }

    updatePriceSummary() {
        const basePrice = 200;
        let wasteTypePrice = 0;
        let totalPoints = 0;

        const priceMap = {
            plastic: { price: 50, points: 10 },
            glass: { price: 75, points: 8 },
            paper: { price: 40, points: 5 },
            organic: { price: 30, points: 3 },
            electronic: { price: 150, points: 15 },
            metal: { price: 100, points: 12 },
            general: { price: 20, points: 1 }
        };

        this.selectedWasteTypes.forEach(type => {
            if (priceMap[type]) {
                wasteTypePrice += priceMap[type].price;
                totalPoints += priceMap[type].points;
            }
        });

        let totalAmount = basePrice + wasteTypePrice;

        // Apply subscription discount
        let discount = 0;
        if (this.currentUser.subscription === 'premium') {
            discount = totalAmount * 0.2;
            totalAmount *= 0.8;
        } else if (this.currentUser.subscription === 'commercial') {
            discount = totalAmount * 0.3;
            totalAmount *= 0.7;
        }

        // Update waste type charges display
        const wasteChargesContainer = document.getElementById('wasteTypeCharges');
        wasteChargesContainer.innerHTML = this.selectedWasteTypes.map(type => `
            <div class="price-item">
                <span>${type.charAt(0).toUpperCase() + type.slice(1)}</span>
                <span>KES ${priceMap[type].price}</span>
            </div>
        `).join('');

        // Update discount display
        const discountElement = document.getElementById('subscriptionDiscount');
        if (discount > 0) {
            discountElement.style.display = 'flex';
            discountElement.querySelector('span:last-child').textContent = `-KES ${Math.round(discount)}`;
        } else {
            discountElement.style.display = 'none';
        }

        // Update totals
        document.getElementById('totalAmount').textContent = `KES ${Math.round(totalAmount)}`;
        document.getElementById('totalPoints').textContent = totalPoints;
    }

    updateReviewSummary() {
        const dateInput = document.getElementById('pickupDate');
        const timeInput = document.getElementById('pickupTime');
        const frequencyInput = document.querySelector('input[name="frequency"]:checked');
        const instructionsInput = document.getElementById('specialInstructions');

        document.getElementById('summaryWasteTypes').textContent = 
            this.selectedWasteTypes.map(type => type.charAt(0).toUpperCase() + type.slice(1)).join(', ') || 'None selected';
        
        document.getElementById('summaryDate').textContent = 
            dateInput.value ? new Date(dateInput.value).toLocaleDateString() : 'Not set';
        
        document.getElementById('summaryTime').textContent = 
            timeInput ? timeInput.options[timeInput.selectedIndex].text : 'Not set';
        
        document.getElementById('summaryFrequency').textContent = 
            frequencyInput ? this.formatFrequency(frequencyInput.value) : 'One-time';
        
        document.getElementById('summaryInstructions').textContent = 
            instructionsInput.value || 'None';

        // Store pickup data for confirmation
        this.pickupData = {
            wasteTypes: this.selectedWasteTypes,
            date: dateInput.value,
            time: timeInput.value,
            frequency: frequencyInput.value,
            instructions: instructionsInput.value
        };
    }

    formatFrequency(freq) {
        const frequencies = {
            once: 'One-time',
            weekly: 'Weekly',
            biweekly: 'Twice a month',
            monthly: 'Monthly'
        };
        return frequencies[freq] || freq;
    }

    async confirmBooking() {
        const btn = document.getElementById('confirmBookingBtn');
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
        btn.disabled = true;

        // Simulate API call
        setTimeout(() => {
            const pickupId = 'WS-' + Date.now().toString().slice(-6);
            const totalAmount = document.getElementById('totalAmount').textContent;
            
            // Show success modal
            document.getElementById('successPickupId').textContent = pickupId;
            document.getElementById('successDate').textContent = 
                new Date(this.pickupData.date).toLocaleDateString();
            document.getElementById('successAmount').textContent = totalAmount;
            
            document.getElementById('successModal').style.display = 'block';
            
            btn.innerHTML = '<i class="fas fa-check"></i> Confirm Booking';
            btn.disabled = false;
        }, 2000);
    }

    closeSuccessModal() {
        document.getElementById('successModal').style.display = 'none';
        // Reset form and go back to step 1
        this.selectedWasteTypes = [];
        document.querySelectorAll('.waste-type-card').forEach(card => {
            card.classList.remove('selected');
        });
        this.prevStep(1);
    }

    async loadPickupHistory() {
        const loadingState = document.getElementById('loadingState');
        const emptyState = document.getElementById('emptyState');
        const tableBody = document.getElementById('pickupsTableBody');
        const pagination = document.getElementById('pagination');

        // Show loading state
        loadingState.style.display = 'block';
        emptyState.style.display = 'none';
        tableBody.innerHTML = '';

        // Simulate API call
        setTimeout(() => {
            const mockPickups = [
                {
                    id: 'WS-001',
                    date: '2024-01-15',
                    time: '10:00-12:00',
                    wasteTypes: ['plastic', 'paper'],
                    status: 'scheduled',
                    amount: 290,
                    points: 15
                },
                {
                    id: 'WS-002',
                    date: '2024-01-10',
                    time: '14:00-16:00',
                    wasteTypes: ['glass', 'metal'],
                    status: 'completed',
                    amount: 375,
                    points: 20
                },
                {
                    id: 'WS-003',
                    date: '2024-01-05',
                    time: '08:00-10:00',
                    wasteTypes: ['organic', 'general'],
                    status: 'completed',
                    amount: 250,
                    points: 4
                }
            ];

            loadingState.style.display = 'none';

            if (mockPickups.length === 0) {
                emptyState.style.display = 'block';
                return;
            }

            // Update statistics
            this.updateHistoryStats(mockPickups);

            // Render table
            tableBody.innerHTML = mockPickups.map(pickup => `
                <tr>
                    <td>${pickup.id}</td>
                    <td>
                        <div>${new Date(pickup.date).toLocaleDateString()}</div>
                        <div class="text-muted">${pickup.time}</div>
                    </td>
                    <td>
                        <div class="waste-types">
                            ${pickup.wasteTypes.map(type => `
                                <span class="waste-tag">${type}</span>
                            `).join('')}
                        </div>
                    </td>
                    <td>
                        <span class="status-badge status-${pickup.status}">
                            ${pickup.status.replace('-', ' ')}
                        </span>
                    </td>
                    <td>KES ${pickup.amount}</td>
                    <td>+${pickup.points}</td>
                    <td>
                        <button class="btn-action" onclick="viewPickupDetails('${pickup.id}')" title="View Details">
                            <i class="fas fa-eye"></i>
                        </button>
                    </td>
                </tr>
            `).join('');

            pagination.style.display = 'flex';
        }, 1500);
    }

    updateHistoryStats(pickups) {
        const completed = pickups.filter(p => p.status === 'completed').length;
        const scheduled = pickups.filter(p => p.status === 'scheduled').length;
        const inProgress = pickups.filter(p => p.status === 'in-progress').length;

        document.getElementById('completedCount').textContent = completed;
        document.getElementById('scheduledCount').textContent = scheduled;
        document.getElementById('progressCount').textContent = inProgress;
        document.getElementById('totalCount').textContent = pickups.length;
    }

    viewPickupDetails(pickupId) {
        const pickup = this.getPickupById(pickupId);
        if (!pickup) return;

        const modal = document.getElementById('pickupDetailsModal');
        const content = document.getElementById('pickupDetailsContent');

        content.innerHTML = `
            <div class="pickup-details">
                <div class="detail-section">
                    <h4>Basic Information</h4>
                    <div class="detail-grid">
                        <div class="detail-item">
                            <span class="label">Pickup ID:</span>
                            <span class="value">${pickup.id}</span>
                        </div>
                        <div class="detail-item">
                            <span class="label">Status:</span>
                            <span class="value status-badge status-${pickup.status}">
                                ${pickup.status.replace('-', ' ')}
                            </span>
                        </div>
                        <div class="detail-item">
                            <span class="label">Scheduled Date:</span>
                            <span class="value">${new Date(pickup.date).toLocaleDateString()}</span>
                        </div>
                        <div class="detail-item">
                            <span class="label">Time Slot:</span>
                            <span class="value">${pickup.time}</span>
                        </div>
                    </div>
                </div>
                <div class="detail-section">
                    <h4>Waste Details</h4>
                    <div class="waste-details">
                        ${pickup.wasteTypes.map(type => `
                            <div class="waste-item">
                                <i class="fas fa-${this.getWasteIcon(type)}"></i>
                                <span>${type.charAt(0).toUpperCase() + type.slice(1)}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
                <div class="detail-section">
                    <h4>Payment Information</h4>
                    <div class="detail-grid">
                        <div class="detail-item">
                            <span class="label">Total Amount:</span>
                            <span class="value">KES ${pickup.amount}</span>
                        </div>
                        <div class="detail-item">
                            <span class="label">Eco Points Earned:</span>
                            <span class="value">+${pickup.points}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;

        modal.style.display = 'block';
    }

    getPickupById(pickupId) {
        // This would normally come from your data
        const mockPickups = [
            {
                id: 'WS-001',
                date: '2024-01-15',
                time: '10:00-12:00',
                wasteTypes: ['plastic', 'paper'],
                status: 'scheduled',
                amount: 290,
                points: 15
            }
        ];
        return mockPickups.find(p => p.id === pickupId);
    }

    getWasteIcon(type) {
        const icons = {
            plastic: 'wine-bottle',
            glass: 'glass-whiskey',
            paper: 'newspaper',
            organic: 'apple-alt',
            electronic: 'laptop',
            metal: 'cogs',
            general: 'trash'
        };
        return icons[type] || 'trash';
    }

    closePickupDetails() {
        document.getElementById('pickupDetailsModal').style.display = 'none';
    }

    showNotification(message, type = 'info') {
        // Implement notification system
        alert(message);
    }
}

// Initialize pickup manager based on current page
document.addEventListener('DOMContentLoaded', () => {
    if (document.querySelector('.schedule-main') || document.querySelector('.history-main')) {
        window.pickupManager = new PickupManager();
    }
});

// Global functions for HTML onclick attributes
function nextStep(step) {
    if (window.pickupManager) {
        window.pickupManager.nextStep(step);
    }
}

function prevStep(step) {
    if (window.pickupManager) {
        window.pickupManager.prevStep(step);
    }
}

function confirmBooking() {
    if (window.pickupManager) {
        window.pickupManager.confirmBooking();
    }
}

function closeSuccessModal() {
    if (window.pickupManager) {
        window.pickupManager.closeSuccessModal();
    }
}

function viewPickupDetails(pickupId) {
    if (window.pickupManager) {
        window.pickupManager.viewPickupDetails(pickupId);
    }
}

function closePickupDetails() {
    if (window.pickupManager) {
        window.pickupManager.closePickupDetails();
    }
}

function logout() {
    localStorage.removeItem('wastesmart_user');
    window.location.href = '../index.html';
}