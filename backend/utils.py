import io
import json
import os
from typing import List, Optional

from PyPDF2 import PdfReader
import docx
import tiktoken
from pdf2image import convert_from_bytes
import pytesseract
from PIL import Image

from langchain_community.vectorstores import FAISS
from langchain_community.embeddings import HuggingFaceEmbeddings

from dotenv import load_dotenv
import google.generativeai as genai

# === Load .env and Configure Gemini ===
load_dotenv()
api_key = os.getenv("GEMINI_API_KEY")
if not api_key:
    raise ValueError("❌ GEMINI_API_KEY not found in .env file")

genai.configure(api_key=api_key)
gemini_model = genai.GenerativeModel("gemini-1.5-pro")  # ✅ Gemini Pro model

# === Constants ===
MAX_TOKENS_PER_CHUNK = 1000
DEFAULT_EMBEDDING_MODEL = "sentence-transformers/all-MiniLM-L6-v2"

# === Document Parsing ===

def extract_text_from_pdf(file_bytes: bytes) -> Optional[str]:
    try:
        reader = PdfReader(io.BytesIO(file_bytes))
        text = ""
        for page in reader.pages:
            extracted = page.extract_text()
            if extracted:
                text += extracted + "\n"
        return text.strip() if text.strip() else extract_text_from_pdf_with_ocr(file_bytes)
    except Exception as e:
        print("❌ PDF parsing error:", e)
        return extract_text_from_pdf_with_ocr(file_bytes)

def extract_text_from_pdf_with_ocr(file_bytes: bytes) -> Optional[str]:
    try:
        images = convert_from_bytes(file_bytes)
        text = ""
        for image in images:
            text += pytesseract.image_to_string(image) + "\n"
        return text.strip()
    except Exception as e:
        print("❌ OCR error:", e)
        return None

def extract_text_from_docx(file_bytes: bytes) -> Optional[str]:
    try:
        doc = docx.Document(io.BytesIO(file_bytes))
        return "\n".join([para.text for para in doc.paragraphs if para.text.strip()])
    except Exception as e:
        print("❌ DOCX parsing error:", e)
        return None

def extract_text_from_files(files: List[bytes]) -> Optional[str]:
    all_text = []
    for file_bytes in files:
        try:
            if file_bytes.startswith(b'PK'):  # DOCX file signature
                text = extract_text_from_docx(file_bytes)
            else:
                text = extract_text_from_pdf(file_bytes)
            if text:
                all_text.append(text)
        except Exception as e:
            print("⚠️ File skipped due to error:", e)
    return "\n".join(all_text) if all_text else None

# === Tokenization & Chunking ===

def count_tokens(text: str, model: str = "gpt-4") -> int:
    try:
        encoding = tiktoken.encoding_for_model(model)
    except KeyError:
        encoding = tiktoken.get_encoding("cl100k_base")
    return len(encoding.encode(text))

def split_text_into_chunks(text: str, max_tokens: int = MAX_TOKENS_PER_CHUNK, model: str = "gpt-4") -> List[str]:
    try:
        encoding = tiktoken.encoding_for_model(model)
    except KeyError:
        encoding = tiktoken.get_encoding("cl100k_base")

    words = text.split()
    chunks, current_chunk = [], []
    current_tokens = 0

    for word in words:
        word_token_len = len(encoding.encode(word + " "))
        if current_tokens + word_token_len > max_tokens:
            chunks.append(" ".join(current_chunk))
            current_chunk = [word]
            current_tokens = word_token_len
        else:
            current_chunk.append(word)
            current_tokens += word_token_len

    if current_chunk:
        chunks.append(" ".join(current_chunk))

    return chunks

# === FAISS Embedding + Semantic Search ===

def create_faiss_index(chunks: List[str]) -> FAISS:
    try:
        embeddings = HuggingFaceEmbeddings(model_name=DEFAULT_EMBEDDING_MODEL)
        return FAISS.from_texts(chunks, embeddings)
    except Exception as e:
        print("❌ FAISS indexing error:", e)
        raise

def retrieve_relevant_chunks(faiss_index: FAISS, query: str, k: int = 5) -> List[str]:
    try:
        results = faiss_index.similarity_search(query, k=k)
        return [doc.page_content for doc in results]
    except Exception as e:
        print("❌ FAISS retrieval error:", e)
        return []

def get_top_k_chunks(text: str, query: str, k: int = 5) -> List[str]:
    chunks = split_text_into_chunks(text)
    index = create_faiss_index(chunks)
    return retrieve_relevant_chunks(index, query, k)

# === Gemini Response Handler (Fixed) ===

def clean_json_block(raw_text: str) -> str:
    """Remove markdown code fences and keep pure JSON."""
    raw_text = raw_text.strip()
    if raw_text.startswith("```json"):
        raw_text = raw_text[len("```json"):].strip()
    if raw_text.startswith("```"):
        raw_text = raw_text[3:].strip()
    if raw_text.endswith("```"):
        raw_text = raw_text[:-3].strip()
    return raw_text

def get_gemini_response(prompt: str) -> dict:
    try:
        response = gemini_model.generate_content(prompt)
        raw_text = (response.text or "").strip()
        print("🧠 Gemini raw response:", raw_text)

        # Clean triple-backtick JSON formatting
        raw_text = clean_json_block(raw_text)

        # Try to parse JSON
        parsed = json.loads(raw_text)

        # Standardize return format
        if isinstance(parsed, dict):
            # Case 1: Gemini already returned structured format
            if "type" in parsed and "data" in parsed:
                return parsed
            # Case 2: Raw dict with answer key
            elif "answer" in parsed:
                return {
                    "type": parsed.get("type", "unknown"),
                    "data": {
                        "answer": parsed.get("answer", ""),
                        "citations": parsed.get("citations", [])
                    }
                }

        # If parsing gave something unexpected
        return {
            "type": "unknown",
            "data": {
                "answer": str(parsed),
                "citations": []
            }
        }

    except Exception as e:
        print("❌ Error in get_gemini_response:", e)
        return {
            "type": "error",
            "data": {
                "answer": f"Failed to parse Gemini response: {str(e)}",
                "citations": []
            }
        }
