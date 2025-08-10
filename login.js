// Enhanced Login System with National ID and 2FA
// By Sheikha Bandar Al-Shamry

document.addEventListener('DOMContentLoaded', function() {
    initializeLoginForm();
    initializePasswordToggle();
    initializeSocialLogin();
    checkRememberMe();
    initializeNationalIdValidation();
});

// Login attempt tracking
let loginAttempts = 0;
const MAX_ATTEMPTS = 3;
const LOCKOUT_TIME = 15 * 60 * 1000; // 15 minutes

// Initialize login form
function initializeLoginForm() {
    const loginForm = document.getElementById('loginForm');
    if (!loginForm) return;

    loginForm.addEventListener('submit', handleLogin);
}

// Initialize national ID validation
function initializeNationalIdValidation() {
    const nationalIdInput = document.getElementById('nationalId');
    if (!nationalIdInput) return;

    nationalIdInput.addEventListener('input', function(e) {
        // Allow only numbers
        this.value = this.value.replace(/[^0-9]/g, '');
        
        // Validate length
        if (this.value.length === 10) {
            validateNationalId(this.value);
        }
    });

    nationalIdInput.addEventListener('paste', function(e) {
        e.preventDefault();
        const paste = (e.clipboardData || window.clipboardData).getData('text');
        const numbers = paste.replace(/[^0-9]/g, '').substring(0, 10);
        this.value = numbers;
        
        if (numbers.length === 10) {
            validateNationalId(numbers);
        }
    });
}

// Validate Saudi National ID
function validateNationalId(nationalId) {
    const nationalIdInput = document.getElementById('nationalId');
    
    if (nationalId.length !== 10) {
        showInputError(nationalIdInput, 'رقم الهوية يجب أن يكون مكون من 10 أرقام');
        return false;
    }

    // Saudi National ID validation algorithm
    const checkDigit = parseInt(nationalId[9]);
    let sum = 0;
    
    for (let i = 0; i < 9; i++) {
        const digit = parseInt(nationalId[i]);
        if (i % 2 === 0) {
            const doubled = digit * 2;
            sum += doubled > 9 ? doubled - 9 : doubled;
        } else {
            sum += digit;
        }
    }
    
    const calculatedCheck = (10 - (sum % 10)) % 10;
    
    if (checkDigit === calculatedCheck) {
        showInputSuccess(nationalIdInput, 'رقم هوية صالح');
        return true;
    } else {
        showInputError(nationalIdInput, 'رقم الهوية غير صحيح');
        return false;
    }
}

// Handle login form submission
async function handleLogin(e) {
    e.preventDefault();
    
    // Check if account is locked
    if (isAccountLocked()) {
        showAccountLocked();
        return;
    }
    
    const nationalId = document.getElementById('nationalId').value;
    const password = document.getElementById('password').value;
    const verificationCode = document.getElementById('verificationCode').value;
    const remember = document.getElementById('remember').checked;
    
    // Validate inputs
    if (!validateNationalId(nationalId)) {
        return;
    }
    
    if (password.length < 8) {
        showError('كلمة المرور يجب أن تكون 8 أحرف على الأقل');
        return;
    }
    
    // Show loading state
    const loginBtn = document.getElementById('loginBtn');
    loginBtn.classList.add('loading');
    
    try {
        // Check if we need 2FA verification
        const twoFactorSection = document.getElementById('twoFactorSection');
        
        if (twoFactorSection.style.display === 'none' || !twoFactorSection.style.display) {
            // First step: validate credentials and send 2FA code
            await validateCredentialsAndSend2FA(nationalId, password);
        } else {
            // Second step: verify 2FA code and complete login
            await verifyCodeAndLogin(nationalId, password, verificationCode, remember);
        }
        
    } catch (error) {
        console.error('Login error:', error);
        handleLoginError(error);
        incrementLoginAttempts();
    } finally {
        loginBtn.classList.remove('loading');
    }
}

// Validate credentials and send 2FA code
async function validateCredentialsAndSend2FA(nationalId, password) {
    // Simulate credential validation with Firebase
    // In real implementation, you would check against your user database
    
    try {
        // Check if user exists with this national ID
        const userQuery = await db.collection('users')
            .where('nationalId', '==', nationalId)
            .get();
        
        if (userQuery.empty) {
            throw new Error('user-not-found');
        }
        
        const userData = userQuery.docs[0].data();
        const userId = userQuery.docs[0].id;
        
        // Verify password (in real app, this would be handled securely)
        const user = await auth.signInWithEmailAndPassword(userData.email, password);
        
        // Sign out immediately - we're just verifying credentials
        await auth.signOut();
        
        // Send 2FA code
        await send2FACode(userData.phone, nationalId);
        
        // Show 2FA section
        show2FASection();
        
        showSuccess('تم إرسال رمز التحقق إلى رقم جوالك المسجل');
        
    } catch (error) {
        throw error;
    }
}

// Send 2FA verification code
async function send2FACode(phoneNumber, nationalId) {
    // Generate 6-digit verification code
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Store verification code in temporary collection with expiry
    await db.collection('verificationCodes').doc(nationalId).set({
        code: verificationCode,
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes
        attempts: 0
    });
    
    // In real implementation, integrate with SMS service
    console.log(`2FA Code for ${phoneNumber}: ${verificationCode}`);
    
    // For demo purposes, show code in console
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        showSuccess(`رمز التحقق (للاختبار): ${verificationCode}`);
    }
}

// Verify 2FA code and complete login
async function verifyCodeAndLogin(nationalId, password, verificationCode, remember) {
    if (!verificationCode || verificationCode.length !== 6) {
        showError('يرجى إدخال رمز التحقق المكون من 6 أرقام');
        return;
    }
    
    try {
        // Get verification code from database
        const codeDoc = await db.collection('verificationCodes').doc(nationalId).get();
        
        if (!codeDoc.exists) {
            throw new Error('verification-code-expired');
        }
        
        const codeData = codeDoc.data();
        
        // Check if code is expired
        if (new Date() > codeData.expiresAt.toDate()) {
            await db.collection('verificationCodes').doc(nationalId).delete();
            throw new Error('verification-code-expired');
        }
        
        // Check verification attempts
        if (codeData.attempts >= 3) {
            await db.collection('verificationCodes').doc(nationalId).delete();
            throw new Error('too-many-verification-attempts');
        }
        
        // Verify code
        if (verificationCode !== codeData.code) {
            // Increment attempts
            await db.collection('verificationCodes').doc(nationalId).update({
                attempts: codeData.attempts + 1
            });
            throw new Error('invalid-verification-code');
        }
        
        // Code is valid - complete login
        const userQuery = await db.collection('users')
            .where('nationalId', '==', nationalId)
            .get();
        
        const userData = userQuery.docs[0].data();
        
        // Sign in with Firebase
        const userCredential = await auth.signInWithEmailAndPassword(userData.email, password);
        const user = userCredential.user;
        
        // Clean up verification code
        await db.collection('verificationCodes').doc(nationalId).delete();
        
        // Update last login
        await db.collection('users').doc(user.uid).update({
            lastLogin: firebase.firestore.FieldValue.serverTimestamp(),
            lastLoginIP: await getUserIP()
        });
        
        // Save remember me preference
        if (remember) {
            localStorage.setItem('rememberMe', 'true');
            localStorage.setItem('userNationalId', nationalId);
        } else {
            localStorage.removeItem('rememberMe');
            localStorage.removeItem('userNationalId');
        }
        
        // Reset login attempts
        resetLoginAttempts();
        
        // Redirect based on role
        redirectBasedOnRole(userData.role || 'trainee');
        
    } catch (error) {
        throw error;
    }
}

// Show 2FA section
function show2FASection() {
    const twoFactorSection = document.getElementById('twoFactorSection');
    twoFactorSection.style.display = 'block';
    
    // Start countdown timer
    startVerificationTimer();
    
    // Focus on verification code input
    document.getElementById('verificationCode').focus();
    
    // Update button text
    const loginBtn = document.getElementById('loginBtn');
    loginBtn.querySelector('span').textContent = 'تأكيد رمز التحقق';
}

// Start verification timer
function startVerificationTimer() {
    let timeLeft = 300; // 5 minutes
    const timerElement = document.getElementById('timerCountdown');
    const resendBtn = document.getElementById('resendCode');
    
    const timer = setInterval(() => {
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        timerElement.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        
        if (timeLeft <= 0) {
            clearInterval(timer);
            timerElement.textContent = 'انتهت صلاحية الرمز';
            resendBtn.disabled = false;
            resendBtn.textContent = 'إعادة الإرسال';
        }
        
        timeLeft--;
    }, 1000);
    
    // Handle resend button
    resendBtn.addEventListener('click', async function() {
        const nationalId = document.getElementById('nationalId').value;
        if (!nationalId) return;
        
        try {
            this.disabled = true;
            this.textContent = 'جاري الإرسال...';
            
            // Get user data to resend code
            const userQuery = await db.collection('users')
                .where('nationalId', '==', nationalId)
                .get();
            
            if (!userQuery.empty) {
                const userData = userQuery.docs[0].data();
                await send2FACode(userData.phone, nationalId);
                showSuccess('تم إعادة إرسال رمز التحقق');
                
                // Restart timer
                timeLeft = 300;
                this.disabled = true;
                this.textContent = 'إعادة الإرسال';
            }
        } catch (error) {
            showError('حدث خطأ أثناء إعادة الإرسال');
            this.disabled = false;
            this.textContent = 'إعادة الإرسال';
        }
    });
}

// Get user IP address
async function getUserIP() {
    try {
        const response = await fetch('https://api.ipify.org?format=json');
        const data = await response.json();
        return data.ip;
    } catch (error) {
        return 'unknown';
    }
}

// Handle login errors
function handleLoginError(error) {
    let errorMessage = 'حدث خطأ أثناء تسجيل الدخول';
    
    switch (error.message || error.code) {
        case 'user-not-found':
            errorMessage = 'رقم الهوية غير مسجل في النظام';
            break;
        case 'wrong-password':
            errorMessage = 'كلمة المرور غير صحيحة';
            break;
        case 'invalid-verification-code':
            errorMessage = 'رمز التحقق غير صحيح';
            break;
        case 'verification-code-expired':
            errorMessage = 'انتهت صلاحية رمز التحقق';
            break;
        case 'too-many-verification-attempts':
            errorMessage = 'تم تجاوز عدد المحاولات المسموح لرمز التحقق';
            break;
        case 'auth/user-disabled':
            errorMessage = 'تم تعطيل هذا الحساب';
            break;
        case 'auth/too-many-requests':
            errorMessage = 'تم تجاوز عدد المحاولات المسموح، حاول لاحقاً';
            break;
        case 'auth/network-request-failed':
            errorMessage = 'خطأ في الاتصال بالشبكة';
            break;
    }
    
    showError(errorMessage);
}

// Login attempt management
function incrementLoginAttempts() {
    loginAttempts++;
    localStorage.setItem('loginAttempts', loginAttempts.toString());
    localStorage.setItem('lastAttemptTime', Date.now().toString());
    
    if (loginAttempts >= MAX_ATTEMPTS) {
        lockAccount();
    } else if (loginAttempts >= 2) {
        showWarning(`تحذير: تبقى لك ${MAX_ATTEMPTS - loginAttempts} محاولة فقط قبل قفل الحساب`);
    }
}

function resetLoginAttempts() {
    loginAttempts = 0;
    localStorage.removeItem('loginAttempts');
    localStorage.removeItem('lastAttemptTime');
    localStorage.removeItem('accountLocked');
}

function isAccountLocked() {
    const locked = localStorage.getItem('accountLocked');
    const lockTime = localStorage.getItem('lastAttemptTime');
    
    if (locked && lockTime) {
        const timeElapsed = Date.now() - parseInt(lockTime);
        if (timeElapsed < LOCKOUT_TIME) {
            return true;
        } else {
            // Unlock account
            resetLoginAttempts();
            return false;
        }
    }
    return false;
}

function lockAccount() {
    localStorage.setItem('accountLocked', 'true');
    showAccountLocked();
}

function showAccountLocked() {
    const lockTime = parseInt(localStorage.getItem('lastAttemptTime'));
    const timeRemaining = LOCKOUT_TIME - (Date.now() - lockTime);
    const minutesRemaining = Math.ceil(timeRemaining / (1000 * 60));
    
    showError(`تم قفل الحساب مؤقتاً بسبب المحاولات المتكررة. حاول مرة أخرى خلال ${minutesRemaining} دقيقة`);
}

// Show input validation messages
function showInputError(input, message) {
    input.style.borderColor = '#e74c3c';
    
    // Remove existing message
    const existingMessage = input.parentNode.parentNode.querySelector('.input-error');
    if (existingMessage) {
        existingMessage.remove();
    }
    
    const errorSpan = document.createElement('small');
    errorSpan.className = 'input-error form-hint';
    errorSpan.style.color = '#e74c3c';
    errorSpan.textContent = message;
    
    input.parentNode.parentNode.appendChild(errorSpan);
}

function showInputSuccess(input, message) {
    input.style.borderColor = '#2ecc71';
    
    // Remove existing message
    const existingMessage = input.parentNode.parentNode.querySelector('.input-error');
    if (existingMessage) {
        existingMessage.remove();
    }
    
    const successSpan = document.createElement('small');
    successSpan.className = 'input-success form-hint';
    successSpan.style.color = '#2ecc71';
    successSpan.textContent = message;
    
    input.parentNode.parentNode.appendChild(successSpan);
}

// Show error message
function showError(message) {
    removeExistingMessages();
    
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.innerHTML = `
        <i class="fas fa-exclamation-circle"></i>
        <span>${message}</span>
    `;
    
    const loginForm = document.getElementById('loginForm');
    loginForm.insertBefore(errorDiv, loginForm.firstChild);
    
    setTimeout(() => {
        if (errorDiv.parentNode) {
            errorDiv.remove();
        }
    }, 7000);
}

// Show success message
function showSuccess(message) {
    removeExistingMessages();
    
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <span>${message}</span>
    `;
    
    const loginForm = document.getElementById('loginForm');
    loginForm.insertBefore(successDiv, loginForm.firstChild);
    
    setTimeout(() => {
        if (successDiv.parentNode) {
            successDiv.remove();
        }
    }, 5000);
}

// Show warning message
function showWarning(message) {
    removeExistingMessages();
    
    const warningDiv = document.createElement('div');
    warningDiv.className = 'login-warning';
    warningDiv.innerHTML = `
        <i class="fas fa-exclamation-triangle"></i>
        <span>${message}</span>
    `;
    
    const loginForm = document.getElementById('loginForm');
    loginForm.insertBefore(warningDiv, loginForm.firstChild);
    
    setTimeout(() => {
        if (warningDiv.parentNode) {
            warningDiv.remove();
        }
    }, 5000);
}

function removeExistingMessages() {
    const existingMessages = document.querySelectorAll('.error-message, .success-message, .login-warning, .login-locked');
    existingMessages.forEach(msg => msg.remove());
}

// Initialize password toggle
function initializePasswordToggle() {
    const passwordToggle = document.getElementById('passwordToggle');
    const passwordInput = document.getElementById('password');
    
    if (!passwordToggle || !passwordInput) return;
    
    passwordToggle.addEventListener('click', function() {
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);
        
        const icon = this.querySelector('i');
        icon.className = type === 'password' ? 'fas fa-eye' : 'fas fa-eye-slash';
    });
}

// Initialize social login
function initializeSocialLogin() {
    const googleBtn = document.querySelector('.google-btn');
    const microsoftBtn = document.querySelector('.microsoft-btn');
    
    if (googleBtn) {
        googleBtn.addEventListener('click', handleGoogleLogin);
    }
    
    if (microsoftBtn) {
        microsoftBtn.addEventListener('click', handleMicrosoftLogin);
    }
}

// Handle Google login
async function handleGoogleLogin() {
    try {
        const provider = new firebase.auth.GoogleAuthProvider();
        provider.setCustomParameters({
            prompt: 'select_account'
        });
        
        const result = await auth.signInWithPopup(provider);
        const user = result.user;
        
        // Check if user exists in Firestore
        const userDoc = await db.collection('users').doc(user.uid).get();
        
        if (!userDoc.exists) {
            // For Google login, we need national ID registration
            showError('يجب عليك التسجيل برقم الهوية الوطنية أولاً');
            await auth.signOut();
            return;
        }
        
        // Update last login
        await db.collection('users').doc(user.uid).update({
            lastLogin: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        const userData = userDoc.data();
        redirectBasedOnRole(userData.role || 'trainee');
        
    } catch (error) {
        console.error('Google login error:', error);
        handleLoginError(error);
    }
}

// Handle Microsoft login
async function handleMicrosoftLogin() {
    try {
        const provider = new firebase.auth.OAuthProvider('microsoft.com');
        provider.setCustomParameters({
            prompt: 'select_account'
        });
        
        const result = await auth.signInWithPopup(provider);
        const user = result.user;
        
        // Check if user exists in Firestore
        const userDoc = await db.collection('users').doc(user.uid).get();
        
        if (!userDoc.exists) {
            // For Microsoft login, we need national ID registration
            showError('يجب عليك التسجيل برقم الهوية الوطنية أولاً');
            await auth.signOut();
            return;
        }
        
        // Update last login
        await db.collection('users').doc(user.uid).update({
            lastLogin: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        const userData = userDoc.data();
        redirectBasedOnRole(userData.role || 'trainee');
        
    } catch (error) {
        console.error('Microsoft login error:', error);
        handleLoginError(error);
    }
}

// Redirect based on user role
function redirectBasedOnRole(role) {
    switch (role) {
        case 'admin':
            window.location.href = 'admin/dashboard.html';
            break;
        case 'supervisor':
            window.location.href = 'supervisor/dashboard.html';
            break;
        case 'instructor':
            window.location.href = 'instructor/dashboard.html';
            break;
        case 'trainee':
        default:
            window.location.href = 'dashboard.html';
            break;
    }
}

// Check remember me on page load
function checkRememberMe() {
    const rememberMe = localStorage.getItem('rememberMe');
    const savedNationalId = localStorage.getItem('userNationalId');
    
    if (rememberMe === 'true' && savedNationalId) {
        document.getElementById('nationalId').value = savedNationalId;
        document.getElementById('remember').checked = true;
    }
    
    // Check if account is locked
    if (isAccountLocked()) {
        showAccountLocked();
    } else {
        const attempts = localStorage.getItem('loginAttempts');
        if (attempts) {
            loginAttempts = parseInt(attempts);
        }
    }
}

// Handle forgot password
document.getElementById('forgotPassword')?.addEventListener('click', function(e) {
    e.preventDefault();
    
    const nationalId = document.getElementById('nationalId').value;
    
    if (!nationalId || !validateNationalId(nationalId)) {
        showError('يرجى إدخال رقم هوية صحيح لإعادة تعيين كلمة المرور');
        return;
    }
    
    // In real implementation, this would send reset instructions via SMS
    showSuccess('سيتم إرسال تعليمات إعادة تعيين كلمة المرور إلى رقم جوالك المسجل');
});

// Auto-focus on national ID input
document.getElementById('nationalId')?.focus();

// Initialize form validation on load
document.addEventListener('DOMContentLoaded', function() {
    const savedAttempts = localStorage.getItem('loginAttempts');
    if (savedAttempts) {
        loginAttempts = parseInt(savedAttempts);
    }
});