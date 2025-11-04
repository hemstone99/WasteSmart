// Mock API for demonstration
class MockAPI {
    constructor() {
        this.users = JSON.parse(localStorage.getItem('mock_users')) || [];
        this.pickups = JSON.parse(localStorage.getItem('mock_pickups')) || [];
        this.payments = JSON.parse(localStorage.getItem('mock_payments')) || [];
    }

    // User management
    async register(userData) {
        const user = {
            id: Date.now(),
            ...userData,
            ecoPoints: 50,
            createdAt: new Date().toISOString()
        };
        
        this.users.push(user);
        this.saveData();
        return { success: true, user, token: 'mock-jwt-token' };
    }

    async login(email, password) {
        const user = this.users.find(u => u.email === email && u.password === password);
        if (user) {
            return { success: true, user, token: 'mock-jwt-token' };
        }
        throw new Error('Invalid credentials');
    }

    // Pickup management
    async schedulePickup(pickupData) {
        const pickup = {
            id: Date.now(),
            ...pickupData,
            status: 'scheduled',
            createdAt: new Date().toISOString(),
            collector: null,
            payment: {
                amount: this.calculatePrice(pickupData.wasteTypes),
                status: 'pending'
            }
        };

        this.pickups.push(pickup);
        this.saveData();
        return { success: true, pickup };
    }

    async getUserPickups(userId) {
        return this.pickups.filter(p => p.userId === userId);
    }

    calculatePrice(wasteTypes) {
        const prices = {
            plastic: 50,
            glass: 75,
            paper: 40,
            organic: 30,
            electronic: 150,
            metal: 100,
            general: 20
        };

        const basePrice = 200;
        const typePrice = wasteTypes.reduce((total, type) => total + (prices[type] || 0), 0);
        return basePrice + typePrice;
    }

    // Payment management
    async processPayment(paymentData) {
        const payment = {
            id: Date.now(),
            ...paymentData,
            status: 'completed',
            processedAt: new Date().toISOString(),
            mpesaReceipt: `MP${Date.now()}`
        };

        this.payments.push(payment);
        
        // Update pickup payment status
        const pickup = this.pickups.find(p => p.id === paymentData.pickupId);
        if (pickup) {
            pickup.payment.status = 'paid';
            pickup.payment.mpesaReceipt = payment.mpesaReceipt;
            
            // Award eco points
            const user = this.users.find(u => u.id === pickup.userId);
            if (user) {
                user.ecoPoints += this.calculateEcoPoints(pickup.wasteTypes);
            }
        }

        this.saveData();
        return { success: true, payment };
    }

    calculateEcoPoints(wasteTypes) {
        const points = {
            plastic: 10,
            glass: 8,
            paper: 5,
            organic: 3,
            electronic: 15,
            metal: 12,
            general: 1
        };

        return wasteTypes.reduce((total, type) => total + (points[type] || 0), 0);
    }

    // Analytics
    getUserStats(userId) {
        const userPickups = this.pickups.filter(p => p.userId === userId);
        const completedPickups = userPickups.filter(p => p.status === 'completed');
        
        return {
            totalPickups: userPickups.length,
            completedPickups: completedPickups.length,
            totalSpent: completedPickups.reduce((total, p) => total + p.payment.amount, 0),
            totalPoints: this.users.find(u => u.id === userId)?.ecoPoints || 0,
            recycledKg: completedPickups.length * 5 // Mock data
        };
    }

    saveData() {
        localStorage.setItem('mock_users', JSON.stringify(this.users));
        localStorage.setItem('mock_pickups', JSON.stringify(this.pickups));
        localStorage.setItem('mock_payments', JSON.stringify(this.payments));
    }
}

// Initialize mock API
window.mockAPI = new MockAPI();