/**
 * Utility functions for the frontend application
 */

/**
 * Show/hide loading overlay
 */
function showLoading(show = true) {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) {
        overlay.style.display = show ? 'flex' : 'none';
    }
}

/**
 * Show toast notification
 */
function showToast(message, type = 'info', duration = 3000) {
    const toast = document.getElementById('toast');
    if (!toast) return;

    // Remove existing classes
    toast.className = 'toast';
    
    // Add type class
    toast.classList.add(`toast-${type}`);
    
    // Set message
    toast.textContent = message;
    
    // Show toast
    toast.classList.add('show');
    
    // Hide after duration
    setTimeout(() => {
        toast.classList.remove('show');
    }, duration);
}

/**
 * Format date to local string
 */
function formatDate(dateString, options = {}) {
    const date = new Date(dateString);
    const defaultOptions = {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    return date.toLocaleDateString('en-US', { ...defaultOptions, ...options });
}

/**
 * Format date for input fields (YYYY-MM-DDTHH:mm)
 */
function formatDateForInput(date) {
    if (typeof date === 'string') {
        date = new Date(date);
    }
    
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    
    return `${year}-${month}-${day}T${hours}:${minutes}`;
}

/**
 * Get current date/time for input fields
 */
function getCurrentDateTime() {
    return formatDateForInput(new Date());
}

/**
 * Get date/time one hour from now
 */
function getOneHourFromNow() {
    const date = new Date();
    date.setHours(date.getHours() + 1);
    return formatDateForInput(date);
}

/**
 * Validate email format
 */
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Capitalize first letter of each word
 */
function capitalizeWords(str) {
    return str.replace(/\w\S*/g, (txt) => {
        return txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase();
    });
}

/**
 * Get status badge HTML
 */
function getStatusBadge(status) {
    const statusMap = {
        'PENDING': { class: 'warning', text: 'Pending' },
        'APPROVED': { class: 'success', text: 'Approved' },
        'REJECTED': { class: 'danger', text: 'Rejected' },
        'CANCELLED': { class: 'secondary', text: 'Cancelled' }
    };
    
    const statusInfo = statusMap[status] || { class: 'secondary', text: status };
    return `<span class="badge badge-${statusInfo.class}">${statusInfo.text}</span>`;
}

/**
 * Get role badge HTML
 */
function getRoleBadge(role) {
    const roleMap = {
        'STUDENT': { class: 'primary', text: 'Student' },
        'FACULTY': { class: 'info', text: 'Faculty' },
        'ADMIN': { class: 'danger', text: 'Admin' }
    };
    
    const roleInfo = roleMap[role] || { class: 'secondary', text: role };
    return `<span class="badge badge-${roleInfo.class}">${roleInfo.text}</span>`;
}

/**
 * Create modal dialog
 */
function createModal(title, content, actions = []) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>${title}</h3>
                <button class="modal-close" onclick="closeModal(this)">&times;</button>
            </div>
            <div class="modal-body">
                ${content}
            </div>
            <div class="modal-footer">
                ${actions.map(action => `
                    <button class="btn btn-${action.type || 'secondary'}" onclick="${action.onclick || 'closeModal(this)'}">
                        ${action.text}
                    </button>
                `).join('')}
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    modal.style.display = 'flex';
    
    return modal;
}

/**
 * Close modal dialog
 */
function closeModal(element) {
    const modal = element.closest('.modal');
    if (modal) {
        modal.remove();
    }
}

/**
 * Confirm dialog
 */
function confirmDialog(message, onConfirm, onCancel = null) {
    const modal = createModal(
        'Confirm Action',
        `<p>${message}</p>`,
        [
            {
                text: 'Cancel',
                type: 'secondary',
                onclick: onCancel ? `(${onCancel})(); closeModal(this)` : 'closeModal(this)'
            },
            {
                text: 'Confirm',
                type: 'primary',
                onclick: `(${onConfirm})(); closeModal(this)`
            }
        ]
    );
    
    return modal;
}

/**
 * Debounce function
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Handle form validation
 */
function validateForm(formElement) {
    const inputs = formElement.querySelectorAll('input[required], select[required], textarea[required]');
    let isValid = true;
    
    inputs.forEach(input => {
        const value = input.value.trim();
        const isFieldValid = value !== '';
        
        if (input.type === 'email' && value) {
            isFieldValid = isValidEmail(value);
        }
        
        if (isFieldValid) {
            input.classList.remove('error');
        } else {
            input.classList.add('error');
            isValid = false;
        }
    });
    
    return isValid;
}

/**
 * Create table from data
 */
function createTable(headers, data, actions = []) {
    let tableHTML = '<div class="table-container"><table class="table">';
    
    // Create header
    tableHTML += '<thead><tr>';
    headers.forEach(header => {
        tableHTML += `<th>${header}</th>`;
    });
    if (actions.length > 0) {
        tableHTML += '<th>Actions</th>';
    }
    tableHTML += '</tr></thead>';
    
    // Create body
    tableHTML += '<tbody>';
    data.forEach((row, index) => {
        tableHTML += '<tr>';
        Object.values(row).forEach(cell => {
            tableHTML += `<td>${cell}</td>`;
        });
        
        if (actions.length > 0) {
            tableHTML += '<td class="actions">';
            actions.forEach(action => {
                const onclick = action.onclick.replace('{{index}}', index).replace('{{id}}', row.id || '');
                tableHTML += `<button class="btn btn-sm btn-${action.type || 'secondary'}" onclick="${onclick}">${action.text}</button>`;
            });
            tableHTML += '</td>';
        }
        
        tableHTML += '</tr>';
    });
    tableHTML += '</tbody></table></div>';
    
    return tableHTML;
}

/**
 * Filter table rows based on search term
 */
function filterTable(tableId, searchTerm) {
    const table = document.getElementById(tableId);
    if (!table) return;
    
    const rows = table.querySelectorAll('tbody tr');
    const term = searchTerm.toLowerCase();
    
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(term) ? '' : 'none';
    });
}

/**
 * Sort table by column
 */
function sortTable(tableId, columnIndex, ascending = true) {
    const table = document.getElementById(tableId);
    if (!table) return;
    
    const tbody = table.querySelector('tbody');
    const rows = Array.from(tbody.querySelectorAll('tr'));
    
    rows.sort((a, b) => {
        const aText = a.cells[columnIndex].textContent.trim();
        const bText = b.cells[columnIndex].textContent.trim();
        
        if (ascending) {
            return aText.localeCompare(bText);
        } else {
            return bText.localeCompare(aText);
        }
    });
    
    rows.forEach(row => tbody.appendChild(row));
}

/**
 * Initialize common page functionality
 */
function initializePage() {
    // Initialize auth
    Auth.init();
    
    // Add global error handler
    window.addEventListener('error', function(e) {
        console.error('Global error:', e.error);
        showToast('An unexpected error occurred', 'error');
    });
    
    // Add global unhandled promise rejection handler
    window.addEventListener('unhandledrejection', function(e) {
        console.error('Unhandled promise rejection:', e.reason);
        showToast('An unexpected error occurred', 'error');
        e.preventDefault();
    });
}

// Initialize page when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializePage();
});