// Main JavaScript file for the training website

// Course data - 30 courses as specified
const coursesData = [
    {
        id: 1,
        title: "مهارات السكرتارية وإدارة المكاتب",
        description: "تعلم مهارات السكرتارية الحديثة وإدارة المكاتب بكفاءة عالية",
        location: "القاعة التدريبية 1",
        icon: "📋",
        category: "مهارات إدارية"
    },
    {
        id: 2,
        title: "هيئة وتطوير القيادات الإدارية",
        description: "تطوير المهارات القيادية والإدارية للموظفين المتميزين",
        location: "القاعة التدريبية 2",
        icon: "👑",
        category: "مهارات إدارية"
    },
    {
        id: 3,
        title: "مهارات المساعدة الإدارية",
        description: "تعلم مهارات المساعدة الإدارية المتقدمة والاحترافية",
        location: "القاعة التدريبية 3",
        icon: "💼",
        category: "مهارات إدارية"
    },
    {
        id: 4,
        title: "التميز في اختبار القدرات",
        description: "إعداد شامل لاختبارات القدرات العامة والخاصة",
        location: "القاعة التدريبية 1",
        icon: "🧠",
        category: "مهارات شخصية"
    },
    {
        id: 5,
        title: "كيفية إعداد السيرة الذاتية",
        description: "تعلم فن كتابة السيرة الذاتية الاحترافية والجذابة",
        location: "القاعة التدريبية 2",
        icon: "📄",
        category: "مهارات التوظيف"
    },
    {
        id: 6,
        title: "التميز المؤسسي حسب معايير EFQM",
        description: "فهم وتطبيق معايير التميز المؤسسي العالمية",
        location: "القاعة التدريبية 3",
        icon: "🏆",
        category: "مهارات إدارية"
    },
    {
        id: 7,
        title: "مؤشرات قياس الأداء KPI",
        description: "تعلم تصميم وتطبيق مؤشرات قياس الأداء الفعالة",
        location: "القاعة التدريبية 1",
        icon: "📊",
        category: "مهارات إدارية"
    },
    {
        id: 8,
        title: "أساسيات إدارة التغيير",
        description: "تعلم استراتيجيات إدارة التغيير المؤسسي بنجاح",
        location: "القاعة التدريبية 2",
        icon: "🔄",
        category: "مهارات إدارية"
    },
    {
        id: 9,
        title: "مهارات تقدير الذات وتوكيدها",
        description: "تطوير الثقة بالنفس ومهارات التأكيد الذاتي",
        location: "القاعة التدريبية 3",
        icon: "💪",
        category: "مهارات شخصية"
    },
    {
        id: 10,
        title: "إعداد الحقائب التدريبية",
        description: "تعلم تصميم وإعداد الحقائب التدريبية الاحترافية",
        location: "القاعة التدريبية 1",
        icon: "📚",
        category: "مهارات تدريبية"
    },
    {
        id: 11,
        title: "مهارات التسويق الذكي",
        description: "تعلم استراتيجيات التسويق الحديثة والذكية",
        location: "القاعة التدريبية 2",
        icon: "😌",
        category: "مهارات شخصية"
    },
    {
        id: 12,
        title: "أساسيات التصميم الجرافيكي",
        description: "تعلم أساسيات التصميم الجرافيكي والبرامج الاحترافية",
        location: "القاعة التدريبية 3",
        icon: "🎨",
        category: "مهارات تقنية"
    },
    {
        id: 13,
        title: "مهارات الاتصال والتفاوض وتطوير الذات القيادية",
        description: "تطوير مهارات الاتصال والتفاوض والقيادة",
        location: "القاعة التدريبية 1",
        icon: "💬",
        category: "مهارات شخصية"
    },
    {
        id: 14,
        title: "مهارات التوجيه والتحفيز الإبداعي",
        description: "تعلم فن التوجيه والتحفيز لتنمية الإبداع",
        location: "القاعة التدريبية 2",
        icon: "✨",
        category: "مهارات تدريبية"
    },
    {
        id: 15,
        title: "مهارات الكتابة الإدارية وإعداد التقارير",
        description: "تعلم فن الكتابة الإدارية وإعداد التقارير الاحترافية",
        location: "القاعة التدريبية 3",
        icon: "✍️",
        category: "مهارات إدارية"
    },
    {
        id: 16,
        title: "إدارة الموارد البشرية",
        description: "تعلم أساسيات إدارة الموارد البشرية الحديثة",
        location: "القاعة التدريبية 1",
        icon: "👥",
        category: "مهارات إدارية"
    },
    {
        id: 17,
        title: "التميز في خدمة العملاء",
        description: "تعلم فن خدمة العملاء والتميز في الخدمة",
        location: "القاعة التدريبية 2",
        icon: "🎧",
        category: "مهارات مهنية"
    },
    {
        id: 18,
        title: "الإبداع الإداري",
        description: "تطوير مهارات الإبداع والابتكار في الإدارة",
        location: "القاعة التدريبية 3",
        icon: "💡",
        category: "مهارات إدارية"
    },
    {
        id: 19,
        title: "مهارات العمل التطوعي",
        description: "تعلم مهارات العمل التطوعي وإدارة المبادرات المجتمعية",
        location: "القاعة التدريبية 1",
        icon: "🤝",
        category: "مهارات مجتمعية"
    },
    {
        id: 20,
        title: "التهيئة لسوق العمل",
        description: "إعداد شامل للانخراط في سوق العمل بنجاح",
        location: "القاعة التدريبية 2",
        icon: "🎯",
        category: "مهارات التوظيف"
    },
    {
        id: 21,
        title: "بناء فريق العمل",
        description: "تعلم استراتيجيات بناء وإدارة فرق العمل الفعالة",
        location: "القاعة التدريبية 3",
        icon: "👥",
        category: "مهارات إدارية"
    },
    {
        id: 22,
        title: "قوة الشخصية والثقة بالنفس",
        description: "تطوير قوة الشخصية وبناء الثقة بالنفس",
        location: "القاعة التدريبية 1",
        icon: "💪",
        category: "تقنية"
    },
    {
        id: 23,
        title: "تدريب المدربين في الحوار الرياضي",
        description: "تطوير مهارات المدربين في الحوار الرياضي",
        location: "القاعة التدريبية 2",
        icon: "⚽",
        category: "مهارات تدريبية"
    },
    {
        id: 24,
        title: "تدريب المدربين في الحوار مع الطفل",
        description: "تعلم مهارات الحوار الفعال مع الأطفال",
        location: "القاعة التدريبية 3",
        icon: "👶",
        category: "مهارات تدريبية"
    },
    {
        id: 25,
        title: "الحوار الأسري",
        description: "تعلم مهارات الحوار الفعال في الأسرة",
        location: "القاعة التدريبية 1",
        icon: "👨‍👩‍👧‍👦",
        category: "مهارات شخصية"
    },
    {
        id: 26,
        title: "الحوار في بيئة العمل",
        description: "تطوير مهارات الحوار الفعال في بيئة العمل",
        location: "القاعة التدريبية 2",
        icon: "💼",
        category: "مهارات مهنية"
    },
    {
        id: 27,
        title: "التخطيط التشغيلي وإعداد خطط العمل",
        description: "تعلم التخطيط التشغيلي وإعداد خطط العمل الفعالة",
        location: "القاعة التدريبية 3",
        icon: "📋",
        category: "مهارات إدارية"
    },
    {
        id: 28,
        title: "أساسيات المحاسبة المالية في القطاع غير الربحي",
        description: "تعلم أساسيات المحاسبة المالية للمؤسسات غير الربحية",
        location: "القاعة التدريبية 1",
        date: "2025-06-01",
        icon: "💰",
        category: "مهارات مالية"
    },
    {
        id: 29,
        title: "تدريب المدربين TOT",
        description: "برنامج تدريب المدربين الشامل والمتقدم",
        location: "القاعة التدريبية 2",
        date: "2025-06-05",
        icon: "🎓",
        category: "مهارات تدريبية"
    },
    {
        id: 30,
        title: "مهارات القيادة الإدارية",
        description: "تطوير المهارات القيادية والإدارية المتقدمة",
        location: "القاعة التدريبية 3",
        date: "2025-06-10",
        icon: "👑",
        category: "مهارات إدارية"
    }
];

// DOM Elements
const coursesGrid = document.getElementById('coursesGrid');

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    loadCourses();
    initializeNavigation();
    checkAuthState();
    registerServiceWorker();
});

// Register Service Worker
function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('/sw.js')
                .then(registration => {
                    console.log('Service Worker registered successfully:', registration);
                    
                    // Check for updates
                    registration.addEventListener('updatefound', () => {
                        const newWorker = registration.installing;
                        newWorker.addEventListener('statechange', () => {
                            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                                showUpdateNotification();
                            }
                        });
                    });
                })
                .catch(error => {
                    console.error('Service Worker registration failed:', error);
                });
        });
    }
}

// Show update notification
function showUpdateNotification() {
    const notification = document.createElement('div');
    notification.className = 'update-notification';
    notification.innerHTML = `
        <div class="update-content">
            <i class="fas fa-download"></i>
            <span>يتوفر تحديث جديد للموقع</span>
            <button onclick="updateApp()" class="update-btn">تحديث الآن</button>
            <button onclick="closeUpdateNotification()" class="close-btn">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Auto hide after 10 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 10000);
}

// Update application
function updateApp() {
    if (navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({ type: 'SKIP_WAITING' });
        window.location.reload();
    }
}

// Close update notification
function closeUpdateNotification() {
    const notification = document.querySelector('.update-notification');
    if (notification) {
        notification.remove();
    }
}

// Load courses preview into the grid
function loadCourses() {
    if (!coursesGrid) return;
    
    coursesGrid.innerHTML = '';
    
    // Show only first 6 courses as preview
    const previewCourses = coursesData.slice(0, 6);
    
    previewCourses.forEach(course => {
        const courseCard = createCourseCard(course);
        coursesGrid.appendChild(courseCard);
    });
}

// Create course card element
function createCourseCard(course) {
    const card = document.createElement('div');
    card.className = 'course-card';
    card.innerHTML = `
        <div class="course-image">
            <span style="font-size: 4rem;">${course.icon}</span>
        </div>
        <div class="course-content">
            <h3 class="course-title">${course.title}</h3>
            <p class="course-description">${course.description}</p>
            <div class="course-meta">
                <span class="course-location">
                    <i class="fas fa-map-marker-alt"></i>
                    ${course.location}
                </span>
            </div>
            <a href="courses.html" class="course-btn">عرض التفاصيل</a>
        </div>
    `;
    
    return card;
}

// Format date to Arabic (kept for backward compatibility)
function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    const options = { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    return date.toLocaleDateString('ar-SA', options);
}

// Initialize navigation
function initializeNavigation() {
    // Smooth scrolling for navigation links
    const navLinks = document.querySelectorAll('.nav-link[href^="#"]');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Check authentication state
function checkAuthState() {
    if (typeof auth !== 'undefined') {
        auth.onAuthStateChanged(function(user) {
            if (user) {
                // User is signed in
                updateUIForAuthenticatedUser(user);
            } else {
                // User is signed out
                updateUIForUnauthenticatedUser();
            }
        });
    }
}

// Update UI for authenticated user
function updateUIForAuthenticatedUser(user) {
    const loginBtn = document.querySelector('.login-btn');
    if (loginBtn) {
        loginBtn.textContent = 'لوحة التحكم';
        loginBtn.href = 'dashboard.html';
    }
}

// Update UI for unauthenticated user
function updateUIForUnauthenticatedUser() {
    const loginBtn = document.querySelector('.login-btn');
    if (loginBtn) {
        loginBtn.textContent = 'تسجيل الدخول';
        loginBtn.href = 'login.html';
    }
}

// Search functionality
function searchCourses(query) {
    const filteredCourses = coursesData.filter(course => 
        course.title.includes(query) || 
        course.description.includes(query) ||
        course.category.includes(query)
    );
    
    displayFilteredCourses(filteredCourses);
}

// Display filtered courses
function displayFilteredCourses(courses) {
    if (!coursesGrid) return;
    
    coursesGrid.innerHTML = '';
    
    if (courses.length === 0) {
        coursesGrid.innerHTML = `
            <div class="no-results">
                <i class="fas fa-search"></i>
                <h3>لا توجد نتائج</h3>
                <p>جرب البحث بكلمات مختلفة</p>
            </div>
        `;
        return;
    }
    
    courses.forEach(course => {
        const courseCard = createCourseCard(course);
        coursesGrid.appendChild(courseCard);
    });
}

// Filter courses by category
function filterByCategory(category) {
    if (category === 'all') {
        loadCourses();
        return;
    }
    
    const filteredCourses = coursesData.filter(course => 
        course.category === category
    );
    
    displayFilteredCourses(filteredCourses);
}

// Export functions for use in other files
window.searchCourses = searchCourses;
window.filterByCategory = filterByCategory;
window.coursesData = coursesData; 