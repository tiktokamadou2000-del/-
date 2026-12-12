# بوابة مساهمات ثاني الثانوي · شباب الهمة

تطبيق ويب تقدمي (PWA) مخصص للطلاب لمتابعة المساهمات الأسبوعية لصندوق الفصل الدراسي، مرتبط مباشرة بقاعدة بيانات Firestore الخاصة بتطبيق الأندرويد.

## خطوات الرفع والتشغيل على GitHub Pages

1. أنشئ مستودعاً (Repository) جديداً على GitHub.
2. فك ضغط الملف وارفع جميع الملفات (بما فيها مجلد `.github/workflows`) إلى فرع `main` في المستودع.
3. من إعدادات المستودع في GitHub:
   - افتح **Settings** ← **Pages**.
   - تحت **Build and deployment / Source** اختر **GitHub Actions**.
   - سيتم بناء الموقع ونشره تلقائياً خلال دقيقة على رابط مثل:
     `https://<username>.github.io/<repo-name>/`
4. **خطوة مهمة لتسجيل الدخول بحساب Google:**
   - افتح **Firebase Console** ← **Authentication** ← **Settings** ← **Authorized domains**.
   - أضف نطاق GitHub Pages الخاص بك:
     `<username>.github.io`

## التشغيل محلياً

```bash
npm install --legacy-peer-deps
npm run dev
```
