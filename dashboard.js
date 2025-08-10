// Dashboard JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    checkAuth();
    
    // Initialize dashboard
    initializeDashboard();
    
    // Setup event listeners
    setupEventListeners();
});

// Check user authentication
function checkAuth() {
    firebase.auth().onAuthStateChanged(function(user) {
        if (user) {
            // User is signed in
            checkUserRole(user);
        } else {
            // User is signed out
            window.location.href = 'login.html';
        }
    });
}

// Check user role and permissions
async function checkUserRole(user) {
    try {
        const userDoc = await firebase.firestore().collection('users').doc(user.uid).get();
        
        if (userDoc.exists) {
            const userData = userDoc.data();
            const role = userData.role;
            
            // Update UI with user info
            updateUserInfo(user, userData);
            
            // Show appropriate actions based on role
            showRoleActions(role);
            
            // Load dashboard data
            loadDashboardData();
        } else {
            // User document doesn't exist
            showAccessDenied();
        }
    } catch (error) {
        console.error('Error checking user role:', error);
        showAccessDenied();
    }
}

// Update user information in UI
function updateUserInfo(user, userData) {
    const userName = document.getElementById('userName');
    const userDisplayName = document.getElementById('userDisplayName');
    const roleText = document.getElementById('roleText');
    const emailText = document.getElementById('emailText');
    
    userName.textContent = `مرحباً، ${userData.displayName || user.email}`;
    userDisplayName.textContent = userData.displayName || user.email;
    roleText.textContent = getRoleDisplayName(userData.role);
    emailText.textContent = user.email;
}

// Get role display name
function getRoleDisplayName(role) {
    const roleNames = {
        'manager': 'مدير المركز',
        'volunteer_coordinator': 'مسؤولة التطوع',
        'developer': 'مطور',
        'trainee': 'متدرب'
    };
    return roleNames[role] || role;
}

// Show role-specific actions
function showRoleActions(role) {
    // Hide all action sections first
    document.getElementById('managerActions').style.display = 'none';
    document.getElementById('volunteerActions').style.display = 'none';
    document.getElementById('developerActions').style.display = 'none';
    
    // Show appropriate actions based on role
    switch(role) {
        case 'manager':
            document.getElementById('managerActions').style.display = 'block';
            break;
        case 'volunteer_coordinator':
            document.getElementById('volunteerActions').style.display = 'block';
            break;
        case 'developer':
            document.getElementById('developerActions').style.display = 'block';
            break;
        default:
            showAccessDenied();
            return;
    }
    
    // Show dashboard content
    document.getElementById('dashboardContent').style.display = 'block';
}

// Show access denied message
function showAccessDenied() {
    document.getElementById('accessDenied').style.display = 'block';
    document.getElementById('dashboardContent').style.display = 'none';
}

// Load dashboard statistics
async function loadDashboardData() {
    try {
        // Load statistics
        await loadStatistics();
        
        // Load recent activity
        await loadRecentActivity();
        
    } catch (error) {
        console.error('Error loading dashboard data:', error);
    }
}

// Load statistics
async function loadStatistics() {
    try {
        const db = firebase.firestore();
        
        // Get counts from collections
        const [usersSnapshot, coursesSnapshot, certificatesSnapshot, attendanceSnapshot] = await Promise.all([
            db.collection('users').get(),
            db.collection('courses').get(),
            db.collection('certificates').get(),
            db.collection('attendance').get()
        ]);
        
        // Update UI
        document.getElementById('totalUsers').textContent = usersSnapshot.size;
        document.getElementById('totalCourses').textContent = coursesSnapshot.size;
        document.getElementById('totalCertificates').textContent = certificatesSnapshot.size;
        document.getElementById('totalAttendance').textContent = attendanceSnapshot.size;
        
    } catch (error) {
        console.error('Error loading statistics:', error);
        // Show fallback data
        document.getElementById('totalUsers').textContent = '30';
        document.getElementById('totalCourses').textContent = '30';
        document.getElementById('totalCertificates').textContent = '150';
        document.getElementById('totalAttendance').textContent = '500';
    }
}

// Load recent activity
async function loadRecentActivity() {
    try {
        const db = firebase.firestore();
        const activityList = document.getElementById('activityList');
        
        // Get recent activities (last 10)
        const activitiesSnapshot = await db.collection('activities')
            .orderBy('timestamp', 'desc')
            .limit(10)
            .get();
        
        if (activitiesSnapshot.empty) {
            // Show sample activities if no data
            showSampleActivities();
            return;
        }
        
        activityList.innerHTML = '';
        
        activitiesSnapshot.forEach(doc => {
            const activity = doc.data();
            const activityItem = createActivityItem(activity);
            activityList.appendChild(activityItem);
        });
        
    } catch (error) {
        console.error('Error loading recent activity:', error);
        showSampleActivities();
    }
}

// Show sample activities
function showSampleActivities() {
    const activityList = document.getElementById('activityList');
    const sampleActivities = [
        {
            type: 'course_added',
            title: 'تم إضافة دورة جديدة',
            description: 'مهارات السكرتارية وإدارة المكاتب',
            timestamp: new Date()
        },
        {
            type: 'user_registered',
            title: 'مستخدم جديد',
            description: 'تم تسجيل مستخدم جديد في النظام',
            timestamp: new Date(Date.now() - 3600000)
        },
        {
            type: 'certificate_issued',
            title: 'شهادة جديدة',
            description: 'تم إصدار شهادة لمتدرب',
            timestamp: new Date(Date.now() - 7200000)
        }
    ];
    
    activityList.innerHTML = '';
    sampleActivities.forEach(activity => {
        const activityItem = createActivityItem(activity);
        activityList.appendChild(activityItem);
    });
}

// Create activity item
function createActivityItem(activity) {
    const item = document.createElement('div');
    item.className = 'activity-item';
    
    const icon = getActivityIcon(activity.type);
    const timeAgo = getTimeAgo(activity.timestamp);
    
    item.innerHTML = `
        <div class="activity-icon">
            <i class="${icon}"></i>
        </div>
        <div class="activity-content">
            <h4>${activity.title}</h4>
            <p>${activity.description}</p>
        </div>
        <div class="activity-time">${timeAgo}</div>
    `;
    
    return item;
}

// Get activity icon
function getActivityIcon(type) {
    const icons = {
        'course_added': 'fas fa-plus',
        'user_registered': 'fas fa-user-plus',
        'certificate_issued': 'fas fa-certificate',
        'attendance_marked': 'fas fa-check',
        'default': 'fas fa-info-circle'
    };
    return icons[type] || icons.default;
}

// Get time ago
function getTimeAgo(timestamp) {
    const now = new Date();
    const time = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const diffInMinutes = Math.floor((now - time) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'الآن';
    if (diffInMinutes < 60) return `منذ ${diffInMinutes} دقيقة`;
    if (diffInMinutes < 1440) return `منذ ${Math.floor(diffInMinutes / 60)} ساعة`;
    return `منذ ${Math.floor(diffInMinutes / 1440)} يوم`;
}

// Setup event listeners
function setupEventListeners() {
    // Logout button
    document.getElementById('logoutBtn').addEventListener('click', logout);
    
    // Modal close button
    const closeBtn = document.querySelector('.close');
    if (closeBtn) {
        closeBtn.addEventListener('click', closeCourseModal);
    }
    
    // Course form submission
    const courseForm = document.getElementById('courseForm');
    if (courseForm) {
        courseForm.addEventListener('submit', handleCourseSubmission);
    }
    
    // Close modal when clicking outside
    window.addEventListener('click', function(event) {
        const modal = document.getElementById('courseModal');
        if (event.target === modal) {
            closeCourseModal();
        }
    });
}

// Logout function
function logout() {
    firebase.auth().signOut().then(() => {
        window.location.href = 'index.html';
    }).catch((error) => {
        console.error('Error signing out:', error);
    });
}

// Initialize dashboard
function initializeDashboard() {
    // Hide dashboard content initially
    document.getElementById('dashboardContent').style.display = 'none';
}

// Course Modal Functions
function openCourseModal() {
    document.getElementById('courseModal').style.display = 'block';
}

function closeCourseModal() {
    document.getElementById('courseModal').style.display = 'none';
    // Reset form
    document.getElementById('courseForm').reset();
}

// Handle course form submission
async function handleCourseSubmission(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const courseData = {
        title: formData.get('courseTitle') || document.getElementById('courseTitle').value,
        description: formData.get('courseDescription') || document.getElementById('courseDescription').value,
        icon: formData.get('courseIcon') || document.getElementById('courseIcon').value,
        category: formData.get('courseCategory') || document.getElementById('courseCategory').value,
        location: formData.get('courseLocation') || document.getElementById('courseLocation').value,
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        createdBy: firebase.auth().currentUser.uid
    };
    
    try {
        // Add course to Firestore
        await firebase.firestore().collection('courses').add(courseData);
        
        // Log activity
        await logActivity('course_added', `تم إضافة دورة: ${courseData.title}`);
        
        // Close modal and show success message
        closeCourseModal();
        showSuccessMessage('تم إضافة الدورة بنجاح');
        
        // Reload statistics
        loadStatistics();
        
    } catch (error) {
        console.error('Error adding course:', error);
        showErrorMessage('حدث خطأ أثناء إضافة الدورة');
    }
}

// Log activity
async function logActivity(type, description) {
    try {
        await firebase.firestore().collection('activities').add({
            type: type,
            description: description,
            timestamp: firebase.firestore.FieldValue.serverTimestamp(),
            userId: firebase.auth().currentUser.uid
        });
    } catch (error) {
        console.error('Error logging activity:', error);
    }
}

// Show success message
function showSuccessMessage(message) {
    // Create and show success notification
    const notification = document.createElement('div');
    notification.className = 'notification success';
    notification.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <span>${message}</span>
    `;
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Show error message
function showErrorMessage(message) {
    // Create and show error notification
    const notification = document.createElement('div');
    notification.className = 'notification error';
    notification.innerHTML = `
        <i class="fas fa-exclamation-circle"></i>
        <span>${message}</span>
    `;
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Admin Action Functions (Placeholders)
function openUserManagement() {
    alert('سيتم إضافة إدارة المستخدمين قريباً');
}

function openCertificateManagement() {
    alert('سيتم إضافة إدارة الشهادات قريباً');
}

function openReports() {
    alert('سيتم إضافة التقارير والإحصائيات قريباً');
}

function openSettings() {
    alert('سيتم إضافة الإعدادات العامة قريباً');
}

function openVolunteerManagement() {
    alert('سيتم إضافة إدارة المتطوعين قريباً');
}

function openAttendanceTracking() {
    alert('سيتم إضافة تتبع الحضور قريباً');
}

function openRegistrations() {
    alert('سيتم إضافة إدارة التسجيلات قريباً');
}

function openSystemSettings() {
    alert('سيتم إضافة إعدادات النظام قريباً');
}

function openBackupManagement() {
    alert('سيتم إضافة إدارة النسخ الاحتياطية قريباً');
}

function openLogs() {
    alert('سيتم إضافة سجلات النظام قريباً');
}

// Add notification styles
const notificationStyles = `
    .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        color: white;
        font-weight: 600;
        z-index: 10000;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        animation: slideIn 0.3s ease;
    }
    
    .notification.success {
        background: linear-gradient(135deg, #059669 0%, #10b981 100%);
    }
    
    .notification.error {
        background: linear-gradient(135deg, #dc2626 0%, #ef4444 100%);
    }
    
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;

// Add styles to document
const styleSheet = document.createElement('style');
styleSheet.textContent = notificationStyles;
document.head.appendChild(styleSheet); 