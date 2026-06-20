# نظام مشاريع التخرج — دليل التشغيل

## المتطلبات
- Docker + Docker Compose
- حساب Cloudflare (للنشر العام)

---

## الخطوة 1: نسخ ملف الإعداد

```bash
cp .env.example .env
```

عدّل `.env` بقيمك الخاصة، خاصة:
- كلمات مرور قاعدة البيانات
- `SECRET_KEY` (سلسلة عشوائية طويلة)
- الدومين في `NEXT_PUBLIC_API_URL` و `NEXT_PUBLIC_WS_URL`

---

## الخطوة 2: إعداد Cloudflare Tunnel

1. اذهب إلى: https://one.dash.cloudflare.com
2. Zero Trust → Networks → Tunnels → Create a tunnel
3. اختر "Cloudflared" واتبع التعليمات
4. نزّل ملف `credentials.json` وضعه في مجلد `cloudflare/`
5. عدّل `cloudflare/config.yml`:
   - غيّر `YOUR_TUNNEL_ID` بالـ ID من الخطوة السابقة
   - غيّر `yourdomain.com` بدومينك

---

## الخطوة 3: تشغيل النظام

```bash
docker compose up -d --build
```

سيبدأ التشغيل بالترتيب: MySQL → Backend → Frontend → Nginx → Cloudflared

---

## الخطوة 4: أول دخول

- **سوبر أدمن**: `admin@system.local` / `Admin@1234`
  - ⚠️ غيّر كلمة المرور فوراً من قسم المستخدمين!

---

## الأوامر المفيدة

```bash
# عرض الـ logs
docker compose logs -f

# إيقاف كل شيء
docker compose down

# إعادة البناء بعد تعديل
docker compose up -d --build backend
docker compose up -d --build frontend

# الدخول على قاعدة البيانات
docker compose exec mysql mysql -u appuser -p graduation_db

# حالة الـ Cloudflare Tunnel
docker compose logs cloudflared
```

---

## هيكل المشروع

```
project/
├── docker-compose.yml       # تشغيل الخدمات
├── .env.example             # قالب الإعدادات
├── backend/                 # FastAPI
│   ├── app/
│   │   ├── models/          # جداول قاعدة البيانات
│   │   ├── routers/         # API Endpoints
│   │   ├── core/            # Auth & Security
│   │   └── websocket/       # WebSocket Manager
│   └── main.py
├── frontend/                # Next.js
│   ├── app/                 # الصفحات (App Router)
│   │   ├── login/
│   │   ├── student/
│   │   ├── supervisor/
│   │   └── admin/
│   ├── components/          # المكونات المشتركة
│   └── lib/                 # API client & Store
├── nginx/                   # Reverse Proxy
├── cloudflare/              # Tunnel config
└── mysql/                   # Database init
```

---

## الحسابات الافتراضية

| النوع      | البريد               | كلمة المرور |
|-----------|----------------------|-------------|
| سوبر أدمن | admin@system.local   | Admin@1234  |

المشرفون والطلاب تُنشأ من لوحة السوبر أدمن.

