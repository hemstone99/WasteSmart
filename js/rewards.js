// Eco Rewards functionality
class RewardsManager {
    constructor() {
        this.currentUser = null;
        this.rewards = [];
        this.pointsHistory = [];
        this.init();
    }

    init() {
        this.checkAuth();
        this.loadRewardsData();
        this.setupEventListeners();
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

    async loadRewardsData() {
        // Simulate loading rewards data
        setTimeout(() => {
            this.rewards = [
                { id: 1, name: '50% Off Next Pickup', points: 500, type: 'discount' },
                { id: 2, name: '25% Off Any Pickup', points: 300, type: 'discount' },
                { id: 3, name: 'Free Pickup Voucher', points: 200, type: 'discount' },
                { id: 4, name: 'Nakumatt Voucher', points: 1000, type: 'partner' },
                { id: 5, name: 'Java House Coupon', points: 800, type: 'partner' },
                { id: 6, name: 'Cinema Tickets', points: 600, type: 'partner' },
                { id: 7, name: 'Reusable Shopping Bag', points: 1500, type: 'eco' },
                { id: 8, name: 'Stainless Steel Bottle', points: 1200, type: 'eco' },
                { id: 9, name: 'Bamboo Coffee Cup', points: 800, type: 'eco' }
            ];

            this.pointsHistory = [
                { date: '2024-01-15', description: 'Plastic & Paper Recycling', points: 15, type: 'earned', balance: 165 },
                { date: '2024-01-10', description: 'Glass & Metal Recycling', points: 20, type: 'earned', balance: 150 },
                { date: '2024-01-05', description: 'Organic Waste Collection', points: 3, type: 'earned', balance: 130 },
                { date: '2024-01-01', description: 'Welcome Bonus', points: 50, type: 'earned', balance: 127 }
            ];

            this.updatePointsBalance();
            this.updatePointsHistory();
            this.setupRewardButtons();
        }, 1000);
    }

    updatePointsBalance() {
        const totalPoints = this.currentUser.ecoPoints || 150;
        const availablePoints = totalPoints; // In real app, subtract redeemed points
        const expiringPoints = 0; // Calculate expiring points

        document.getElementById('totalPointsBalance').textContent = totalPoints;
        document.getElementById('availablePoints').textContent = availablePoints;
        document.getElementById('expiringPoints').textContent = expiringPoints;
    }

    updatePointsHistory() {
        const tableBody = document.getElementById('pointsHistoryBody');
        const emptyState = document.getElementById('pointsEmptyState');

        if (this.pointsHistory.length === 0) {
            emptyState.style.display = 'block';
            tableBody.innerHTML = '';
            return;
        }

        emptyState.style.display = 'none';
        tableBody.innerHTML = this.pointsHistory.map(transaction => `
            <tr>
                <td>${new Date(transaction.date).toLocaleDateString()}</td>
                <td>${transaction.description}</td>
                <td class="points-${transaction.type}">
                    ${transaction.type === 'earned' ? '+' : '-'}${transaction.points}
                </td>
                <td>${transaction.balance}</td>
                <td>
                    <span class="transaction-type ${transaction.type}">
                        ${transaction.type.charAt(0).toUpperCase() + transaction.type.slice(1)}
                    </span>
                </td>
            </tr>
        `).join('');
    }

    setupRewardButtons() {
        const totalPoints = this.currentUser.ecoPoints || 150;
        
        document.querySelectorAll('.btn-redeem').forEach(button => {
            const rewardCard = button.closest('.reward-card');
            const pointsRequired = parseInt(rewardCard.dataset.points);
            
            if (totalPoints < pointsRequired) {
                button.disabled = true;
                button.textContent = 'Insufficient Points';
            }
        });
    }

    redeemReward(rewardId) {
        const reward = this.rewards.find(r => r.id === rewardId);
        if (!reward) return;

        const totalPoints = this.currentUser.ecoPoints || 150;
        
        if (totalPoints < reward.points) {
            this.showNotification('Insufficient points to redeem this reward', 'error');
            return;
        }

        this.showRedemptionModal(reward);
    }

    showRedemptionModal(reward) {
        const modal = document.getElementById('redemptionModal');
        const content = document.getElementById('redemptionContent');

        content.innerHTML = `
            <div class="redemption-details">
                <h3>${reward.name}</h3>
                <p>You are about to redeem this reward for <strong>${reward.points} points</strong>.</p>
                <div class="points-balance">
                    <div>Current Balance: <strong>${this.currentUser.ecoPoints || 150} points</strong></div>
                    <div>After Redemption: <strong>${(this.currentUser.ecoPoints || 150) - reward.points} points</strong></div>
                </div>
                <div class="redemption-terms">
                    <p><strong>Terms & Conditions:</strong></p>
                    <ul>
                        <li>This reward is valid for 30 days from redemption</li>
                        <li>Cannot be combined with other offers</li>
                        <li>Non-transferable and non-refundable</li>
                    </ul>
                </div>
            </div>
        `;

        // Store current reward for confirmation
        this.currentReward = reward;
        modal.style.display = 'block';
    }

    confirmRedemption() {
        if (!this.currentReward) return;

        const btn = document.getElementById('confirmRedemptionBtn');
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
        btn.disabled = true;

        // Simulate API call
        setTimeout(() => {
            // Update user points
            this.currentUser.ecoPoints -= this.currentReward.points;
            localStorage.setItem('wastesmart_user', JSON.stringify(this.currentUser));

            // Add to points history
            this.pointsHistory.unshift({
                date: new Date().toISOString().split('T')[0],
                description: `Redeemed: ${this.currentReward.name}`,
                points: this.currentReward.points,
                type: 'redeemed',
                balance: this.currentUser.ecoPoints
            });

            this.updatePointsBalance();
            this.updatePointsHistory();
            this.setupRewardButtons();
            this.closeRedemptionModal();

            this.showNotification(
                `Successfully redeemed ${this.currentReward.name}!`, 
                'success'
            );

            btn.innerHTML = 'Confirm Redemption';
            btn.disabled = false;
        }, 2000);
    }

    closeRedemptionModal() {
        document.getElementById('redemptionModal').style.display = 'none';
        this.currentReward = null;
    }

    setupEventListeners() {
        const historyFilter = document.getElementById('historyFilter');
        if (historyFilter) {
            historyFilter.addEventListener('change', (e) => {
                this.filterPointsHistory(e.target.value);
            });
        }
    }

    filterPointsHistory(filter) {
        let filteredHistory = this.pointsHistory;

        if (filter !== 'all') {
            filteredHistory = this.pointsHistory.filter(transaction => 
                transaction.type === filter
            );
        }

        this.renderFilteredHistory(filteredHistory);
    }

    renderFilteredHistory(history) {
        const tableBody = document.getElementById('pointsHistoryBody');
        const emptyState = document.getElementById('pointsEmptyState');

        if (history.length === 0) {
            emptyState.style.display = 'block';
            tableBody.innerHTML = '';
            return;
        }

        emptyState.style.display = 'none';
        tableBody.innerHTML = history.map(transaction => `
            <tr>
                <td>${new Date(transaction.date).toLocaleDateString()}</td>
                <td>${transaction.description}</td>
                <td class="points-${transaction.type}">
                    ${transaction.type === 'earned' ? '+' : '-'}${transaction.points}
                </td>
                <td>${transaction.balance}</td>
                <td>
                    <span class="transaction-type ${transaction.type}">
                        ${transaction.type.charAt(0).toUpperCase() + transaction.type.slice(1)}
                    </span>
                </td>
            </tr>
        `).join('');
    }

    showNotification(message, type = 'info') {
        // Implement notification system
        alert(message);
    }
}

// Initialize rewards manager
document.addEventListener('DOMContentLoaded', () => {
    if (document.querySelector('.rewards-main')) {
        window.rewardsManager = new RewardsManager();
    }
});

// Global functions for HTML onclick attributes
function redeemReward(rewardId) {
    if (window.rewardsManager) {
        window.rewardsManager.redeemReward(rewardId);
    }
}

function confirmRedemption() {
    if (window.rewardsManager) {
        window.rewardsManager.confirmRedemption();
    }
}

function closeRedemptionModal() {
    if (window.rewardsManager) {
        window.rewardsManager.closeRedemptionModal();
    }
}

function logout() {
    localStorage.removeItem('wastesmart_user');
    window.location.href = '../index.html';
}