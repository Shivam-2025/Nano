from pydantic import BaseModel
from typing import Optional, List, Literal, Union, Dict

# === Chat-based Schema (for interactive frontend use) ===

class Message(BaseModel):
    role: Literal["user", "ai"]
    content: str

class ChatRequest(BaseModel):
    message: str
    document_text: Optional[str] = None  # Full extracted text of uploaded document (optional)
    history: Optional[List[Message]] = []

# === HackRx RAG API Schemas ===

class HackRxRunRequest(BaseModel):
    documents: str  # Public URL to a single PDF or DOCX document
    questions: List[str]  # List of user queries
    is_scanned: Optional[bool] = False  # Whether OCR is required

# === Core Response Types ===

class Citation(BaseModel):
    clause_id: Optional[str] = None
    clause_name: Optional[str] = None
    page: Optional[int] = None

class StructuredAnswer(BaseModel):
    question: str
    answer: str  # AI-generated answer (plain text or markdown)
    response_type: Literal[
        "claim_eligibility",
        "comparison",
        "clause_extraction",
        "reimbursement_estimation",
        "recommendation",
        "capability_info",
        "unknown",
        "error",
        "text",               # ✅ Added this to avoid validation error
        "ai_reply"            # ✅ Optional: for chat-style generic answers
    ]
    citations: Optional[List[Citation]] = []

class HackRxRunResponse(BaseModel):
    answers: List[StructuredAnswer]

# === Chat Response Types (for UI rendering) ===

class DecisionResponse(BaseModel):
    type: Literal["claim_eligibility"]
    data: Dict

class ComparisonResponse(BaseModel):
    type: Literal["comparison"]
    data: Dict

class CapabilitiesResponse(BaseModel):
    type: Literal["capability_info"]
    data: Dict

class RecommendationResponse(BaseModel):
    type: Literal["recommendation"]
    data: Dict

class ExtractionResponse(BaseModel):
    type: Literal["clause_extraction"]
    data: Dict

class ReimbursementResponse(BaseModel):
    type: Literal["reimbursement_estimation"]
    data: Dict

class GenericAIResponse(BaseModel):
    type: Literal["ai_reply"]
    data: str

class ErrorResponse(BaseModel):
    type: Literal["error"]
    data: str

# Used in UI to render based on response type
ChatResponse = Union[
    DecisionResponse,
    ComparisonResponse,
    CapabilitiesResponse,
    RecommendationResponse,
    ExtractionResponse,
    ReimbursementResponse,
    GenericAIResponse,
    ErrorResponse
]
