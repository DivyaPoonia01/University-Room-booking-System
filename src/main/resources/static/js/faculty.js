/**
 * Faculty Dashboard JavaScript
 */

// Global data storage
let rooms = [];
let bookings = [];
let buildings = [];
let currentUser = null;

// Initialize faculty dashboard
document.addEventListener('DOMContentLoaded', async function() {
    // Check authentication
    if (!Auth.requireRole('FACULTY')) {
        return;
    }

    try {
        await initializeDashboard();
    } catch (error) {
        console.error('Error initializing faculty dashboard:', error);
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
        
        // Display data
        displayTodaySchedule();
        displayUpcomingBookings();
        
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
    
    // Get today's bookings
    const today = new Date().toDateString();
    const todayBookings = bookings.filter(b => {
        const bookingDate = new Date(b.startTime).toDateString();
        return bookingDate === today && (b.status === 'APPROVED' || b.status === 'PENDING');
    }).length;
    
    document.getElementById('totalBookings').textContent = totalBookings;
    document.getElementById('pendingBookings').textContent = pendingBookings;
    document.getElementById('approvedBookings').textContent = approvedBookings;
    document.getElementById('todayBookings').textContent = todayBookings;
}

/**
 * Display today's schedule
 */
function displayTodaySchedule() {
    const container = document.getElementById('todayScheduleContainer');
    const today = new Date().toDateString();
    
    const todayBookings = bookings
        .filter(b => {
            const bookingDate = new Date(b.startTime).toDateString();
            return bookingDate === today && (b.status === 'APPROVED' || b.status === 'PENDING');
        })
        .sort((a, b) => new Date(a.startTime) - new Date(b.startTime));
    
    if (todayBookings.length === 0) {
        container.innerHTML = '<p class="no-data">No classes or meetings scheduled for today.</p>';
        return;
    }
    
    let html = '';
    todayBookings.forEach(booking => {
        const room = rooms.find(r => r.id === booking.roomId);
        const building = buildings.find(b => b.id === room?.buildingId);
        
        html += `
            <div class="schedule-item">
                <div class="schedule-time">
                    <strong>${formatDate(booking.startTime, { year: undefined, month: undefined, day: undefined })}</strong>
                    <span>-</span>
                    <strong>${formatDate(booking.endTime, { year: undefined, month: undefined, day: undefined })}</strong>
                </div>
                <div class="schedule-info">
                    <h4>${booking.purpose || 'Class/Meeting'}</h4>
                    <p><i class="fas fa-door-open"></i> ${room ? room.name : `Room ${booking.roomId}`}</p>
                    <p><i class="fas fa-building"></i> ${building ? building.name : 'Unknown Building'}</p>
                </div>
                <div class="schedule-status">
                    ${getStatusBadge(booking.status)}
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

/**
 * Display upcoming bookings
 */
function displayUpcomingBookings() {
    const container = document.getElementById('upcomingBookingsContainer');
    const now = new Date();
    
    const upcomingBookings = bookings
        .filter(b => {
            const startTime = new Date(b.startTime);
            return startTime > now && (b.status === 'APPROVED' || b.status === 'PENDING');
        })
        .sort((a, b) => new Date(a.startTime) - new Date(b.startTime))
        .slice(0, 5);
    
    if (upcomingBookings.length === 0) {
        container.innerHTML = '<p class="no-data">No upcoming classes or meetings.</p>';
        return;
    }
    
    let html = '';
    upcomingBookings.forEach(booking => {
        const room = rooms.find(r => r.id === booking.roomId);
        const building = buildings.find(b => b.id === room?.buildingId);
        
        html += `
            <div class="booking-item">
                <div class="booking-info">
                    <h4>${booking.purpose || 'Class/Meeting'}</h4>
                    <p><i class="fas fa-door-open"></i> ${room ? room.name : `Room ${booking.roomId}`}</p>
                    <p><i class="fas fa-calendar"></i> ${formatDate(booking.startTime)}</p>
                    <p><i class="fas fa-building"></i> ${building ? building.name : 'Unknown Building'}</p>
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
        const room = rooms.find(r => r.id === booking.roomId);
        const building = buildings.find(b => b.id === room?.buildingId);
        
        html += `
            <div class="booking-card">
                <div class="booking-header">
                    <h3>${booking.purpose || 'Class/Meeting'}</h3>
                    ${getStatusBadge(booking.status)}
                </div>
                <div class="booking-details">
                    <p><i class="fas fa-door-open"></i> <strong>Room:</strong> ${room ? room.name : `Room ${booking.roomId}`}</p>
                    <p><i class="fas fa-building"></i> <strong>Building:</strong> ${building ? building.name : 'Unknown Building'}</p>
                    <p><i class="fas fa-calendar"></i> <strong>Date:</strong> ${formatDate(booking.startTime, { hour: undefined, minute: undefined })}</p>
                    <p><i class="fas fa-clock"></i> <strong>Time:</strong> ${formatDate(booking.startTime, { year: undefined, month: undefined, day: undefined })} - ${formatDate(booking.endTime, { year: undefined, month: undefined, day: undefined })}</p>
                    ${booking.notes ? `<p><i class="fas fa-sticky-note"></i> <strong>Notes:</strong> ${booking.notes}</p>` : ''}
                    ${booking.rejectionReason ? `<p><i class="fas fa-exclamation-triangle"></i> <strong>Rejection Reason:</strong> ${booking.rejectionReason}</p>` : ''}
                </div>
                <div class="booking-actions">
                    ${booking.status === 'PENDING' || booking.status === 'APPROVED' ? 
                        `<button class="btn btn-sm btn-warning" onclick="cancelBooking(${booking.id})">
                            <i class="fas fa-times"></i> Cancel
                        </button>` : ''
                    }
                    <button class="btn btn-sm btn-info" onclick="viewBookingHistory(${booking.id})">
                        <i class="fas fa-history"></i> History
                    </button>
                    ${booking.status === 'APPROVED' ? 
                        `<button class="btn btn-sm btn-success" onclick="duplicateBooking(${booking.id})">
                            <i class="fas fa-copy"></i> Duplicate
                        </button>` : ''
                    }
                </div>
            </div>
        `;
    });
    html += '</div>';
    
    container.innerHTML = html;
}

/**
 * Display rooms with faculty-focused features
 */
function displayRooms() {
    const container = document.getElementById('roomsContainer');
    
    if (rooms.length === 0) {
        container.innerHTML = '<p class="no-data">No rooms available.</p>';
        return;
    }
    
    let html = '';
    rooms.filter(room => room.isActive).forEach(room => {
        const building = buildings.find(b => b.id === room.buildingId);
        
        // Determine room type based on capacity and features
        let roomType = 'General';
        if (room.capacity >= 50) roomType = 'Lecture Hall';
        else if (room.capacity >= 20) roomType = 'Classroom';
        else if (room.capacity >= 10) roomType = 'Seminar Room';
        else roomType = 'Office/Meeting Room';
        
        html += `
            <div class="room-card" data-building="${room.buildingId}" data-capacity="${room.capacity}" data-type="${roomType.toLowerCase()}">
                <div class="room-header">
                    <h3>${room.name}</h3>
                    <div class="room-badges">
                        <span class="room-number">#${room.roomNumber}</span>
                        <span class="room-type">${roomType}</span>
                    </div>
                </div>
                <div class="room-details">
                    <p><i class="fas fa-building"></i> ${building ? building.name : 'Unknown Building'}</p>
                    <p><i class="fas fa-users"></i> Capacity: ${room.capacity} students</p>
                    <p><i class="fas fa-info-circle"></i> ${room.description || 'Standard classroom equipment'}</p>
                    ${room.features && room.features.length > 0 ? 
                        `<div class="room-features">
                            ${room.features.map(feature => `<span class="feature-tag">${feature}</span>`).join('')}
                        </div>` : ''
                    }
                </div>
                <div class="room-actions">
                    <button class="btn btn-primary" onclick="scheduleClass(${room.id})">
                        <i class="fas fa-chalkboard-teacher"></i> Schedule Class
                    </button>
                    <button class="btn btn-info" onclick="checkAvailability(${room.id})">
                        <i class="fas fa-clock"></i> Check Availability
                    </button>
                    <button class="btn btn-success" onclick="quickBook(${room.id})">
                        <i class="fas fa-bolt"></i> Quick Book
                    </button>
                </div>
            </div>
        `;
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
 * Populate room select in booking modals
 */
function populateRoomSelect() {
    const selects = document.querySelectorAll('#bookingRoom, #recurringRoom');
    
    selects.forEach(select => {
        select.innerHTML = '<option value="">Select Room</option>';
        
        rooms.filter(room => room.isActive).forEach(room => {
            const building = buildings.find(b => b.id === room.buildingId);
            const option = document.createElement('option');
            option.value = room.id;
            option.textContent = `${room.name} (${building ? building.name : 'Unknown'}) - Capacity: ${room.capacity}`;
            select.appendChild(option);
        });
    });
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
 * Filter functions
 */
function filterRooms() {
    const buildingFilter = document.getElementById('buildingFilter').value;
    const capacityFilter = document.getElementById('capacityFilter').value;
    const typeFilter = document.getElementById('roomTypeFilter').value;
    
    const roomCards = document.querySelectorAll('.room-card');
    
    roomCards.forEach(card => {
        const building = card.dataset.building;
        const capacity = parseInt(card.dataset.capacity);
        const type = card.dataset.type;
        
        let show = true;
        
        if (buildingFilter && building !== buildingFilter) {
            show = false;
        }
        
        if (capacityFilter && capacity < parseInt(capacityFilter)) {
            show = false;
        }
        
        if (typeFilter && !type.includes(typeFilter)) {
            show = false;
        }
        
        card.style.display = show ? 'block' : 'none';
    });
}

function searchRooms() {
    const searchTerm = document.getElementById('roomSearch').value.toLowerCase();
    const roomCards = document.querySelectorAll('.room-card');
    
    roomCards.forEach(card => {
        const text = card.textContent.toLowerCase();
        card.style.display = text.includes(searchTerm) ? 'block' : 'none';
    });
}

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

function changeView() {
    const viewType = document.getElementById('weekFilter').value;
    // For now, we'll just show list view
    // In a real implementation, you'd create calendar views here
    filterBookings();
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
        const room = rooms.find(r => r.id === booking.roomId);
        const building = buildings.find(b => b.id === room?.buildingId);
        
        html += `
            <div class="booking-card">
                <div class="booking-header">
                    <h3>${booking.purpose || 'Class/Meeting'}</h3>
                    ${getStatusBadge(booking.status)}
                </div>
                <div class="booking-details">
                    <p><i class="fas fa-door-open"></i> <strong>Room:</strong> ${room ? room.name : `Room ${booking.roomId}`}</p>
                    <p><i class="fas fa-building"></i> <strong>Building:</strong> ${building ? building.name : 'Unknown Building'}</p>
                    <p><i class="fas fa-calendar"></i> <strong>Date:</strong> ${formatDate(booking.startTime, { hour: undefined, minute: undefined })}</p>
                    <p><i class="fas fa-clock"></i> <strong>Time:</strong> ${formatDate(booking.startTime, { year: undefined, month: undefined, day: undefined })} - ${formatDate(booking.endTime, { year: undefined, month: undefined, day: undefined })}</p>
                    ${booking.notes ? `<p><i class="fas fa-sticky-note"></i> <strong>Notes:</strong> ${booking.notes}</p>` : ''}
                    ${booking.rejectionReason ? `<p><i class="fas fa-exclamation-triangle"></i> <strong>Rejection Reason:</strong> ${booking.rejectionReason}</p>` : ''}
                </div>
                <div class="booking-actions">
                    ${booking.status === 'PENDING' || booking.status === 'APPROVED' ? 
                        `<button class="btn btn-sm btn-warning" onclick="cancelBooking(${booking.id})">
                            <i class="fas fa-times"></i> Cancel
                        </button>` : ''
                    }
                    <button class="btn btn-sm btn-info" onclick="viewBookingHistory(${booking.id})">
                        <i class="fas fa-history"></i> History
                    </button>
                    ${booking.status === 'APPROVED' ? 
                        `<button class="btn btn-sm btn-success" onclick="duplicateBooking(${booking.id})">
                            <i class="fas fa-copy"></i> Duplicate
                        </button>` : ''
                    }
                </div>
            </div>
        `;
    });
    html += '</div>';
    
    container.innerHTML = html;
}

/**
 * Booking modal functions
 */
async function openBookingModal(roomId = null) {
    const modal = document.getElementById('bookingModal');

    // Ensure select has correct name attribute (required for FormData -> roomId)
    const roomSelect = document.getElementById('bookingRoom');
    if (roomSelect && roomSelect.getAttribute('name') !== 'roomId') {
        roomSelect.setAttribute('name', 'roomId');
    }

    // Load rooms if missing
    if (!rooms || rooms.length === 0) {
        try {
            await loadRooms();
        } catch (e) {
            console.warn('Failed to load rooms before opening modal', e);
        }
    } else {
        populateRoomSelect();
    }

    // Set default times (next hour)
    const now = new Date();
    now.setMinutes(0, 0, 0);
    now.setHours(now.getHours() + 1);
    const startTime = formatDateForInput(now);
    now.setHours(now.getHours() + 1);
    const endTime = formatDateForInput(now);
    document.getElementById('bookingStart').value = startTime;
    document.getElementById('bookingEnd').value = endTime;

    if (roomId) {
        const targetValue = String(roomId);
        roomSelect.value = targetValue;
        if (roomSelect.value !== targetValue) {
            // Not found, add option
            const opt = document.createElement('option');
            opt.value = targetValue;
            const fallbackRoom = rooms.find(r => r.id === roomId);
            opt.textContent = fallbackRoom ? `${fallbackRoom.name}` : `Room ${roomId}`;
            roomSelect.appendChild(opt);
            roomSelect.value = targetValue;
        }
    }

    modal.style.display = 'flex';
}

function closeBookingModal() {
    const modal = document.getElementById('bookingModal');
    modal.style.display = 'none';
    
    // Reset form
    document.getElementById('bookingForm').reset();
}

function scheduleClass(roomId) {
    openBookingModal(roomId);
}

function quickBook(roomId) {
    // Quick book for the next available hour
    const now = new Date();
    const startTime = new Date(now);
    startTime.setMinutes(0, 0, 0);
    startTime.setHours(startTime.getHours() + 1);
    
    const endTime = new Date(startTime);
    endTime.setHours(endTime.getHours() + 1);
    
    openBookingModal(roomId);
    document.getElementById('bookingStart').value = formatDateForInput(startTime);
    document.getElementById('bookingEnd').value = formatDateForInput(endTime);
}

/**
 * Recurring booking modal functions
 */
function openRecurringBookingModal() {
    const modal = document.getElementById('recurringModal');
    
    // Set default dates (next week)
    const today = new Date();
    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 7);
    
    const endDate = new Date(nextWeek);
    endDate.setDate(nextWeek.getDate() + 14 * 7); // 15 weeks from start
    
    document.getElementById('recurringStartDate').value = nextWeek.toISOString().split('T')[0];
    document.getElementById('recurringEndDate').value = endDate.toISOString().split('T')[0];
    
    // Default class times (9 AM - 10 AM)
    document.getElementById('recurringStartTime').value = '09:00';
    document.getElementById('recurringEndTime').value = '10:00';
    
    modal.style.display = 'flex';
}

function closeRecurringModal() {
    const modal = document.getElementById('recurringModal');
    modal.style.display = 'none';
    
    // Reset form
    document.getElementById('recurringForm').reset();
}

/**
 * Submit booking
 */
async function submitBooking() {
    const form = document.getElementById('bookingForm');
    if (!validateForm(form)) {
        showToast('Please fill in all required fields', 'error');
        return;
    }

    const formData = new FormData(form);
    let rawRoomId = formData.get('roomId');
    if (rawRoomId === null || rawRoomId === undefined || rawRoomId === '') {
        showToast('Please select a room', 'error');
        return;
    }
    // Defensive parsing: ensure number
    let roomIdParsed = parseInt(rawRoomId, 10);
    if (Number.isNaN(roomIdParsed)) {
        // Try to extract digits if something like '123 - Room' accidentally present
        const digits = String(rawRoomId).match(/\d+/);
        if (digits) {
            roomIdParsed = parseInt(digits[0], 10);
        }
    }
    if (Number.isNaN(roomIdParsed)) {
        // Try dataset on modal (if button stored it somewhere)
        const modal = document.getElementById('bookingModal');
        if (modal && modal.dataset && modal.dataset.roomId) {
            const fallback = parseInt(modal.dataset.roomId, 10);
            if (!Number.isNaN(fallback)) {
                roomIdParsed = fallback;
            }
        }
        if (Number.isNaN(roomIdParsed)) {
            console.error('submitBooking invalid roomId raw=', rawRoomId);
            showToast('Invalid room selected', 'error');
            return;
        }
    }

    // Normalize datetime-local values (append :00 seconds if missing)
    const normalizedStart = normalizeDateTime(formData.get('startTime'));
    const normalizedEnd = normalizeDateTime(formData.get('endTime'));

    const bookingData = {
        roomId: roomIdParsed,
        startTime: normalizedStart,
        endTime: normalizedEnd,
        purpose: formData.get('purpose'),
        notes: formData.get('notes')
    };

    const startTimeObj = new Date(bookingData.startTime);
    const endTimeObj = new Date(bookingData.endTime);
    const now = new Date();
    if (startTimeObj < now) {
        showToast('Start time cannot be in the past', 'error');
        return;
    }
    if (endTimeObj <= startTimeObj) {
        showToast('End time must be after start time', 'error');
        return;
    }

    try {
        showLoading(true);
        let isAvailable = false;
        try {
            isAvailable = await API.checkRoomAvailability(roomIdParsed, bookingData.startTime, bookingData.endTime);
        } catch (availErr) {
            console.warn('Availability check error, attempt retry with adjusted boundary', availErr);
            // Slightly widen end time by +1s; some backends treat end exclusive/inclusive weirdly
            const adjustedEnd = new Date(endTimeObj.getTime() - 1000).toISOString().slice(0,19);
            isAvailable = await API.checkRoomAvailability(roomIdParsed, bookingData.startTime, adjustedEnd);
        }
        if (!isAvailable) {
            showToast('Room is not available during the selected time', 'error');
            return;
        }
        await API.createBooking(bookingData);
        showToast('Class/meeting scheduled successfully!', 'success');
        closeBookingModal();
        await loadBookings();
        updateDashboardStats();
        displayTodaySchedule();
        displayUpcomingBookings();
    } catch (error) {
        console.error('Error creating booking:', error);
        showToast(error.message || 'Error scheduling class/meeting', 'error');
    } finally {
        showLoading(false);
    }
}

// Helper similar to student.js implementation
function normalizeDateTime(value) {
    if (!value) return value;
    // Already contains seconds
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(value)) return value;
    // datetime-local gives YYYY-MM-DDTHH:MM
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return value + ':00';
    return value; // fallback
}

/**
 * Submit recurring booking
 */
async function submitRecurringBooking() {
    const form = document.getElementById('recurringForm');
    
    if (!validateForm(form)) {
        showToast('Please fill in all required fields', 'error');
        return;
    }
    
    const formData = new FormData(form);
    const selectedDays = Array.from(form.querySelectorAll('input[name="days"]:checked')).map(cb => parseInt(cb.value));
    
    if (selectedDays.length === 0) {
        showToast('Please select at least one day of the week', 'error');
        return;
    }
    
    const recurringData = {
        roomId: parseInt(formData.get('roomId')),
        startDate: formData.get('startDate'),
        endDate: formData.get('endDate'),
        startTime: formData.get('startTime'),
        endTime: formData.get('endTime'),
        purpose: formData.get('purpose'),
        days: selectedDays
    };
    
    try {
        showLoading(true);
        
        // Generate individual bookings for each occurrence
        const bookings = generateRecurringBookings(recurringData);
        
        if (bookings.length === 0) {
            showToast('No valid booking dates found', 'error');
            return;
        }
        
        if (bookings.length > 50) {
            if (!confirm(`This will create ${bookings.length} bookings. Continue?`)) {
                return;
            }
        }
        
        // Create all bookings
        let successCount = 0;
        let errorCount = 0;
        
        for (const booking of bookings) {
            try {
                await API.createBooking(booking);
                successCount++;
            } catch (error) {
                console.error(`Error creating booking for ${booking.startTime}:`, error);
                errorCount++;
            }
        }
        
        closeRecurringModal();
        
        if (successCount > 0) {
            showToast(`Successfully created ${successCount} recurring bookings${errorCount > 0 ? ` (${errorCount} failed)` : ''}!`, 'success');
            
            // Reload bookings
            await loadBookings();
            updateDashboardStats();
            displayTodaySchedule();
            displayUpcomingBookings();
        } else {
            showToast('Failed to create recurring bookings', 'error');
        }
        
    } catch (error) {
        console.error('Error creating recurring bookings:', error);
        showToast('Error creating recurring bookings', 'error');
    } finally {
        showLoading(false);
    }
}

/**
 * Generate individual bookings from recurring data
 */
function generateRecurringBookings(recurringData) {
    const bookings = [];
    const startDate = new Date(recurringData.startDate);
    const endDate = new Date(recurringData.endDate);
    
    const current = new Date(startDate);
    
    while (current <= endDate) {
        if (recurringData.days.includes(current.getDay())) {
            const bookingStartTime = new Date(current);
            const bookingEndTime = new Date(current);
            
            // Set times
            const [startHour, startMinute] = recurringData.startTime.split(':');
            const [endHour, endMinute] = recurringData.endTime.split(':');
            
            bookingStartTime.setHours(parseInt(startHour), parseInt(startMinute), 0, 0);
            bookingEndTime.setHours(parseInt(endHour), parseInt(endMinute), 0, 0);
            
            // Only create future bookings
            if (bookingStartTime > new Date()) {
                bookings.push({
                    roomId: recurringData.roomId,
                    startTime: bookingStartTime.toISOString(),
                    endTime: bookingEndTime.toISOString(),
                    purpose: recurringData.purpose
                });
            }
        }
        
        current.setDate(current.getDate() + 1);
    }
    
    return bookings;
}

/**
 * Other booking functions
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
        displayTodaySchedule();
        displayUpcomingBookings();
        
    } catch (error) {
        console.error('Error cancelling booking:', error);
        showToast(error.message || 'Error cancelling booking', 'error');
    } finally {
        showLoading(false);
    }
}

async function duplicateBooking(bookingId) {
    const booking = bookings.find(b => b.id === bookingId);
    if (!booking) return;
    
    openBookingModal();
    document.getElementById('bookingRoom').value = booking.roomId;
    document.getElementById('bookingPurpose').value = booking.purpose || '';
    document.getElementById('bookingNotes').value = booking.notes || '';
    
    // Set next week same time
    const originalStart = new Date(booking.startTime);
    const originalEnd = new Date(booking.endTime);
    
    const nextWeekStart = new Date(originalStart);
    nextWeekStart.setDate(originalStart.getDate() + 7);
    
    const nextWeekEnd = new Date(originalEnd);
    nextWeekEnd.setDate(originalEnd.getDate() + 7);
    
    document.getElementById('bookingStart').value = formatDateForInput(nextWeekStart);
    document.getElementById('bookingEnd').value = formatDateForInput(nextWeekEnd);
}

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