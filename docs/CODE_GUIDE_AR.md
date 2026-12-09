# دليل الكود — Tech Hub Club

> الدليل ده بيشرح المشروع بالتفصيل بناءً على قراءة الكود الفعلي. أي معلومة هنا اتأكدت من الملفات نفسها، ولو فيه حاجة مش موجودة في الكود بتتذكر صراحةً.

---

## 1. نظرة عامة على المشروع

Tech Hub Club موقع ثابت (Static Site) بالكامل: HTML + CSS + JavaScript من غير فريمورك ولا خطوة بناء (Build). الواجهة الخلفية كلها Firebase:

| الجزء | التقنية |
|---|---|
| الصفحات | HTML5 ثابتة في الجذر |
| التنسيق | CSS عادي (`css/style.css` + `css/pro-effects.css`) |
| المنطق | JavaScript عادي وموديولات ES (`type="module"`) |
| المصادقة | Firebase Authentication (Firebase JS SDK v10.12.2 من CDN) |
| قاعدة البيانات | Cloud Firestore |
| الخطوط | Google Fonts: Readex Pro و Plus Jakarta Sans |

> ملحوظة: الـ SDK بيتحمّل من `https://www.gstatic.com/firebasejs/10.12.2/...` في كل ملف، يعني مفيش `npm install` ولا `package.json`.

---

## 2. هيكل المشروع

### 2.1 الجذر (Root)

| الملف / المجلد | الغرض |
|---|---|
| `index.html` | الصفحة الرئيسية |
| `events.html` | قائمة الفعاليات مع البحث والفلاتر |
| `event-details.html` | تفاصيل فعالية واحدة (بيقرأ `?id=`) |
| `register-event.html` | نموذج تسجيل طالب في فعالية (بيقرأ `?id=`) |
| `members.html` | عرض بطاقات الأعضاء |
| `about.html` | صفحة "عن النادي" (فيها Timeline) |
| `contact.html` | نموذج التواصل |
| `login.html` | تسجيل الدخول |
| `register.html` | إنشاء حساب |
| `profile.html` | بروفايل الطالب وتسجيلاته |
| `dashboard.html` | لوحة تحكم الأدمن / المنظم |
| `add-event.html` | صفحة إضافة فعالية (للأدمن والمنظم) |
| `firestore.rules` | قواعد أمان Firestore (لازم تتنشر يدويًا في Firebase Console) |
| `dashboard.js` | نسخة قديمة/منسوخة من `js/dashboard.js` — **مش مستخدمة** من أي صفحة (انظر قسم المخاطر) |
| `check-techhub.ps1` | سكريبت PowerShell بيفحص إعدادات المشروع قبل التجربة (بيتأكد إن config مش placeholder، وإن مفيش سكريبت مكرر، ومش بيطبع المفاتيح) |
| `README-INSTALL.md` | تعليمات التركيب القديمة (PowerShell + خطوات Firebase) |
| `README-THEMES.md` | ملاحظات عن استوديو السمات (25 سمة) |
| `firebase-debug.log` | لوج تشخيصي لأوامر Firebase CLI (مش جزء من الموقع) |
| `hero-gate-clean.jpg`, `hero-students.webp` | صور هيرو في الجذر (الموقع بيستخدم النسخ اللي في `assets/`) |
| `tech-hub-*.zip` | أرشيفات حزم قديمة (مش جزء من التشغيل) |
| `.gitignore` | بيستبعد `final/` و `pack/` و `pack2/` و `pack3/` وكل ملفات `*.zip` |
| `.vscode/launch.json` | إعداد تشغيل Chrome على `http://localhost:8080` |
| `.kilo/` | إعدادات أدوات Kilo (MCP لـ Firebase، وworktrees) — مش جزء من الموقع |

### 2.2 مجلد `assets/`

| الملف | الاستخدام |
|---|---|
| `club-logo.png` | الشعار (الهيدر والفوتر والسبلاش) |
| `hero.png`, `hero.webp` | صور هيرو إضافية (غير مستخدمة في الصفحات الحالية بشكل مباشر) |
| `hero-gate.jpg` | سلايد الهيرو الأول (`slide-a`) |
| `hero-admin.jpg` | سلايد الهيرو الثالث (`slide-c`) |
| `hero-students.webp` | سلايد الهيرو الثاني (`slide-b`) |

### 2.3 مجلد `css/`

| الملف | الاستخدام |
|---|---|
| `style.css` | التصميم الأساسي كله: المتغيرات، الهيدر، الأزرار، البطاقات، النماذج، الثيمات، الـ Media Queries، والـ Bottom Nav (حوالي 2663 سطر) |
| `pro-effects.css` | تأثيرات الواجهة الاحترافية (Spotlight، Ripple، Cursor، Marquee، Timeline، Command Palette) — حوالي 288 سطر |

### 2.4 مجلد `js/`

| الملف | الاستخدام | يُحمّل في |
|---|---|---|
| `firebase-config.js` | تهيئة Firebase + تصدير `db` و `auth` و `ADMIN_EMAILS` | كل الموديولات اللي بتستخدم Firebase |
| `firebase-config.example.js` | نموذج لملف الإعداد بقيم placeholder | لا يُحمّل (مرجع فقط) |
| `main.js` | إعدادات عامة (الثيم، قائمة الموبايل، Reveal، Bottom Nav، Theme Studio، Toast، Celebration، Splash، Spotlight، Tilt، Counters) | كل الصفحات تقريبًا (classic script) |
| `pro-effects.js` | تأثيرات إضافية (Glow، Glare، Magnetic، Ripple، Cursor، Scrollspy، Marquee، Timeline، Command Palette) | `index.html` و `about.html` فقط |
| `nav-auth.js` | حالة تسجيل الدخول في الهيدر + حماية الصفحات + كارت المستخدم | كل الصفحات (module) |
| `auth.js` | منطق صفحة `login.html` | `login.html` |
| `register.js` | منطق صفحة `register.html` | `register.html` |
| `home.js` | تحميل الفعاليات والأخبار للصفحة الرئيسية + بحث الهيرو | `index.html` |
| `events.js` | قائمة الفعاليات + التفاصيل | `events.html` و `event-details.html` |
| `register-event.js` | تسجيل الطالب في فعالية مع Transaction | `register-event.html` |
| `members.js` | عرض الأعضاء من `members_public` | `members.html` |
| `contact.js` | إرسال رسالة التواصل إلى `messages` | `contact.html` |
| `profile.js` | بيانات البروفايل + تسجيلات الطالب + تعديل الاسم والتخصص والتليفون + تفعيل البصمة | `profile.html` |
| `profile-edit.js` | رفع الصورة الشخصية + تغيير الإيميل | `profile.html` |
| `dashboard.js` | لوحة الأدمن/المنظم (جداول، إحصائيات، حذف، تغيير الأدوار، نشر فعاليات وأخبار) | `dashboard.html` |
| `add-event.js` | نشر فعالية من صفحة مستقلة | `add-event.html` |

> ملحوظة: ملف `js/firebase-config.js` بيحتوي على قيم Firebase حقيقية (apiKey, projectId...). ده طبيعي في تطبيقات الـ Web لأن هذه القيم عامة، لكن الحماية الحقيقية تعتمد على `firestore.rules`.

### 2.5 مجلدات أخرى

| المجلد | الاستخدام |
|---|---|
| `docs/` | المجلد ده — فيه دليل الكود |
| `final/`, `pack/`, `pack2/`, `pack3/` | نسخ وحزم قديمة وتجريبية، مستبعدة من Git بـ `.gitignore` |
| `.kilo/` | ملفات إعداد أدوات Kilo والـ worktrees |

---

## 3. الصفحات (HTML Pages)

كل الصفحات بتشترك في:
- `<html lang="ar" dir="rtl">` — الاتجاه من اليمين.
- سكريبت inline في `<head>` بيطبّق `data-theme` و `data-accent` قبل أول رسم (لمنع الوميض).
- الهيدر (`.site-header`) فيه: الشعار، زرار القائمة للموبايل (`#navToggle`)، `nav.main-nav`، و`.header-actions` (فيها `#themeToggle` و `#navLogin`).
- الفوتر (`.site-footer`) بروابط سريعة.
- سكريبتات في آخر `<body>`: `main.js` (classic)، ثم موديول `nav-auth.js`، ثم موديول الصفحة.

### 3.1 جدول الصفحات

| الصفحة | الغرض | الموديولات | الأقسام الرئيسية |
|---|---|---|---|
| `index.html` | الرئيسية | `main.js`, `nav-auth.js`, `home.js`, `pro-effects.js` | هيرو بسلايدات، شريط مميزات (`.trust-strip`)، شريط Marquee، فعاليات مميزة (`#home-events-grid`)، أخبار (`#news` / `#home-news-grid`)، CTA |
| `events.html` | قائمة الفعاليات | `main.js`, `nav-auth.js`, `events.js` | `.page-hero` فيه حقل البحث `#search` وفلاتر `#filters`، ثم `#featured` و `#events-grid` و `#empty-state` |
| `event-details.html` | تفاصيل فعالية | `main.js`, `nav-auth.js`, `events.js` | `#event-details` بيتملى بالجافاسكريبت، ورابط للتسجيل |
| `register-event.html` | تسجيل في فعالية | `main.js`, `nav-auth.js`, `register-event.js` | `#event-title` و `#event-meta` و `#event-seats`، ونموذج `#register-form` (اسم، موبايل، ملاحظات)، وبوكس نجاح `#success-box` |
| `members.html` | الأعضاء | `main.js`, `nav-auth.js`, `members.js` | `#members-grid` وقالب `<template id="member-card-template">` |
| `about.html` | عن النادي | `main.js`, `nav-auth.js`, `pro-effects.js` | هيرو، "إحنا مين"، 3 كروت، Timeline (`.pro-timeline`)، CTA |
| `contact.html` | تواصل معنا | `main.js`, `nav-auth.js`, `contact.js` | نموذج `#contact-form` مع رسائل خطأ لكل حقل |
| `login.html` | تسجيل الدخول | `main.js`, `auth.js` (بدون `nav-auth.js`) | `.auth-split`: لوحة جانبية + نموذج `#loginForm` + أزرار Google و Apple و البصمة |
| `register.html` | إنشاء حساب | `main.js`, `register.js` (بدون `nav-auth.js`) | نموذج `#registerForm` (اسم، إيميل/تليفون، تخصص، كلمة السر، نوع الحساب، خيار البصمة) |
| `profile.html` | البروفايل | `main.js`, `nav-auth.js`, `profile.js`, `profile-edit.js` | `.profile-hero`، إحصائيات `.stats-grid`، نموذج `#editForm`، قسم البصمة، قائمة `#registrations-list` |
| `dashboard.html` | لوحة التحكم | `main.js`, `nav-auth.js`, `dashboard.js` | إحصائيات، نماذج إضافة فعالية/خبر، 5 تبويبات (فعاليات، أخبار، تسجيلات، أعضاء، رسائل) |
| `add-event.html` | إضافة فعالية | `main.js`, `nav-auth.js`, `add-event.js` | نموذج `#add-event-form` كامل |

> `login.html` و `register.html` مش بيحملوا `nav-auth.js`، فالهيدر فيهم مش بيتحدّث حسب حالة المستخدم. ده تصميم مقصود تقريبًا، لأن `auth.js` بيتعامل مع المستخدم المسجل بالفعل (بيحوله للرئيسية).

---

## 4. وحدات الجافاسكريبت بالتفصيل

### 4.1 `js/firebase-config.js`

- بيعمل `initializeApp(firebaseConfig)`.
- بيصدّر:
  - `db` = `getFirestore(app)`
  - `auth` = `getAuth(app)`
  - `ADMIN_EMAILS` = `["derwesh655@gmail.com"]`
- `ADMIN_EMAILS` بتتستخدم في الكود كمصدر أدمن ثابت بجانب مجموعة `admins` في Firestore.

### 4.2 `js/main.js` (Classic script، IIFE متعددة)

ملف واحد بيحتوي على 4 IIFEs مستقلة:

**IIFE 1 — الثيم وقائمة الموبايل وReveal:**
- بيقرأ `localStorage.thc_theme`، ولو مفيش قيمة بيشوف `prefers-color-scheme`.
- `paintIcon()`: بيبدّل أيقونة `#themeToggle` بين القمر والشمس.
- زرار `#themeToggle` بيقلب بين `dark` و `light` ويحفظ في `thc_theme`.
- `#navToggle` بيضيف/يشيل class `open` على `.main-nav`.
- `IntersectionObserver` على `.reveal` بيضيف `is-visible` (threshold 0.1)، ولو المتصفح مش بيدعمه بيظهر العناصر كلها.

**IIFE 2 — Bottom Nav:**
- بيبني `<nav class="bottom-nav">` بخمس روابط: الرئيسية، الفعاليات، الأخبار، الأعضاء، تواصل.
- بيحدد الرابط النشط بمقارنة اسم الصفحة الحالية.
- بيتعمل مرة واحدة فقط (لو موجود بيخرج).

**IIFE 3 — Theme Studio (استوديو السمات):**
- مصفوفة `themes` فيها 24 سمة (id, name, preview gradient, defaultMode).
- مصفوفة `patternColors` فيها 11 لون للنمط.
- `applyPatternColor(themeId, colorVal)`: بيعدّل المتغيرين `--teal` و `--yellow` على `:root` ويضيف `data-pattern`.
- `applyTheme(themeId, switchMode)`:
  - السمة `teal` بتشيل `data-accent` و`thc_accent`.
  - باقي السمات بتحط `data-accent=<id>` وتحفظ `thc_accent`.
  - لو `switchMode` = true وفيه `defaultMode`، بيغيّر الوضع الليلي/النهاري.
  - بيرجع `found.id`.
- بيبني زرار `.accent-btn` وقائمة `.accent-menu` وبيحطها أول `.header-actions`.
- الضغط على بطاقة سمة بيستدعي `applyTheme` ويعرض Toast.
- الضغط على نقطة لون نمط بيحفظ `thc_pattern_<themeId>` ويطبّق اللون.
- لو فيه عنصر `#profileThemeName` بيتحدث.

**IIFE 4 — Micro-interactions:**
- `updateScrollBar()`: شريط تقدم أعلى الصفحة `.thc-scroll-bar`.
- `window.thcToast(msg)`: بيعرض `.thc-toast` لمدة 2400ms.
- `window.thcCelebrate(title, subtitle, redirectUrl)`: Overlay بعلامة صح متحركة. لو فيه `redirectUrl` بيحوّل بعد 1350ms، وإلا بيقفل بعد 1700ms.
- Spotlight + 3D Tilt (بس لو `pointer: fine`).
- Staggered reveal لعناصر `.strip-card, .event-card, .member-card, .stat-card, .section-head` بإضافة `.thc-anim` و `.thc-in`.
- عدّاد `.stat-num` بيعد من 0 للرقم (900ms، easing cubic).
- على الموبايل (`pointer: coarse`) بيضيف `thc-mobile-focus` للكارت اللي في نص الشاشة.
- في `profile.html` بيضيف كارت "مظهرك المفضل" (`#profileThemeCard`) بعد كارت `#enableBioBtn`.
- **Splash Screen** (انظر قسم الأنيميشن).

### 4.3 `js/pro-effects.js` (IIFE واحدة)

بيشتغل في `index.html` و `about.html` بس. فيه 9 ميزات مرقمة في التعليقات (الترقيم 1-6 و 8-11، والرقم 7 مش موجود):

| الميزة | الوصف |
|---|---|
| 1 + 2. Card Glow | بيضيف `.pro-glow` للكروت، وبيحدّث `--mx` و `--my` حسب مؤشر الماوس |
| 3. Hero Glare | `span.pro-glare` داخل `.hero-media-frame` (للأجهزة `pointer: fine` بس) |
| 4. Magnetic Buttons | الأزرار `.btn-primary, .btn-yellow, .btn-teal` بتتحرك مع الماوس (لو مش reduced) |
| 5. Ripple | عند `pointerdown` بيتعمل `span.pro-ripple` ويتشال بعد 650ms |
| 6. Custom Cursor | نقطة + حلقة بتتبع الماوس مع lerp (0.2) — بس على `pointer: fine` ومش reduced |
| 8. Header Shrink + Scrollspy | `.site-header.is-scrolled` بعد 40px، وروابط `#news` بتتعلم `nav-active` حسب موقع السكشن |
| 9. Marquee | `[data-pro-marquee]` بيتحول لـ `.pro-marquee-track` مكرر مرتين للحركة المستمرة |
| 10. Timeline | `.pro-timeline` مع خط تقدم بيتحسب من السكرول، و`.pro-step` بيتعلم `is-in` عند الظهور |
| 11. Command Palette | `Ctrl+K` (أو `Cmd+K`) يفتح بحث سريع بين 9 صفحات، بالأسهم و Enter و Esc |

**Command Palette بالتفصيل:**
- مصفوفة `PAGES` فيها `{t, u, d}` لكل صفحة.
- `render()`: بيفلتر حسب `title + description`.
- `setActive(n)`: بيتنقل بين النتائج بالأسهم.
- Enter بيحوّل `location.href` للعنصر المختار.
- بيضيف زرار `.pro-search-btn` في أول `.header-actions`.

### 4.4 `js/nav-auth.js` (module)

**الحماية:** المصفوفة `protectedPages = ["profile.html", "register-event.html", "dashboard.html", "add-event.html"]`. لو المستخدم مش مسجل وهو في صفحة من دول بيتحوّل لـ `login.html`.

**Listener الأول (`onAuthStateChanged`):**
1. لو مش مسجل وفي صفحة محمية → redirect.
2. بيدوّر على `#navLogin` (أو أي `a[href="login.html"]`).
3. لو مسجل:
   - لو إيميله مش متفعّل ومسجل بـ password (ومش إيميل تليفون داخلي) → `showVerifyBanner(user)`.
   - بيحدد `isAdmin` (من `ADMIN_EMAILS` أو مستند `admins/{uid}`).
   - لو مش أدمن، بيشوف `members_public/{uid}` ولو `role === "منظم"` يبقى `isOrganizer`.
   - بيبني `buildUserMenu(user, isAdmin, isOrganizer)` ويستبدل زرار الدخول بيه.
4. لو مش مسجل: بيرجّع زرار "تسجيل الدخول".

**`buildUserMenu(user, isAdmin, isOrganizer)`:**
- بيعرض أفاتار (أول حرف من الاسم) والاسم والقائمة.
- القائمة فيها: لوحتي الخاصة (`profile.html`)، ولوحة الأدمن أو المنظم (`dashboard.html`) حسب الدور، الفعاليات، تسجيل الخروج.
- الضغط خارج القائمة بيقفلها.

**`showVerifyBanner(user)`:** شريط أصفر فوق الصفحة لو الإيميل مش متفعّل، فيه زرار "ابعت الرابط تاني" (`sendEmailVerification`).

**Listener التاني (`onAuthStateChanged`):**
- بيحسب `role` (أدمن / منظم / عضو).
- بيحفظ `localStorage.thc_user_card` = `{name, email, role}`.
- بيطلق CustomEvent `thc:user` بالـ detail.
- بيسمع `thc:logout` عشان يعمل `signOut` ويحوّل للرئيسية.

> ملحوظة: `thc:user` و `thc_user_card` بيتبعتوا ومحفوظين، لكن مفيش ملف في المشروع بيسمع `thc:user` (تم التحقق بالبحث). يعني ده Hook جاهز للاستخدام المستقبلي.

### 4.5 `js/auth.js` (صفحة `login.html`)

| الدالة / الجزء | الوصف |
|---|---|
| `normalizePhone(value)` | يشيل أي غير أرقام، ولو بدأ بـ `0` يحوّله لـ `20…`، ولو بدأ بـ `20` يسيبه كده |
| `toLoginEmail(identifier)` | لو فيه `@` يرجّع الإيميل lowercase، وإلا يحوّل الموبايل لـ `<digits>@phone.techhubclub.local` |
| `friendlyError(err)` | بيترجم أكواد Firebase لعربي (invalid-credential، too-many-requests، network، popup-closed، unauthorized-domain) |
| `applyPersistence()` | `browserLocalPersistence` لو "فاكرني" مفعّل، وإلا `browserSessionPersistence` |
| `ensureStudentDocs(user)` | لو مفيش `users/{uid}` ينشئه، ولو مفيش `members_public/{uid}` ينشئه (دور "عضو") |
| `onAuthStateChanged` (في الصفحة) | لو المستخدم مسجل بالفعل وفي `login.html` بيعرض رسالة ويحوّل للرئيسية بعد 600ms |
| Submit لـ `#loginForm` | بيسجّل بـ `signInWithEmailAndPassword`، وبيحفظ `thc_user` لو "فاكرني"، وبيعرض `thcCelebrate` ويحوّل |
| `getRedirectResult` | بيكمّل تسجيل Google بعد الرجوع من الـ redirect |
| `#btnGoogle` | `signInWithPopup`، ولو الـ popup اتمنع بيعمل `signInWithRedirect` |
| `#btnApple` | رسالة فقط: "جاهز للتفعيل وبيحتاج حساب مطور Apple" (مش متفعّل فعليًا) |
| `#forgotPass` | `sendPasswordResetEmail` (لازم يكون فيه إيميل في الحقل) |
| `base64urlToBytes(text)` | تحويل base64url لـ Uint8Array |
| `biometricUnlock()` | لو فيه `thc_passkey_id` بيعمل `navigator.credentials.get` (WebAuthn). ولو مفيش بيعمل `create` ويحفظ الـ ID |
| `#btnFingerprint` / `#btnFace` | بيستدعوا `biometricUnlock()` |

> ملحوظة مهمة: `biometricUnlock` بتتحقق من البصمة على الجهاز بس، ومش بتسجّل دخول Firebase فعليًا. المستخدم لازم يكون مسجل دخول أصلًا (`auth.currentUser`) قبل ما يشتغل ده.

### 4.6 `js/register.js` (صفحة `register.html`)

| الدالة | الوصف |
|---|---|
| `field(id)` | بيرجّع `value.trim()` لأي حقل |
| `normalizePhone(value)` | نفس منطق auth.js |
| `friendlyError(err)` | بيترجم `email-already-in-use`, `weak-password`, `invalid-email`… |
| `saveStudentDocs(user, {name, email, phone, track})` | بيكتب `users/{uid}` بحقول: name, email, phone, track, role="عضو", requestedRole (منظم لو الاختيار كذلك)، createdAt. وبعدها `members_public/{uid}` بحقول: name, role="عضو", track, createdAt |
| `enablePasskey(user)` | `navigator.credentials.create` مع `rp.id = location.hostname`، وبيحفظ `thc_passkey_id` |
| `finish(user)` | لو مختار البصمة يفعّلها، وبعدين `thcCelebrate` ويحوّل للرئيسية |

**تدفق submit:**
1. التحقق من: الاسم (3+)، الإيميل أو الموبايل، إيميل صحيح، موبايل مصري (`01` + 9 أرقام)، التخصص، كلمة السر (6+)، تطابق كلمة السر.
2. لو الإيميل مش مكتوب، بيستخدم `phone@phone.techhubclub.local` كـ Login Email.
3. `createUserWithEmailAndPassword` → `sendEmailVerification` (اختياري، الخطأ مش بيوقف) → `updateProfile(displayName)` → `saveStudentDocs`.
4. `finish()`.

**Google:** نفس الفكرة، والـ `track` بيتأخذ من الفورم.

> ملحوظة: حقل `accountType` (عضو/منظم) بيتسجل في `requestedRole` بس، ومش بيغيّر `role`. الترقية لمنظم بتتعمل من الأدمن في الداشبورد.

### 4.7 `js/nav-auth.js` — ملخص الأدوار

انظر قسم 4.4.

### 4.8 `js/home.js` (module، صفحة `index.html`)

| الدالة / الجزء | الوصف |
|---|---|
| `el(tag, cls, text)` | Helper لإنشاء عنصر |
| `toDate(v)` | يحوّل Timestamp أو string لـ Date |
| `formatDate(v)` | تنسيق `ar-EG` (يوم، شهر، سنة) |
| submit لـ `#heroSearchForm` | بيحوّل لـ `events.html?q=...` |
| `loadHomeEvents()` | `getDocs(collection(db,"events"))`، بيرتّب (المميز أولًا، ثم حسب التاريخ)، بيعرض أول 3 كروت. بيحدّث `#heroEventsCount` |
| `loadHomeNews()` | `query(news, orderBy("date","desc"), limit(3))`، بيعرض 3 أخبار |

**الكارت:** لو `featured` → زرار أصفر "سجل دلوقتي"، وإلا زرار تركوازي "التفاصيل". الرابط: `event-details.html?id=<id>`.

**عدد المقاعد:** `left = seats - seatsTaken`، لو 0 يقول "مكتمل العدد".

### 4.9 `js/events.js` (module، صفحتين)

**بيتحدد الوضع بالعناصر الموجودة:** لو فيه `#events-grid` → `initList()`، ولو فيه `#event-details` → `initDetails()`.

| الدالة | الوصف |
|---|---|
| `imageBlock(ev, cls)` | صورة لو فيه `imageUrl`، وإلا placeholder فيه التصنيف |
| `metaLine(ev)` | يجمع التاريخ + `timeLabel` + المكان |
| `remainingSeats(ev)` | بيرجّع `{total, left}` أو `null` لو `seats` مش موجود |
| `loadEvents()` | `getDocs(events)` ويرتّب تصاعديًا حسب التاريخ |
| `featuredCard(ev)` | كارت كبير للفعالية المميزة أو الأولى |
| `eventCard(ev)` | كارت عادي |
| `render()` | بيفلتر حسب `activeCat` و `#search` (في title, location, category)، ويعرض أول فعالية (أو المميزة) كـ featured والباقي في الشبكة |
| `initList()` | بيقرأ `?q=` و `?cat=`، بيربط الأحداث، وبيحمّل البيانات ويعمل render |
| `initDetails()` | بيقرأ `?id=`، `getDoc(events/{id})`، يعرض التفاصيل، وزرار "سجل في الفعالية" يروح لـ `register-event.html?id=` |

### 4.10 `js/register-event.js` (module)

| الدالة / الجزء | الوصف |
|---|---|
| `showMessage(text, type)` / `hideMessage()` | رسائل الحالة في `#message` |
| `fieldError(id, text)` | رسالة خطأ تحت الحقل |
| `normalizePhone(value)` | لو 12 رقم يبدأ بـ `20` يحوّله لـ `0…` |
| `loadEvent()` | يجيب الفعالية من `events/{eventId}`، يملأ العنوان والتاريخ والمكان، ويعطّل الزرار لو المقاعد خلصت أو الفعالية مش موجودة |
| `onAuthStateChanged` | لو الإيميل مش متفعّل يعطّل الزرار، ولو مش مسجل يطلب تسجيل الدخول، ويملأ الاسم من `displayName` |
| Submit | 1) تحقق من الاسم (3+) والموبايل (`01` + 9 أرقام). 2) يتحقق من التسجيل المكرر بـ `where uid + where eventId`. 3) `runTransaction` يتحقق من المقاعد، ويزوّد `seatsTaken` بـ 1، ويكتب مستند في `registrations`. 4) `thcCelebrate` |

**الحقول اللي بتتكتب في `registrations`:** `uid, eventId, eventTitle, eventDate, eventLocation, name, phone, notes, email, createdAt`.

### 4.11 `js/members.js` (module)

- `getDocs(collection(db, "members_public"))` ثم ترتيب بالاسم عربي (`localeCompare` بـ `"ar"`).
- بيستخدم `<template id="member-card-template">` ويملأ `.avatar` (صورة `photo` لو موجودة، أو أول حرف)، `.member-name`، `.member-role`، `.member-track`.
- لو فشل التحميل بيعرض رسالة خطأ.

### 4.12 `js/contact.js` (module)

- التحقق: الاسم 3+، إيميل بـ regex، الرسالة 10+.
- بيعرض الخطأ تحت كل حقل من `[data-for]`.
- بيكتب في `messages`: `name, email (lowercase), subject, message, read: false, createdAt: serverTimestamp()`.
- بيعمل `form.reset()` ويعرض `#form-success`.

### 4.13 `js/profile.js` (module، صفحة البروفايل)

| الدالة | الوصف |
|---|---|
| `showMessage(text, type)` | رسالة عامة `#message` |
| `paintBioState()` | بيعرض حالة البصمة (مفعّلة، أو الجهاز مش بيدعمها ويخفي الزرار) |
| `ensurePublicCard(uid, name, track)` | يحدّث `members_public/{uid}` (merge) أو ينشئه لو مش موجود |
| `loadRegistrations(uid)` | `query(registrations, where("uid","==",uid))`، يرتّب من الأحدث، ويعرض كل تسجيل. لو الفعالية اتحذفت يعرض "الفعالية اتحذفت" ويخفي الرابط |

**`onAuthStateChanged`:**
1. يجيب `users/{uid}` ويعرض الاسم والإيميل والتخصص والأفاتار.
2. يحدد الدور: أدمن (من `ADMIN_EMAILS` أو `admins`)، ومنظم (من `members_public.role`)، وإلا عضو.
3. يظهر/يخفي `#adminLink` و `#navAdmin` للأدمن والمنظم.
4. يعرض عدد التسجيلات `#statMyRegs` ودور المستخدم `#statRole`.

**Submit لـ `#editForm`:** يتحقق من الاسم (3+) والتليفون، ويحدّث `users/{uid}` (name, track, phone) و `updateProfile` و `ensurePublicCard`.

**`#enableBioBtn`:** بيعمل `navigator.credentials.create` ويحفظ `thc_passkey_id`.

**`#logout-btn`:** `signOut` وتحويل للرئيسية.

### 4.14 `js/profile-edit.js` (module، صفحة البروفايل)

- `buildUI()`: بيضيف فوق `#editForm` حقول: `#photoInput` (رفع صورة)، `#edit-email` وزرار `#changeEmailBtn`.
- `resizePhoto(file)`: يقص الصورة لمربع 256×256 ويحوّلها JPEG (جودة 0.82) وترجع Data URL.
- الصورة بتتحفظ في `users/{uid}.photo` و `members_public/{uid}.photo` كـ **Base64 داخل Firestore**.
- `changeEmailBtn`: `verifyBeforeUpdateEmail(me, email)`، ومش متاح لحسابات الموبايل ولا Google.

> ملحوظة: حفظ الصورة كـ Data URL داخل المستند بيقرب من حد 1MB في Firestore (الصورة 256×256 غالبًا صغيرة، لكن ده يستاهل الانتباه).

### 4.15 `js/dashboard.js` (module، صفحة الداشبورد)

**الصلاحيات:**
- `myRole = "admin"` لو الإيميل في `ADMIN_EMAILS` أو فيه `admins/{uid}`.
- `myRole = "organizer"` لو `members_public.role === "منظم"`.
- غير كده `#dashDenied` يظهر ومحتوى اللوحة يتخفى.

**`loadDashboard()`:** بيجيب في وقت واحد (`Promise.all`): events (مرتبة بالتاريخ)، registrations (مرتبة بـ createdAt desc)، members_public، news، messages (للأدمن بس).

- **الفعاليات:** جدول فيه العنوان والتصنيف والتاريخ و`seatsTaken/seats` وزرار حذف. المنظم يشوف فعالياته بس (`createdBy === myUid`).
- **الأخبار:** قائمة مع حذف (الأدمن بس).
- **التسجيلات:** قائمة مع الاسم والفعالية والموبايل وحذف. المنظم يشوف تسجيلات فعالياته بس.
- **الأعضاء:** قائمة مع `select` (عضو/منظم) وزرار "حفظ الدور" اللي بيحدّث `members_public.role` و `users.role` و `users.requestedRole`. وبيعرض شارة "طلب منظم" لو `users.requestedRole === "منظم"`. وزرار حذف البطاقة.
- **الرسائل:** قائمة رسائل التواصل مع حذف.

**الإحصائيات:** `statEvents`, `statRegistrations`, `statMembers`, `statMessages`.

**دوال داخلية:**
- `escapeHtml(text)`: هروب للـ HTML قبل الحقن في `innerHTML`.
- `wireDelete(container, collectionName, label)`: بيربط زراير `[data-del]` بحذف مستند مع `confirm`.
- `toggleWrap(id, show)`.

**إضافة فعالية (`#dash-event-form`):** بيكتب في `events` بالحقول: `title, category, date (Timestamp), timeLabel, location, seats, seatsTaken: 0, color, imageUrl, description, featured, createdBy, createdAt`.

**إضافة خبر (`#dash-news-form`):** بيكتب في `news`: `title, date, summary, body, createdAt`.

**ملاحظة:** المنظم مش بيقدر يضيف خبر (الزرار مخفي + الـ submit مش متحمي من JS، والحماية الحقيقية في القواعد).

### 4.16 `js/add-event.js` (module)

نسخة مستقلة من إضافة الفعالية:
- بيتحقق من الصلاحية (أدمن أو منظم).
- بيقرأ الحقول من `FormData` باسم `name` (title, description, category, location, seats, imageUrl, featured, date).
- بيكتب نفس حقول `events`، والتاريخ من `datetime-local`.

> ملحوظة: `dashboard.js` و `add-event.js` بيعملوا نفس الوظيفة (نشر فعالية) بكودين مختلفين. ده تكرار.

### 4.17 ملفات قديمة / خارج الاستخدام

- `dashboard.js` في الجذر: حجمه 13963 بايت، ومحتواه مختلف عن `js/dashboard.js` (حجمه 14162 بايت)، ومش مستخدم من أي صفحة. الصفحة `dashboard.html` بتستدعي `js/dashboard.js`.
- `js/profile.js` و `js/profile-edit.js`: كلاهما بيشتغل على نفس الصفحة.

---

## 5. Firebase

### 5.1 الإعداد

| البند | القيمة (من الكود) |
|---|---|
| Project ID | `tech-hub-club` |
| Auth Domain | `tech-hub-club.firebaseapp.com` |
| Storage Bucket | `tech-hub-club.firebasestorage.app` |
| SDK | `firebase-app`, `firebase-auth`, `firebase-firestore` — الإصدار `10.12.2` من CDN |
| ملف الإعداد | `js/firebase-config.js` (فيه القيم الحقيقية) |
| ملف المثال | `js/firebase-config.example.js` (قيم placeholder) |

> ملحوظة: `firebase-config.js` بيستخدم `ADMIN_EMAILS` كمصدر ثابت للأدمن.

### 5.2 Firebase Authentication

| طريقة الدخول | المكان في الكود |
|---|---|
| Email / Password | `auth.js` و `register.js` |
| رقم التليفون (كـ Email داخلي) | `<digits>@phone.techhubclub.local` في `auth.js` و `register.js` |
| Google (Popup + Redirect fallback) | `auth.js` و `register.js` |
| Apple | زرار موجود، لكن بيعرض رسالة فقط ومش متفعّل |
| Passkey / البصمة (WebAuthn) | محلي بـ `navigator.credentials` وبيحفظ `thc_passkey_id` في `localStorage` |
| Password Reset | `sendPasswordResetEmail` في `auth.js` |
| Email Verification | `sendEmailVerification` في `register.js` و `nav-auth.js` |
| تغيير الإيميل | `verifyBeforeUpdateEmail` في `profile-edit.js` |

### 5.3 Cloud Firestore — المجموعات

#### `events`
| الحقل | النوع | المصدر |
|---|---|---|
| `title` | string | dashboard.js, add-event.js |
| `category` | string (ورش عمل / مسابقات / لقاءات / تدريب) | dashboard.js, add-event.js |
| `date` | Timestamp | dashboard.js, add-event.js |
| `timeLabel` | string | dashboard.js (اختياري) |
| `location` | string | dashboard.js, add-event.js |
| `seats` | number | dashboard.js, add-event.js |
| `seatsTaken` | number (يبدأ 0) | dashboard.js, add-event.js, register-event.js |
| `color` | string (teal / yellow) | dashboard.js فقط |
| `imageUrl` | string | dashboard.js, add-event.js |
| `description` | string | dashboard.js, add-event.js |
| `featured` | boolean | dashboard.js, add-event.js |
| `createdBy` | string (uid) | dashboard.js, add-event.js |
| `createdAt` | serverTimestamp | dashboard.js, add-event.js |

#### `news`
| الحقل | النوع |
|---|---|
| `title` | string |
| `date` | Timestamp |
| `summary` | string |
| `body` | string |
| `createdAt` | serverTimestamp |

> ملحوظة: مفيش صفحة في الموقع بتعرض صفحة تفاصيل خبر. الصفحة الرئيسية بتعرض `summary` أو `body`.

#### `registrations`
| الحقل | النوع |
|---|---|
| `uid` | string |
| `eventId` | string |
| `eventTitle` | string |
| `eventDate` | Timestamp / null |
| `eventLocation` | string |
| `name` | string |
| `phone` | string |
| `notes` | string |
| `email` | string |
| `createdAt` | serverTimestamp |

#### `users` (خاص بكل مستخدم)
| الحقل | النوع |
|---|---|
| `name` | string |
| `email` | string |
| `phone` | string |
| `track` | string (التخصص) |
| `role` | "عضو" أو "منظم" أو "أدمن" (الأدمن بيتحدد من ADMIN_EMAILS / admins) |
| `requestedRole` | "عضو" أو "منظم" |
| `photo` | string (data URL) — من profile-edit.js |
| `createdAt` | serverTimestamp |

#### `members_public` (بطاقات عامة)
| الحقل | النوع |
|---|---|
| `name` | string |
| `role` | "عضو" أو "منظم" |
| `track` | string |
| `photo` | string (data URL) |
| `createdAt` | serverTimestamp |

#### `messages` (رسائل التواصل)
| الحقل | النوع |
|---|---|
| `name` | string (3+) |
| `email` | string (lowercase) |
| `subject` | string |
| `message` | string (5 لـ 1500 حرف في القواعد) |
| `read` | boolean (false) |
| `createdAt` | serverTimestamp |

#### `admins` (مجموعة الأدمن)
- مستند باسم `uid` للأدمن. بيتعمل **يدويًا من Console فقط** (القواعد بتمنع الكتابة).

### 5.4 قواعد Firestore (`firestore.rules`)

| المجموعة | القراءة | الكتابة |
|---|---|---|
| `events` | الكل | الإنشاء: أدمن أو منظم. التعديل: أدمن، أو منظم لفعالياته، أو طالب مسجل بيزوّد `seatsTaken` بـ 1 بس (وإيميله متفعّل أو تليفون). الحذف: أدمن أو منظم لفعالياته |
| `news` | الكل | الأدمن بس |
| `registrations` | المالك أو الأدمن | الإنشاء: الطالب لنفسه (uid = auth.uid) بشرط إيميل متفعّل أو تليفون. التعديل والحذف: المالك أو الأدمن |
| `users` | المالك أو الأدمن | الإنشاء: المالك بـ role="عضو". التعديل: المالك (role ثابت)، أو الأدمن يعدّل `role` و `requestedRole` بس |
| `members_public` | الكل | الإنشاء/التعديل: الأدمن أو المالك (role ثابت) |
| `messages` | أي حد يكتب (بشروط)، والأدمن يقرأ | الأدمن بس للقراءة والتعديل والحذف |
| `admins` | المالك (القراءة) | ممنوع الكتابة من التطبيق |

> ملحوظة: القواعد بتدعم الحساب بالإيميل المتفعّل **أو** حساب الموبايل (`@phone.techhubclub.local`).

**ملحوظة مهمة على `events` update:** القاعدة بتسمح للطالب يعمل update على `seatsTaken` بس، لكن القاعدة نفسها بتشترط `seatsTaken == old + 1`، وده بيتطابق مع الـ Transaction في `register-event.js`.

### 5.5 Composite Indexes

الكود بيستخدم استعلامات ممكن تحتاج Index في Firestore:
- `news`: `orderBy("date", "desc")` مع `limit(3)` (في home.js).
- `registrations`: `where("uid","==")` مع `where("eventId","==")` (في register-event.js) — ممكن يحتاج Index مركب.
- `registrations`: `where("uid","==")` بس (في profile.js) — بيترتب في الكود مش في الاستعلام.
- `events`: `orderBy("date", "asc")` (في dashboard.js).
- `registrations`: `orderBy("createdAt", "desc")` (في dashboard.js).
- `messages`: `orderBy("createdAt", "desc")` (في dashboard.js).

> لو ظهر خطأ `The query requires an index` في Console، اضغط على الرابط اللي بيظهر وهيتعمل الـ Index تلقائيًا.

---

## 6. تدفق المصادقة والأدوار

### 6.1 الأدوار

| الدور | مصدره | الصلاحيات |
|---|---|---|
| **زائر** | مش مسجل | يشوف الفعاليات والأخبار والأعضاء ويرسل تواصل |
| **عضو** | مسجل، `role = "عضو"` | يسجل في الفعاليات، يشوف بروفايله |
| **منظم** | `members_public.role = "منظم"` (يتعيّن من الأدمن) | ينشر فعاليات، يعدّل ويحذف فعالياته، يشوف تسجيلات فعالياته |
| **أدمن** | إيميل في `ADMIN_EMAILS` أو مستند في `admins/{uid}` | كل حاجة: فعاليات، أخبار، أعضاء، تسجيلات، رسائل |

### 6.2 مراحل التسجيل

```
register.html → register.js
  ├─ createUserWithEmailAndPassword(auth, email | phone@phone.techhubclub.local, password)
  ├─ sendEmailVerification (اختياري)
  ├─ updateProfile(displayName)
  ├─ users/{uid}             ← role="عضو", requestedRole = "عضو" أو "منظم"
  ├─ members_public/{uid}    ← role="عضو"
  ├─ (اختياري) passkey        ← localStorage.thc_passkey_id
  └─ thcCelebrate → index.html
```

### 6.3 مراحل تسجيل الدخول

```
login.html → auth.js
  ├─ signInWithEmailAndPassword(auth, email | phone@..., password)
  ├─ localStorage.thc_user (لو فاكرني)
  └─ thcCelebrate → index.html

ثم في أي صفحة فيها nav-auth.js:
  ├─ onAuthStateChanged
  ├─ لو مش مسجل وفي صفحة محمية → login.html
  ├─ getDoc(admins/uid) / getDoc(members_public/uid)
  ├─ buildUserMenu(user, isAdmin, isOrganizer)
  └─ thc:user event + localStorage.thc_user_card
```

### 6.4 الصفحات المحمية

الصفحات دي `nav-auth.js` بيحوّل المستخدم غير المسجل منها لـ `login.html`:
- `profile.html`
- `register-event.html`
- `dashboard.html`
- `add-event.html`

> ملحوظة: الحماية هنا **من جهة الواجهة فقط**. الحماية الحقيقية لبيانات Firestore في `firestore.rules`.

### 6.5 الحماية من جهة الواجهة مقابل القواعد

| الحاجة | واجهة (JS) | قواعد Firestore |
|---|---|---|
| إضافة فعالية | يخفي/يظهر الفورم | `isAdmin() \|\| isOrganizer()` |
| إضافة خبر | يخفي الزرار للمنظم | `isAdmin()` |
| تعديل الدور | لوحة الأدمن فقط | `isAdmin()` ومش يقدر يغيّر role نفسه |
| قراءة الرسائل | تبويب مخفي للمنظم | `isAdmin()` |

### 6.6 حالة الـ Email غير المتفعّل

- `nav-auth.js` بيظهر شريط تحذير.
- `register-event.js` بيعطّل زرار التسجيل.
- `firestore.rules` بيمنع التسجيل والزيادة في `seatsTaken` للإيميل غير المتفعّل (إلا حسابات التليفون).

---

## 7. تدفق الفعاليات

### 7.1 الصفحات المعنية

| الصفحة | الوظيفة |
|---|---|
| `index.html` (home.js) | أول 3 فعاليات بعد الترتيب (المميز أولًا) |
| `events.html` (events.js → initList) | القائمة كاملة مع بحث وفلاتر |
| `event-details.html` (events.js → initDetails) | تفاصيل فعالية واحدة |
| `register-event.html` (register-event.js) | نموذج التسجيل |

### 7.2 الترتيب

| المكان | المنطق |
|---|---|
| `home.js` | المميز أولًا، ثم حسب التاريخ تصاعديًا |
| `events.js` (القائمة) | حسب التاريخ تصاعديًا |
| `events.js` (`render`) | أول فعالية مميزة (`featured`) تظهر كـ featured card، لو مفيش مميزة بتظهر الأولى |

### 7.3 البحث والفلاتر (events.html)

| العنصر | السلوك |
|---|---|
| `#search` | بحث `input` في `title` و `location` و `category` (غير حساس لحالة الأحرف) |
| `#filters` (أزرار `data-cat`) | فلتر حسب التصنيف: الكل، ورش عمل، مسابقات، لقاءات، تدريب |
| `?q=...` في الرابط | يملأ حقل البحث تلقائيًا (بيجي من hero search في الرئيسية) |
| `?cat=...` في الرابط | يفعّل الفلتر المطابق (بيجي من Quick Chips في الرئيسية) |

### 7.4 منطق المقاعد (Seats Logic)

| الحاجة | الكود |
|---|---|
| المتبقي | `left = max(0, seats - seatsTaken)` (في events.js و home.js) |
| مكتمل | لو `left = 0` → "مكتمل العدد" |
| زرار التسجيل | `register-event.js` بيعطّله لو `taken >= seats` |
| حجز مقعد | `runTransaction`: بيقرأ الفعالية، لو `taken >= seats` يرمي `full`، وإلا يعمل `seatsTaken = taken + 1` ويكتب الـ registration |
| منع التكرار | `getDocs` بـ `where uid` و `where eventId` قبل الـ Transaction |
| قاعدة الأمان | `seatsTaken` يتزود بـ 1 بس وبشرط إيميل متفعّل أو تليفون |

> ملحوظة: `seats` بيتعامل معاه كـ "لو مش موجود أو 0 = بلا حد" في `register-event.js` (`seats > 0 && taken >= seats`). لكن `events.js` بيعرض "مكتمل العدد" لو `left = 0` حتى لو `seats = 0` (وده تناقض صغير).

### 7.5 تدفق التسجيل

```
event-details.html  →  زرار "سجل في الفعالية"
  ↓
register-event.html?id=<eventId>
  ↓
loadEvent()  ← getDoc(events/<id>)
  ↓
المستخدم يملأ: الاسم، الموبايل، ملاحظات
  ↓
Submit:
  1) تحقق من الحقول
  2) تحقق من التسجيل المكرر (where uid + eventId)
  3) runTransaction:
       - seatsTaken += 1
       - add registrations/{newId}
  4) thcCelebrate("تم حجز مقعدك!")
  5) loadEvent() تحديث
```

### 7.6 عرض التسجيلات للطالب

`profile.js` → `loadRegistrations(uid)` → بيجيب `registrations` بـ `where uid` ويعرض كل تسجيل، ويجيب بيانات الفعالية الحالية من `events/{eventId}`. لو الفعالية اتحذفت يعرض "الفعالية اتحذفت".

---

## 8. نظام الثيمات (Theme System)

### 8.1 الوضع الليلي / النهاري (`thc_theme`)

| المرحلة | المكان | السلوك |
|---|---|---|
| قبل الرسم | Inline script في `<head>` | يقرأ `localStorage.thc_theme`، لو مفيش يشوف `prefers-color-scheme` ويطبّق `data-theme` على `<html>` |
| بعد التحميل | `main.js` | يعمل نفس القراءة + يحدّث أيقونة `#themeToggle` |
| عند الضغط | `main.js` | يقلب `data-theme` ويحفظ `thc_theme` |

القيم: `light` أو `dark`.

### 8.2 السمات (Accent Themes — `thc_accent`)

| المرحلة | المكان | السلوك |
|---|---|---|
| قبل الرسم | Inline script في `<head>` | يقرأ `thc_accent` ويضع `data-accent` على `<html>` |
| عند الاختيار | `main.js` (`applyTheme`) | السمة `teal` بتشيل `data-accent`، والباقي بتحط `data-accent=<id>` |
| الاستوديو | `.accent-btn` و `.accent-menu` | 24 سمة في شبكة بطاقات |

**السمات الـ 24 (غير التركوازي):**
`dark-chrome`, `liquid-chrome-3d`, `dot-os`, `warm-amber`, `opal`, `moving-glass`, `y2k-holo`, `deerflow`, `y2k-reboot`, `warm-glass`, `y2k-glossy`, `thermal`, `glassy-blue`, `dark-lime`, `pastel-glass`, `soft-mist`, `neon-run`, `track`, `iron-gym`, `biphoria`, `abstract-3d`, `clean-ui`, `y2k`, `silver-chrome`.

> السمة `defaultMode` بتغيّر الوضع تلقائيًا عند الاختيار (مثلاً `dark-chrome` → dark).

### 8.3 لون النمط (Pattern Color)

| المكان | السلوك |
|---|---|
| `main.js` → `applyPatternColor` | يعدّل `--teal` و `--yellow` على `:root` (inline style) ويضع `data-pattern` |
| التخزين | `localStorage["thc_pattern_<themeId>"]` — لكل سمة لونها الخاص |
| الألوان | auto + 10 ألوان: أحمر، بنفسجي، وردي، برتقالي، سماوي، ليموني، أزرق، ذهبي، زمردي، رمادي |
| "auto" | بيشيل inline style ويرجع للقيم الأصلية من CSS |

### 8.4 متغيرات CSS الأساسية

من `css/style.css`:

```css
:root {
  --bg: #fefefe;
  --yellow: #f5bc35;
  --glow-amber: #fadca0;
  --glow-teal: #b6e2e3;
  --teal: #0E7C86;
  --teal-dark: #083F44;
  --surface: #fefefe;
  --surface-soft: rgba(182, 226, 227, 0.16);
  --surface-glass: rgba(254, 254, 254, 0.74);
  --text: #083F44;
  --text-muted: rgba(8, 63, 68, 0.68);
  --border: rgba(14, 124, 134, 0.18);
  --border-strong: rgba(14, 124, 134, 0.34);
  --shadow-sm / --shadow-md / --shadow-lg
  --radius-card: 18px;
  --radius-pill: 999px;
}
```

وفي الوضع الليلي `html[data-theme="dark"]` بتتغير: `--surface`, `--surface-soft`, `--surface-glass`, `--text`, `--text-muted`, `--border`, `--border-strong`, `--shadow-*`.

**كل سمة في `html[data-accent="<id>"]`** بتعدّل نفس المتغيرات + متغيرات إضافية:
- `--theme-gradient`
- `--theme-bg-mesh`

**ولو وضعها الليلي:** `html[data-accent="<id>"][data-theme="dark"]` بتعدّل نفس الحاجة للون الداكن.

مثال من `style.css`:
```css
html[data-accent="dark-chrome"]{--bg:#F1F3F6;--teal:#334155;--yellow:#475569;--theme-gradient:linear-gradient(135deg,#1e293b 0%,#475569 55%,#94a3b8 100%);...}
html[data-accent="dark-chrome"][data-theme="dark"]{--bg:#0E1014;--teal:#CBD5E1;...}
```

### 8.5 تطبيق السمة على الموقع كله

من `style.css` (سطر ~2403):
```css
html[data-accent] body{background-color:var(--bg);background-image:var(--theme-bg-mesh,none);...}
html[data-accent] .site-header{background:var(--surface-glass)!important;...}
html[data-accent] .btn-primary,html[data-accent] .btn-yellow{background:var(--theme-gradient,var(--yellow));...}
html[data-accent] .strip-card,html[data-accent] .event-card,html[data-accent] .card,...{background:var(--surface-glass);backdrop-filter:blur(16px);...}
```

### 8.6 ملاحظة عن الـ Specificity

- السمات بتستخدم `html[data-accent="x"]` (specificity عالية).
- بعض القواعد بتستخدم `!important`، وده بيكسر أي توقع إن الـ Override هيشتغل بالترتيب.

---

## 9. الأنيميشن والتأثيرات

### 9.1 جدول سريع

| التأثير | الملف | المحفّز |
|---|---|---|
| Splash Screen | `main.js` (IIFE 4، القسم 7) | أول زيارة في الجلسة (sessionStorage) |
| Reveal | `main.js` (IIFE 1) | IntersectionObserver على `.reveal` |
| Staggered Reveal | `main.js` (IIFE 4) | `.thc-anim` / `.thc-in` |
| Toast | `main.js` (`thcToast`) | استدعاء مباشر من JS |
| Celebration | `main.js` (`thcCelebrate`) | تسجيل دخول / تسجيل حساب / تسجيل في فعالية |
| Command Palette | `pro-effects.js` | `Ctrl+K` |
| Scrollspy | `pro-effects.js` | السكرول |
| Marquee | `pro-effects.js` | تحميل الصفحة (في index.html) |
| Timeline | `pro-effects.js` | السكرول في about.html |
| Spotlight | `main.js` (IIFE 4) | `pointer: fine` |
| 3D Tilt | `main.js` (IIFE 4) | `pointer: fine` على الكروت والهيرو |
| Hero Slides | `style.css` (CSS keyframes `heroSeq`) | تلقائي 14 ثانية |
| Count-up | `main.js` (IIFE 4) | `.stat-num` لما يظهر في الشاشة |

### 9.2 Splash Screen (`main.js` — القسم 7)

- بيشتغل **مرة واحدة في الجلسة** (`sessionStorage.thc_splashed`).
- بيتجاهل لو المستخدم عامل `prefers-reduced-motion: reduce`.
- المدة: `totalMs = 4800` (4.8 ثانية). الـ Progress بيتحسب بـ easing `1 - (1-p)^2.2`.
- 4 مراحل نص: 0%، 28%، 58%، 86% (رسائل مختلفة).
- زرار "تخطي ↵" بيقفله فورًا.
- بعد الانتهاء بيتقفل بعد 220ms، والإخفاء بـ class `thc-splash-hide` ثم `remove()` بعد 700ms.

### 9.3 Reveal (`.reveal`)

- في `main.js`: `IntersectionObserver` بـ `threshold: 0.1`.
- بيضيف `is-visible` ويفك الـ Observer.
- في CSS: الـ class `.reveal` بيتعمله transition للـ opacity والـ transform.

### 9.4 Toast (`thcToast`)

```js
window.thcToast('تم تطبيق سمة "...')
```
- بيعمل عنصر `.thc-toast` (مرة واحدة) ويضيف `show`.
- بيتشال `show` بعد 2400ms.
- على الموبايل: `bottom: 94px` عشان ما يغطيش الـ Bottom Nav.

### 9.5 Celebration (`thcCelebrate`)

```js
window.thcCelebrate("تم إنشاء حسابك بنجاح!", "رسالة فرعية", "index.html")
```
- Overlay فيه بطاقة وعلامة صح SVG متحركة (`thc-check-circle` و `thc-check-mark`).
- 8 شرارات `thc-spark` بتتوزع بـ CSS variable `--i`.
- لو فيه `redirectUrl` بيحوّل بعد 1350ms.
- لو مفيش: بيقفل بعد 1700ms (مع class `hiding` ثم `remove` بعد 300ms).

### 9.6 Command Palette (Ctrl+K) — `pro-effects.js`

| الاختصار | الفعل |
|---|---|
| `Ctrl+K` أو `Cmd+K` | فتح/قفل |
| `↑` / `↓` | تنقل |
| `Enter` | فتح الصفحة المختارة |
| `Esc` | إغلاق |
| الضغط على الخلفية | إغلاق |

الصفحات: 9 صفحات (الرئيسية، الفعاليات، الأخبار، الأعضاء، عن النادي، تواصل، تسجيل الدخول، إنشاء حساب، بروفايلي).

زرار البحث في الهيدر: `.pro-search-btn` (يتضاف في أول `.header-actions`، يعني بيظهر جنب زرار السمات).

> ملحوظة: `pro-effects.js` بيتحمّل بس في `index.html` و `about.html`. يعني Ctrl+K مش شغال في باقي الصفحات.

### 9.7 Scrollspy (`pro-effects.js`)

- بيشتغل على روابط `.main-nav a` اللي href بتاعها فيه `#` وبيشير لنفس الصفحة الحالية.
- الرابط الوحيد في الموقع الحالي: `index.html#news`.
- بيحدد السكشن المرئي (offset: 35% من ارتفاع الشاشة) ويضيف `nav-active` و `aria-current="location"`.
- كمان بيضيف `.is-scrolled` على الهيدر بعد 40px.

### 9.8 Marquee (`pro-effects.js`)

- `[data-pro-marquee]` في `index.html` فيه: "برمجة|تصميم UI/UX|الذكاء الاصطناعي|أمن المعلومات|الروبوتات|تطوير الويب|تحليل البيانات|ورش عملية".
- JS بيقسمها بـ `|` ويكرر الـ Items مرتين عشان الحركة المستمرة.
- الـ hover بيوقف الحركة (`animation-play-state: paused`).

### 9.9 Timeline (`pro-effects.js`)

- في `about.html` (`.pro-timeline` بـ 3 خطوات: `.pro-step`).
- `IntersectionObserver` بيضيف `is-in` لكل خطوة (threshold 0.4).
- خط التقدم `.pro-timeline-fill` بيتحسب بالسكرول (`progress = (vh*0.6 - top) / height`).

### 9.10 Hero (`style.css`)

- `.hero-slide` ثلاث صور بـ `animation: heroSeq 14s infinite`.
- `slide-b` بيتأخر 7 ثوانٍ.
- `heroSeq`: opacity + scale من 1.08 لـ 1.

### 9.11 Spotlight + Tilt (`main.js`)

- `.thc-spotlight` بيتبع الماوس بـ `requestAnimationFrame` (220px offset).
- `Tilt` على `.strip-card, .event-card, .hero-media-frame` بـ `perspective(900px) rotateX/rotateY` (6° للهيرو، 8° للباقي).
- كله تحت `pointer: fine`.

### 9.12 Custom Cursor (`pro-effects.js`)

- نقطة + حلقة، الحلقة بتتبع بـ lerp (0.2).
- `html.pro-cursor-on` بتتضاف على `<html>`.
- الحلقة بتكبر (`is-hover`) على `a, button, .pro-glow, input, select, textarea`.
- مش بيشتغل مع `prefers-reduced-motion` ولا على أجهزة `pointer: coarse`.

---

## 10. التصميم المتجاوب والـ Bottom Nav

### 10.1 نقاط الكسر (Breakpoints)

من `css/style.css`:

| Breakpoint | الاستخدام |
|---|---|
| `max-width: 960px` | الهيدر (تعديل المسافات) |
| `max-width: 900px` | الهيرو |
| `max-width: 840px` | بعض الشبكات |
| `max-width: 780px` | الهيدر الموبايل + Bottom Nav |
| `max-width: 760px` | Hero, Cards, Mobile polish |
| `max-width: 640px` | الداشبورد وبعض النماذج |
| `max-width: 560px` | النماذج والأزرار |
| `max-width: 420px` | تحسينات الموبايل الصغير |

> الـ CSS فيه كذا قاعدة `@media` متكررة لنفس الـ breakpoint في أقسام مختلفة (بسبب إضافات متتالية). ده في قسم المخاطر.

### 10.2 الهيدر على الموبايل

- في `max-width: 780px` قاعدة `.main-nav{display:none}` و `.nav-toggle{display:none!important}` (سطر ~2329 و ~2353 في `style.css`)، يعني زرار ☰ وقائمة الهيدر **مخفيين** على الموبايل، والتنقل بيتم من الـ Bottom Nav.
- كود فتح القائمة في `main.js` (`#navToggle` بيضيف class `open`) موجود، لكنه مش بيظهر على الشاشات الصغيرة بالتصميم الحالي.

### 10.3 Bottom Nav (`nav.bottom-nav`)

- بيتبني بالكامل من `main.js` (IIFE 2) وبيتحقن في آخر `<body>`.
- 5 عناصر: الرئيسية، الفعاليات، الأخبار، الأعضاء، تواصل.
- مخفي على الشاشات الكبيرة (`display: none`)، وبيظهر في `max-width: 780px` كـ `display: flex` ثابت من تحت.
- الشكل: `position: fixed; bottom: calc(10px + env(safe-area-inset-bottom))` مع border-radius 26px.
- الرابط النشط: خلفية `--teal` ولون أبيض.
- `:active` بيعمل `scale(.92)`.

> ملحوظة: الـ Bottom Nav بيتحقن في كل صفحة بتحمل `main.js`، وده يشمل `login.html` و `register.html` كمان. ومفيش `padding-bottom` مخصص للمحتوى في CSS للتعويض عن الشريط (تم البحث)، فممكن يغطي جزء من الفوتر على الموبايل.

### 10.4 Viewport

كل الصفحات فيها: `<meta name="viewport" content="width=device-width, initial-scale=1.0">`.

### 10.5 Skeleton Loading

كل شبكة فيها `.skeleton-card` ×3 كـ placeholder قبل ما البيانات تيجي، و`::after` بيعمل shimmer.

---

## 11. إمكانية الوصول (Accessibility) وتقليل الحركة

### 11.1 الـ ARIA والـ Semantics

| المكان | الاستخدام |
|---|---|
| `aria-label` على `#navToggle` | "القائمة" |
| `aria-expanded` على `#navToggle` | يتحدث مع فتح/قفل القائمة |
| `aria-current="page"` | على الرابط النشط في الهيدر |
| `aria-label="القائمة الرئيسية"` | على `<nav class="main-nav">` |
| `aria-label="التنقل السفلي"` | على الـ Bottom Nav |
| `aria-label` على `#themeToggle` | يتغير بين "الوضع الليلي" و"الوضع النهاري" |
| `role="search"` على `#heroSearchForm` | |
| `role="status"` | على رسائل النجاح والخطأ |
| `role="alert"` | على `#message` في members و register-event |
| `role="dialog"` و `aria-modal` | على Command Palette |
| `role="listbox"` | على `.pro-palette-list` |
| `aria-hidden="true"` | على Marquee |
| `aria-live="polite"` | على بطاقة Celebration |
| `aria-haspopup` و `aria-expanded` | على `.user-btn` و `.accent-btn` |

### 11.2 النماذج

- `<label for="...">` مرتبط بكل حقل.
- `autocomplete` مناسب (`username`, `current-password`, `new-password`, `name`, `email`, `tel`).
- `inputmode="numeric"` لحقول الموبايل.
- `dir="ltr"` على حقول الإيميل والموبايل.
- رسائل الخطأ تحت الحقل في `contact.html` و `register-event.html`.

### 11.3 تقليل الحركة (`prefers-reduced-motion`)

| الملف | السلوك |
|---|---|
| `main.js` | الـ Splash Screen بيتجاهل. Spotlight و Tilt و Staggered reveal بيشتغل بس على `pointer: fine` |
| `pro-effects.js` | `reduced` بيوقف Magnetic و Ripple و Cursor، والـ Timeline steps بتظهر فورًا |
| `style.css` (السطر ~2490) | `.thc-anim, .hero-text>*, .floating-badge*, body::before/after, .hero-media-frame, .skeleton-card::after` بتتوقف (animation: none، transition: none، opacity: 1، transform: none، filter: none) |
| `pro-effects.css` (السطر ~283) | `.pro-marquee-track, .pro-ripple` بيتوقفوا، و`.pro-step` بيتظهر بدون transition، والـ Cursor بيتخفي |

> ملحوظة: `.hero-slide` (سلايدات الهيرو) مش مذكور في قاعدة reduced-motion في `style.css`، فممكن يستمر الـ animation حتى مع reduced-motion. دي ملاحظة للمراجعة.

### 11.4 تباين الألوان

- الألوان مبنية على Palette محدودة (6 ألوان) بـ opacity.
- الوضع الليلي له متغيرات منفصلة (`--text`, `--surface`).
- مفيش فحص تباين مكتوب في الكود (لا يوجد اختبار آلي).

### 11.5 الكيبورد

- Command Palette يشتغل بالكيبورد بالكامل (`↑ ↓ Enter Esc`).
- الأزرار والروابط كلها `<a>` و `<button>` (قابلة للتركيز).
- يوجد 8 تعريفات لـ `:focus` أو `:focus-visible` في `style.css` و `pro-effects.css` مجتمعين (تم العد). مفيش مراجعة شاملة لكل العناصر التفاعلية.

---

## 12. تشغيل الموقع محليًا

### 12.1 المتطلبات

- متصفح حديث (Chrome، Edge، Firefox).
- أي سيرفر ستاتيك. الكود مش محتاج Node.js ولا npm.

### 12.2 الخطوات

من فولدر المشروع `E:\TechHubClub`:

```powershell
python -m http.server 8080
```

أو باستخدام VS Code: `.vscode/launch.json` فيه تكوين "Launch Chrome against localhost" على `http://localhost:8080`.

ثم افتح:
```
http://localhost:8080/index.html
```

### 12.3 ملاحظات مهمة

- **لازم تشغّل الموقع من سيرفر** (مش `file://`) عشان الـ ES Modules بتشتغل.
- Firebase Auth بيتطلب الـ domain في **Authorized domains** في Firebase Console. الكود نفسه بيعرض رسالة "الدومين ده مش مفعّل" لو ده حصل (`unauthorized-domain` في `auth.js` و `register.js`). تأكد من إضافة `localhost` وأي دومين نشر يدويًا.
- بعد أي تعديل على `firestore.rules`، لازم تنشره في Firebase Console يدويًا.
- الـ Cache: الملفات بتتحمّل بـ `?v=` عشان تكسر الـ Cache. بعد التعديل اعمل `Ctrl+F5`.

### 12.4 فحص الإعداد

```powershell
powershell -ExecutionPolicy Bypass -File .\check-techhub.ps1
```

السكريبت بيفحص إعدادات Firebase (placeholder؟) وتكرار السكربتات وبيطبع `[PASS]` / `[WARN]` / `[FAIL]`.

### 12.5 تهيئة أول أدمن

1. سجّل حساب بالإيميل `derwesh655@gmail.com` (أو أضف إيميلك في `ADMIN_EMAILS`).
2. أو أنشئ مستند في مجموعة `admins` باسم `uid` بتاعك من Console.

---

## 13. النشر (Deployment)

### 13.1 الحالة الحالية في المشروع

- مفيش `vercel.json` ولا `firebase.json` ولا `.firebaserc` في المشروع (تم التحقق).
- `README-THEMES.md` بيذكر: "ارفع التعديلات إلى GitHub وسيتحدث Vercel تلقائيًا" — يعني النشر المتوقع عن طريق GitHub + Vercel.
- `.gitignore` بيستبعد `final/` و `pack*/` و `*.zip`.

### 13.2 خطوات النشر المقترحة

**عن طريق Vercel:**
1. ارفع المشروع على GitHub.
2. من Vercel اربط الـ Repository.
3. Framework Preset: `Other`.
4. Build Command: فاضي. Output Directory: `.` (الجذر).
5. بعد النشر، أضف الدومين في Firebase Console ← Authentication ← Settings ← Authorized domains.

**عن طريق Firebase Hosting (اختياري):**
- مفيش إعداد `firebase.json` في المشروع الحالي، لازم تعمل `firebase init hosting` الأول.
- وبعد كده `firebase deploy --only hosting`.

**القواعد:**
- `firestore.rules` لازم تتنشر منفصل:
  - من Console: Firestore ← القواعد ← انسخ المحتوى ← نشر.
  - أو من CLI لو متظبط `firebase.json` مع `firestore.rules`.

### 13.3 قبل النشر

- شغّل `check-techhub.ps1`.
- اتأكد إن `js/firebase-config.js` فيه القيم الصح للمشروع.
- اتأكد إن `ADMIN_EMAILS` فيه الإيميلات الصح.
- اتأكد إن قواعد Firestore الجديدة اتنشرت.
- اتأكد إن الدومين الجديد في Authorized domains.

---

## 14. المخاطر والملاحظات (Known Issues)

> دي ملاحظات تم رصدها من قراءة الكود. مش كلها أخطاء، لكن مهم تكون واعيها.

### 14.1 تكرار وتضارب في الـ CSS

- `css/style.css` حوالي **2663 سطر** وفيه 13 تعليق بتاريخ/إصدار (زي `Mobile polish v28`, `Mobile header + badges fix v29`, `Mobile text-first + header row v30`…). ده معناه إن ترقيعات اتراكمت فوق بعض.
- نفس الـ breakpoints (مثلاً `max-width:760px`, `max-width:780px`) متكررة في أكتر من مكان، والقواعد الأحدث بتطغى على الأقدم بالترتيب.
- الترتيب هنا مهم: أي تعديل ممكن يكسر حاجة في مكان تاني.
- في آخر الملف فيه قواعد `html[data-accent]` بـ `!important` بتتعارض مع قواعد `html[data-theme="dark"]` اللي فوقها.

### 14.2 `!important` كتير

- تم عد **54** استخدام لـ `!important` في `style.css`. ده بيصعّب الـ Override والصيانة.

### 14.3 ?v= hardcoded

- كل صفحة HTML بتستخدم `css/style.css?v=44` بنفس الرقم، ومعظم سكريبتات `main.js?v=15` و `nav-auth.js?v=8`.
- لما تعدّل CSS لازم تفتكر تزود الرقم في **كل** صفحة، وده سهل ينسى.
- `README-INSTALL.md` فيه أمر PowerShell بيحاول يغيّر الـ `?v=` تلقائيًا بأرقام مختلفة (`v=14`, `v=6`…)، وده **مش متوافق** مع الأرقام الحالية (44، 15، 8). ومش معروف إذا كان الأمر اتنفّذ قبل كده.

### 14.4 Inline styles

- 6 عناصر HTML فيها `style="..."` (مثلاً في `login.html` و `register.html`).
- `main.js` بيحقن HTML كتير جدًا بـ `innerHTML` وفيه `style="..."` داخل الـ strings (مثلاً `profileThemeCard` و `Theme Studio`).
- `home.js` بيعمل `badgeWrap.style.cssText = ...` بشكل مباشر.

### 14.5 تكرار كود

- **نشر فعالية** موجود في `dashboard.js` و `add-event.js` بكود مستقل.
- **تحويل التاريخ `toDate` و `formatDate` و `el`** موجود في `home.js` و `events.js` و `profile.js` و `register-event.js` (كل واحد بنسخة خاصة).
- **`normalizePhone`** موجودة في `auth.js` و `register.js` و `register-event.js` بتنفيذات مختلفة.
- **ensureStudentDocs / saveStudentDocs** بيعملوا نفس الفكرة في `auth.js` و `register.js` بكودين مختلفين.
- **Passkey** (`navigator.credentials.create`) موجود في `auth.js` و `register.js` و `profile.js` بنفس الكود تقريبًا.

### 14.6 ملفات مكررة / خارج الاستخدام

- `dashboard.js` في **الجذر** مش بيتستخدم من أي صفحة، والنسخة في `js/` هي الفعلية. النسختين مختلفين في المحتوى (عدد الأسطر والـ Imports مختلف).
- مجلدات `pack/`, `pack2/`, `pack3/`, `final/` فيها نسخ قديمة. مستبعدة من Git لكنها موجودة في الشغل.
- `tech-hub-*.zip` ملفات كبيرة (حتى 9MB) في الجذر.
- `hero.png` (1.8MB) و `hero.webp` في `assets/` مش مستخدمين في الصفحات الحالية.
- `hero-gate-clean.jpg` و `hero-students.webp` في الجذر مكررين مع `assets/`.

### 14.7 مشاكل محتملة في الكود

| المشكلة | المكان |
|---|---|
| `thc:user` بيتبعت ومفيش مستمع في الموقع | `nav-auth.js` |
| `color` في الفعالية بيتحفظ بس مش بيتستخدم في العرض | `dashboard.js` |
| `timeLabel` في `add-event.js` مش موجود في الفورم (مش بيتحفظ) | `add-event.js` |
| `register.js` بيتحقق من الموبايل بـ regex صارم، لكن `auth.js` بيقبل أي رقم | `auth.js` / `register.js` |
| `seats = 0` بيتعامل معاه كـ "بلا حد" في `register-event.js` لكن `events.js` بيعرض "مكتمل" | `events.js` / `register-event.js` |
| `profile.js` بيعمل `getDoc` لكل تسجيل في loop (N+1 queries) | `profile.js` |
| `dashboard.js` بيحمّل كل الـ `registrations` و `members_public` في كل مرة (بدون pagination) | `dashboard.js` |
| `photo` كـ Base64 داخل Firestore ممكن يقرّب من حد 1MB للمستند | `profile-edit.js` |
| `biometricUnlock` بيحفظ الـ passkey ID في localStorage، ومفيش تحقق من السيرفر | `auth.js` |
| `register.js` بيعمل `sendEmailVerification` قبل `updateProfile`، ومش بيوقف لو الإرسال فشل | `register.js` |
| `messages` بتكتب بدون `auth` (أي زائر)، القواعد بتتحقق بس من الطول والنوع | `contact.js` / `firestore.rules` |
| الـ Apple button بيعرض رسالة وهمية | `auth.js` |
| `hero-slide` مش متوقف في reduced-motion | `style.css` |
| `profile.html` بيحمّل `profile.js` و `profile-edit.js` في سطر واحد، وده مش بيأثر على الشغل لكنه بيصعّب القراءة | `profile.html` |
| الرابط `index.html#news` بيتعامل كـ Scrollspy بس في الصفحة الرئيسية | `pro-effects.js` |
| `thcToast` بيحقن `msg` في `innerHTML` من غير هروب (حالياً الرسائل ثابتة من الكود) | `main.js` |

### 14.8 مشاكل في الأمان المحتملة

- **Firebase config في الـ Client:** طبيعي في الـ Web، لكن الاعتماد الحقيقي على `firestore.rules`. لازم تتأكد إن القواعد منشورة صح.
- **`ADMIN_EMAILS` مكتوب في الـ Client:** أي حد يقدر يشوف الإيميل ده. مش مشكلة في حد ذاته، لكن القواعد بتعتمد عليه كمان (`request.auth.token.email in [...]`).
- **`escapeHtml` في dashboard.js** موجودة، لكن `main.js` و `home.js` بيحطوا قيم من Firestore في `innerHTML` في بعض الأماكن (مثلاً `tr.innerHTML` في dashboard بيستخدم escape، لكن `buildUserMenu` في nav-auth بيستخدم `name` في template بدون escape لـ `${name.trim()[0]}` وده حرف واحد بس).
- **`messages` public create:** أي حد يقدر يكتب كتير (مفيش Rate Limit).

### 14.9 توافق المتصفحات

- الكود بيستخدم `String.prototype.replaceAll` (في dashboard.js)، و `Array.prototype.findLast` (مش مستخدم)، و `navigator.credentials` (WebAuthn).
- `inset-inline` و `backdrop-filter` و `env(safe-area-inset-bottom)` في CSS.
- الـ Splash و Cursor بيعتمدوا على `matchMedia`.

### 14.10 نقاط تحتاج اختبار يدوي

- تدفق Google (popup و redirect).
- تدفق البصمة (WebAuthn) على أجهزة مختلفة.
- تغيير الإيميل (`verifyBeforeUpdateEmail`).
- التسجيل المتزامن في آخر مقعد.
- تأثيرات الـ Responsive على الشاشات الصغيرة.

### 14.11 `firebase-debug.log`

- ملف لوج لأوامر Firebase CLI، مش جزء من الموقع. ممكن يتحذف من Git.

---

## 15. ملخص سريع للتعديل

| عايز تعدّل إيه | روح لـ |
|---|---|
| الهيدر أو الفوتر | كل صفحة HTML (مكرر في كل ملف) |
| الألوان والثيمات | `css/style.css` (`:root` و `html[data-accent]`) |
| قائمة السمات | `js/main.js` (مصفوفة `themes`) |
| الـ Splash | `js/main.js` (القسم 7) + CSS `.thc-splash` |
| الـ Command Palette | `js/pro-effects.js` (مصفوفة `PAGES`) |
| إضافة صفحة جديدة | HTML + `js/main.js` (Bottom Nav و Links) + `js/nav-auth.js` (لو محمية) |
| منطق الفعاليات | `js/events.js` و `js/home.js` |
| منطق التسجيل | `js/register-event.js` |
| قواعد الأمان | `firestore.rules` (وانشرها يدويًا) |
| إضافة أدمن | `ADMIN_EMAILS` في `firebase-config.js` أو مستند في `admins` |

---

*تم إعداد الدليل من قراءة الملفات الفعلية للمشروع. لو عدّلت الكود، حدّث الأقسام المتأثرة.*
