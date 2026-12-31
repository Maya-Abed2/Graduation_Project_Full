import os
import time
from dotenv import load_dotenv
from google import genai

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")
client = genai.Client(api_key=api_key, http_options={"timeout": 45000}) if api_key else None

PRIMARY_MODEL = os.getenv("GEMINI_PRIMARY_MODEL", "gemini-3.5-flash-lite")
BACKUP_MODEL = os.getenv("GEMINI_BACKUP_MODEL", "gemini-3.8-flash")


def _generate_with_retry(model_name: str, prompt: str, retries: int = 2) -> str:
    last_error = None
    for attempt in range(retries + 1):
        try:
            response = client.models.generate_content(
                model=model_name,
                contents=prompt,
            )
            if response and response.text:
                return response.text
            raise ValueError("Empty response received from Gemini model.")
        except Exception as e:
            last_error = e
            msg = str(e)
            is_transient = ("503" in msg) or ("UNAVAILABLE" in msg) or ("429" in msg)
            if attempt < retries and is_transient:
                time.sleep(1.5 * (attempt + 1))
                continue
            raise last_error


def ask_legal_brain(user_query: str, retrieved_docs: list = None):
    if not client:
        print("❌ Error: GEMINI_API_KEY is missing from environment variables.")
        return {
            "answer": "حدث خطأ في النظام: مفتاح الـ API غير معرف في بيئة العمل.",
            "retrieved_articles": []
        }

    docs = retrieved_docs or []
    print("\n================ DEBUG RAG INPUT ================")
    print(f"User Query Received: {user_query}")
    print(f"Docs Received: {len(docs)}")
    print("=================================================\n")

    sources_list = []
    if docs:
        context_lines = []
        for doc in docs:
            if isinstance(doc, dict):
                meta = doc.get("metadata") or {}
                source = meta.get("law_name", "قانون أردني")
                article = meta.get("article", "")
                text = doc.get("text", str(doc))
            else:
                source = "قانون أردني"
                article = ""
                text = str(doc)

            context_lines.append(f"- المصدر: {source} (مادة {article}): {text}")
            sources_list.append({
                "law": source,
                "article": article,
                "text": text
            })
        context_text = "\n".join(context_lines)
    else:
        context_text = "لا توجد نصوص قانونية مسجلة مسبقاً في قاعدة البيانات لهذه الحالة."

    system_prompt = f"""
أنت مستشار قانوني خبير متخصص في التشريعات والقوانين الأردنية.
مهمتك هي الإجابة على استفسار المستخدم بناءً على النصوص القانونية المرفقة إن وجدت، والخلفية القانونية للتشريعات الأردنية.

[النصوص القانونية المتاحة]:
{context_text}

[سؤال المستخدم]:
{user_query}

[التعليمات]:
1. أجب بلغة عربية سليمة وبأسلوب قانوني واضح ومهني.
2. استشهد بالمواد القانونية الأردنية المناسبة.
3. اجعل الإجابة منظمة في نقاط وواضحة للمستخدم.
"""

    try:
        answer = _generate_with_retry(PRIMARY_MODEL, system_prompt, retries=2)
    except Exception as e:
        print(f"⚠️ Primary Model Error ({PRIMARY_MODEL}): {e}")
        try:
            answer = _generate_with_retry(BACKUP_MODEL, system_prompt, retries=1)
        except Exception as err:
            print(f"❌ Backup Model Error ({BACKUP_MODEL}): {err}")
            answer = "عذراً، حدث خطأ أثناء الاتصال بالمستشار الذكي. يرجى المحاولة بعد قليل."

    return {
        "answer": answer,
        "retrieved_articles": sources_list
    }


def get_legal_advice(query: str, retrieved_docs: list = None):
    res = ask_legal_brain(query, retrieved_docs)
    if isinstance(res, dict):
        return res.get("answer", "لم يتم الحصول على رد.")
    return str(res)