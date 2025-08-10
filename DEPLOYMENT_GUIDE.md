# دليل تصدير ونشر منصة التدريب الإلكترونية

## المؤسسة العامة للتدريب المهني والتقني - فرع حائل
### طور بواسطة: شيخة بندر الشمري

---

## 📋 محتويات الدليل

1. [نظرة عامة على المشروع](#نظرة-عامة)
2. [متطلبات النظام](#متطلبات-النظام)
3. [إعداد Firebase](#إعداد-firebase)
4. [تكوين قاعدة البيانات](#تكوين-قاعدة-البيانات)
5. [تصدير المشروع](#تصدير-المشروع)
6. [النشر على Firebase](#النشر-على-firebase)
7. [النشر على خادم مخصص](#النشر-على-خادم-مخصص)
8. [إدارة البيانات](#إدارة-البيانات)
9. [الصيانة والتحديث](#الصيانة-والتحديث)
10. [استكشاف الأخطاء](#استكشاف-الأخطاء)

---

## 🎯 نظرة عامة

### ما هي المنصة؟
منصة تدريب إلكترونية متكاملة تدعم:
- تسجيل الدخول بالهوية الوطنية مع التحقق بخطوتين
- إدارة الدورات التدريبية والتسجيل فيها
- تتبع الحضور باستخدام QR Code
- إصدار الشهادات الإلكترونية
- لوحة تحكم إدارية شاملة

### التقنيات المستخدمة
- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Backend**: Firebase (Authentication, Firestore, Cloud Functions)
- **Database**: Cloud Firestore (NoSQL)
- **Security**: Firebase Security Rules
- **PWA**: Progressive Web App Support

---

## 💻 متطلبات النظام

### للتطوير:
- Node.js (الإصدار 14 أو أحدث)
- NPM (الإصدار 6 أو أحدث)
- محرر نصوص (VS Code مُفضل)
- متصفح حديث (Chrome, Firefox, Safari)

### للنشر:
- حساب Firebase (مجاني)
- خادم ويب (إختياري للنشر المخصص)
- شهادة SSL للأمان

---

## 🔥 إعداد Firebase

### 1. إنشاء مشروع Firebase جديد

```bash
# تثبيت Firebase CLI
npm install -g firebase-tools

# تسجيل الدخول إلى Firebase
firebase login

# تهيئة المشروع
firebase init
```

### 2. تكوين المشروع

اذهب إلى [Firebase Console](https://console.firebase.google.com/):

1. **إنشاء مشروع جديد**
   - اختر اسم المشروع: `training-platform-hail`
   - فعل Google Analytics (اختياري)

2. **إضافة تطبيق ويب**
   - اسم التطبيق: `Training Platform`
   - فعل Firebase Hosting

3. **نسخ إعدادات التكوين**
   ```javascript
   const firebaseConfig = {
     apiKey: "your-api-key",
     authDomain: "your-project.firebaseapp.com",
     projectId: "your-project-id",
     storageBucket: "your-project.appspot.com",
     messagingSenderId: "your-sender-id",
     appId: "your-app-id"
   };
   ```

### 3. تحديث ملف التكوين

افتح `js/config.js` وحدث الإعدادات:

```javascript
// Firebase Configuration
const firebaseConfig = {
    apiKey: "ضع-مفتاح-API-هنا",
    authDomain: "اسم-مشروعك.firebaseapp.com",
    projectId: "معرف-مشروعك",
    storageBucket: "اسم-مشروعك.appspot.com",
    messagingSenderId: "رقم-المرسل",
    appId: "معرف-التطبيق"
};
```

---

## 🗄️ تكوين قاعدة البيانات

### 1. إعداد Firestore

في Firebase Console:
1. اذهب إلى `Firestore Database`
2. اختر `Create database`
3. اختر `Start in test mode` (مؤقتاً)
4. اختر الموقع الجغرافي (مثل: europe-west3)

### 2. رفع قواعد الأمان

```bash
# رفع قواعد Firestore
firebase deploy --only firestore:rules

# رفع فهارس قاعدة البيانات
firebase deploy --only firestore:indexes
```

### 3. إنشاء المجموعات الأساسية

قم بإنشاء المجموعات التالية في Firestore:

#### **مجموعة Users**
```javascript
{
  "fullName": "string",
  "nationalId": "string",
  "email": "string", 
  "phone": "string",
  "role": "trainee|instructor|admin",
  "createdAt": "timestamp",
  "lastLogin": "timestamp"
}
```

#### **مجموعة Courses**
```javascript
{
  "title": "string",
  "description": "string",
  "category": "string",
  "instructor": "string",
  "duration": "number",
  "hours": "number",
  "startDate": "timestamp",
  "endDate": "timestamp",
  "capacity": "number",
  "enrolled": "number",
  "status": "active|inactive"
}
```

#### **مجموعة Registrations**
```javascript
{
  "userId": "string",
  "courseId": "string",
  "registrationDate": "timestamp",
  "status": "registered|cancelled|completed",
  "educationLevel": "string",
  "workField": "string"
}
```

#### **مجموعة Attendance**
```javascript
{
  "userId": "string",
  "courseId": "string", 
  "sessionId": "string",
  "timestamp": "timestamp",
  "status": "present|late|absent",
  "method": "qr_scan|manual"
}
```

#### **مجموعة Certificates**
```javascript
{
  "userId": "string",
  "courseId": "string",
  "certificateNumber": "string",
  "studentName": "string",
  "courseName": "string",
  "issueDate": "timestamp",
  "attendancePercentage": "number"
}
```

---

## 📦 تصدير المشروع

### 1. تحضير الملفات للنشر

```bash
# التأكد من أن جميع الملفات محدثة
ls -la

# فحص الروابط والمسارات
grep -r "localhost" . --exclude-dir=node_modules
```

### 2. ضغط المشروع

```bash
# إنشاء أرشيف ZIP
zip -r training-platform.zip . -x "*.git*" "node_modules/*" "*.log"

# أو استخدام tar
tar -czf training-platform.tar.gz --exclude='.git' --exclude='node_modules' .
```

### 3. قائمة الملفات المطلوبة للنشر

```
training-website/
├── index.html
├── login.html
├── register.html
├── courses.html
├── attendance.html
├── dashboard.html
├── admin/
│   └── dashboard.html
├── css/
│   ├── style.css
│   ├── login.css
│   ├── register.css
│   ├── courses.css
│   └── attendance.css
├── js/
│   ├── config.js
│   ├── main.js
│   ├── login.js
│   ├── register.js
│   ├── courses.js
│   ├── attendance.js
│   └── certificates.js
├── images/
│   ├── logo.svg
│   └── background.svg
├── manifest.json
├── sw.js (Service Worker)
├── firebase.json
├── firestore.rules
└── firestore.indexes.json
```

---

## 🌐 النشر على Firebase

### 1. النشر الأولي

```bash
# تسجيل الدخول
firebase login

# تهيئة المشروع (إذا لم تفعل ذلك)
firebase init hosting

# النشر
firebase deploy
```

### 2. النشر التدريجي

```bash
# نشر Firestore فقط
firebase deploy --only firestore

# نشر الاستضافة فقط  
firebase deploy --only hosting

# نشر قواعد التخزين
firebase deploy --only storage
```

### 3. ربط دومين مخصص

في Firebase Console:
1. اذهب إلى `Hosting`
2. اضغط `Add custom domain`
3. أدخل اسم النطاق: `training.gov.sa`
4. اتبع التعليمات لإضافة سجلات DNS

---

## 🖥️ النشر على خادم مخصص

### 1. متطلبات الخادم

```bash
# تثبيت Nginx
sudo apt update
sudo apt install nginx

# تثبيت Certbot لـ SSL
sudo apt install certbot python3-certbot-nginx
```

### 2. تكوين Nginx

إنشاء ملف تكوين `/etc/nginx/sites-available/training-platform`:

```nginx
server {
    listen 80;
    server_name training.gov.sa www.training.gov.sa;
    root /var/www/training-platform;
    index index.html;

    # Gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;

    # Main location
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

### 3. تفعيل الموقع وSSL

```bash
# تفعيل الموقع
sudo ln -s /etc/nginx/sites-available/training-platform /etc/nginx/sites-enabled/

# فحص التكوين
sudo nginx -t

# إعادة تحميل Nginx
sudo systemctl reload nginx

# إضافة SSL
sudo certbot --nginx -d training.gov.sa -d www.training.gov.sa
```

---

## 📊 إدارة البيانات

### 1. عرض البيانات في Firebase Console

للوصول إلى البيانات:
1. اذهب إلى [Firebase Console](https://console.firebase.google.com/)
2. اختر مشروعك
3. اذهب إلى `Firestore Database`
4. تصفح المجموعات والوثائق

### 2. استخراج البيانات

#### استخراج تقرير المستخدمين:
```javascript
// في وحدة تحكم المتصفح
db.collection('users').get().then(snapshot => {
    const users = [];
    snapshot.forEach(doc => {
        users.push({id: doc.id, ...doc.data()});
    });
    console.table(users);
    
    // تحويل إلى CSV
    const csv = users.map(user => 
        `${user.fullName},${user.nationalId},${user.email},${user.phone}`
    ).join('\n');
    
    console.log('CSV:', csv);
});
```

#### استخراج تقرير الحضور:
```javascript
db.collection('attendance')
  .where('courseId', '==', 'course-id-here')
  .get()
  .then(snapshot => {
    const attendance = [];
    snapshot.forEach(doc => {
        attendance.push(doc.data());
    });
    console.table(attendance);
});
```

### 3. إضافة بيانات تجريبية

```javascript
// إضافة دورة تجريبية
db.collection('courses').add({
    title: 'دورة إدارة المشاريع',
    description: 'تعلم أساسيات إدارة المشاريع',
    category: 'مهارات إدارية',
    instructor: 'د. أحمد المحمد',
    duration: 30,
    hours: 40,
    startDate: new Date('2025-02-15'),
    endDate: new Date('2025-03-15'),
    capacity: 25,
    enrolled: 0,
    status: 'active'
});
```

### 4. نسخ احتياطية

```bash
# نسخ احتياطية يدوية
firebase firestore:export gs://your-bucket-name/backups/$(date +%Y%m%d)

# استعادة من نسخة احتياطية
firebase firestore:import gs://your-bucket-name/backups/20250120
```

---

## 🔧 الصيانة والتحديث

### 1. تحديث Firebase SDK

```bash
# تحديث Firebase CLI
npm install -g firebase-tools@latest

# تحديث SDK في المشروع
# محدث في ملفات HTML script tags
```

### 2. مراقبة الأداء

في Firebase Console:
1. `Performance Monitoring` - لمراقبة أداء التطبيق
2. `Analytics` - لتتبع استخدام المنصة
3. `Crashlytics` - لتتبع الأخطاء

### 3. تحديث المحتوى

```bash
# تحديث سريع للملفات الثابتة
firebase deploy --only hosting

# تحديث قواعد قاعدة البيانات
firebase deploy --only firestore:rules
```

---

## 🐛 استكشاف الأخطاء

### 1. مشاكل شائعة

#### خطأ: "Permission denied"
```javascript
// تأكد من قواعد Firestore
// تحقق من تسجيل دخول المستخدم
auth.onAuthStateChanged(user => {
    if (user) {
        console.log('User logged in:', user.uid);
    } else {
        console.log('User not logged in');
    }
});
```

#### خطأ: "Firebase not initialized"
```javascript
// تأكد من تحميل Firebase قبل استخدامه
if (typeof firebase === 'undefined') {
    console.error('Firebase not loaded');
}
```

#### خطأ في QR Scanner
```javascript
// تحقق من أذونات الكاميرا
navigator.mediaDevices.getUserMedia({video: true})
    .then(stream => {
        console.log('Camera access granted');
        stream.getTracks().forEach(track => track.stop());
    })
    .catch(err => {
        console.error('Camera access denied:', err);
    });
```

### 2. أدوات التطوير

```javascript
// تفعيل وضع التطوير
if (window.location.hostname === 'localhost') {
    // استخدام محاكي Firebase
    firebase.firestore().useEmulator('localhost', 8080);
    firebase.auth().useEmulator('http://localhost:9099');
}
```

### 3. فحص الأداء

```javascript
// قياس وقت تحميل البيانات
console.time('loadCourses');
db.collection('courses').get().then(snapshot => {
    console.timeEnd('loadCourses');
    console.log(`Loaded ${snapshot.size} courses`);
});
```

---

## 📞 الدعم والمساعدة

### معلومات التواصل:
- **المطور**: شيخة بندر الشمري
- **البريد الإلكتروني**: [البريد الإلكتروني]
- **الهاتف**: [رقم الهاتف]

### الموارد المفيدة:
- [Firebase Documentation](https://firebase.google.com/docs)
- [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/get-started)
- [Firebase Hosting](https://firebase.google.com/docs/hosting)

---

## 📝 رخصة الاستخدام

هذا المشروع مطور خصيصاً للمؤسسة العامة للتدريب المهني والتقني - فرع حائل.
جميع الحقوق محفوظة © 2025

---

**ملاحظة مهمة**: تأكد من تحديث مفاتيح Firebase وإعدادات الأمان قبل النشر النهائي للمنصة.