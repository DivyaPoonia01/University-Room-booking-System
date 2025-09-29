/**
 * Authentication utility for managing user sessions and JWT tokens
 */
class AuthService {
    constructor() {
        this.tokenKey = 'authToken';
        this.userKey = 'userData';
        this.roleKey = 'userRole';
    }

    /**
     * Store authentication data after successful login
     */
    login(token, role, userData = null) {
        localStorage.setItem(this.tokenKey, token);
        localStorage.setItem(this.roleKey, role);
        
        if (userData) {
            localStorage.setItem(this.userKey, JSON.stringify(userData));
        }
    }

    /**
     * Clear authentication data and logout
     */
    logout() {
        localStorage.removeItem(this.tokenKey);
        localStorage.removeItem(this.userKey);
        localStorage.removeItem(this.roleKey);
        
        // Redirect to login page
        window.location.href = '/index.html';
    }

    /**
     * Check if user is currently logged in
     */
    isLoggedIn() {
        const token = localStorage.getItem(this.tokenKey);
        return token !== null && !this.isTokenExpired(token);
    }

    /**
     * Get current user's token
     */
    getToken() {
        return localStorage.getItem(this.tokenKey);
    }

    /**
     * Get current user's role
     */
    getRole() {
        return localStorage.getItem(this.roleKey);
    }

    /**
     * Get current user data
     */
    getUserData() {
        const userData = localStorage.getItem(this.userKey);
        return userData ? JSON.parse(userData) : null;
    }

    /**
     * Update stored user data
     */
    updateUserData(userData) {
        localStorage.setItem(this.userKey, JSON.stringify(userData));
    }

    /**
     * Check if token is expired (basic JWT parsing)
     */
    isTokenExpired(token) {
        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            const currentTime = Date.now() / 1000;
            return payload.exp < currentTime;
        } catch (error) {
            return true; // If we can't parse, assume expired
        }
    }

    /**
     * Check if current user has specific role
     */
    hasRole(role) {
        const userRole = this.getRole();
        return userRole === role;
    }

    /**
     * Check if current user has any of the specified roles
     */
    hasAnyRole(roles) {
        const userRole = this.getRole();
        return roles.includes(userRole);
    }

    /**
     * Check if current user is admin
     */
    isAdmin() {
        return this.hasRole('ADMIN');
    }

    /**
     * Check if current user is faculty
     */
    isFaculty() {
        return this.hasRole('FACULTY');
    }

    /**
     * Check if current user is student
     */
    isStudent() {
        return this.hasRole('STUDENT');
    }

    /**
     * Redirect to appropriate dashboard based on user role
     */
    redirectToDashboard() {
        if (!this.isLoggedIn()) {
            window.location.href = '/index.html';
            return;
        }

        const role = this.getRole();
        switch (role) {
            case 'ADMIN':
                window.location.href = '/admin.html';
                break;
            case 'FACULTY':
                window.location.href = '/faculty.html';
                break;
            case 'STUDENT':
                window.location.href = '/student.html';
                break;
            default:
                window.location.href = '/index.html';
        }
    }

    /**
     * Require authentication - redirect to login if not authenticated
     */
    requireAuth() {
        if (!this.isLoggedIn()) {
            window.location.href = '/index.html';
            return false;
        }
        return true;
    }

    /**
     * Require specific role - redirect to appropriate page if not authorized
     */
    requireRole(requiredRole) {
        if (!this.requireAuth()) {
            return false;
        }

        if (!this.hasRole(requiredRole)) {
            // Redirect to their appropriate dashboard
            this.redirectToDashboard();
            return false;
        }

        return true;
    }

    /**
     * Require any of the specified roles
     */
    requireAnyRole(requiredRoles) {
        if (!this.requireAuth()) {
            return false;
        }

        if (!this.hasAnyRole(requiredRoles)) {
            this.redirectToDashboard();
            return false;
        }

        return true;
    }

    /**
     * Get user display name
     */
    getUserDisplayName() {
        const userData = this.getUserData();
        if (userData && userData.name) {
            return userData.name;
        }
        return 'User';
    }

    /**
     * Get role display name
     */
    getRoleDisplayName() {
        const role = this.getRole();
        switch (role) {
            case 'ADMIN':
                return 'Administrator';
            case 'FACULTY':
                return 'Faculty Member';
            case 'STUDENT':
                return 'Student';
            default:
                return 'User';
        }
    }

    /**
     * Initialize auth state - call this on page load
     */
    async init() {
        if (this.isLoggedIn() && !this.getUserData()) {
            try {
                // Fetch current user data if not stored
                const userData = await API.getCurrentUser();
                this.updateUserData(userData);
            } catch (error) {
                console.error('Error fetching user data:', error);
                // If we can't get user data, logout
                this.logout();
            }
        }
    }
}

// Create global Auth instance
const Auth = new AuthService();