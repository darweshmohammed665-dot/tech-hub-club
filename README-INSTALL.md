# Tech Hub Club — الحزمة الكاملة

كل ملفات المشروع في مكان واحد: 11 صفحة + ملفات الجافاسكريبت + إضافات الستايل
+ قواعد Firestore + اللوجو + ملف الفحص.

ملحوظة: الصفحة الرئيسية `index.html` وملف `css/style.css` الأساسي وملف
`js/firebase-config.js` بقيم Firebase الحقيقية موجودين عندك أصلًا في
`E:\TechHubClub` — الحزمة دي مش بتلمسهم، بس بتضيف إضافات الستايل على ملفك.

## التركيب (من Terminal الـ VS Code وانت واقف في E:\TechHubClub)

حط ملف الـ zip في `E:\TechHubClub` وشغّل:

```powershell
Expand-Archive .\tech-hub-complete.zip -DestinationPath .\complete -Force
Copy-Item .\complete\*.html, .\complete\firestore.rules, .\complete\check-techhub.ps1 . -Force
Copy-Item .\complete\js\*.js .\js -Force
Copy-Item .\complete\assets\club-logo.png .\assets\club-logo.png -Force
Get-Content .\complete\css\css-additions.css -Raw -Encoding UTF8 | Add-Content css\style.css -Encoding UTF8
if (-not (Select-String -Path js\firebase-config.js -Pattern "ADMIN_EMAILS" -Quiet)) { Add-Content js\firebase-config.js 'export const ADMIN_EMAILS = ["derwesh655@gmail.com"];' -Encoding UTF8 }
Get-ChildItem *.html | ForEach-Object {
  $c = Get-Content $_.FullName -Raw -Encoding UTF8
  $n = $c -replace 'css/style\.css(\?v=\d+)?"', 'css/style.css?v=14"'
  $n = $n -replace 'js/nav-auth\.js(\?v=\d+)?"', 'js/nav-auth.js?v=6"'
  $n = $n -replace 'js/main\.js(\?v=\d+)?"', 'js/main.js?v=3"'
  $n = $n -replace 'js/profile\.js(\?v=\d+)?"', 'js/profile.js?v=5"'
  $n = $n -replace 'js/dashboard\.js(\?v=\d+)?"', 'js/dashboard.js?v=7"'
  $n = $n -replace 'js/contact\.js(\?v=\d+)?"', 'js/contact.js?v=4"'
  $n = $n -replace 'js/register\.js(\?v=\d+)?"', 'js/register.js?v=4"'
  $n = $n -replace 'js/auth\.js(\?v=\d+)?"', 'js/auth.js?v=2"'
  $n = $n -replace 'js/events\.js(\?v=\d+)?"', 'js/events.js?v=2"'
  $n = $n -replace 'js/members\.js(\?v=\d+)?"', 'js/members.js?v=2"'
  $n = $n -replace 'js/register-event\.js(\?v=\d+)?"', 'js/register-event.js?v=2"'
  $n = $n -replace 'js/add-event\.js(\?v=\d+)?"', 'js/add-event.js?v=2"'
  if ($n -ne $c) { Set-Content $_.FullName $n -Encoding UTF8; Write-Host "updated $($_.Name)" }
}
powershell -ExecutionPolicy Bypass -File .\check-techhub.ps1
```

## خطوة Firebase الأخيرة

انسخ محتوى `firestore.rules` والصقه في Firebase Console ← Firestore Database
← تبويب «القواعد» ← «نشر». الأدمن متعرف بإيميله في القواعد نفسها،
فمفيش خطوات UID ولا مجموعات يدوية.

## التجربة

شغّل السيرفر المحلي (`python -m http.server 8080`) وافتح الموقع وحدّث بـ Ctrl+F5،
وبعدين: انشر فعالية من لوحة الأدمن، سجّل فيها بحساب طالب، وشوفها في البروفايل
وفي أرقام الداشبورد.
