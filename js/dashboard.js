// Dashboard functionality
class Dashboard {
    constructor() {
        this.currentUser = null;
        this.userStats = null;
        this.pickups = [];
        this.init();
    }

    init() {
        this.checkAuth();
        this.loadUserData();
        this.loadDashboardData();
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
        const userNameElements = document.querySelectorAll('#userName, #userGreeting');
        userNameElements.forEach(element => {
            if (element.id === 'userGreeting') {
                element.textContent = this.currentUser.name.split(' ')[0];
            } else {
                element.textContent = this.currentUser.name;
            }
        });
    }

    async loadUserData() {
        // Simulate API call
        setTimeout(() => {
            this.userStats = {
                totalPickups: 12,
                recycledKg: 85,
                ecoPoints: this.currentUser.ecoPoints || 150,
                totalSavings: 2400,
                treesSaved: 8,
                co2Reduced: 120,
                waterSaved: 2500,
                energySaved: 180
            };
            this.updateStats();
        }, 1000);
    }

    async loadDashboardData() {
        // Simulate loading pickups and activity
        setTimeout(() => {
            this.pickups = [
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
                }
            ];
            this.updateUpcomingPickups();
            this.updateRecentActivity();
        }, 1500);
    }

    updateStats() {
        if (!this.userStats) return;

        document.getElementById('totalPickups').textContent = this.userStats.totalPickups;
        document.getElementById('recycledKg').textContent = this.userStats.recycledKg + ' kg';
        document.getElementById('ecoPoints').textContent = this.userStats.ecoPoints;
        document.getElementById('totalSavings').textContent = 'KES ' + this.userStats.totalSavings;
        
        // Update environmental impact
        document.getElementById('treesSaved').textContent = this.userStats.treesSaved;
        document.getElementById('co2Reduced').textContent = this.userStats.co2Reduced;
        document.getElementById('waterSaved').textContent = this.userStats.waterSaved;
        document.getElementById('energySaved').textContent = this.userStats.energySaved;

        this.renderImpactChart();
    }

    updateUpcomingPickups() {
        const container = document.getElementById('upcomingPickups');
        const upcoming = this.pickups.filter(p => p.status === 'scheduled');

        if (upcoming.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-calendar-plus"></i>
                    <p>No upcoming pickups scheduled</p>
                    <button class="btn-secondary" onclick="location.href='schedule-pickup.html'">
                        Schedule Your First Pickup
                    </button>
                </div>
            `;
            return;
        }

        container.innerHTML = upcoming.map(pickup => `
            <div class="pickup-item">
                <div class="pickup-info">
                    <div class="pickup-date">${new Date(pickup.date).toLocaleDateString()} • ${pickup.time}</div>
                    <div class="pickup-types">
                        ${pickup.wasteTypes.map(type => `
                            <span class="waste-tag">${type}</span>
                        `).join('')}
                    </div>
                </div>
                <div class="pickup-actions">
                    <span class="pickup-amount">KES ${pickup.amount}</span>
                    <button class="btn-action" onclick="viewPickupDetails('${pickup.id}')">
                        <i class="fas fa-eye"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    updateRecentActivity() {
        const container = document.getElementById('recentActivity');
        const recent = this.pickups.slice(0, 3);

        if (recent.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-history"></i>
                    <p>No recent activity</p>
                </div>
            `;
            return;
        }

        container.innerHTML = recent.map(pickup => `
            <div class="activity-item">
                <div class="activity-icon ${pickup.status}">
                    <i class="fas fa-${pickup.status === 'completed' ? 'check' : 'clock'}"></i>
                </div>
                <div class="activity-info">
                    <div class="activity-title">Pickup ${pickup.id}</div>
                    <div class="activity-description">
                        ${pickup.wasteTypes.join(', ')} • ${new Date(pickup.date).toLocaleDateString()}
                    </div>
                </div>
                <div class="activity-points">+${pickup.points}</div>
            </div>
        `).join('');
    }

    renderImpactChart() {
        const ctx = document.getElementById('impactChart').getContext('2d');
        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Trees Saved', 'CO₂ Reduced', 'Water Saved', 'Energy Saved'],
                datasets: [{
                    label: 'Environmental Impact',
                    data: [
                        this.userStats.treesSaved,
                        this.userStats.co2Reduced,
                        this.userStats.waterSaved / 100,
                        this.userStats.energySaved
                    ],
                    backgroundColor: [
                        '#10b981',
                        '#3b82f6',
                        '#06b6d4',
                        '#f59e0b'
                    ],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            display: false
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                }
            }
        });
    }

    setupEventListeners() {
        // Add any dashboard-specific event listeners here
    }
}

// Initialize dashboard when page loads
document.addEventListener('DOMContentLoaded', () => {
    window.dashboard = new Dashboard();
});

// Global functions
function logout() {
    localStorage.removeItem('wastesmart_user');
    window.location.href = '../index.html';
}

function viewPickupDetails(pickupId) {
    // Implement pickup details view
    console.log('View pickup details:', pickupId);
}