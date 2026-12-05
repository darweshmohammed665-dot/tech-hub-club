# check-techhub.ps1 — فحص Tech Hub Club قبل تجربة Firebase v2 (3 ديسمبر 2026)
# v2: إصلاح عدّ مكرر كاذب (nav-auth.js كان بيتحسب auth.js) + فحص node آمن للموديولات
# بيتأكد من الحاجات اللي بتخلي الفلاتر تموت بصمت: config لسه placeholder،
# قيمة تصنيف مختلفة بحرف، سكريبت متكرر مرتين. مش بيطبع أي مفتاح أبدًا.
# الاستخدام: powershell -ExecutionPolicy Bypass -File .\check-techhub.ps1
param([string]$ProjectDir = "")

$ErrorActionPreference = "Continue"
try { [Console]::OutputEncoding = [System.Text.Encoding]::UTF8 } catch {}

if (-not $ProjectDir) {
  foreach ($cand in @("E:\TechHubClub", "F:\TechHubClub", ".\TechHubClub", ".")) {
    if (Test-Path (Join-Path $cand "events.html")) { $ProjectDir = $cand; break }
  }
}
if (-not $ProjectDir -or -not (Test-Path $ProjectDir)) {
  Write-Host "[STOP] Project folder not found. Run with -ProjectDir E:\TechHubClub (your real path)." -ForegroundColor Red
  exit 1
}
$ProjectDir = (Resolve-Path $ProjectDir).Path
Write-Host "Checking: $ProjectDir" -ForegroundColor Cyan

$script:Fails = 0
$script:Warns = 0
function Pass([string]$m) { Write-Host "[PASS] $m" -ForegroundColor Green }
function Fail([string]$m) { Write-Host "[FAIL] $m" -ForegroundColor Red; $script:Fails++ }
function Warn([string]$m) { Write-Host "[WARN] $m" -ForegroundColor Yellow; $script:Warns++ }
function Read-Utf8([string]$p) { return (Get-Content -Path $p -Raw -Encoding UTF8) }
function ExactEq([string]$a, [string]$b) { return [string]::Equals($a, $b, [System.StringComparison]::Ordinal) }

$ExpectedCats = @("ورش عمل", "مسابقات", "لقاءات", "تدريب")

# 1) Files
$eventsHtml = Join-Path $ProjectDir "events.html"
$detailsHtml = Join-Path $ProjectDir "event-details.html"
$eventsJs = Join-Path $ProjectDir "js\events.js"
if (-not (Test-Path $eventsJs)) { $eventsJs = Join-Path $ProjectDir "events.js" }
$configJs = Join-Path $ProjectDir "js\firebase-config.js"
if (-not (Test-Path $configJs)) { $configJs = Join-Path $ProjectDir "firebase-config.js" }

if (Test-Path $eventsHtml) { Pass "events.html found" } else { Fail "events.html missing in project root" }
if (Test-Path $detailsHtml) { Pass "event-details.html found" } else { Warn "event-details.html missing (details page will 404)" }
if (Test-Path $eventsJs) { Pass "events.js found: $eventsJs" } else { Fail "events.js missing (looked in js\ and root)" }
if (Test-Path $configJs) { Pass "firebase-config.js found: $configJs" } else { Fail "firebase-config.js missing - filters cannot load (this is the Firebase step)" }

# 2) Config placeholders (never print values)
if (Test-Path $configJs) {
  $cfg = Read-Utf8 $configJs
  if ($cfg -match "PUT_YOUR") { Fail "firebase-config.js still has PUT_YOUR placeholders - paste your 6 real config values (never send them in chat)" }
  else { Pass "firebase-config.js has no PUT_YOUR placeholders" }
  if ($cfg -match "export\s+const\s+db" -or $cfg -match "export\s*\{[^}]*\bdb\b") { Pass "config exports db" } else { Fail "config does not export db (events.js imports { db })" }
  if ($cfg -match "export\s+const\s+auth" -or $cfg -match "export\s*\{[^}]*\bauth\b") { Pass "config exports auth" } else { Warn "config does not export auth (login pack needs it)" }
  if ($cfg -match "firebase-app" -and $cfg -match "firebase-firestore") { Pass "config imports Firebase app + Firestore" } else { Warn "config imports look incomplete (expected firebase-app + firebase-firestore CDN imports)" }
}

# 3) Filter buttons data-cat exact set
if (Test-Path $eventsHtml) {
  $html = Read-Utf8 $eventsHtml
  $cats = @()
  foreach ($m in [regex]::Matches($html, 'data-cat\s*=\s*"([^"]*)"')) { $cats += $m.Groups[1].Value }
  if ($cats.Count -eq 0) { Fail "No data-cat filter buttons found in events.html" }
  else {
    $hasAll = $false
    foreach ($c in $cats) { if (ExactEq $c "all") { $hasAll = $true } }
    if ($hasAll) { Pass "Filter button data-cat=all present" } else { Warn "No data-cat=all (show-all) button" }
    foreach ($exp in $ExpectedCats) {
      $found = $false
      foreach ($c in $cats) { if (ExactEq $c $exp) { $found = $true } }
      if ($found) { Pass "Filter button exact: $exp" } else { Fail "Filter button MISSING or misspelled: [$exp] - must match letter-for-letter" }
    }
    foreach ($c in $cats) {
      if (ExactEq $c "all") { continue }
      $known = $false
      foreach ($exp in $ExpectedCats) { if (ExactEq $c $exp) { $known = $true } }
      if (-not $known) { Warn "Unexpected filter value: [$c] (events with this category will not match the 4 agreed categories)" }
    }
  }
}

# 4) events.js wiring
if (Test-Path $eventsJs) {
  $js = Read-Utf8 $eventsJs
  if ($js -match "firebase-config") { Pass "events.js imports firebase-config" } else { Fail "events.js does not import firebase-config" }
  if ($js -match "\.category\s*===") { Pass "events.js filters with strict category ===" } else { Warn "events.js strict category === not found (check filter logic)" }
  if ($js -match '"events"' -or $js -match "'events'") { Pass "events.js reads the events collection" } else { Warn "events collection name not found in events.js" }
}

# 5) Add-event category options
$addHtml = Join-Path $ProjectDir "add-event.html"
if (Test-Path $addHtml) {
  $ah = Read-Utf8 $addHtml
  $opts = @()
  foreach ($m in [regex]::Matches($ah, '<option[^>]*value\s*=\s*"([^"]*)"')) { $opts += $m.Groups[1].Value }
  if ($opts.Count -eq 0) {
    Warn "add-event.html has no <option value=...> categories - if category is a free-text input, one typo silently breaks filtering. Prefer a select with the 4 exact values."
  } else {
    foreach ($exp in $ExpectedCats) {
      $found = $false
      foreach ($o in $opts) { if (ExactEq $o $exp) { $found = $true } }
      if ($found) { Pass "Add-event option exact: $exp" } else { Fail "Add-event option MISSING or misspelled: [$exp]" }
    }
  }
} else {
  Warn "add-event.html not found yet (install the add-event snippet after Firebase test)"
}

# 6) Duplicate script tags (auth pack install must run once per page)
$scriptNames = @("auth.js","register.js","register-event.js","nav-auth.js","add-event.js","events.js")
$htmlFiles = Get-ChildItem -Path $ProjectDir -Filter "*.html" -ErrorAction SilentlyContinue
foreach ($hf in $htmlFiles) {
  $content = Read-Utf8 $hf.FullName
  foreach ($sn in $scriptNames) {
    # count only script src occurrences
    # v2: الحد قبل الاسم لازم يكون / أو بداية الرابط — من غيره nav-auth.js بيتحسب auth.js غلط
    $srcCount = ([regex]::Matches($content, 'src\s*=\s*"(?:[^"]*/)?' + [regex]::Escape($sn) + '"')).Count
    if ($srcCount -gt 1) { Fail "$($hf.Name): script $sn included $srcCount times - remove duplicates (install commands run ONCE per page)" }
  }
}
Write-Host "[INFO] Duplicate script scan finished (any duplicates are FAIL lines above)" -ForegroundColor Cyan

# 7) Syntax check with node when available
$node = Get-Command node -ErrorAction SilentlyContinue
if ($node) {
  $jsFiles = Get-ChildItem -Path (Join-Path $ProjectDir "js") -Filter "*.js" -ErrorAction SilentlyContinue
  if (-not $jsFiles) { $jsFiles = Get-ChildItem -Path $ProjectDir -Filter "*.js" -ErrorAction SilentlyContinue }
  foreach ($jf in $jsFiles) {
    # v2: ملفات الموديولات (import/export) بتتفحص كـ .mjs مؤقت — node --check على .js
    # بيفشل غلط في إصدارات Node القديمة حتى لو الكود سليم
    $checkPath = $jf.FullName
    if ((Read-Utf8 $jf.FullName) -match "(?m)^\s*(import|export)\s") {
      $checkPath = Join-Path $env:TEMP ("th-check-" + $jf.BaseName + ".mjs")
      Copy-Item $jf.FullName $checkPath -Force
    }
    $out = & node --check $checkPath 2>&1
    $code = $LASTEXITCODE
    if ($code -eq 0) { Pass "node --check OK: $($jf.Name)" }
    else { Fail "node --check FAILED: $($jf.Name) - $($out -join ' ')" }
  }
} else {
  Warn "node not found - syntax check skipped (browser Console F12 will show syntax errors)"
}

Write-Host ""
Write-Host "===== SUMMARY: $($script:Fails) FAIL, $($script:Warns) WARN =====" -ForegroundColor Cyan
if ($script:Fails -eq 0) {
  Write-Host "Ready for the one-event test: open events.html via your local server, Ctrl+F5, add ONE real event, check its filter." -ForegroundColor Green
  Write-Host "Then send Muse a screenshot of the events page (or F12 Console if an error appears)."
  exit 0
} else {
  Write-Host "Fix the FAIL lines first, then run this check again. Send Muse this output if a FAIL is unclear." -ForegroundColor Yellow
  exit 1
}
