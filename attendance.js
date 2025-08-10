// Attendance QR Code System
// المؤسسة العامة للتدريب المهني والتقني - فرع حائل
// By Sheikha Bandar Al-Shamry

let html5QrCode = null;
let currentUser = null;

document.addEventListener('DOMContentLoaded', function() {
    checkAuthentication();
    initializeAttendance();
    loadUserInfo();
    loadRecentAttendance();
    initializeModals();
});

// Check if user is authenticated
function checkAuthentication() {
    auth.onAuthStateChanged(user => {
        if (user) {
            currentUser = user;
            loadUserInfo();
        } else {
            // Redirect to login if not authenticated
            window.location.href = 'login.html';
        }
    });
}

// Initialize attendance system
function initializeAttendance() {
    const startScanBtn = document.getElementById('startScan');
    const stopScanBtn = document.getElementById('stopScan');
    const switchCameraBtn = document.getElementById('switchCamera');
    const manualEntryBtn = document.getElementById('manualEntry');
    const refreshBtn = document.getElementById('refreshAttendance');

    startScanBtn.addEventListener('click', startQRScanner);
    stopScanBtn.addEventListener('click', stopQRScanner);
    switchCameraBtn.addEventListener('click', switchCamera);
    manualEntryBtn.addEventListener('click', openManualEntry);
    refreshBtn.addEventListener('click', loadRecentAttendance);
}

// Load user information
async function loadUserInfo() {
    if (!currentUser) return;

    try {
        const userDoc = await db.collection('users').doc(currentUser.uid).get();
        
        if (userDoc.exists) {
            const userData = userDoc.data();
            
            document.getElementById('userName').textContent = userData.fullName || userData.name || 'غير محدد';
            document.getElementById('userNationalId').textContent = userData.nationalId || 'غير محدد';
            
            // Set user status based on role
            const statusElement = document.getElementById('userStatus');
            switch (userData.role) {
                case 'admin':
                    statusElement.textContent = 'مدير';
                    statusElement.style.background = '#e74c3c';
                    break;
                case 'instructor':
                    statusElement.textContent = 'مدرب';
                    statusElement.style.background = '#f39c12';
                    break;
                default:
                    statusElement.textContent = 'متدرب';
                    statusElement.style.background = '#27ae60';
            }
        }
    } catch (error) {
        console.error('Error loading user info:', error);
        showError('خطأ في تحميل بيانات المستخدم');
    }
}

// Start QR Scanner
async function startQRScanner() {
    try {
        const startBtn = document.getElementById('startScan');
        const stopBtn = document.getElementById('stopScan');
        const switchBtn = document.getElementById('switchCamera');
        
        startBtn.style.display = 'none';
        stopBtn.style.display = 'inline-flex';
        switchBtn.style.display = 'inline-flex';
        
        html5QrCode = new Html5Qrcode("qr-reader");
        
        // Get available cameras
        const cameras = await Html5Qrcode.getCameras();
        
        if (cameras && cameras.length > 0) {
            const cameraId = cameras[0].id;
            
            const config = {
                fps: 10,
                qrbox: { width: 250, height: 250 },
                aspectRatio: 1.0
            };
            
            await html5QrCode.start(
                cameraId,
                config,
                onScanSuccess,
                onScanFailure
            );
            
            showInfo('بدء مسح رمز QR... وجّه الكاميرا نحو الرمز');
        } else {
            throw new Error('لم يتم العثور على كاميرا');
        }
        
    } catch (error) {
        console.error('Error starting QR scanner:', error);
        showError('خطأ في بدء مسح رمز QR: ' + error.message);
        resetScannerButtons();
    }
}

// Stop QR Scanner
async function stopQRScanner() {
    try {
        if (html5QrCode) {
            await html5QrCode.stop();
            html5QrCode = null;
        }
        resetScannerButtons();
        showInfo('تم إيقاف مسح رمز QR');
    } catch (error) {
        console.error('Error stopping QR scanner:', error);
        resetScannerButtons();
    }
}

// Switch Camera
async function switchCamera() {
    try {
        if (html5QrCode) {
            await stopQRScanner();
            // Wait a moment before starting with next camera
            setTimeout(async () => {
                const cameras = await Html5Qrcode.getCameras();
                if (cameras.length > 1) {
                    // Switch to next camera (simplified logic)
                    await startQRScanner();
                }
            }, 500);
        }
    } catch (error) {
        console.error('Error switching camera:', error);
        showError('خطأ في تبديل الكاميرا');
    }
}

// Reset scanner buttons
function resetScannerButtons() {
    document.getElementById('startScan').style.display = 'inline-flex';
    document.getElementById('stopScan').style.display = 'none';
    document.getElementById('switchCamera').style.display = 'none';
}

// Handle successful QR scan
async function onScanSuccess(decodedText, decodedResult) {
    try {
        await stopQRScanner();
        
        console.log('QR Code scanned:', decodedText);
        
        // Parse QR code data
        const attendanceData = parseQRCode(decodedText);
        
        if (!attendanceData) {
            showError('رمز QR غير صالح');
            return;
        }
        
        // Process attendance
        await processAttendance(attendanceData);
        
    } catch (error) {
        console.error('Error processing QR scan:', error);
        showError('خطأ في معالجة رمز QR');
    }
}

// Handle scan failure (can be ignored)
function onScanFailure(error) {
    // Scan failures are common and can be ignored
}

// Parse QR code data
function parseQRCode(qrData) {
    try {
        // Expected format: COURSE_ID|SESSION_ID|TIMESTAMP|SECURITY_HASH
        const parts = qrData.split('|');
        
        if (parts.length !== 4) {
            throw new Error('Invalid QR format');
        }
        
        return {
            courseId: parts[0],
            sessionId: parts[1],
            timestamp: parseInt(parts[2]),
            securityHash: parts[3]
        };
    } catch (error) {
        console.error('Error parsing QR code:', error);
        return null;
    }
}

// Process attendance
async function processAttendance(attendanceData) {
    try {
        // Validate session timing
        const currentTime = Date.now();
        const sessionTime = attendanceData.timestamp;
        const timeDiff = Math.abs(currentTime - sessionTime);
        const maxTimeDiff = 15 * 60 * 1000; // 15 minutes
        
        if (timeDiff > maxTimeDiff) {
            showError('انتهت صلاحية رمز الحضور');
            return;
        }
        
        // Check if already marked attendance
        const existingAttendance = await checkExistingAttendance(
            attendanceData.courseId, 
            attendanceData.sessionId
        );
        
        if (existingAttendance) {
            showError('تم تسجيل حضورك مسبقاً لهذه الجلسة');
            return;
        }
        
        // Get course and session info
        const courseInfo = await getCourseInfo(attendanceData.courseId);
        const sessionInfo = await getSessionInfo(attendanceData.sessionId);
        
        if (!courseInfo || !sessionInfo) {
            showError('معلومات الدورة أو الجلسة غير صحيحة');
            return;
        }
        
        // Verify user is registered for this course
        const isRegistered = await verifyUserRegistration(attendanceData.courseId);
        
        if (!isRegistered) {
            showError('أنت غير مسجل في هذه الدورة');
            return;
        }
        
        // Calculate attendance status
        const attendanceStatus = calculateAttendanceStatus(sessionInfo.startTime, currentTime);
        
        // Save attendance record
        const attendanceRecord = {
            userId: currentUser.uid,
            courseId: attendanceData.courseId,
            sessionId: attendanceData.sessionId,
            timestamp: firebase.firestore.FieldValue.serverTimestamp(),
            status: attendanceStatus,
            scanTime: new Date(currentTime),
            sessionStartTime: new Date(sessionInfo.startTime),
            method: 'qr_scan'
        };
        
        await db.collection('attendance').add(attendanceRecord);
        
        // Show success message
        showSuccessModal({
            courseName: courseInfo.title,
            sessionTitle: sessionInfo.title,
            status: attendanceStatus,
            scanTime: new Date(currentTime).toLocaleString('ar-SA')
        });
        
        // Refresh attendance list
        await loadRecentAttendance();
        
    } catch (error) {
        console.error('Error processing attendance:', error);
        showError('خطأ في تسجيل الحضور: ' + error.message);
    }
}

// Check existing attendance
async function checkExistingAttendance(courseId, sessionId) {
    try {
        const snapshot = await db.collection('attendance')
            .where('userId', '==', currentUser.uid)
            .where('courseId', '==', courseId)
            .where('sessionId', '==', sessionId)
            .get();
        
        return !snapshot.empty;
    } catch (error) {
        console.error('Error checking existing attendance:', error);
        return false;
    }
}

// Get course info
async function getCourseInfo(courseId) {
    try {
        const doc = await db.collection('courses').doc(courseId).get();
        return doc.exists ? { id: doc.id, ...doc.data() } : null;
    } catch (error) {
        console.error('Error getting course info:', error);
        return null;
    }
}

// Get session info
async function getSessionInfo(sessionId) {
    try {
        const doc = await db.collection('sessions').doc(sessionId).get();
        return doc.exists ? { id: doc.id, ...doc.data() } : null;
    } catch (error) {
        console.error('Error getting session info:', error);
        return null;
    }
}

// Verify user registration
async function verifyUserRegistration(courseId) {
    try {
        const snapshot = await db.collection('registrations')
            .where('userId', '==', currentUser.uid)
            .where('courseId', '==', courseId)
            .where('status', '==', 'registered')
            .get();
        
        return !snapshot.empty;
    } catch (error) {
        console.error('Error verifying registration:', error);
        return false;
    }
}

// Calculate attendance status
function calculateAttendanceStatus(sessionStartTime, scanTime) {
    const startTime = sessionStartTime instanceof Date ? sessionStartTime : new Date(sessionStartTime);
    const currentTime = new Date(scanTime);
    
    const timeDiff = currentTime - startTime;
    const graceMinutes = 15; // 15 minutes grace period
    
    if (timeDiff <= graceMinutes * 60 * 1000) {
        return 'present'; // حاضر
    } else if (timeDiff <= 30 * 60 * 1000) {
        return 'late'; // متأخر
    } else {
        return 'absent'; // غائب
    }
}

// Load recent attendance
async function loadRecentAttendance() {
    const attendanceList = document.getElementById('attendanceList');
    
    try {
        attendanceList.innerHTML = `
            <div class="loading-attendance">
                <div class="spinner"></div>
                <p>جاري تحميل سجل الحضور...</p>
            </div>
        `;
        
        const snapshot = await db.collection('attendance')
            .where('userId', '==', currentUser.uid)
            .orderBy('timestamp', 'desc')
            .limit(10)
            .get();
        
        if (snapshot.empty) {
            attendanceList.innerHTML = `
                <div class="no-attendance">
                    <i class="fas fa-clipboard-list"></i>
                    <h3>لا يوجد سجل حضور</h3>
                    <p>لم تقم بتسجيل أي حضور بعد</p>
                </div>
            `;
            return;
        }
        
        const attendanceHTML = [];
        
        for (const doc of snapshot.docs) {
            const attendance = doc.data();
            const courseInfo = await getCourseInfo(attendance.courseId);
            const sessionInfo = await getSessionInfo(attendance.sessionId);
            
            const statusText = getStatusText(attendance.status);
            const statusIcon = getStatusIcon(attendance.status);
            
            attendanceHTML.push(`
                <div class="attendance-item">
                    <div class="attendance-icon ${attendance.status}">
                        <i class="fas ${statusIcon}"></i>
                    </div>
                    <div class="attendance-info">
                        <h4>${courseInfo ? courseInfo.title : 'دورة غير معروفة'}</h4>
                        <p>${sessionInfo ? sessionInfo.title : 'جلسة'} - ${formatDate(attendance.timestamp)}</p>
                    </div>
                    <div class="attendance-status ${attendance.status}">
                        ${statusText}
                    </div>
                </div>
            `);
        }
        
        attendanceList.innerHTML = attendanceHTML.join('');
        
    } catch (error) {
        console.error('Error loading attendance:', error);
        attendanceList.innerHTML = `
            <div class="no-attendance">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>خطأ في التحميل</h3>
                <p>حدث خطأ أثناء تحميل سجل الحضور</p>
            </div>
        `;
    }
}

// Get status text in Arabic
function getStatusText(status) {
    switch (status) {
        case 'present': return 'حاضر';
        case 'late': return 'متأخر';
        case 'absent': return 'غائب';
        default: return 'غير محدد';
    }
}

// Get status icon
function getStatusIcon(status) {
    switch (status) {
        case 'present': return 'fa-check';
        case 'late': return 'fa-clock';
        case 'absent': return 'fa-times';
        default: return 'fa-question';
    }
}

// Format date for display
function formatDate(timestamp) {
    if (!timestamp) return 'غير محدد';
    
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleString('ar-SA', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Initialize modals
function initializeModals() {
    const manualEntryModal = document.getElementById('manualEntryModal');
    const successModal = document.getElementById('successModal');
    const errorModal = document.getElementById('errorModal');
    
    // Manual entry modal
    document.getElementById('manualEntry').addEventListener('click', () => {
        manualEntryModal.style.display = 'flex';
    });
    
    document.getElementById('closeManualModal').addEventListener('click', () => {
        manualEntryModal.style.display = 'none';
    });
    
    document.getElementById('cancelManual').addEventListener('click', () => {
        manualEntryModal.style.display = 'none';
    });
    
    // Manual attendance form
    document.getElementById('manualAttendanceForm').addEventListener('submit', handleManualAttendance);
    
    // Success modal
    document.getElementById('closeSuccessModal').addEventListener('click', () => {
        successModal.style.display = 'none';
    });
    
    // Error modal
    document.getElementById('closeErrorModal').addEventListener('click', () => {
        errorModal.style.display = 'none';
    });
    
    // Close modals on outside click
    [manualEntryModal, successModal, errorModal].forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });
    });
}

// Open manual entry
function openManualEntry() {
    document.getElementById('manualEntryModal').style.display = 'flex';
    document.getElementById('attendanceCode').focus();
}

// Handle manual attendance
async function handleManualAttendance(e) {
    e.preventDefault();
    
    const code = document.getElementById('attendanceCode').value.trim();
    
    if (!code) {
        showError('يرجى إدخال رمز الحضور');
        return;
    }
    
    try {
        // Process the manual code as if it were QR data
        const attendanceData = parseQRCode(code);
        
        if (!attendanceData) {
            showError('رمز الحضور غير صالح');
            return;
        }
        
        // Close modal and process attendance
        document.getElementById('manualEntryModal').style.display = 'none';
        await processAttendance(attendanceData);
        
    } catch (error) {
        console.error('Error with manual attendance:', error);
        showError('خطأ في رمز الحضور المدخل');
    }
}

// Show success modal
function showSuccessModal(details) {
    const modal = document.getElementById('successModal');
    const detailsContainer = document.getElementById('attendanceDetails');
    
    detailsContainer.innerHTML = `
        <h4>تفاصيل الحضور</h4>
        <div class="detail-item">
            <span class="detail-label">الدورة:</span>
            <span class="detail-value">${details.courseName}</span>
        </div>
        <div class="detail-item">
            <span class="detail-label">الجلسة:</span>
            <span class="detail-value">${details.sessionTitle}</span>
        </div>
        <div class="detail-item">
            <span class="detail-label">الحالة:</span>
            <span class="detail-value">${getStatusText(details.status)}</span>
        </div>
        <div class="detail-item">
            <span class="detail-label">وقت التسجيل:</span>
            <span class="detail-value">${details.scanTime}</span>
        </div>
    `;
    
    modal.style.display = 'flex';
}

// Show error
function showError(message) {
    const modal = document.getElementById('errorModal');
    document.getElementById('errorMessage').textContent = message;
    modal.style.display = 'flex';
}

// Show info notification
function showInfo(message) {
    // Create temporary notification
    const notification = document.createElement('div');
    notification.className = 'notification info';
    notification.innerHTML = `
        <i class="fas fa-info-circle"></i>
        <span>${message}</span>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #3498db;
        color: white;
        padding: 15px 20px;
        border-radius: 10px;
        box-shadow: 0 5px 20px rgba(0,0,0,0.2);
        z-index: 1001;
        display: flex;
        align-items: center;
        gap: 10px;
        max-width: 400px;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    // Auto remove
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Logout function
function logout() {
    auth.signOut().then(() => {
        window.location.href = 'login.html';
    }).catch((error) => {
        console.error('Logout error:', error);
    });
}