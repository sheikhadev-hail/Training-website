// Certificate Generation System
// المؤسسة العامة للتدريب المهني والتقني - فرع حائل
// By Sheikha Bandar Al-Shamry

// Certificate generation using jsPDF
async function generateCertificate(studentData, courseData, completionData) {
    try {
        // Import jsPDF
        const { jsPDF } = window.jspdf;
        
        // Create new PDF document (A4 landscape)
        const doc = new jsPDF('landscape', 'mm', 'a4');
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        
        // Add background border
        doc.setLineWidth(2);
        doc.setDrawColor(52, 152, 219);
        doc.rect(10, 10, pageWidth - 20, pageHeight - 20);
        
        // Add inner border
        doc.setLineWidth(1);
        doc.setDrawColor(41, 128, 185);
        doc.rect(15, 15, pageWidth - 30, pageHeight - 30);
        
        // Add institution logo area
        doc.setFillColor(52, 152, 219);
        doc.rect(20, 20, 50, 50, 'F');
        
        // Add logo text (since we can't easily add images)
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text('شعار', 35, 35);
        doc.text('المؤسسة', 30, 45);
        doc.text('العامة', 32, 55);
        doc.text('للتدريب', 30, 65);
        
        // Reset text color
        doc.setTextColor(44, 62, 80);
        
        // Add institution name (Arabic simulation)
        doc.setFontSize(24);
        doc.setFont('helvetica', 'bold');
        const institutionName = 'Al-Moassasa Al-Aamma Lil-Tadreeb Al-Mihani Wal-Taqni';
        doc.text(institutionName, pageWidth / 2, 40, { align: 'center' });
        
        doc.setFontSize(18);
        doc.text('Hail Branch', pageWidth / 2, 50, { align: 'center' });
        
        // Add certificate title
        doc.setFontSize(32);
        doc.setTextColor(52, 152, 219);
        doc.text('CERTIFICATE OF COMPLETION', pageWidth / 2, 80, { align: 'center' });
        
        doc.setFontSize(20);
        doc.setTextColor(44, 62, 80);
        doc.text('Shahadat Ikmal', pageWidth / 2, 90, { align: 'center' });
        
        // Add decorative line
        doc.setLineWidth(2);
        doc.setDrawColor(52, 152, 219);
        doc.line(80, 100, pageWidth - 80, 100);
        
        // Add "This is to certify that"
        doc.setFontSize(16);
        doc.text('This is to certify that', pageWidth / 2, 120, { align: 'center' });
        
        // Add student name
        doc.setFontSize(28);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(52, 152, 219);
        doc.text(studentData.fullName, pageWidth / 2, 140, { align: 'center' });
        
        // Add completion text
        doc.setFontSize(16);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(44, 62, 80);
        doc.text('has successfully completed the training course', pageWidth / 2, 155, { align: 'center' });
        
        // Add course name
        doc.setFontSize(22);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(52, 152, 219);
        doc.text(courseData.title, pageWidth / 2, 175, { align: 'center' });
        
        // Add course details
        doc.setFontSize(14);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(44, 62, 80);
        doc.text(`Duration: ${courseData.hours} Hours | Period: ${formatDateRange(courseData.startDate, courseData.endDate)}`, 
                 pageWidth / 2, 190, { align: 'center' });
        
        // Add attendance percentage
        doc.text(`Attendance: ${completionData.attendancePercentage}%`, pageWidth / 2, 200, { align: 'center' });
        
        // Add certificate number
        const certificateNumber = generateCertificateNumber(studentData.nationalId, courseData.id);
        doc.setFontSize(12);
        doc.text(`Certificate No: ${certificateNumber}`, 30, pageHeight - 40);
        
        // Add issue date
        const issueDate = new Date().toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        doc.text(`Issue Date: ${issueDate}`, 30, pageHeight - 30);
        
        // Add QR code area (text placeholder)
        doc.rect(pageWidth - 80, pageHeight - 80, 50, 50);
        doc.setFontSize(10);
        doc.text('QR Code', pageWidth - 65, pageHeight - 50, { align: 'center' });
        doc.text('Verification', pageWidth - 65, pageHeight - 40, { align: 'center' });
        
        // Add signature areas
        doc.setLineWidth(1);
        doc.setDrawColor(44, 62, 80);
        
        // Training Manager signature
        doc.line(50, pageHeight - 60, 120, pageHeight - 60);
        doc.setFontSize(12);
        doc.text('Training Manager', 85, pageHeight - 50, { align: 'center' });
        doc.text('Mudeer Al-Tadreeb', 85, pageHeight - 45, { align: 'center' });
        
        // Institution Director signature
        doc.line(pageWidth - 170, pageHeight - 60, pageWidth - 100, pageHeight - 60);
        doc.text('Institution Director', pageWidth - 135, pageHeight - 50, { align: 'center' });
        doc.text('Mudeer Al-Moassasa', pageWidth - 135, pageHeight - 45, { align: 'center' });
        
        // Add watermark
        doc.setTextColor(200, 200, 200);
        doc.setFontSize(60);
        doc.text('CERTIFIED', pageWidth / 2, pageHeight / 2, { 
            align: 'center',
            angle: -45
        });
        
        return doc;
        
    } catch (error) {
        console.error('Error generating certificate:', error);
        throw error;
    }
}

// Generate unique certificate number
function generateCertificateNumber(nationalId, courseId) {
    const year = new Date().getFullYear();
    const hash = simpleHash(nationalId + courseId);
    return `TVTC-${year}-${hash.substring(0, 6).toUpperCase()}`;
}

// Simple hash function
function simpleHash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash).toString(16);
}

// Format date range
function formatDateRange(startDate, endDate) {
    const start = new Date(startDate).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });
    
    const end = new Date(endDate).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });
    
    return `${start} - ${end}`;
}

// Check if student is eligible for certificate
async function checkCertificateEligibility(userId, courseId) {
    try {
        // Get course completion requirements
        const courseDoc = await db.collection('courses').doc(courseId).get();
        if (!courseDoc.exists) {
            throw new Error('Course not found');
        }
        
        const courseData = courseDoc.data();
        const requiredAttendance = courseData.requiredAttendance || 75; // Default 75%
        
        // Get student's attendance records
        const attendanceSnapshot = await db.collection('attendance')
            .where('userId', '==', userId)
            .where('courseId', '==', courseId)
            .get();
        
        // Get total sessions for the course
        const sessionsSnapshot = await db.collection('sessions')
            .where('courseId', '==', courseId)
            .get();
        
        const totalSessions = sessionsSnapshot.size;
        const attendedSessions = attendanceSnapshot.docs.filter(doc => 
            doc.data().status === 'present' || doc.data().status === 'late'
        ).length;
        
        const attendancePercentage = totalSessions > 0 ? 
            Math.round((attendedSessions / totalSessions) * 100) : 0;
        
        const isEligible = attendancePercentage >= requiredAttendance;
        
        return {
            isEligible,
            attendancePercentage,
            attendedSessions,
            totalSessions,
            requiredAttendance
        };
        
    } catch (error) {
        console.error('Error checking certificate eligibility:', error);
        throw error;
    }
}

// Generate and save certificate
async function generateAndSaveCertificate(userId, courseId) {
    try {
        // Check eligibility
        const eligibility = await checkCertificateEligibility(userId, courseId);
        
        if (!eligibility.isEligible) {
            throw new Error(`نسبة الحضور ${eligibility.attendancePercentage}% أقل من المطلوب ${eligibility.requiredAttendance}%`);
        }
        
        // Get student data
        const userDoc = await db.collection('users').doc(userId).get();
        const userData = userDoc.data();
        
        // Get course data
        const courseDoc = await db.collection('courses').doc(courseId).get();
        const courseData = courseDoc.data();
        
        // Generate certificate
        const pdf = await generateCertificate(userData, courseData, eligibility);
        
        // Generate certificate number
        const certificateNumber = generateCertificateNumber(userData.nationalId, courseId);
        
        // Save certificate record
        const certificateRecord = {
            userId: userId,
            courseId: courseId,
            certificateNumber: certificateNumber,
            studentName: userData.fullName,
            nationalId: userData.nationalId,
            courseName: courseData.title,
            attendancePercentage: eligibility.attendancePercentage,
            issueDate: firebase.firestore.FieldValue.serverTimestamp(),
            status: 'issued',
            verificationHash: simpleHash(certificateNumber + userData.nationalId)
        };
        
        await db.collection('certificates').add(certificateRecord);
        
        // Download the PDF
        pdf.save(`Certificate_${userData.fullName}_${courseData.title}.pdf`);
        
        return {
            success: true,
            certificateNumber: certificateNumber,
            pdf: pdf
        };
        
    } catch (error) {
        console.error('Error generating certificate:', error);
        throw error;
    }
}

// Verify certificate by number
async function verifyCertificate(certificateNumber) {
    try {
        const snapshot = await db.collection('certificates')
            .where('certificateNumber', '==', certificateNumber)
            .get();
        
        if (snapshot.empty) {
            return {
                valid: false,
                message: 'رقم الشهادة غير موجود'
            };
        }
        
        const certificateData = snapshot.docs[0].data();
        
        return {
            valid: true,
            data: {
                studentName: certificateData.studentName,
                courseName: certificateData.courseName,
                issueDate: certificateData.issueDate?.toDate(),
                attendancePercentage: certificateData.attendancePercentage,
                status: certificateData.status
            }
        };
        
    } catch (error) {
        console.error('Error verifying certificate:', error);
        return {
            valid: false,
            message: 'خطأ في التحقق من الشهادة'
        };
    }
}

// Get user certificates
async function getUserCertificates(userId) {
    try {
        const snapshot = await db.collection('certificates')
            .where('userId', '==', userId)
            .orderBy('issueDate', 'desc')
            .get();
        
        const certificates = [];
        
        snapshot.forEach(doc => {
            certificates.push({
                id: doc.id,
                ...doc.data()
            });
        });
        
        return certificates;
        
    } catch (error) {
        console.error('Error getting user certificates:', error);
        return [];
    }
}

// Export functions
window.CertificateSystem = {
    generateCertificate,
    generateAndSaveCertificate,
    checkCertificateEligibility,
    verifyCertificate,
    getUserCertificates
};