# سوار طويق | Tuwaiq Bracelet

نظام محاكاة مركز عمليات أمنية لمراقبة العناصر الأمنية الميدانية في الوقت الفعلي

## 🚀 Live Demo / رابط التشغيل المباشر

يمكن معاينة وتشغيل مشروع "Swar Tuwaiq" مباشرة عبر الرابط التالي:

[اضغط للتشغيل الآن](https://d3eabc7c-244d-4c14-823c-480638de29e8-00-3s56udmvvjy7u.riker.replit.dev/)

---.

## نظرة عامة

سوار طويق هو منصة تفاعلية تحاكي مركز عمليات أمنية (SOC) لمراقبة:
- المؤشرات الحيوية (نبضات القلب، درجة حرارة الجسم، ضغط الدم)
- البيانات البيئية (الموقع GPS، درجة الحرارة المحيطة، مستوى الضجيج)
- تنبيهات الطوارئ SOS

## المميزات

- واجهة عربية RTL بتصميم تكتيكي داكن
- محاكاة سيناريوهات متعددة (طبيعي، حريق، اشتباك، فقدان إشارة)
- زر SOS بضغطة مطولة 3 ثواني
- شاشة سوار رقمية عملية ومقاومة
- سجل أحداث في الوقت الفعلي
- رسوم بيانية للمؤشرات الحيوية

## التقنيات المستخدمة

### Frontend
- React 18 + TypeScript
- Tailwind CSS v4 + shadcn/ui
- TanStack React Query
- Framer Motion
- Recharts
- Wouter (routing)

### Backend
- Express.js + TypeScript
- PostgreSQL + Drizzle ORM

## التشغيل

```bash
# تثبيت الحزم
npm install

# تشغيل التطبيق
npm run dev
```

التطبيق سيعمل على المنفذ 5000.

## هيكل المشروع

```
├── client/              # الواجهة الأمامية
│   ├── src/
│   │   ├── pages/       # صفحات التطبيق
│   │   ├── components/  # مكونات UI
│   │   └── hooks/       # Custom hooks
│   └── index.html
├── server/              # الخادم
│   ├── routes.ts        # API endpoints
│   ├── storage.ts       # واجهة التخزين
│   └── db.ts            # اتصال قاعدة البيانات
├── shared/              # كود مشترك
│   └── schema.ts        # نموذج البيانات
└── package.json
```

## قاعدة البيانات

يتطلب التطبيق PostgreSQL. قم بتعيين متغير البيئة:

```
DATABASE_URL=postgresql://user:password@host:port/database
```

## الترخيص

MIT License
