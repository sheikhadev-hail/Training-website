// Courses Page JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Initialize Firebase
    if (typeof firebase !== 'undefined') {
        initializeCourses();
    } else {
        // Fallback to static data if Firebase is not available
        loadStaticCourses();
    }
});

// Initialize courses with Firebase
function initializeCourses() {
    const db = firebase.firestore();
    const coursesGrid = document.getElementById('coursesGrid');
    const loading = document.getElementById('loading');
    const noResults = document.getElementById('noResults');

    // Load courses from Firestore
    db.collection('courses')
        .orderBy('title')
        .get()
        .then((querySnapshot) => {
            loading.style.display = 'none';
            
            if (querySnapshot.empty) {
                // If no courses in database, load static data
                loadStaticCourses();
                return;
            }

            const courses = [];
            querySnapshot.forEach((doc) => {
                courses.push({ id: doc.id, ...doc.data() });
            });

            displayCourses(courses);
        })
        .catch((error) => {
            console.error("Error loading courses:", error);
            loading.style.display = 'none';
            loadStaticCourses();
        });
}

// Load static courses data
function loadStaticCourses() {
    const coursesData = [
        { id: 1, title: "مهارات السكرتارية وإدارة المكاتب", description: "تعلم مهارات السكرتارية الحديثة وإدارة المكاتب بكفاءة عالية", location: "القاعة التدريبية 1", icon: "📋", category: "مهارات إدارية" },
        { id: 2, title: "هيئة وتطوير القيادات الإدارية", description: "تطوير المهارات القيادية والإدارية للموظفين المتميزين", location: "القاعة التدريبية 2", icon: "👑", category: "مهارات إدارية" },
        { id: 3, title: "إدارة المشاريع الاحترافية", description: "تعلم إدارة المشاريع باستخدام أفضل الممارسات العالمية", location: "القاعة التدريبية 3", icon: "📊", category: "مهارات إدارية" },
        { id: 4, title: "التسويق الرقمي والتسويق الإلكتروني", description: "إتقان استراتيجيات التسويق الرقمي والتسويق عبر الإنترنت", location: "القاعة التدريبية 1", icon: "💻", category: "تقنية المعلومات" },
        { id: 5, title: "تطوير تطبيقات الويب الحديثة", description: "تعلم تطوير تطبيقات الويب باستخدام أحدث التقنيات", location: "القاعة التدريبية 2", icon: "🌐", category: "تقنية المعلومات" },
        { id: 6, title: "أمن المعلومات وحماية البيانات", description: "تعلم أساسيات أمن المعلومات وحماية البيانات الشخصية", location: "القاعة التدريبية 3", icon: "🔒", category: "تقنية المعلومات" },
        { id: 7, title: "الذكاء الاصطناعي وتعلم الآلة", description: "استكشاف عالم الذكاء الاصطناعي وتطبيقاته العملية", location: "القاعة التدريبية 1", icon: "🤖", category: "تقنية المعلومات" },
        { id: 8, title: "تحليل البيانات والإحصاء", description: "تعلم تحليل البيانات واستخراج الرؤى المفيدة", location: "القاعة التدريبية 2", icon: "📈", category: "تقنية المعلومات" },
        { id: 9, title: "اللغة الإنجليزية للأعمال", description: "تحسين مهارات اللغة الإنجليزية للبيئة المهنية", location: "القاعة التدريبية 3", icon: "🇺🇸", category: "اللغات" },
        { id: 10, title: "اللغة العربية للأعمال", description: "تطوير مهارات الكتابة والتواصل باللغة العربية", location: "القاعة التدريبية 1", icon: "🇸🇦", category: "اللغات" },
        { id: 11, title: "اللغة الصينية الأساسية", description: "تعلم أساسيات اللغة الصينية للتواصل التجاري", location: "القاعة التدريبية 2", icon: "🇨🇳", category: "اللغات" },
        { id: 12, title: "التواصل الفعال والعرض التقديمي", description: "تطوير مهارات التواصل والعرض التقديمي المؤثر", location: "القاعة التدريبية 3", icon: "🎤", category: "المهارات الشخصية" },
        { id: 13, title: "إدارة الوقت وتنظيم الأولويات", description: "تعلم إدارة الوقت بكفاءة وتنظيم المهام والأولويات", location: "القاعة التدريبية 1", icon: "⏰", category: "المهارات الشخصية" },
        { id: 14, title: "حل المشكلات واتخاذ القرارات", description: "تطوير مهارات حل المشكلات واتخاذ القرارات السليمة", location: "القاعة التدريبية 2", icon: "🧩", category: "المهارات الشخصية" },
        { id: 15, title: "العمل الجماعي والقيادة", description: "تعلم مهارات العمل الجماعي والقيادة الفعالة", location: "القاعة التدريبية 3", icon: "👥", category: "المهارات الشخصية" },
        { id: 16, title: "إدارة التغيير والتطوير التنظيمي", description: "تعلم إدارة التغيير والتطوير في المؤسسات", location: "القاعة التدريبية 1", icon: "🔄", category: "التطوير المهني" },
        { id: 17, title: "التخطيط الاستراتيجي", description: "تطوير مهارات التخطيط الاستراتيجي للمؤسسات", location: "القاعة التدريبية 2", icon: "🎯", category: "التطوير المهني" },
        { id: 18, title: "إدارة الموارد البشرية", description: "تعلم أساسيات إدارة الموارد البشرية الحديثة", location: "القاعة التدريبية 3", icon: "👨‍💼", category: "التطوير المهني" },
        { id: 19, title: "المحاسبة المالية للمديرين", description: "فهم أساسيات المحاسبة المالية لاتخاذ القرارات", location: "القاعة التدريبية 1", icon: "💰", category: "التطوير المهني" },
        { id: 20, title: "إدارة الجودة والتحسين المستمر", description: "تعلم مبادئ إدارة الجودة والتحسين المستمر", location: "القاعة التدريبية 2", icon: "🏆", category: "التطوير المهني" },
        { id: 21, title: "التسويق الاستراتيجي", description: "تطوير استراتيجيات التسويق الفعالة", location: "القاعة التدريبية 3", icon: "📢", category: "التطوير المهني" },
        { id: 22, title: "إدارة سلسلة التوريد", description: "تعلم إدارة سلسلة التوريد والخدمات اللوجستية", location: "القاعة التدريبية 1", icon: "🚚", category: "التطوير المهني" },
        { id: 23, title: "إدارة المخاطر", description: "تطوير مهارات إدارة المخاطر في المؤسسات", location: "القاعة التدريبية 2", icon: "⚠️", category: "التطوير المهني" },
        { id: 24, title: "الابتكار وريادة الأعمال", description: "تطوير مهارات الابتكار وريادة الأعمال", location: "القاعة التدريبية 3", icon: "💡", category: "التطوير المهني" },
        { id: 25, title: "إدارة المعرفة والتعلم التنظيمي", description: "تعلم إدارة المعرفة وتطوير التعلم في المؤسسات", location: "القاعة التدريبية 1", icon: "📚", category: "التطوير المهني" },
        { id: 26, title: "التوازن بين العمل والحياة", description: "تعلم تحقيق التوازن بين العمل والحياة الشخصية", location: "القاعة التدريبية 2", icon: "⚖️", category: "المهارات الشخصية" },
        { id: 27, title: "الذكاء العاطفي في العمل", description: "تطوير الذكاء العاطفي للنجاح في بيئة العمل", location: "القاعة التدريبية 3", icon: "❤️", category: "المهارات الشخصية" },
        { id: 28, title: "التفكير النقدي والإبداعي", description: "تطوير مهارات التفكير النقدي والإبداعي", location: "القاعة التدريبية 1", icon: "🧠", category: "المهارات الشخصية" },
        { id: 29, title: "إدارة الضغوط والتوتر", description: "تعلم إدارة الضغوط والتوتر في بيئة العمل", location: "القاعة التدريبية 2", icon: "😌", category: "المهارات الشخصية" },
        { id: 30, title: "مهارات القيادة الإدارية", description: "تطوير المهارات القيادية والإدارية المتقدمة", location: "القاعة التدريبية 3", icon: "👑", category: "مهارات إدارية" }
    ];

    displayCourses(coursesData);
}

// Display courses in the grid
function displayCourses(courses) {
    const coursesGrid = document.getElementById('coursesGrid');
    const loading = document.getElementById('loading');
    
    loading.style.display = 'none';
    coursesGrid.innerHTML = '';

    if (courses.length === 0) {
        document.getElementById('noResults').style.display = 'block';
        return;
    }

    courses.forEach(course => {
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
            <a href="course-registration.html?id=${course.id}" class="course-btn">سجل الآن</a>
        </div>
    `;
    return card;
}

// Search and filter functionality
document.addEventListener('DOMContentLoaded', function() {
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    const categoryFilter = document.getElementById('categoryFilter');
    
    let allCourses = [];

    // Load courses for search/filter
    if (typeof firebase !== 'undefined') {
        const db = firebase.firestore();
        db.collection('courses').get().then((querySnapshot) => {
            if (!querySnapshot.empty) {
                querySnapshot.forEach((doc) => {
                    allCourses.push({ id: doc.id, ...doc.data() });
                });
            } else {
                // Load static data if no courses in database
                allCourses = getStaticCoursesData();
            }
        }).catch(() => {
            allCourses = getStaticCoursesData();
        });
    } else {
        allCourses = getStaticCoursesData();
    }

    // Search functionality
    function performSearch() {
        const searchTerm = searchInput.value.toLowerCase().trim();
        const selectedCategory = categoryFilter.value;

        const filteredCourses = allCourses.filter(course => {
            const matchesSearch = course.title.toLowerCase().includes(searchTerm) ||
                                course.description.toLowerCase().includes(searchTerm);
            const matchesCategory = !selectedCategory || course.category === selectedCategory;
            
            return matchesSearch && matchesCategory;
        });

        displayCourses(filteredCourses);
    }

    // Event listeners
    searchInput.addEventListener('input', performSearch);
    searchBtn.addEventListener('click', performSearch);
    categoryFilter.addEventListener('change', performSearch);

    // Search on Enter key
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            performSearch();
        }
    });
});

// Get static courses data for search/filter
function getStaticCoursesData() {
    return [
        { id: 1, title: "مهارات السكرتارية وإدارة المكاتب", description: "تعلم مهارات السكرتارية الحديثة وإدارة المكاتب بكفاءة عالية", location: "القاعة التدريبية 1", icon: "📋", category: "مهارات إدارية" },
        { id: 2, title: "هيئة وتطوير القيادات الإدارية", description: "تطوير المهارات القيادية والإدارية للموظفين المتميزين", location: "القاعة التدريبية 2", icon: "👑", category: "مهارات إدارية" },
        { id: 3, title: "إدارة المشاريع الاحترافية", description: "تعلم إدارة المشاريع باستخدام أفضل الممارسات العالمية", location: "القاعة التدريبية 3", icon: "📊", category: "مهارات إدارية" },
        { id: 4, title: "التسويق الرقمي والتسويق الإلكتروني", description: "إتقان استراتيجيات التسويق الرقمي والتسويق عبر الإنترنت", location: "القاعة التدريبية 1", icon: "💻", category: "تقنية المعلومات" },
        { id: 5, title: "تطوير تطبيقات الويب الحديثة", description: "تعلم تطوير تطبيقات الويب باستخدام أحدث التقنيات", location: "القاعة التدريبية 2", icon: "🌐", category: "تقنية المعلومات" },
        { id: 6, title: "أمن المعلومات وحماية البيانات", description: "تعلم أساسيات أمن المعلومات وحماية البيانات الشخصية", location: "القاعة التدريبية 3", icon: "🔒", category: "تقنية المعلومات" },
        { id: 7, title: "الذكاء الاصطناعي وتعلم الآلة", description: "استكشاف عالم الذكاء الاصطناعي وتطبيقاته العملية", location: "القاعة التدريبية 1", icon: "🤖", category: "تقنية المعلومات" },
        { id: 8, title: "تحليل البيانات والإحصاء", description: "تعلم تحليل البيانات واستخراج الرؤى المفيدة", location: "القاعة التدريبية 2", icon: "📈", category: "تقنية المعلومات" },
        { id: 9, title: "اللغة الإنجليزية للأعمال", description: "تحسين مهارات اللغة الإنجليزية للبيئة المهنية", location: "القاعة التدريبية 3", icon: "🇺🇸", category: "اللغات" },
        { id: 10, title: "اللغة العربية للأعمال", description: "تطوير مهارات الكتابة والتواصل باللغة العربية", location: "القاعة التدريبية 1", icon: "🇸🇦", category: "اللغات" },
        { id: 11, title: "اللغة الصينية الأساسية", description: "تعلم أساسيات اللغة الصينية للتواصل التجاري", location: "القاعة التدريبية 2", icon: "🇨🇳", category: "اللغات" },
        { id: 12, title: "التواصل الفعال والعرض التقديمي", description: "تطوير مهارات التواصل والعرض التقديمي المؤثر", location: "القاعة التدريبية 3", icon: "🎤", category: "المهارات الشخصية" },
        { id: 13, title: "إدارة الوقت وتنظيم الأولويات", description: "تعلم إدارة الوقت بكفاءة وتنظيم المهام والأولويات", location: "القاعة التدريبية 1", icon: "⏰", category: "المهارات الشخصية" },
        { id: 14, title: "حل المشكلات واتخاذ القرارات", description: "تطوير مهارات حل المشكلات واتخاذ القرارات السليمة", location: "القاعة التدريبية 2", icon: "🧩", category: "المهارات الشخصية" },
        { id: 15, title: "العمل الجماعي والقيادة", description: "تعلم مهارات العمل الجماعي والقيادة الفعالة", location: "القاعة التدريبية 3", icon: "👥", category: "المهارات الشخصية" },
        { id: 16, title: "إدارة التغيير والتطوير التنظيمي", description: "تعلم إدارة التغيير والتطوير في المؤسسات", location: "القاعة التدريبية 1", icon: "🔄", category: "التطوير المهني" },
        { id: 17, title: "التخطيط الاستراتيجي", description: "تطوير مهارات التخطيط الاستراتيجي للمؤسسات", location: "القاعة التدريبية 2", icon: "🎯", category: "التطوير المهني" },
        { id: 18, title: "إدارة الموارد البشرية", description: "تعلم أساسيات إدارة الموارد البشرية الحديثة", location: "القاعة التدريبية 3", icon: "👨‍💼", category: "التطوير المهني" },
        { id: 19, title: "المحاسبة المالية للمديرين", description: "فهم أساسيات المحاسبة المالية لاتخاذ القرارات", location: "القاعة التدريبية 1", icon: "💰", category: "التطوير المهني" },
        { id: 20, title: "إدارة الجودة والتحسين المستمر", description: "تعلم مبادئ إدارة الجودة والتحسين المستمر", location: "القاعة التدريبية 2", icon: "🏆", category: "التطوير المهني" },
        { id: 21, title: "التسويق الاستراتيجي", description: "تطوير استراتيجيات التسويق الفعالة", location: "القاعة التدريبية 3", icon: "📢", category: "التطوير المهني" },
        { id: 22, title: "إدارة سلسلة التوريد", description: "تعلم إدارة سلسلة التوريد والخدمات اللوجستية", location: "القاعة التدريبية 1", icon: "🚚", category: "التطوير المهني" },
        { id: 23, title: "إدارة المخاطر", description: "تطوير مهارات إدارة المخاطر في المؤسسات", location: "القاعة التدريبية 2", icon: "⚠️", category: "التطوير المهني" },
        { id: 24, title: "الابتكار وريادة الأعمال", description: "تطوير مهارات الابتكار وريادة الأعمال", location: "القاعة التدريبية 3", icon: "💡", category: "التطوير المهني" },
        { id: 25, title: "إدارة المعرفة والتعلم التنظيمي", description: "تعلم إدارة المعرفة وتطوير التعلم في المؤسسات", location: "القاعة التدريبية 1", icon: "📚", category: "التطوير المهني" },
        { id: 26, title: "التوازن بين العمل والحياة", description: "تعلم تحقيق التوازن بين العمل والحياة الشخصية", location: "القاعة التدريبية 2", icon: "⚖️", category: "المهارات الشخصية" },
        { id: 27, title: "الذكاء العاطفي في العمل", description: "تطوير الذكاء العاطفي للنجاح في بيئة العمل", location: "القاعة التدريبية 3", icon: "❤️", category: "المهارات الشخصية" },
        { id: 28, title: "التفكير النقدي والإبداعي", description: "تطوير مهارات التفكير النقدي والإبداعي", location: "القاعة التدريبية 1", icon: "🧠", category: "المهارات الشخصية" },
        { id: 29, title: "إدارة الضغوط والتوتر", description: "تعلم إدارة الضغوط والتوتر في بيئة العمل", location: "القاعة التدريبية 2", icon: "😌", category: "المهارات الشخصية" },
        { id: 30, title: "مهارات القيادة الإدارية", description: "تطوير المهارات القيادية والإدارية المتقدمة", location: "القاعة التدريبية 3", icon: "👑", category: "مهارات إدارية" }
    ];
}

// Mobile menu toggle
document.addEventListener('DOMContentLoaded', function() {
    const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
    const nav = document.querySelector('.nav');

    if (mobileMenuToggle && nav) {
        mobileMenuToggle.addEventListener('click', function() {
            nav.classList.toggle('active');
            mobileMenuToggle.classList.toggle('active');
        });
    }
});

// Register service worker for PWA
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        navigator.serviceWorker.register('/sw.js')
            .then(function(registration) {
                console.log('ServiceWorker registration successful');
            })
            .catch(function(err) {
                console.log('ServiceWorker registration failed');
            });
    });
} 