/**
 * Admin Dashboard JavaScript
 */

// Global data storage
let users = [];
let rooms = [];
let bookings = [];
let buildings = [];
let currentUser = null;

// Initialize admin dashboard
document.addEventListener('DOMContentLoaded', async function() {
    // Check authentication and authorization
    if (!Auth.requireRole('ADMIN')) {
        return;
    }

    try {
        await initializeDashboard();
    } catch (error) {
        console.error('Error initializing admin dashboard:', error);
        showToast('Error loading admin dashboard', 'error');
    }
});

/**
 * Initialize dashboard data
 */
async function initializeDashboard() {
    showLoading(true);
    
    try {
        // Load current user data
        currentUser = await API.getCurrentUser();
        Auth.updateUserData(currentUser);
        
        // Update UI with user info
        document.getElementById('userName').textContent = currentUser.name;
        
        // Load all data
        await Promise.all([
            loadUsers(),
            loadRooms(),
            loadBookings(),
            loadBuildings()
        ]);
        
        // Update dashboard stats
        updateDashboardStats();
        
        // Display data
        displayPendingBookings();
        displayRecentActivity();
        
        // Load profile data
        loadProfileData();
        
        // Populate dropdowns
        populateFilters();
        
    } catch (error) {
        console.error('Error initializing dashboard:', error);
        showToast('Error loading dashboard data', 'error');
    } finally {
        showLoading(false);
    }
}

/**
 * Load all users
 */
async function loadUsers() {
    try {
        users = await API.getAllUsers();
        displayUsers();
    } catch (error) {
        console.error('Error loading users:', error);
        showToast('Error loading users', 'error');
    }
}

/**
 * Load all rooms
 */
async function loadRooms() {
    try {
        rooms = await API.getAllRooms();
        displayRooms();
        populateRoomSelects();
    } catch (error) {
        console.error('Error loading rooms:', error);
        showToast('Error loading rooms', 'error');
    }
}

/**
 * Load all bookings
 */
async function loadBookings() {
    try {
        bookings = await API.getAllBookings();
        displayBookings();
    } catch (error) {
        console.error('Error loading bookings:', error);
        showToast('Error loading bookings', 'error');
    }
}

/**
 * Load all buildings
 */
async function loadBuildings() {
    try {
        buildings = await API.getAllBuildings();
        displayBuildings();
        populateBuildingSelects();
    } catch (error) {
        console.error('Error loading buildings:', error);
        showToast('Error loading buildings', 'error');
    }
}

/**
 * Update dashboard statistics
 */
function updateDashboardStats() {
    const totalUsers = users.length;
    const totalRooms = rooms.length;
    const totalBookings = bookings.length;
    const pendingBookings = bookings.filter(b => b.status === 'PENDING').length;
    
    document.getElementById('totalUsers').textContent = totalUsers;
    document.getElementById('totalRooms').textContent = totalRooms;
    document.getElementById('totalBookings').textContent = totalBookings;
    document.getElementById('pendingBookings').textContent = pendingBookings;
}

/**
 * Display pending bookings for admin review
 */
function displayPendingBookings() {
    const container = document.getElementById('pendingBookingsContainer');
    const pendingBookings = bookings.filter(b => b.status === 'PENDING');
    
    if (pendingBookings.length === 0) {
        container.innerHTML = '<p class="no-data">No pending bookings to review.</p>';
        return;
    }
    
    let html = '';
    pendingBookings.slice(0, 5).forEach(booking => {
        const user = users.find(u => u.id === booking.userId);
        const room = rooms.find(r => r.id === booking.roomId);
        
        html += `
            <div class="booking-item">
                <div class="booking-info">
                    <h4>${room ? room.name : `Room ${booking.roomId}`}</h4>
                    <p><i class="fas fa-user"></i> ${user ? user.name : 'Unknown User'}</p>
                    <p><i class="fas fa-calendar"></i> ${formatDate(booking.startTime)}</p>
                    <p><i class="fas fa-tag"></i> ${booking.purpose || 'No purpose specified'}</p>
                </div>
                <div class="booking-actions">
                    <button class="btn btn-sm btn-success" onclick="approveBooking(${booking.id})">
                        <i class="fas fa-check"></i> Approve
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="rejectBooking(${booking.id})">
                        <i class="fas fa-times"></i> Reject
                    </button>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

/**
 * Display recent activity
 */
function displayRecentActivity() {
    const container = document.getElementById('recentActivityContainer');
    
    // Create activity from recent bookings (simplified)
    const recentBookings = bookings
        .sort((a, b) => new Date(b.createdAt || b.startTime) - new Date(a.createdAt || a.startTime))
        .slice(0, 10);
    
    if (recentBookings.length === 0) {
        container.innerHTML = '<p class="no-data">No recent activity.</p>';
        return;
    }
    
    let html = '';
    recentBookings.forEach(booking => {
        const user = users.find(u => u.id === booking.userId);
        const room = rooms.find(r => r.id === booking.roomId);
        
        html += `
            <div class="activity-item">
                <div class="activity-info">
                    <p><strong>${user ? user.name : 'Unknown User'}</strong> 
                       ${booking.status === 'PENDING' ? 'requested' : booking.status.toLowerCase()} 
                       <strong>${room ? room.name : `Room ${booking.roomId}`}</strong></p>
                    <small>${formatDate(booking.createdAt || booking.startTime)}</small>
                </div>
                ${getStatusBadge(booking.status)}
            </div>
        `;
    });
    
    container.innerHTML = html;
}

/**
 * Display all bookings with admin controls
 */
function displayBookings() {
    const container = document.getElementById('bookingsContainer');
    
    if (bookings.length === 0) {
        container.innerHTML = '<p class="no-data">No bookings found.</p>';
        return;
    }
    
    let html = '<div class="admin-bookings-list">';
    bookings.forEach(booking => {
        const user = users.find(u => u.id === booking.userId);
        const room = rooms.find(r => r.id === booking.roomId);
        
        html += `
            <div class="booking-card">
                <div class="booking-header">
                    <h3>${room ? room.name : `Room ${booking.roomId}`}</h3>
                    ${getStatusBadge(booking.status)}
                </div>
                <div class="booking-details">
                    <p><i class="fas fa-user"></i> <strong>User:</strong> ${user ? user.name : 'Unknown User'} (${user ? getRoleBadge(user.role) : 'Unknown Role'})</p>
                    <p><i class="fas fa-calendar"></i> <strong>Date:</strong> ${formatDate(booking.startTime, { hour: undefined, minute: undefined })}</p>
                    <p><i class="fas fa-clock"></i> <strong>Time:</strong> ${formatDate(booking.startTime, { year: undefined, month: undefined, day: undefined })} - ${formatDate(booking.endTime, { year: undefined, month: undefined, day: undefined })}</p>
                    <p><i class="fas fa-tag"></i> <strong>Purpose:</strong> ${booking.purpose || 'No purpose specified'}</p>
                    ${booking.rejectionReason ? `<p><i class="fas fa-exclamation-triangle"></i> <strong>Rejection Reason:</strong> ${booking.rejectionReason}</p>` : ''}
                </div>
                <div class="booking-actions">
                    ${booking.status === 'PENDING' ? `
                        <button class="btn btn-sm btn-success" onclick="approveBooking(${booking.id})">
                            <i class="fas fa-check"></i> Approve
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="rejectBooking(${booking.id})">
                            <i class="fas fa-times"></i> Reject
                        </button>
                    ` : ''}
                    ${booking.status === 'APPROVED' || booking.status === 'PENDING' ? `
                        <button class="btn btn-sm btn-warning" onclick="cancelBooking(${booking.id})">
                            <i class="fas fa-ban"></i> Cancel
                        </button>
                    ` : ''}
                    <button class="btn btn-sm btn-info" onclick="viewBookingHistory(${booking.id})">
                        <i class="fas fa-history"></i> History
                    </button>
                </div>
            </div>
        `;
    });
    html += '</div>';
    
    container.innerHTML = html;
}

/**
 * Display all users with admin controls
 */
function displayUsers() {
    const container = document.getElementById('usersContainer');
    
    if (users.length === 0) {
        container.innerHTML = '<p class="no-data">No users found.</p>';
        return;
    }
    
    let html = '<div class="admin-users-list">';
    users.forEach(user => {
        html += `
            <div class="user-card">
                <div class="user-header">
                    <h3>${user.name}</h3>
                    <div class="user-badges">
                        ${getRoleBadge(user.role)}
                        <span class="badge badge-${user.isActive ? 'success' : 'secondary'}">
                            ${user.isActive ? 'Active' : 'Inactive'}
                        </span>
                    </div>
                </div>
                <div class="user-details">
                    <p><i class="fas fa-envelope"></i> ${user.email}</p>
                    <p><i class="fas fa-building"></i> ${user.departmentName || 'No department assigned'}</p>
                    <p><i class="fas fa-calendar"></i> <strong>Bookings:</strong> ${bookings.filter(b => b.userId === user.id).length}</p>
                </div>
                <div class="user-actions">
                    ${user.isActive ? `
                        <button class="btn btn-sm btn-warning" onclick="deactivateUser(${user.id})">
                            <i class="fas fa-user-slash"></i> Deactivate
                        </button>
                    ` : `
                        <button class="btn btn-sm btn-success" onclick="activateUser(${user.id})">
                            <i class="fas fa-user-check"></i> Activate
                        </button>
                    `}
                    <button class="btn btn-sm btn-info" onclick="viewUserBookings(${user.id})">
                        <i class="fas fa-calendar"></i> View Bookings
                    </button>
                </div>
            </div>
        `;
    });
    html += '</div>';
    
    container.innerHTML = html;
}

/**
 * Display all rooms with admin controls
 */
function displayRooms() {
    const container = document.getElementById('roomsContainer');
    
    if (rooms.length === 0) {
        container.innerHTML = '<p class="no-data">No rooms found.</p>';
        return;
    }
    
    let html = '<div class="admin-rooms-list">';
    rooms.forEach(room => {
        const building = buildings.find(b => b.id === room.buildingId);
        
        html += `
            <div class="room-card">
                <div class="room-header">
                    <h3>${room.name}</h3>
                    <div class="room-badges">
                        <span class="room-number">#${room.roomNumber}</span>
                        <span class="badge badge-${room.isActive ? 'success' : 'secondary'}">
                            ${room.isActive ? 'Active' : 'Inactive'}
                        </span>
                    </div>
                </div>
                <div class="room-details">
                    <p><i class="fas fa-building"></i> ${building ? building.name : 'Unknown Building'}</p>
                    <p><i class="fas fa-layer-group"></i> Floor: ${room.floorNumber || 0}</p>
                    <p><i class="fas fa-users"></i> Capacity: ${room.capacity}</p>
                    <p><i class="fas fa-info-circle"></i> ${room.description || 'No description available'}</p>
                    <p><i class="fas fa-calendar"></i> <strong>Bookings:</strong> ${bookings.filter(b => b.roomId === room.id).length}</p>
                </div>
                <div class="room-actions">
                    <button class="btn btn-sm btn-primary" onclick="editRoom(${room.id})">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    ${room.isActive ? `
                        <button class="btn btn-sm btn-danger" onclick="deleteRoom(${room.id})">
                            <i class="fas fa-trash"></i> Deactivate
                        </button>
                    ` : `
                        <button class="btn btn-sm btn-success" onclick="activateRoom(${room.id})">
                            <i class="fas fa-check"></i> Activate
                        </button>
                    `}
                    <button class="btn btn-sm btn-info" onclick="viewRoomBookings(${room.id})">
                        <i class="fas fa-calendar"></i> View Bookings
                    </button>
                </div>
            </div>
        `;
    });
    html += '</div>';
    
    container.innerHTML = html;
}

/**
 * Display all buildings with admin controls
 */
function displayBuildings() {
    const container = document.getElementById('buildingsContainer');
    
    if (buildings.length === 0) {
        container.innerHTML = '<p class="no-data">No buildings found.</p>';
        return;
    }
    
    let html = '<div class="admin-buildings-list">';
    buildings.forEach(building => {
        const buildingRooms = rooms.filter(r => r.buildingId === building.id);
        
        html += `
            <div class="building-card">
                <div class="building-header">
                    <h3>${building.name}</h3>
                </div>
                <div class="building-details">
                    <p><i class="fas fa-map-marker-alt"></i> ${building.location || 'No location specified'}</p>
                    <p><i class="fas fa-info-circle"></i> ${building.description || 'No description available'}</p>
                    <p><i class="fas fa-door-open"></i> <strong>Rooms:</strong> ${buildingRooms.length}</p>
                </div>
                <div class="building-actions">
                    <button class="btn btn-sm btn-primary" onclick="editBuilding(${building.id})">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteBuilding(${building.id})">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                    <button class="btn btn-sm btn-info" onclick="viewBuildingRooms(${building.id})">
                        <i class="fas fa-door-open"></i> View Rooms
                    </button>
                </div>
            </div>
        `;
    });
    html += '</div>';
    
    container.innerHTML = html;
}

/**
 * Populate filter dropdowns
 */
function populateFilters() {
    // Populate user filter in bookings
    const userFilter = document.getElementById('bookingUserFilter');
    if (userFilter) {
        userFilter.innerHTML = '<option value="">All Users</option>';
        users.forEach(user => {
            const option = document.createElement('option');
            option.value = user.id;
            option.textContent = `${user.name} (${user.role})`;
            userFilter.appendChild(option);
        });
    }
    
    // Populate building filters
    const buildingFilters = document.querySelectorAll('#roomBuildingFilter');
    buildingFilters.forEach(filter => {
        filter.innerHTML = '<option value="">All Buildings</option>';
        buildings.forEach(building => {
            const option = document.createElement('option');
            option.value = building.id;
            option.textContent = building.name;
            filter.appendChild(option);
        });
    });
}

/**
 * Populate room and building selects in modals
 */
function populateRoomSelects() {
    const roomSelects = document.querySelectorAll('#roomBuilding');
    roomSelects.forEach(select => {
        select.innerHTML = '<option value="">Select Building</option>';
        buildings.forEach(building => {
            const option = document.createElement('option');
            option.value = building.id;
            option.textContent = building.name;
            select.appendChild(option);
        });
    });
}

function populateBuildingSelects() {
    populateRoomSelects(); // Same functionality
}

/**
 * Load profile data
 */
function loadProfileData() {
    if (!currentUser) return;
    
    document.getElementById('profileName').value = currentUser.name || '';
    document.getElementById('profileEmail').value = currentUser.email || '';
    document.getElementById('profileRole').value = currentUser.role || '';
    document.getElementById('profileDepartment').value = currentUser.departmentName || 'Not assigned';
}

/**
 * Show specific section
 */
function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Remove active class from nav links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    // Show selected section
    document.getElementById(sectionId).classList.add('active');
    
    // Add active class to corresponding nav link
    document.querySelector(`[onclick="showSection('${sectionId}')"]`).classList.add('active');
}

/**
 * Approve booking
 */
async function approveBooking(bookingId) {
    try {
        showLoading(true);
        await API.approveBooking(bookingId);
        
        showToast('Booking approved successfully!', 'success');
        
        // Reload bookings
        await loadBookings();
        updateDashboardStats();
        displayPendingBookings();
        
    } catch (error) {
        console.error('Error approving booking:', error);
        showToast(error.message || 'Error approving booking', 'error');
    } finally {
        showLoading(false);
    }
}

/**
 * Reject booking
 */
async function rejectBooking(bookingId) {
    const reason = prompt('Please provide a reason for rejection:');
    if (!reason) return;
    
    try {
        showLoading(true);
        await API.rejectBooking(bookingId, reason);
        
        showToast('Booking rejected successfully!', 'success');
        
        // Reload bookings
        await loadBookings();
        updateDashboardStats();
        displayPendingBookings();
        
    } catch (error) {
        console.error('Error rejecting booking:', error);
        showToast(error.message || 'Error rejecting booking', 'error');
    } finally {
        showLoading(false);
    }
}

/**
 * Cancel booking
 */
async function cancelBooking(bookingId) {
    if (!confirm('Are you sure you want to cancel this booking?')) {
        return;
    }
    
    try {
        showLoading(true);
        await API.cancelBooking(bookingId);
        
        showToast('Booking cancelled successfully!', 'success');
        
        // Reload bookings
        await loadBookings();
        updateDashboardStats();
        displayPendingBookings();
        
    } catch (error) {
        console.error('Error cancelling booking:', error);
        showToast(error.message || 'Error cancelling booking', 'error');
    } finally {
        showLoading(false);
    }
}

/**
 * View booking history
 */
async function viewBookingHistory(bookingId) {
    try {
        showLoading(true);
        const history = await API.getBookingHistory(bookingId);
        
        let historyHtml = '<div class="booking-history">';
        if (history.length === 0) {
            historyHtml += '<p>No history available for this booking.</p>';
        } else {
            history.forEach(entry => {
                historyHtml += `
                    <div class="history-entry">
                        <p><strong>${formatDate(entry.timestamp)}</strong></p>
                        <p>${entry.action} ${entry.details ? `- ${entry.details}` : ''}</p>
                    </div>
                `;
            });
        }
        historyHtml += '</div>';
        
        createModal('Booking History', historyHtml, [
            { text: 'Close', type: 'secondary' }
        ]);
        
    } catch (error) {
        console.error('Error loading booking history:', error);
        showToast('Error loading booking history', 'error');
    } finally {
        showLoading(false);
    }
}

/**
 * Room management functions
 */
function openRoomModal(roomId = null) {
    const modal = document.getElementById('roomModal');
    const title = document.getElementById('roomModalTitle');
    const form = document.getElementById('roomForm');
    
    if (roomId) {
        // Edit mode
        const room = rooms.find(r => r.id === roomId);
        if (room) {
            title.textContent = 'Edit Room';
            document.getElementById('roomId').value = room.id;
            document.getElementById('roomName').value = room.name;
            document.getElementById('roomNumber').value = room.roomNumber;
            document.getElementById('roomBuilding').value = room.buildingId;
            document.getElementById('roomCapacity').value = room.capacity;
            document.getElementById('roomFloorNumber').value = room.floorNumber || 0;
            document.getElementById('roomDescription').value = room.description || '';
        }
    } else {
        // Add mode
        title.textContent = 'Add New Room';
        form.reset();
        document.getElementById('roomId').value = '';
    }
    
    modal.style.display = 'flex';
}

function closeRoomModal() {
    document.getElementById('roomModal').style.display = 'none';
}

function editRoom(roomId) {
    openRoomModal(roomId);
}

async function saveRoom() {
    const form = document.getElementById('roomForm');
    
    if (!validateForm(form)) {
        showToast('Please fill in all required fields', 'error');
        return;
    }
    
    const formData = new FormData(form);
    const roomData = {
        name: formData.get('name'),
        roomNumber: formData.get('roomNumber'),
        buildingId: parseInt(formData.get('buildingId')),
        capacity: parseInt(formData.get('capacity')),
        floorNumber: parseInt(formData.get('floorNumber')) || 0,
        description: formData.get('description')
    };
    
    const roomId = formData.get('id');
    
    try {
        showLoading(true);
        
        if (roomId) {
            // Update existing room
            await API.updateRoom(roomId, roomData);
            showToast('Room updated successfully!', 'success');
        } else {
            // Create new room
            await API.createRoom(roomData);
            showToast('Room created successfully!', 'success');
        }
        
        closeRoomModal();
        await loadRooms();
        updateDashboardStats();
        
    } catch (error) {
        console.error('Error saving room:', error);
        showToast(error.message || 'Error saving room', 'error');
    } finally {
        showLoading(false);
    }
}

async function deleteRoom(roomId) {
    if (!confirm('Are you sure you want to deactivate this room?')) {
        return;
    }
    
    try {
        showLoading(true);
        await API.deleteRoom(roomId);
        
        showToast('Room deactivated successfully!', 'success');
        
        await loadRooms();
        updateDashboardStats();
        
    } catch (error) {
        console.error('Error deactivating room:', error);
        showToast(error.message || 'Error deactivating room', 'error');
    } finally {
        showLoading(false);
    }
}

/**
 * Building management functions
 */
function openBuildingModal(buildingId = null) {
    const modal = document.getElementById('buildingModal');
    const title = document.getElementById('buildingModalTitle');
    const form = document.getElementById('buildingForm');
    
    if (buildingId) {
        // Edit mode
        const building = buildings.find(b => b.id === buildingId);
        if (building) {
            title.textContent = 'Edit Building';
            document.getElementById('buildingId').value = building.id;
            document.getElementById('buildingName').value = building.name;
            document.getElementById('buildingLocation').value = building.location || '';
            document.getElementById('buildingDescription').value = building.description || '';
        }
    } else {
        // Add mode
        title.textContent = 'Add New Building';
        form.reset();
        document.getElementById('buildingId').value = '';
    }
    
    modal.style.display = 'flex';
}

function closeBuildingModal() {
    document.getElementById('buildingModal').style.display = 'none';
}

function editBuilding(buildingId) {
    openBuildingModal(buildingId);
}

async function saveBuilding() {
    const form = document.getElementById('buildingForm');
    
    if (!validateForm(form)) {
        showToast('Please fill in all required fields', 'error');
        return;
    }
    
    const formData = new FormData(form);
    const buildingData = {
        name: formData.get('name'),
        location: formData.get('location'),
        description: formData.get('description')
    };
    
    const buildingId = formData.get('id');
    
    try {
        showLoading(true);
        
        if (buildingId) {
            // Update existing building
            await API.updateBuilding(buildingId, buildingData);
            showToast('Building updated successfully!', 'success');
        } else {
            // Create new building
            await API.createBuilding(buildingData);
            showToast('Building created successfully!', 'success');
        }
        
        closeBuildingModal();
        await loadBuildings();
        populateFilters();
        
    } catch (error) {
        console.error('Error saving building:', error);
        showToast(error.message || 'Error saving building', 'error');
    } finally {
        showLoading(false);
    }
}

async function deleteBuilding(buildingId) {
    if (!confirm('Are you sure you want to delete this building? This will also affect associated rooms.')) {
        return;
    }
    
    try {
        showLoading(true);
        await API.deleteBuilding(buildingId);
        
        showToast('Building deleted successfully!', 'success');
        
        await loadBuildings();
        await loadRooms(); // Reload rooms as they might be affected
        populateFilters();
        
    } catch (error) {
        console.error('Error deleting building:', error);
        showToast(error.message || 'Error deleting building', 'error');
    } finally {
        showLoading(false);
    }
}

/**
 * User management functions
 */
async function activateUser(userId) {
    try {
        showLoading(true);
        await API.activateUser(userId);
        
        showToast('User activated successfully!', 'success');
        await loadUsers();
        updateDashboardStats();
        
    } catch (error) {
        console.error('Error activating user:', error);
        showToast(error.message || 'Error activating user', 'error');
    } finally {
        showLoading(false);
    }
}

async function deactivateUser(userId) {
    if (!confirm('Are you sure you want to deactivate this user?')) {
        return;
    }
    
    try {
        showLoading(true);
        await API.deactivateUser(userId);
        
        showToast('User deactivated successfully!', 'success');
        await loadUsers();
        updateDashboardStats();
        
    } catch (error) {
        console.error('Error deactivating user:', error);
        showToast(error.message || 'Error deactivating user', 'error');
    } finally {
        showLoading(false);
    }
}

/**
 * Filter functions
 */
function filterBookings() {
    const statusFilter = document.getElementById('bookingStatusFilter').value;
    const dateFilter = document.getElementById('bookingDateFilter').value;
    const userFilter = document.getElementById('bookingUserFilter').value;
    
    let filteredBookings = bookings;
    
    if (statusFilter) {
        filteredBookings = filteredBookings.filter(b => b.status === statusFilter);
    }
    
    if (dateFilter) {
        const filterDate = new Date(dateFilter).toDateString();
        filteredBookings = filteredBookings.filter(b => 
            new Date(b.startTime).toDateString() === filterDate
        );
    }
    
    if (userFilter) {
        filteredBookings = filteredBookings.filter(b => b.userId == userFilter);
    }
    
    displayFilteredBookings(filteredBookings);
}

function filterRooms() {
    const buildingFilter = document.getElementById('roomBuildingFilter').value;
    const statusFilter = document.getElementById('roomStatusFilter').value;
    
    let filteredRooms = rooms;
    
    if (buildingFilter) {
        filteredRooms = filteredRooms.filter(r => r.buildingId == buildingFilter);
    }
    
    if (statusFilter) {
        const isActive = statusFilter === 'active';
        filteredRooms = filteredRooms.filter(r => r.isActive === isActive);
    }
    
    displayFilteredRooms(filteredRooms);
}

function filterUsers() {
    const roleFilter = document.getElementById('userRoleFilter').value;
    const statusFilter = document.getElementById('userStatusFilter').value;
    
    let filteredUsers = users;
    
    if (roleFilter) {
        filteredUsers = filteredUsers.filter(u => u.role === roleFilter);
    }
    
    if (statusFilter) {
        const isActive = statusFilter === 'active';
        filteredUsers = filteredUsers.filter(u => u.isActive === isActive);
    }
    
    displayFilteredUsers(filteredUsers);
}

/**
 * Display filtered data
 */
function displayFilteredBookings(filteredBookings) {
    // Temporarily store original bookings
    const originalBookings = bookings;
    bookings = filteredBookings;
    displayBookings();
    bookings = originalBookings;
}

function displayFilteredRooms(filteredRooms) {
    const originalRooms = rooms;
    rooms = filteredRooms;
    displayRooms();
    rooms = originalRooms;
}

function displayFilteredUsers(filteredUsers) {
    const originalUsers = users;
    users = filteredUsers;
    displayUsers();
    users = originalUsers;
}

/**
 * Handle profile form submission
 */
document.getElementById('profileForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    if (!validateForm(this)) {
        showToast('Please fill in all required fields', 'error');
        return;
    }
    
    const formData = new FormData(this);
    const userData = {
        name: formData.get('name'),
        email: formData.get('email')
    };
    
    try {
        showLoading(true);
        const updatedUser = await API.updateUser(currentUser.id, userData);
        
        // Update stored user data
        currentUser = updatedUser;
        Auth.updateUserData(updatedUser);
        
        // Update UI
        document.getElementById('userName').textContent = updatedUser.name;
        
        showToast('Profile updated successfully!', 'success');
        
    } catch (error) {
        console.error('Error updating profile:', error);
        showToast(error.message || 'Error updating profile', 'error');
    } finally {
        showLoading(false);
    }
});