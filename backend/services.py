import json
import requests
from backend.prompts import insurance_instruction_prompt, general_instruction_prompt, rag_instruction
from backend.utils import (
    split_text_into_chunks,
    create_faiss_index,
    retrieve_relevant_chunks,
    get_gemini_response,
    extract_text_from_pdf
)
from backend.schemas import (
    HackRxRunRequest,
    HackRxRunResponse,
    StructuredAnswer,
    Citation
)

# === Keywords that trigger general classification ===
general_knowledge_keywords = [
    "ai", "artificial intelligence", "machine learning", "history", "science", "weather", "sports",
    "technology", "physics", "chemistry", "biology", "geography", "what is", "who is", "where is",
    "how does", "define", "explain", "general", "math", "space", "universe", "quantum", "medicine"
]

def classify_query(query: str) -> str:
    query_lower = query.lower()
    for keyword in general_knowledge_keywords:
        if keyword in query_lower:
            return "general"
    return "insurance"

async def process_hackrx_run(request: HackRxRunRequest) -> HackRxRunResponse:
    document_url = request.documents
    questions = request.questions
    is_scanned = request.is_scanned

    # 📥 Download PDF
    try:
        print(f"📥 Downloading document from: {document_url}")
        response = requests.get(document_url)
        if response.status_code != 200:
            raise Exception(f"Failed to download document: {response.status_code}")
        file_bytes = response.content
    except Exception as e:
        print(f"❌ Error downloading PDF: {e}")
        return HackRxRunResponse(answers=[
            StructuredAnswer(
                question=q,
                answer=f"❌ Failed to download PDF: {str(e)}",
                response_type="error",
                citations=[]
            ) for q in questions
        ])

    # 📄 Extract text from PDF
    try:
        document_text = extract_text_from_pdf(file_bytes)
        if not document_text:
            raise Exception("Document text is empty after extraction.")
    except Exception as e:
        print(f"❌ Error extracting text: {e}")
        return HackRxRunResponse(answers=[
            StructuredAnswer(
                question=q,
                answer=f"❌ Failed to extract document text: {str(e)}",
                response_type="error",
                citations=[]
            ) for q in questions
        ])

    # 🧠 Embed and index chunks
    chunks = split_text_into_chunks(document_text)
    faiss_index = create_faiss_index(chunks)

    structured_answers = []

    for query in questions:
        query_type = classify_query(query)

        # 🔍 Retrieve relevant chunks
        top_chunks = retrieve_relevant_chunks(faiss_index, query)
        context = "\n".join(top_chunks)

        # 📝 Prepare prompt
        if query_type == "general":
            prompt = general_instruction_prompt.format(context=context, query=query)
        else:
            prompt = rag_instruction.format(context=context, query=query)

        # 🤖 Gemini response
        raw_response = get_gemini_response(prompt)

        try:
            # Graceful parse of response
            if not isinstance(raw_response, dict) or "data" not in raw_response:
                raise ValueError("Missing 'data' key in Gemini response")

            answer = raw_response["data"]["answer"]
            response_type = raw_response.get("type", "unknown")
            citations_data = raw_response["data"].get("citations", [])

            citations = [Citation(**c) for c in citations_data]

            structured_answers.append(
                StructuredAnswer(
                    question=query,
                    answer=answer,
                    response_type=response_type,
                    citations=citations
                )
            )

        except Exception as e:
            print(f"❌ Failed to parse Gemini response: {e}")
            print("🧠 Raw Gemini response:", raw_response)

            structured_answers.append(
                StructuredAnswer(
                    question=query,
                    answer=f"❌ Failed to parse Gemini response: {str(e)}",
                    response_type="error",
                    citations=[]
                )
            )

    return HackRxRunResponse(answers=structured_answers)