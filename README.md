# gaims — لعبة بناء المدينة للأطفال (Expo / React Native)

تطبيق iOS و Android مبني من نموذج `Gaims Vivid.dc.html`: واجهة عربية RTL، خريطة متساوية القياس، وحفظ محلي فقط.

## التشغيل

```bash
npm install
npx expo start
```

ثم افتح التطبيق في Expo Go أو اضغط `i` / `a` للمحاكي. للتحقق من الأنواع: `npx tsc --noEmit`.

## البنية

- `App.tsx` — تحميل الخطوط، الخلفيات، وتبديل الشاشات.
- `src/game.ts` — قواعد اللعبة والنصوص (المباني، السعادة، الاحتياجات، الأوسمة).
- `src/useGame.ts` — الحالة والحفظ في AsyncStorage (المفتاح `gaims-vivid-v1`).
- `src/theme.ts` — ألوان التصميم (محوّلة من oklch إلى hex) والظلال والخطوط.
- `src/components/CityMap.tsx` — الخريطة: إسقاط `rotateX(50°) rotateZ(45°)` مرسوم بـ react-native-svg.
- `src/components/Overlays.tsx` — شريط التنقل، لوحة البناء، الإشعار، ملخص الصباح، بوابة الوالدين.
- `src/screens/` — الترحيب، المدينة، الجريدة، السكان، الإنجازات.

## البناء والرفع للمتاجر (EAS)

الإعداد في `eas.json`، ومعرّف التطبيق في `app.json` (`com.gaims.app` مؤقت — غيّره قبل أول بناء).

```bash
npm install -g eas-cli
eas login
eas init
```

- نسخة تجريبية APK للأندرويد: `npm run build:preview`
- نسخة المتاجر (AAB + IPA): `npm run build:production`
- الرفع إلى Google Play و App Store: `npm run submit:production`

رقم البناء يُدار من خوادم EAS ويزداد تلقائياً في ملف `production`. الرفع إلى Google Play يذهب إلى مسار الاختبار الداخلي كمسودة.
