// Register page JavaScript

document.addEventListener('DOMContentLoaded', function() {
    initializeRegisterForm();
    initializePasswordToggles();
    initializeFormValidation();
    initializeNationalIdValidation();
    initializePhoneValidation();
});

// Initialize register form
function initializeRegisterForm() {
    const registerForm = document.getElementById('registerForm');
    if (!registerForm) return;

    registerForm.addEventListener('submit', handleRegister);
}

// Handle register form submission
async function handleRegister(e) {
    e.preventDefault();
    
    // Get form data
    const formData = new FormData(registerForm);
    const userData = {
        firstName: formData.get('firstName'),
        lastName: formData.get('lastName'),
        nationalId: formData.get('nationalId'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        city: formData.get('city'),
        education: formData.get('education'),
        password: formData.get('password'),
        confirmPassword: formData.get('confirmPassword'),
        terms: formData.get('terms'),
        newsletter: formData.get('newsletter')
    };
    
    // Validate form
    if (!validateRegisterForm(userData)) {
        return;
    }
    
    // Show loading state
    const registerBtn = document.querySelector('.register-btn');
    registerBtn.classList.add('loading');
    
    try {
        // Create user with Firebase Auth
        const userCredential = await auth.createUserWithEmailAndPassword(userData.email, userData.password);
        const user = userCredential.user;
        
        // Create user document in Firestore
        await db.collection('users').doc(user.uid).set({
            firstName: userData.firstName,
            lastName: userData.lastName,
            fullName: `${userData.firstName} ${userData.lastName}`,
            nationalId: userData.nationalId,
            email: userData.email,
            phone: userData.phone,
            city: userData.city,
            education: userData.education,
            role: 'trainee',
            newsletter: userData.newsletter === 'on',
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            lastLogin: firebase.firestore.FieldValue.serverTimestamp(),
            isActive: true
        });
        
        // Send email verification
        await user.sendEmailVerification();
        
        showSuccess('تم إنشاء الحساب بنجاح! تم إرسال رابط التحقق إلى بريدك الإلكتروني.');
        
        // Redirect to login page after 3 seconds
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 3000);
        
    } catch (error) {
        console.error('Registration error:', error);
        handleRegisterError(error);
    } finally {
        registerBtn.classList.remove('loading');
    }
}

// Validate register form
function validateRegisterForm(userData) {
    // Clear previous errors
    clearFormErrors();
    
    let isValid = true;
    
    // Validate first name
    if (!userData.firstName || userData.firstName.trim().length < 2) {
        showFieldError('firstName', 'الاسم الأول يجب أن يكون حرفين على الأقل');
        isValid = false;
    }
    
    // Validate last name
    if (!userData.lastName || userData.lastName.trim().length < 2) {
        showFieldError('lastName', 'اسم العائلة يجب أن يكون حرفين على الأقل');
        isValid = false;
    }
    
    // Validate national ID
    if (!userData.nationalId || !validateNationalId(userData.nationalId)) {
        showFieldError('nationalId', 'رقم الهوية الوطنية غير صحيح');
        isValid = false;
    }
    
    // Validate email
    if (!userData.email || !validateEmail(userData.email)) {
        showFieldError('email', 'البريد الإلكتروني غير صحيح');
        isValid = false;
    }
    
    // Validate phone
    if (!userData.phone || !validatePhone(userData.phone)) {
        showFieldError('phone', 'رقم الجوال غير صحيح');
        isValid = false;
    }
    
    // Validate city
    if (!userData.city) {
        showFieldError('city', 'يرجى اختيار المدينة');
        isValid = false;
    }
    
    // Validate education
    if (!userData.education) {
        showFieldError('education', 'يرجى اختيار المؤهل العلمي');
        isValid = false;
    }
    
    // Validate password
    if (!userData.password || userData.password.length < 6) {
        showFieldError('password', 'كلمة المرور يجب أن تكون 6 أحرف على الأقل');
        isValid = false;
    }
    
    // Validate password confirmation
    if (userData.password !== userData.confirmPassword) {
        showFieldError('confirmPassword', 'كلمة المرور غير متطابقة');
        isValid = false;
    }
    
    // Validate terms
    if (!userData.terms) {
        showError('يجب الموافقة على الشروط والأحكام');
        isValid = false;
    }
    
    return isValid;
}

// Validate national ID (Saudi format)
function validateNationalId(nationalId) {
    const nationalIdRegex = /^[12]\d{9}$/;
    return nationalIdRegex.test(nationalId);
}

// Validate email format
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Validate phone number (Saudi format)
function validatePhone(phone) {
    const phoneRegex = /^(05|5)(5|0|3|6|4|9|1|8|7)([0-9]{7})$/;
    return phoneRegex.test(phone);
}

// Initialize password toggles
function initializePasswordToggles() {
    const passwordToggle = document.getElementById('passwordToggle');
    const confirmPasswordToggle = document.getElementById('confirmPasswordToggle');
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirmPassword');
    
    if (passwordToggle && passwordInput) {
        passwordToggle.addEventListener('click', function() {
            togglePasswordVisibility(passwordInput, passwordToggle);
        });
    }
    
    if (confirmPasswordToggle && confirmPasswordInput) {
        confirmPasswordToggle.addEventListener('click', function() {
            togglePasswordVisibility(confirmPasswordInput, confirmPasswordToggle);
        });
    }
}

// Toggle password visibility
function togglePasswordVisibility(input, toggle) {
    const type = input.getAttribute('type') === 'password' ? 'text' : 'password';
    input.setAttribute('type', type);
    
    const icon = toggle.querySelector('i');
    icon.className = type === 'password' ? 'fas fa-eye' : 'fas fa-eye-slash';
}

// Initialize form validation
function initializeFormValidation() {
    // Real-time validation for password strength
    const passwordInput = document.getElementById('password');
    if (passwordInput) {
        passwordInput.addEventListener('input', function() {
            checkPasswordStrength(this.value);
        });
    }
    
    // Real-time validation for password confirmation
    const confirmPasswordInput = document.getElementById('confirmPassword');
    if (confirmPasswordInput) {
        confirmPasswordInput.addEventListener('input', function() {
            const password = document.getElementById('password').value;
            if (this.value && this.value !== password) {
                this.classList.add('error');
                this.classList.remove('success');
            } else if (this.value && this.value === password) {
                this.classList.remove('error');
                this.classList.add('success');
            } else {
                this.classList.remove('error', 'success');
            }
        });
    }
}

// Check password strength
function checkPasswordStrength(password) {
    const passwordInput = document.getElementById('password');
    let strength = 0;
    let feedback = '';
    
    if (password.length >= 6) strength++;
    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    
    // Remove existing strength indicator
    const existingIndicator = document.querySelector('.password-strength');
    if (existingIndicator) {
        existingIndicator.remove();
    }
    
    if (password.length > 0) {
        const indicator = document.createElement('div');
        indicator.className = 'password-strength';
        
        if (strength < 3) {
            indicator.textContent = 'ضعيفة';
            indicator.classList.add('weak');
        } else if (strength < 5) {
            indicator.textContent = 'متوسطة';
            indicator.classList.add('medium');
        } else {
            indicator.textContent = 'قوية';
            indicator.classList.add('strong');
        }
        
        passwordInput.parentNode.appendChild(indicator);
    }
}

// Initialize national ID validation
function initializeNationalIdValidation() {
    const nationalIdInput = document.getElementById('nationalId');
    if (nationalIdInput) {
        nationalIdInput.addEventListener('input', function() {
            // Only allow numbers
            this.value = this.value.replace(/[^0-9]/g, '');
            
            // Limit to 10 digits
            if (this.value.length > 10) {
                this.value = this.value.slice(0, 10);
            }
        });
    }
}

// Initialize phone validation
function initializePhoneValidation() {
    const phoneInput = document.getElementById('phone');
    if (phoneInput) {
        phoneInput.addEventListener('input', function() {
            // Only allow numbers
            this.value = this.value.replace(/[^0-9]/g, '');
            
            // Limit to 10 digits
            if (this.value.length > 10) {
                this.value = this.value.slice(0, 10);
            }
        });
    }
}

// Handle register errors
function handleRegisterError(error) {
    let errorMessage = 'حدث خطأ أثناء إنشاء الحساب';
    
    switch (error.code) {
        case 'auth/email-already-in-use':
            errorMessage = 'البريد الإلكتروني مستخدم بالفعل';
            break;
        case 'auth/invalid-email':
            errorMessage = 'البريد الإلكتروني غير صحيح';
            break;
        case 'auth/operation-not-allowed':
            errorMessage = 'تسجيل الحسابات الجديدة غير مفعل';
            break;
        case 'auth/weak-password':
            errorMessage = 'كلمة المرور ضعيفة جداً';
            break;
        case 'auth/network-request-failed':
            errorMessage = 'خطأ في الاتصال بالشبكة';
            break;
    }
    
    showError(errorMessage);
}

// Show field error
function showFieldError(fieldName, message) {
    const field = document.getElementById(fieldName);
    if (field) {
        field.classList.add('error');
        field.classList.remove('success');
        
        // Add error message below the field
        const errorDiv = document.createElement('div');
        errorDiv.className = 'field-error';
        errorDiv.textContent = message;
        errorDiv.style.color = '#e74c3c';
        errorDiv.style.fontSize = '0.8rem';
        errorDiv.style.marginTop = '5px';
        
        field.parentNode.appendChild(errorDiv);
    }
}

// Clear form errors
function clearFormErrors() {
    // Remove field errors
    const fieldErrors = document.querySelectorAll('.field-error');
    fieldErrors.forEach(error => error.remove());
    
    // Remove error/success classes
    const inputs = document.querySelectorAll('.input-group input, .input-group select');
    inputs.forEach(input => {
        input.classList.remove('error', 'success');
    });
    
    // Remove general error messages
    const errorMessages = document.querySelectorAll('.error-message');
    errorMessages.forEach(error => error.remove());
}

// Show error message
function showError(message) {
    // Remove existing error messages
    const existingError = document.querySelector('.error-message');
    if (existingError) {
        existingError.remove();
    }
    
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.innerHTML = `
        <i class="fas fa-exclamation-circle"></i>
        <span>${message}</span>
    `;
    
    const registerForm = document.getElementById('registerForm');
    registerForm.insertBefore(errorDiv, registerForm.firstChild);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (errorDiv.parentNode) {
            errorDiv.remove();
        }
    }, 5000);
}

// Show success message
function showSuccess(message) {
    // Remove existing messages
    const existingMessage = document.querySelector('.success-message, .error-message');
    if (existingMessage) {
        existingMessage.remove();
    }
    
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <span>${message}</span>
    `;
    
    const registerForm = document.getElementById('registerForm');
    registerForm.insertBefore(successDiv, registerForm.firstChild);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (successDiv.parentNode) {
            successDiv.remove();
        }
    }, 5000);
}

// Auto-focus on first name input
document.getElementById('firstName')?.focus();

// Handle form validation on blur
document.getElementById('firstName')?.addEventListener('blur', function() {
    if (this.value && this.value.trim().length < 2) {
        this.classList.add('error');
        this.classList.remove('success');
    } else if (this.value) {
        this.classList.remove('error');
        this.classList.add('success');
    }
});

document.getElementById('lastName')?.addEventListener('blur', function() {
    if (this.value && this.value.trim().length < 2) {
        this.classList.add('error');
        this.classList.remove('success');
    } else if (this.value) {
        this.classList.remove('error');
        this.classList.add('success');
    }
});

document.getElementById('email')?.addEventListener('blur', function() {
    if (this.value && !validateEmail(this.value)) {
        this.classList.add('error');
        this.classList.remove('success');
    } else if (this.value) {
        this.classList.remove('error');
        this.classList.add('success');
    }
});

document.getElementById('phone')?.addEventListener('blur', function() {
    if (this.value && !validatePhone(this.value)) {
        this.classList.add('error');
        this.classList.remove('success');
    } else if (this.value) {
        this.classList.remove('error');
        this.classList.add('success');
    }
});

document.getElementById('nationalId')?.addEventListener('blur', function() {
    if (this.value && !validateNationalId(this.value)) {
        this.classList.add('error');
        this.classList.remove('success');
    } else if (this.value) {
        this.classList.remove('error');
        this.classList.add('success');
    }
}); 