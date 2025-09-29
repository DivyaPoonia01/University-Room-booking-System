/**
 * API utility for backend communication
 */
class APIService {
    constructor() {
        this.baseURL = window.location.origin + '/api/v1';
        this.defaultHeaders = {
            'Content-Type': 'application/json'
        };
    }

    /**
     * Get authorization header with JWT token
     */
    getAuthHeaders() {
        const token = localStorage.getItem('authToken');
        if (token) {
            return {
                ...this.defaultHeaders,
                'Authorization': `Bearer ${token}`
            };
        }
        return this.defaultHeaders;
    }

    /**
     * Handle API response
     */
    async handleResponse(response) {
        const contentType = response.headers.get('content-type');
        
        if (contentType && contentType.includes('application/json')) {
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || `HTTP ${response.status}: ${response.statusText}`);
            }
            
            return data;
        } else {
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            return await response.text();
        }
    }

    /**
     * GET request
     */
    async get(endpoint, useAuth = true) {
        const headers = useAuth ? this.getAuthHeaders() : this.defaultHeaders;
        
        const response = await fetch(`${this.baseURL}${endpoint}`, {
            method: 'GET',
            headers: headers
        });

        return this.handleResponse(response);
    }

    /**
     * POST request
     */
    async post(endpoint, data, useAuth = true) {
        const headers = useAuth ? this.getAuthHeaders() : this.defaultHeaders;
        
        const response = await fetch(`${this.baseURL}${endpoint}`, {
            method: 'POST',
            headers: headers,
            body: JSON.stringify(data)
        });

        return this.handleResponse(response);
    }

    /**
     * PUT request
     */
    async put(endpoint, data, useAuth = true) {
        const headers = useAuth ? this.getAuthHeaders() : this.defaultHeaders;
        
        const response = await fetch(`${this.baseURL}${endpoint}`, {
            method: 'PUT',
            headers: headers,
            body: JSON.stringify(data)
        });

        return this.handleResponse(response);
    }

    /**
     * PATCH request
     */
    async patch(endpoint, data = null, useAuth = true) {
        const headers = useAuth ? this.getAuthHeaders() : this.defaultHeaders;
        
        const config = {
            method: 'PATCH',
            headers: headers
        };

        if (data) {
            config.body = JSON.stringify(data);
        }
        
        const response = await fetch(`${this.baseURL}${endpoint}`, config);

        return this.handleResponse(response);
    }

    /**
     * DELETE request
     */
    async delete(endpoint, useAuth = true) {
        const headers = useAuth ? this.getAuthHeaders() : this.defaultHeaders;
        
        const response = await fetch(`${this.baseURL}${endpoint}`, {
            method: 'DELETE',
            headers: headers
        });

        return this.handleResponse(response);
    }

    // Authentication endpoints
    async login(credentials) {
        return this.post('/auth/login', credentials, false);
    }

    async register(userData) {
        return this.post('/auth/register', userData, false);
    }

    // User endpoints
    async getCurrentUser() {
        return this.get('/users/me');
    }

    async getAllUsers() {
        return this.get('/users');
    }

    async getUserById(id) {
        return this.get(`/users/${id}`);
    }

    async updateUser(id, userData) {
        return this.put(`/users/${id}`, userData);
    }

    async activateUser(id) {
        return this.patch(`/users/${id}/activate`);
    }

    async deactivateUser(id) {
        return this.patch(`/users/${id}/deactivate`);
    }

    // Room endpoints
    async getAllRooms() {
        return this.get('/rooms');
    }

    async getRoomById(id) {
        return this.get(`/rooms/${id}`);
    }

    async createRoom(roomData) {
        return this.post('/rooms', roomData);
    }

    async updateRoom(id, roomData) {
        return this.put(`/rooms/${id}`, roomData);
    }

    async deleteRoom(id) {
        return this.delete(`/rooms/${id}`);
    }

    async checkRoomAvailability(roomId, startTime, endTime) {
        const params = new URLSearchParams({
            roomId: roomId,
            startTime: startTime,
            endTime: endTime
        });
        return this.get(`/rooms/availability?${params}`);
    }

    // Booking endpoints
    async getAllBookings() {
        return this.get('/bookings');
    }

    async getMyBookings() {
        return this.get('/bookings/mine');
    }

    async createBooking(bookingData) {
        return this.post('/bookings', bookingData);
    }

    async approveBooking(id) {
        return this.patch(`/bookings/${id}/approve`);
    }

    async rejectBooking(id, reason) {
        return this.patch(`/bookings/${id}/reject?reason=${encodeURIComponent(reason)}`);
    }

    async cancelBooking(id) {
        return this.delete(`/bookings/${id}`);
    }

    async getBookingHistory(id) {
        return this.get(`/bookings/history/${id}`);
    }

    async getAllBookingHistories() {
        return this.get('/bookings/history');
    }

    // Building endpoints
    async getAllBuildings() {
        return this.get('/buildings');
    }

    async getBuildingById(id) {
        return this.get(`/buildings/${id}`);
    }

    async createBuilding(buildingData) {
        return this.post('/buildings', buildingData);
    }

    async updateBuilding(id, buildingData) {
        return this.put(`/buildings/${id}`, buildingData);
    }

    async deleteBuilding(id) {
        return this.delete(`/buildings/${id}`);
    }
}

// Create global API instance
const API = new APIService();