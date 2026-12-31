from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# استيراد الـ Routers الأساسية
from routers import history, auth, chat, lawyer
from database.session import Base, engine

# إنشاء الجداول الناقصة (إن وُجدت قاعدة بيانات جديدة)
Base.metadata.create_all(bind=engine)

# ترحيل آمن لقاعدة البيانات الحالية: إضافة أعمدة باقة الاشتراك إن لم تكن موجودة
with engine.begin() as conn:
    existing_columns = {
        row[1] for row in conn.exec_driver_sql("PRAGMA table_info(users)").fetchall()
    }
    if existing_columns:
        if "plan" not in existing_columns:
            conn.exec_driver_sql("ALTER TABLE users ADD COLUMN plan VARCHAR NOT NULL DEFAULT 'free'")
        if "plan_activated_at" not in existing_columns:
            conn.exec_driver_sql("ALTER TABLE users ADD COLUMN plan_activated_at DATETIME")
        if "payment_reference" not in existing_columns:
            conn.exec_driver_sql("ALTER TABLE users ADD COLUMN payment_reference VARCHAR")

# إنشاء تطبيق FastAPI
app = FastAPI(
    title="Instant Legal Consultant System",
    description="Backend API for Legal Bot System",
    version="1.0.0"
)

# إعداد الـ CORS للتوافق مع Next.js (port 3000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# تسجيل الـ Routers في السيرفر
app.include_router(auth.router)
app.include_router(history.router)
app.include_router(chat.router)
app.include_router(lawyer.router)  # 👈 تم إضافة راوتر تحليل قضايا المحامين هنا

@app.get("/", tags=["Health Check"])
def read_root():
    return {"message": "Legal Bot API is running successfully!"}