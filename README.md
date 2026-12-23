# ⚖️ Instant Legal Consulting (Legal Bot 2026)

منصة ذكية للاستشارات القانونية الفورية وتحليل القضايا (Arabic-First / RTL) مبنية لخدمة **القانون الأردني** (قانون العقوبات، القانون المدني، وأصول المحاكمات المدنية والجزائية) باستخدام تقنية **RAG (Retrieval-Augmented Generation)** لضمان إجابات موثقة بالمواد القانونية وتقليل الهلوسة.

---

## ✨ أبرز الميزات
- **الاستشارات القانونية الفورية (Legal Chat):** طرح أسئلة قانونية باللغة العربية والحصول على إجابات مبنية على النصوص التشريعية الأردنية مع ذكر رقم المادة واسم القانون.
- **محلل القضايا (Case Analyzer):** رفع ملفات القضايا (`PDF` / `DOCX`) أو لصق الوقائع لتحليل التكييف القانوني، الأركان، الدفوع، والإجراءات.
- **نظام مصادقة وصلاحيات (JWT):** يدعم حسابات المتدربين (مع حد محاولات مجانية) والمحامين/المشتركين.
- **قواعد بيانات متجهة معزولة (ChromaDB):** فصل المجالات القانونية (`chroma_penal_db`, `chroma_civil_db`, `chroma_procedures_db`) لرفع دقة الاسترجاع.
- **استمرارية وموثوقية:** استخدام نماذج Google Gemini مع آلية Fallback تلقائية عند الضغط أو تعثر النموذج الأساسي.

---

## 🛠️ التقنيات المستخدمة (Tech Stack)
- **Frontend:** Next.js, React, Tailwind CSS (واجهة عربية RTL).
- **Backend:** FastAPI (Python), JWT Authentication.
- **AI & Vector DB:** Google Gemini API, ChromaDB.

---

## 📋 المتطلبات الأساسية (Prerequisites)
قبل تنزيل المشروع وتشغيله، تأكد من تثبيت البرامج التالية على جهازك:
1. **Git** لاستنساخ المشروع.
2. **Python** (يفضل إصدار 3.10 أو أحدث).
3. **Node.js** (إصدار 18 أو أحدث) مع `npm`.
4. **مفتاح Google Gemini API Key** (يمكنك الحصول عليه مجاناً من [Google AI Studio](https://aistudio.google.com/)).

---

## 🚀 طريقة التنزيل والتشغيل خطوة بخطوة

### 1. استنساخ المشروع (Clone)
افتح التيرمينال ونفّذ:
```bash
git clone [https://github.com/Maya-Abed2/Graduation_Project_Full.git](https://github.com/Maya-Abed2/Graduation_Project_Full.git)
cd Graduation_Project_Full
