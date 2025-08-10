// Admin Login JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is already logged in
    checkAuthState();
    
    // Setup form event listeners
    setupFormListeners();
    
    // Setup social login
    setupSocialLogin();
});

// Check authentication state
function checkAuthState() {
    firebase.auth().onAuthStateChanged(function(user) {
        if (user) {
            // User is signed in, check if they have admin role
            checkAdminRole(user);
        }
    });
}

// Check if user has admin role
async function checkAdminRole(user) {
    try {
        const userDoc = await firebase.firestore().collection('users').doc(user.uid).get();
        
        if (userDoc.exists) {
            const userData = userDoc.data();
            const role = userData.role;
            
            // Check if user has admin role
            if (['manager', 'volunteer_coordinator', 'developer'].includes(role)) {
                // Redirect to dashboard
                window.location.href = 'dashboard.html';
            } else {
                // User doesn't have admin role, sign them out
                await firebase.auth().signOut();
                showErrorMessage('عذراً، لا تملك صلاحيات الإدارة');
            }
        } else {
            // User document doesn't exist, sign them out
            await firebase.auth().signOut();
            showErrorMessage('عذراً، لا تملك صلاحيات الإدارة');
        }
    } catch (error) {
        console.error('Error checking admin role:', error);
        await firebase.auth().signOut();
        showErrorMessage('حدث خطأ أثناء التحقق من الصلاحيات');
    }
}

// Setup form event listeners
function setupFormListeners() {
    const form = document.getElementById('adminLoginForm');
    if (form) {
        form.addEventListener('submit', handleFormSubmission);
    }
}

// Handle form submission
async function handleFormSubmission(event) {
    event.preventDefault();
    
    const form = event.target;
    const submitBtn = form.querySelector('.login-btn');
    const email = form.email.value.trim();
    const password = form.password.value;
    const role = form.role.value;
    
    // Validate form
    if (!validateForm(email, password, role)) {
        return;
    }
    
    // Show loading state
    setLoadingState(submitBtn, true);
    
    try {
        // Sign in with email and password
        const userCredential = await firebase.auth().signInWithEmailAndPassword(email, password);
        const user = userCredential.user;
        
        // Check if user has the selected role
        await verifyUserRole(user, role);
        
        // Show success message
        showSuccessMessage('تم تسجيل الدخول بنجاح');
        
        // Redirect to dashboard after a short delay
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1000);
        
    } catch (error) {
        console.error('Login error:', error);
        handleLoginError(error);
    } finally {
        setLoadingState(submitBtn, false);
    }
}

// Validate form
function validateForm(email, password, role) {
    // Clear previous error messages
    clearMessages();
    
    let isValid = true;
    
    // Validate email
    if (!email) {
        showFieldError('email', 'البريد الإلكتروني مطلوب');
        isValid = false;
    } else if (!isValidEmail(email)) {
        showFieldError('email', 'البريد الإلكتروني غير صحيح');
        isValid = false;
    }
    
    // Validate password
    if (!password) {
        showFieldError('password', 'كلمة المرور مطلوبة');
        isValid = false;
    } else if (password.length < 6) {
        showFieldError('password', 'كلمة المرور يجب أن تكون 6 أحرف على الأقل');
        isValid = false;
    }
    
    // Validate role
    if (!role) {
        showFieldError('role', 'يرجى اختيار الدور الوظيفي');
        isValid = false;
    }
    
    return isValid;
}

// Validate email format
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Show field error
function showFieldError(fieldName, message) {
    const field = document.getElementById(fieldName);
    const inputGroup = field.closest('.input-group');
    
    // Add error class
    inputGroup.classList.add('error');
    
    // Create error message
    const errorDiv = document.createElement('div');
    errorDiv.className = 'field-error';
    errorDiv.textContent = message;
    errorDiv.style.color = '#dc2626';
    errorDiv.style.fontSize = '0.875rem';
    errorDiv.style.marginTop = '0.25rem';
    
    // Insert error message after input group
    inputGroup.parentNode.insertBefore(errorDiv, inputGroup.nextSibling);
}

// Clear all messages
function clearMessages() {
    // Clear error messages
    const errorMessages = document.querySelectorAll('.error-message');
    errorMessages.forEach(msg => msg.remove());
    
    // Clear field errors
    const fieldErrors = document.querySelectorAll('.field-error');
    fieldErrors.forEach(error => error.remove());
    
    // Remove error classes from input groups
    const inputGroups = document.querySelectorAll('.input-group.error');
    inputGroups.forEach(group => group.classList.remove('error'));
}

// Verify user role
async function verifyUserRole(user, selectedRole) {
    try {
        const userDoc = await firebase.firestore().collection('users').doc(user.uid).get();
        
        if (!userDoc.exists) {
            throw new Error('User document not found');
        }
        
        const userData = userDoc.data();
        const actualRole = userData.role;
        
        if (actualRole !== selectedRole) {
            throw new Error('Role mismatch');
        }
        
        // Update last login
        await firebase.firestore().collection('users').doc(user.uid).update({
            lastLogin: firebase.firestore.FieldValue.serverTimestamp()
        });
        
    } catch (error) {
        console.error('Error verifying user role:', error);
        throw new Error('عذراً، لا تملك الصلاحيات المطلوبة لهذا الدور');
    }
}

// Handle login error
function handleLoginError(error) {
    let message = 'حدث خطأ أثناء تسجيل الدخول';
    
    switch (error.code) {
        case 'auth/user-not-found':
            message = 'البريد الإلكتروني غير مسجل';
            break;
        case 'auth/wrong-password':
            message = 'كلمة المرور غير صحيحة';
            break;
        case 'auth/invalid-email':
            message = 'البريد الإلكتروني غير صحيح';
            break;
        case 'auth/too-many-requests':
            message = 'تم تجاوز الحد الأقصى للمحاولات، يرجى المحاولة لاحقاً';
            break;
        case 'auth/user-disabled':
            message = 'تم تعطيل هذا الحساب';
            break;
        default:
            if (error.message.includes('صلاحيات')) {
                message = error.message;
            }
    }
    
    showErrorMessage(message);
}

// Set loading state
function setLoadingState(button, isLoading) {
    if (isLoading) {
        button.disabled = true;
        button.innerHTML = '<div class="loading"></div> جاري تسجيل الدخول...';
    } else {
        button.disabled = false;
        button.innerHTML = '<i class="fas fa-sign-in-alt"></i> تسجيل الدخول';
    }
}

// Setup social login
function setupSocialLogin() {
    // Google login
    window.signInWithGoogle = async function() {
        try {
            const provider = new firebase.auth.GoogleAuthProvider();
            const result = await firebase.auth().signInWithPopup(provider);
            
            // Check if user has admin role
            await checkAdminRole(result.user);
            
        } catch (error) {
            console.error('Google sign-in error:', error);
            handleLoginError(error);
        }
    };
    
    // Microsoft login
    window.signInWithMicrosoft = async function() {
        try {
            const provider = new firebase.auth.OAuthProvider('microsoft.com');
            const result = await firebase.auth().signInWithPopup(provider);
            
            // Check if user has admin role
            await checkAdminRole(result.user);
            
        } catch (error) {
            console.error('Microsoft sign-in error:', error);
            handleLoginError(error);
        }
    };
}

// Toggle password visibility
window.togglePassword = function() {
    const passwordInput = document.getElementById('password');
    const toggleBtn = document.querySelector('.password-toggle i');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        toggleBtn.className = 'fas fa-eye-slash';
    } else {
        passwordInput.type = 'password';
        toggleBtn.className = 'fas fa-eye';
    }
};

// Show success message
function showSuccessMessage(message) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'success-message';
    messageDiv.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <span>${message}</span>
    `;
    
    insertMessage(messageDiv);
}

// Show error message
function showErrorMessage(message) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'error-message';
    messageDiv.innerHTML = `
        <i class="fas fa-exclamation-circle"></i>
        <span>${message}</span>
    `;
    
    insertMessage(messageDiv);
}

// Insert message into form
function insertMessage(messageDiv) {
    const form = document.getElementById('adminLoginForm');
    const firstFormGroup = form.querySelector('.form-group');
    
    // Remove existing messages
    clearMessages();
    
    // Insert new message
    form.insertBefore(messageDiv, firstFormGroup);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (messageDiv.parentNode) {
            messageDiv.remove();
        }
    }, 5000);
}

// Add field error styles
const fieldErrorStyles = `
    .input-group.error input,
    .input-group.error select {
        border-color: #dc2626;
        background: #fef2f2;
    }
    
    .input-group.error i {
        color: #dc2626;
    }
    
    .field-error {
        color: #dc2626;
        font-size: 0.875rem;
        margin-top: 0.25rem;
        display: flex;
        align-items: center;
        gap: 0.25rem;
    }
    
    .field-error::before {
        content: '⚠';
        font-size: 0.75rem;
    }
`;

// Add styles to document
const styleSheet = document.createElement('style');
styleSheet.textContent = fieldErrorStyles;
document.head.appendChild(styleSheet); 