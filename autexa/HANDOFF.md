# Autexa — Handoff (banners → Higgsfield media)

## الحالة / Status

- **ما فيش موقع Autexa متبني في الريبو ده.** الريبو `mizan` تطبيق مالية شخصي منفصل. الفولدر `autexa/` اتحط هنا بس عشان يشيل شغل Autexa للتسليم.
- اللي اتعمل: **تصميمات بنرات خلفية معرض** (showroom backdrop) لـ Autexa، كلها متركبة على حيطة معرض واحد.
  - النسخة الحية (Design canvas على claude.ai، خاصة بصاحب الحساب): https://claude.ai/artifact/DBDozZxygTWur2Set4vma4
  - مصدر التصميمات: `autexa/banners/*.dc.html` و `autexa/banners/canvas.json`.
- الموقع الحقيقي https://autexa.ae ما اتفتحش من الكلاود (الشبكة حاجباه)، فالألوان والخدمات والكلام **افتراضات**:
  - البراند: أسود فحمي `#0E0F12` + برتقالي `#FF6B2C`. الخطوط: Space Grotesk (لاتيني) و Cairo (عربي).
  - الخدمات المفترضة: بيع السيارات، تمويل سهل، صيانة وخدمة، ضمان موثوق.
  - Placeholders لسه محتاجة بيانات حقيقية: `[YOUR PHONE]`، `[QR CODE]`، اللوجو الحقيقي.

## إزاي يتشغّل / How to run

- ملفات `.dc.html` بتشتغل جوه محرر Design canvas على claude.ai (بتعتمد على `support.js` بتاع المحرر)، **مش صفحات HTML مستقلة**. افتح اللينك اللي فوق.
- عشان تعدّل: عدّل على الكانفاس مباشرة، أو عدّل الملفات هنا وانشرها تاني على نفس الكانفاس.
- لو هتتحول لصفحات عادية: انسخ اللي جوه `<x-dc>…</x-dc>`، واستبدل `{{accent}}` بـ `#FF6B2C`، وحط `<dc-import>` بالبنر المقابل (أو بصورته).

## البنرات / Banners

| الملف | المقاس على الشاشة | النسبة | مقاس طباعة مقترح |
|---|---|---|---|
| `Main.dc.html` | 1600×900 | 16:9 | منظر المعرض (Mockup) |
| `BrandWall.dc.html` | 1800×600 | 3:1 | 6م × 2م |
| `ServicesStrip.dc.html` | 2400×300 | 8:1 | 8م × 1م |
| `Pillar.dc.html` | 500×1250 | 2:5 | 1م × 2.5م (اتنين، يمين وشمال) |

## الميديا المطلوبة من Higgsfield

**المكان:** `autexa/media/`

**قاعدة:** ولّد الخلفيات **من غير أي كلام أو لوجو**، لأن موديلات الصور بتبوّظ العربي. الكلام موجود في التصميم وبيتركّب فوق الصورة.

### 1. `showroom-scene.jpg` — صورة المعرض كله
- **المقاس:** 16:9، يفضل 3840×2160.
- **المكان:** خلفية `Main.dc.html` (بدل الحيطة والأرضية والعربية المرسومة). البنرات بتتركّب فوق مساحاتها على الحيطة.
- **Prompt:**
  ```
  Photorealistic interior of a luxury car showroom in Dubai, wide-angle eye-level shot. The entire back wall is covered by large backlit printed banners: a long horizontal banner strip across the top, a huge wide banner in the center, and two tall vertical pillar banners on each side. Banners are matte black with bold orange (#FF6B2C) accent lines and minimal geometric design, no readable text. A sleek modern dark grey sedan parked in the center on a glossy polished concrete floor with soft reflections. Warm linear ceiling lights, premium atmosphere, clean, high-end automotive branding, 8k, sharp detail.
  ```

### 2. `brandwall-bg.jpg` — خلفية بنر الحيطة الرئيسي
- **المقاس:** 3:1، يفضل 5400×1800 (لو 3:1 مش متاح استخدم 21:9 وقصّها).
- **المكان:** خلفية `BrandWall.dc.html`. الكلام (AUTEXA والتاجلاين) على الشمال، فلازم الشمال يفضل فاضي.
- **Prompt:**
  ```
  Wide premium automotive banner background, matte black surface, thin glowing orange (#FF6B2C) horizontal accent line at the top, elegant minimal line-art silhouette of a modern sports car on the right side drawn in thin orange and white strokes, subtle large concentric curved lines in dark grey, lots of empty negative space on the left for text, no text, no logos, clean luxury style, print quality.
  ```

### 3. `services-strip-bg.jpg` — خلفية شريط الخدمات
- **المقاس:** 8:1، يفضل 4800×600 (ولّد 21:9 وقصّها).
- **المكان:** خلفية `ServicesStrip.dc.html` (اختياري، التصميم الحالي شغال بلون سادة).
- **Prompt:**
  ```
  Very wide horizontal banner background, clean light grey surface, solid orange (#FF6B2C) block on the far left, four evenly spaced empty sections separated by thin vertical grey dividers, minimal flat style, no text, no icons, premium automotive brand look.
  ```

### 4. `pillar-bg.jpg` — خلفية بنر العمود
- **المقاس:** 2:5، يفضل 1500×3750 (ولّد 9:16 وقصّها).
- **المكان:** خلفية `Pillar.dc.html`. الكلام في النص، والفنار يكون في التلت اللي تحت.
- **Prompt:**
  ```
  Tall vertical premium banner background, matte black, thin orange (#FF6B2C) accent bar near the top, dramatic close-up of a modern car headlight glowing in the dark at the bottom third, cinematic lighting, large empty dark space in the middle for text, no text, no logos, luxury automotive advertising style.
  ```

### 5. `showroom-loop.mp4` — فيديو المعرض (اختياري)
- **المقاس:** 16:9، 1920×1080 أو أعلى، 5 لـ 10 ثواني، loop.
- **المكان:** نسخة متحركة من `Main.dc.html`، تتعرض على شاشة أو سوشيال. Image-to-video من `showroom-scene.jpg`.
- **Prompt:**
  ```
  Slow cinematic dolly-in toward the car, ceiling lights softly flicker on one by one, subtle reflections moving on the polished floor, banners glowing.
  ```

## بعد توليد الميديا

1. حط الملفات في `autexa/media/` بنفس الأسماء اللي فوق.
2. ركّبها كخلفيات في البنرات المقابلة (على الكانفاس: ارفعها كـ asset واستخدم الـ `/_blob/…` url في `background-image`).
3. لسه محتاجين من كريم: اللوجو الحقيقي، الألوان الرسمية، رقم التليفون، والخدمات الحقيقية.
