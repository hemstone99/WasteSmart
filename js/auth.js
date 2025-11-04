// Authentication Management
class AuthManager {
    constructor() {
        this.baseURL = 'https://api.wastesmart.co.ke'; // Replace with your API URL
    }

    async login(email, password) {
        try {
            const response = await fetch(`${this.baseURL}/api/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password })
            });

            if (!response.ok) {
                throw new Error('Login failed');
            }

            const data = await response.json();
            this.setAuthToken(data.token);
            this.setUser(data.user);
            return data;
        } catch (error) {
            console.error('Login error:', error);
            throw error;
        }
    }

    async register(userData) {
        try {
            const response = await fetch(`${this.baseURL}/api/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(userData)
            });

            if (!response.ok) {
                throw new Error('Registration failed');
            }

            const data = await response.json();
            this.setAuthToken(data.token);
            this.setUser(data.user);
            return data;
        } catch (error) {
            console.error('Registration error:', error);
            throw error;
        }
    }

    setAuthToken(token) {
        localStorage.setItem('wastesmart_token', token);
    }

    getAuthToken() {
        return localStorage.getItem('wastesmart_token');
    }

    setUser(user) {
        localStorage.setItem('wastesmart_user', JSON.stringify(user));
    }

    getUser() {
        const user = localStorage.getItem('wastesmart_user');
        return user ? JSON.parse(user) : null;
    }

    logout() {
        localStorage.removeItem('wastesmart_token');
        localStorage.removeItem('wastesmart_user');
    }

    isAuthenticated() {
        return !!this.getAuthToken();
    }

    // For API calls with authentication
    async authenticatedFetch(url, options = {}) {
        const token = this.getAuthToken();
        if (token) {
            options.headers = {
                ...options.headers,
                'Authorization': `Bearer ${token}`
            };
        }

        const response = await fetch(`${this.baseURL}${url}`, options);
        if (response.status === 401) {
            this.logout();
            window.location.reload();
        }
        return response;
    }
}

// Initialize auth manager
window.authManager = new AuthManager();