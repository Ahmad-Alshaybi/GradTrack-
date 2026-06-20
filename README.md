<div align="center">

# 🎓 نظام إدارة مشاريع التخرج

نظام متكامل لمتابعة مشاريع التخرج يربط الطلاب بمشرفيهم ويدير مراحل المشروع من التخطيط حتى التسليم

![Stack](https://img.shields.io/badge/Backend-FastAPI-009688?style=flat-square&logo=fastapi)
![Stack](https://img.shields.io/badge/Frontend-Next.js-000000?style=flat-square&logo=next.js)
![Stack](https://img.shields.io/badge/Database-MySQL-4479A1?style=flat-square&logo=mysql)
![Stack](https://img.shields.io/badge/Deploy-Docker-2496ED?style=flat-square&logo=docker)
![Stack](https://img.shields.io/badge/Tunnel-Cloudflare-F38020?style=flat-square&logo=cloudflare)

</div>

---

## 📋 المميزات

- **ثلاثة أدوار:** طالب، مشرف، سوبر أدمن — كل واحد بصلاحياته الخاصة
- **نظام مراحل:** التخطيط ← التطوير ← الاختبار ← التسليم (لا يمكن تخطي مرحلة)
- **طلبات اعتماد:** الطالب يطلب، المشرف يقبل أو يرفض مع ملاحظات
- **دردشة فورية** لكل مشروع عبر WebSocket
- **إشعارات فورية** عند الموافقة أو الرفض
- **واجهة عربية RTL** بخطوط مناسبة لكبار السن
- **نشر سهل** عبر Docker Compose + Cloudflare Tunnel

---

## 🏗️ التقنيات

| الطبقة | التقنية |
|--------|---------|
| Backend | Python 3.12 + FastAPI + SQLAlchemy |
| Frontend | Next.js 14 + Tailwind CSS |
| Database | MySQL 8.0 |
| Auth | JWT (python-jose + passlib) |
| Real-time | WebSocket (FastAPI native) |
| Proxy | Nginx |
| Deploy | Docker Compose |
| Tunnel | Cloudflare Tunnel (cloudflared) |

---

## 📁 هيكل المشروع

```
project/
├── docker-compose.yml
├── .env.example
├── README.md
├── SETUP.md
│
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── main.py
│   └── app/
│       ├── config.py
│       ├── database.py
│       ├── models/
│       │   ├── user.py
│       │   ├── project.py
│       │   ├── approval_request.py
│       │   ├── message.py
│       │   └── notification.py
│       ├── routers/
│       │   ├── auth.py
│       │   ├── student.py
│       │   ├── supervisor.py
│       │   ├── admin.py
│       │   ├── chat.py
│       │   └── notifications.py
│       ├── core/
│       │   ├── security.py
│       │   └── dependencies.py
│       └── websocket/
│           └── manager.py
│
├── frontend/
│   ├── Dockerfile
│   ├── package.json
│   ├── next.config.js
│   ├── tailwind.config.js
│   ├── lib/
│   │   ├── api.js         # Axios client
│   │   ├── store.js       # Zustand state
│   │   └── ws.js          # WebSocket helpers
│   ├── components/
│   │   ├── ui/
│   │   │   ├── DashboardLayout.js
│   │   │   ├── Sidebar.js
│   │   │   └── StageProgress.js
│   │   └── chat/
│   │       └── ChatBox.js
│   └── app/
│       ├── login/
│       ├── student/
│       │   ├── page.js           # قائمة المشاريع
│       │   ├── profile/
│       │   ├── projects/[id]/    # تفاصيل المشروع
│       │   └── notifications/
│       ├── supervisor/
│       │   ├── page.js           # لوحة التحكم
│       │   ├── projects/
│       │   ├── students/
│       │   └── notifications/
│       └── admin/
│           ├── page.js           # لوحة التحكم
│           ├── users/
│           ├── projects/
│           └── notifications/
│
├── nginx/
│   └── nginx.conf
├── cloudflare/
│   └── config.yml
└── mysql/
    └── init.sql
```

---

## 🗄️ قاعدة البيانات

```
users
  id, name, email, password_hash, role, status, supervisor_id

projects
  id, title, description, student_id, supervisor_id
  current_stage, status
  planning_approved, development_approved, testing_approved, delivery_approved

approval_requests
  id, project_id, stage, status, student_notes, supervisor_notes

messages
  id, project_id, user_id, body

notifications
  id, user_id, project_id, type, title, body, is_read
```

**العلاقات:** مشرف → طلاب → مشاريع → رسائل + طلبات اعتماد + إشعارات

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint | الوصف |
|--------|----------|-------|
| POST | `/api/auth/register` | تسجيل حساب |
| POST | `/api/auth/login` | تسجيل الدخول |
| POST | `/api/auth/logout` | تسجيل الخروج |
| GET | `/api/auth/me` | بيانات المستخدم الحالي |

### الطالب
| Method | Endpoint | الوصف |
|--------|----------|-------|
| GET | `/api/student/projects` | مشاريعي |
| POST | `/api/student/projects` | إنشاء مشروع |
| GET | `/api/student/projects/:id` | تفاصيل مشروع |
| PUT | `/api/student/projects/:id` | تعديل (قبل اعتماد التخطيط) |
| POST | `/api/student/projects/:id/approval-request` | طلب اعتماد |
| GET | `/api/student/profile` | ملفي الشخصي |

### المشرف
| Method | Endpoint | الوصف |
|--------|----------|-------|
| GET | `/api/supervisor/dashboard` | إحصائيات |
| GET | `/api/supervisor/projects` | مشاريع طلابي |
| GET | `/api/supervisor/projects/:id` | تفاصيل + طلبات اعتماد |
| POST | `/api/supervisor/approval-requests/:id/approve` | قبول |
| POST | `/api/supervisor/approval-requests/:id/reject` | رفض |
| GET | `/api/supervisor/students` | قائمة طلابي |
| POST | `/api/supervisor/students/:id/reset-password` | إعادة كلمة مرور |

### السوبر أدمن
| Method | Endpoint | الوصف |
|--------|----------|-------|
| GET | `/api/admin/dashboard` | إحصائيات عامة |
| GET | `/api/admin/users` | جميع المستخدمين |
| GET | `/api/admin/projects` | جميع المشاريع |
| POST | `/api/admin/supervisors` | إنشاء مشرف |
| PUT | `/api/admin/users/:id/status` | تفعيل / تعطيل |
| POST | `/api/admin/users/:id/reset-password` | إعادة كلمة مرور |

### الدردشة والإشعارات
| Method | Endpoint | الوصف |
|--------|----------|-------|
| GET | `/api/projects/:id/messages` | رسائل مشروع |
| POST | `/api/projects/:id/messages` | إرسال رسالة |
| GET | `/api/notifications` | إشعاراتي |
| PUT | `/api/notifications/:id/read` | تعليم كمقروء |
| WS | `/ws/projects/:id?token=` | دردشة فورية |
| WS | `/ws/notifications?token=` | إشعارات فورية |

---

## 🚀 التشغيل السريع

### 1. استنسخ واعدّ البيئة
```bash
git clone <your-repo>
cd project
cp .env.example .env
nano .env   # عدّل كلمات المرور والإعدادات
```

### 2. إعداد Cloudflare Tunnel
```bash
# 1. اذهب لـ: https://one.dash.cloudflare.com
# 2. Zero Trust → Networks → Tunnels → Create a tunnel
# 3. نزّل credentials.json وضعه في cloudflare/
nano cloudflare/config.yml   # ضع Tunnel ID ودومينك
```

### 3. شغّل!
```bash
docker compose up -d --build
```

الواجهة ستكون متاحة على `http://localhost` وعبر دومينك في Cloudflare.

### حساب الدخول الافتراضي
```
البريد:  admin@system.local
كلمة المرور:  Admin@1234
```
> ⚠️ غيّر كلمة المرور فوراً بعد أول دخول!

---

## ⚙️ الإعدادات (.env)

```env
# قاعدة البيانات
MYSQL_ROOT_PASSWORD=...
MYSQL_DATABASE=graduation_db
MYSQL_USER=appuser
MYSQL_PASSWORD=...

# Backend
SECRET_KEY=...   # سلسلة عشوائية 32+ حرف
ACCESS_TOKEN_EXPIRE_MINUTES=1440

# Frontend
NEXT_PUBLIC_API_URL=https://yourdomain.com/api
NEXT_PUBLIC_WS_URL=wss://yourdomain.com/ws
```

---

## 📜 قواعد العمل

- الطالب لا يرى إلا مشاريعه
- المشرف لا يرى إلا مشاريع طلابه المرتبطين به
- لا يمكن تعديل العنوان/الوصف بعد اعتماد مرحلة التخطيط
- لا يمكن إرسال طلب اعتماد جديد إذا كان هناك طلب معلّق
- لا يمكن تخطي مراحل المشروع — يجب اعتماد كل مرحلة قبل الانتقال للتالية
- لا يمكن للمشرف اعتماد مشروع لا يتبع له

---

## 🛠️ أوامر مفيدة

```bash
# عرض الـ logs
docker compose logs -f

# logs خدمة معينة
docker compose logs -f backend

# إيقاف
docker compose down

# إعادة بناء خدمة بعد تعديل
docker compose up -d --build backend
docker compose up -d --build frontend

# الدخول على MySQL
docker compose exec mysql mysql -u appuser -p graduation_db

# حالة الـ Tunnel
docker compose logs cloudflared

# API Docs (Swagger)
# افتح: http://localhost/api/docs
```

---

## 📄 الترخيص

للاستخدام الأكاديمي والتعليمي.
