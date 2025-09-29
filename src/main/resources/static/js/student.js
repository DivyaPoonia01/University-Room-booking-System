/**
 * Student Dashboard JavaScript
 */

// Global data storage
let rooms = [];
let bookings = [];
let buildings = [];
let currentUser = null;

// Initialize student dashboard
document.addEventListener('DOMContentLoaded', async function() {
    // Check authentication
    if (!Auth.requireRole('STUDENT')) {
        return;
    }

    try {
        await initializeDashboard();
    } catch (error) {
        console.error('Error initializing dashboard:', error);
        showToast('Error loading dashboard', 'error');
    }
});

/**
 * Initialize dashboard data
 */
async function initializeDashboard() {
    showLoading(true);
    
    try {
        // Load user data
        currentUser = await API.getCurrentUser();
        Auth.updateUserData(currentUser);
        
        // Update UI with user info
        document.getElementById('userName').textContent = currentUser.name;
        
        // Load dashboard data
        await Promise.all([
            loadBookings(),
            loadRooms(),
            loadBuildings()
        ]);
        
        // Update dashboard stats
        updateDashboardStats();
        
        // Load profile data
        loadProfileData();
        
    } catch (error) {
        console.error('Error initializing dashboard:', error);
        showToast('Error loading dashboard data', 'error');
    } finally {
        showLoading(false);
    }
}

/**
 * Load user bookings
 */
async function loadBookings() {
    try {
        bookings = await API.getMyBookings();
        displayRecentBookings();
        displayAllBookings();
    } catch (error) {
        console.error('Error loading bookings:', error);
        showToast('Error loading bookings', 'error');
    }
}

/**
 * Load available rooms
 */
async function loadRooms() {
    try {
        rooms = await API.getAllRooms();
        displayRooms();
        populateRoomSelect();
    } catch (error) {
        console.error('Error loading rooms:', error);
        showToast('Error loading rooms', 'error');
    }
}

/**
 * Load buildings
 */
async function loadBuildings() {
    try {
        buildings = await API.getAllBuildings();
        populateBuildingFilter();
    } catch (error) {
        console.error('Error loading buildings:', error);
        showToast('Error loading buildings', 'error');
    }
}

/**
 * Update dashboard statistics
 */
function updateDashboardStats() {
    const totalBookings = bookings.length;
    const pendingBookings = bookings.filter(b => b.status === 'PENDING').length;
    const approvedBookings = bookings.filter(b => b.status === 'APPROVED').length;
    const availableRooms = rooms.filter(r => r.isActive).length;
    
    document.getElementById('totalBookings').textContent = totalBookings;
    document.getElementById('pendingBookings').textContent = pendingBookings;
    document.getElementById('approvedBookings').textContent = approvedBookings;
    document.getElementById('availableRooms').textContent = availableRooms;
}

/**
 * Display recent bookings on dashboard
 */
function displayRecentBookings() {
    const container = document.getElementById('recentBookingsContainer');
    
    if (bookings.length === 0) {
        container.innerHTML = '<p class="no-data">No bookings found. <a href="#" onclick="showSection(\'rooms\')">Browse rooms</a> to make your first booking.</p>';
        return;
    }
    
    // Get 5 most recent bookings
    const recentBookings = bookings
        .sort((a, b) => new Date(b.createdAt || b.startTime) - new Date(a.createdAt || a.startTime))
        .slice(0, 5);
    
    let html = '';
    recentBookings.forEach(booking => {
        html += `
            <div class="booking-item">
                <div class="booking-info">
                    <h4>${booking.roomName || `Room ${booking.roomId}`}</h4>
                    <p><i class="fas fa-calendar"></i> ${formatDate(booking.startTime)} - ${formatDate(booking.endTime)}</p>
                    <p><i class="fas fa-tag"></i> ${booking.purpose || 'No purpose specified'}</p>
                </div>
                <div class="booking-status">
                    ${getStatusBadge(booking.status)}
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

/**
 * Display all bookings
 */
function displayAllBookings() {
    const container = document.getElementById('bookingsContainer');
    
    if (bookings.length === 0) {
        container.innerHTML = '<p class="no-data">No bookings found.</p>';
        return;
    }
    
    let html = '<div class="bookings-list">';
    bookings.forEach(booking => {
        html += `
            <div class="booking-card">
                <div class="booking-header">
                    <h3>${booking.roomName || `Room ${booking.roomId}`}</h3>
                    ${getStatusBadge(booking.status)}
                </div>
                <div class="booking-details">
                    <p><i class="fas fa-calendar"></i> <strong>Date:</strong> ${formatDate(booking.startTime, { hour: undefined, minute: undefined })}</p>
                    <p><i class="fas fa-clock"></i> <strong>Time:</strong> ${formatDate(booking.startTime, { year: undefined, month: undefined, day: undefined })} - ${formatDate(booking.endTime, { year: undefined, month: undefined, day: undefined })}</p>
                    <p><i class="fas fa-tag"></i> <strong>Purpose:</strong> ${booking.purpose || 'No purpose specified'}</p>
                    ${booking.rejectionReason ? `<p><i class="fas fa-exclamation-triangle"></i> <strong>Rejection Reason:</strong> ${booking.rejectionReason}</p>` : ''}
                </div>
                <div class="booking-actions">
                    ${booking.status === 'PENDING' || booking.status === 'APPROVED' ? 
                        `<button class="btn btn-sm btn-danger" onclick="cancelBooking(${booking.id})">
                            <i class="fas fa-times"></i> Cancel
                        </button>` : ''
                    }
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
 * Display rooms
 */
function displayRooms() {
    const container = document.getElementById('roomsContainer');
    if (rooms.length === 0) { container.innerHTML = '<p class="no-data">No rooms available.</p>'; return; }
    let html = '';
    rooms.filter(room => room.isActive).forEach(room => {
        const building = buildings.find(b => b.id === room.buildingId);
        html += `
            <div class="room-card" data-building="${room.buildingId}" data-capacity="${room.capacity}">
                <div class="room-header">
                    <h3>${room.name}</h3>
                    <span class="room-number">#${room.id}</span>
                </div>
                <div class="room-details">
                    <p><i class="fas fa-building"></i> ${building ? building.name : 'Unknown Building'}</p>
                    <p><i class="fas fa-layer-group"></i> Floor: ${room.floorNumber ?? 0}</p>
                    <p><i class="fas fa-users"></i> Capacity: ${room.capacity}</p>
                    <p><i class="fas fa-info-circle"></i> ${room.description || 'No description available'}</p>
                    ${(room.features && room.features.length > 0) ? `<div class="room-features">${room.features.map(feature => `<span class=\"feature-tag\">${feature}</span>`).join('')}</div>` : ''}
                </div>
                <div class="room-actions">
                    <button class="btn btn-primary" onclick="bookRoom(${room.id})"><i class="fas fa-calendar-plus"></i> Book Room</button>
                    <button class="btn btn-info" onclick="checkAvailability(${room.id})"><i class="fas fa-clock"></i> Check Availability</button>
                </div>
            </div>`;
    });
    container.innerHTML = html;
}

/**
 * Populate building filter dropdown
 */
function populateBuildingFilter() {
    const select = document.getElementById('buildingFilter');
    select.innerHTML = '<option value="">All Buildings</option>';
    
    buildings.forEach(building => {
        const option = document.createElement('option');
        option.value = building.id;
        option.textContent = building.name;
        select.appendChild(option);
    });
}

/**
 * Populate room select in booking modal
 */
function populateRoomSelect() {
    const select = document.getElementById('bookingRoom');
    if (!select) return;
    const prev = select.value;
    select.innerHTML = '<option value="">Select Room</option>';
    rooms.filter(r => r.isActive).forEach(room => {
        const building = buildings.find(b => b.id === room.buildingId);
        const opt = document.createElement('option');
        opt.value = String(room.id);
        opt.textContent = `${room.name} (${building ? building.name : 'Unknown'}) - Capacity: ${room.capacity}`;
        select.appendChild(opt);
    });
    if (prev && select.querySelector(`option[value="${prev}"]`)) {
        select.value = prev;
    }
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
 * Filter rooms
 */
function filterRooms() {
    const buildingFilter = document.getElementById('buildingFilter').value;
    const capacityFilter = document.getElementById('capacityFilter').value;
    
    const roomCards = document.querySelectorAll('.room-card');
    
    roomCards.forEach(card => {
        const building = card.dataset.building;
        const capacity = parseInt(card.dataset.capacity);
        
        let show = true;
        
        if (buildingFilter && building !== buildingFilter) {
            show = false;
        }
        
        if (capacityFilter && capacity < parseInt(capacityFilter)) {
            show = false;
        }
        
        card.style.display = show ? 'block' : 'none';
    });
}

/**
 * Search rooms
 */
function searchRooms() {
    const searchTerm = document.getElementById('roomSearch').value.toLowerCase();
    const roomCards = document.querySelectorAll('.room-card');
    
    roomCards.forEach(card => {
        const text = card.textContent.toLowerCase();
        card.style.display = text.includes(searchTerm) ? 'block' : 'none';
    });
}

/**
 * Filter bookings
 */
function filterBookings() {
    const statusFilter = document.getElementById('statusFilter').value;
    const dateFilter = document.getElementById('dateFilter').value;
    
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
    
    displayFilteredBookings(filteredBookings);
}

/**
 * Display filtered bookings
 */
function displayFilteredBookings(filteredBookings) {
    const container = document.getElementById('bookingsContainer');
    
    if (filteredBookings.length === 0) {
        container.innerHTML = '<p class="no-data">No bookings match the selected filters.</p>';
        return;
    }
    
    let html = '<div class="bookings-list">';
    filteredBookings.forEach(booking => {
        html += `
            <div class="booking-card">
                <div class="booking-header">
                    <h3>${booking.roomName || `Room ${booking.roomId}`}</h3>
                    ${getStatusBadge(booking.status)}
                </div>
                <div class="booking-details">
                    <p><i class="fas fa-calendar"></i> <strong>Date:</strong> ${formatDate(booking.startTime, { hour: undefined, minute: undefined })}</p>
                    <p><i class="fas fa-clock"></i> <strong>Time:</strong> ${formatDate(booking.startTime, { year: undefined, month: undefined, day: undefined })} - ${formatDate(booking.endTime, { year: undefined, month: undefined, day: undefined })}</p>
                    <p><i class="fas fa-tag"></i> <strong>Purpose:</strong> ${booking.purpose || 'No purpose specified'}</p>
                    ${booking.rejectionReason ? `<p><i class="fas fa-exclamation-triangle"></i> <strong>Rejection Reason:</strong> ${booking.rejectionReason}</p>` : ''}
                </div>
                <div class="booking-actions">
                    ${booking.status === 'PENDING' || booking.status === 'APPROVED' ? 
                        `<button class="btn btn-sm btn-danger" onclick="cancelBooking(${booking.id})">
                            <i class="fas fa-times"></i> Cancel
                        </button>` : ''
                    }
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
 * Open booking modal
 */
function openBookingModal(roomId = null) {
    const modal = document.getElementById('bookingModal');
    // Populate rooms each time to ensure up-to-date list
    try { populateRoomSelect(); } catch(e){ console.warn('populateRoomSelect failed', e); }
    document.getElementById('bookingStart').value = getCurrentDateTime();
    document.getElementById('bookingEnd').value = getOneHourFromNow();
    if (roomId) {
        const roomSelect = document.getElementById('bookingRoom');
        roomSelect.value = String(roomId);
        if (roomSelect.value !== String(roomId)) {
            console.warn('Room id not found in select options, forcing add', roomId);
            const opt = document.createElement('option');
            opt.value = roomId;
            opt.textContent = `Room #${roomId}`;
            roomSelect.appendChild(opt);
            roomSelect.value = String(roomId);
        }
    }
    modal.style.display = 'flex';
}

/**
 * Close booking modal
 */
function closeBookingModal() {
    const modal = document.getElementById('bookingModal');
    modal.style.display = 'none';
    
    // Reset form
    document.getElementById('bookingForm').reset();
}

/**
 * Book room (open modal with pre-selected room)
 */
function bookRoom(roomId) {
    openBookingModal(roomId);
}

/**
 * Normalize datetime-local values to include seconds
 */
function normalizeDateTime(dt){ if(!dt) return dt; return dt.length===16 ? dt+':00' : dt; }

/**
 * Submit booking
 */
async function submitBooking() {
    const form = document.getElementById('bookingForm');
    if (!validateForm(form)) { showToast('Please fill in all required fields', 'error'); return; }
    const selectEl = document.getElementById('bookingRoom');
    let rawRoomId = selectEl ? selectEl.value : '';
    let parsedRoomId = parseInt(rawRoomId);
    if (!rawRoomId || isNaN(parsedRoomId)) {
        // Try fallback: attempt to parse from option text if user agent cached malformed value
        if (selectEl && selectEl.selectedOptions.length === 1) {
            const txt = selectEl.selectedOptions[0].textContent || '';
            const match = txt.match(/#?(\d+)/); // look for a number
            if (match) {
                parsedRoomId = parseInt(match[1]);
            }
        }
    }
    if (isNaN(parsedRoomId)) {
        console.warn('Room selection invalid. rawRoomId=', rawRoomId, 'options=', [...(selectEl?.options||[])].map(o=>({v:o.value,t:o.textContent})));
        showToast('Please select a valid room before submitting', 'error');
        return;
    }
    const formData = new FormData(form);
    const startRaw = normalizeDateTime(formData.get('startTime'));
    const endRaw = normalizeDateTime(formData.get('endTime'));
    const purposeRaw = (formData.get('purpose') || '').trim();
    if (!purposeRaw) {
        showToast('Purpose is required', 'error');
        document.getElementById('bookingPurpose').classList.add('error');
        return;
    } else {
        document.getElementById('bookingPurpose').classList.remove('error');
    }
    // assign normalized values back to inputs so user sees consistent state
    document.getElementById('bookingStart').value = startRaw;
    document.getElementById('bookingEnd').value = endRaw;
    // roomId logic already above
    // Replace earlier bookingData creation block
    const bookingData = {
        roomId: parsedRoomId,
        startTime: startRaw,
        endTime: endRaw,
        purpose: purposeRaw
    };
    
    // Validate times
    const startTime = new Date(startRaw);
    const endTime = new Date(endRaw);
    const now = new Date();
    
    if (startTime < now) {
        showToast('Start time cannot be in the past', 'error');
        return;
    }
    
    if (endTime <= startTime) {
        showToast('End time must be after start time', 'error');
        return;
    }
    
    try {
        showLoading(true);
        let isAvailable = await API.checkRoomAvailability(bookingData.roomId, bookingData.startTime, bookingData.endTime);
        if(!isAvailable){
            // One retry with +1 second endTime to avoid edge false-positive (boundary condition)
            const altEnd = new Date(endTime.getTime() - 1000); // shrink by 1s to test boundary
            if(altEnd > startTime){
                const altEndStr = altEnd.toISOString().slice(0,19);
                isAvailable = await API.checkRoomAvailability(bookingData.roomId, bookingData.startTime, altEndStr);
                if(isAvailable){ bookingData.endTime = altEndStr; }
            }
        }
        if (!isAvailable) {
            showToast('Room is not available during the selected time', 'error');
            return;
        }
        await API.createBooking(bookingData);
        showToast('Booking request submitted successfully!', 'success');
        closeBookingModal();
        await loadBookings();
        updateDashboardStats();
    } catch(e){
        console.error('Booking submission failed', e);
        showToast(e.message || 'Error creating booking', 'error');
    } finally { showLoading(false);} 
}

/**
 * Check room availability
 */
async function checkAvailability(roomId) {
    const startTime = prompt('Enter start time (YYYY-MM-DDTHH:MM):', getCurrentDateTime());
    if (!startTime) return;
    
    const endTime = prompt('Enter end time (YYYY-MM-DDTHH:MM):', getOneHourFromNow());
    if (!endTime) return;
    
    try {
        showLoading(true);
        const isAvailable = await API.checkRoomAvailability(roomId, startTime, endTime);
        
        const room = rooms.find(r => r.id === roomId);
        const roomName = room ? room.name : `Room ${roomId}`;
        
        if (isAvailable) {
            showToast(`${roomName} is available during the selected time!`, 'success');
        } else {
            showToast(`${roomName} is not available during the selected time`, 'warning');
        }
    } catch (error) {
        console.error('Error checking availability:', error);
        showToast('Error checking availability', 'error');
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
        
        showToast('Booking cancelled successfully', 'success');
        
        // Reload bookings
        await loadBookings();
        updateDashboardStats();
        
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