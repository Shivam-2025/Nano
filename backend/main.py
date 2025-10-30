# backend/main.py
from fastapi import FastAPI, UploadFile, File, Form, Depends, HTTPException, Header, Body
from fastapi.middleware.cors import CORSMiddleware
from fastapi.openapi.utils import get_openapi
from typing import List
import json
import os
import aiohttp

from backend.schemas import HackRxRunRequest, HackRxRunResponse
from backend.services import process_hackrx_run

app = FastAPI()

# ✅ Bearer Auth support in Swagger
def custom_openapi():
    if app.openapi_schema:
        return app.openapi_schema
    openapi_schema = get_openapi(
        title="Insurion API",
        version="1.0.0",
        description="Insurance document question answering system",
        routes=app.routes,
    )
    openapi_schema["components"]["securitySchemes"] = {
        "BearerAuth": {
            "type": "http",
            "scheme": "bearer",
            "bearerFormat": "JWT"
        }
    }
    for path in openapi_schema["paths"].values():
        for method in path.values():
            method["security"] = [{"BearerAuth": []}]
    app.openapi_schema = openapi_schema
    return app.openapi_schema

app.openapi = custom_openapi

# ✅ Allow frontend to connect
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ✅ Hackathon Bearer Token
HACKATHON_TOKEN = "172493d61e1b2c77323c18193edbbac9966b503d057ee1bf3543b29bdcf1dac3"

# ✅ ROBUST Token Verification Logic (Standardizes the token)
def verify_token(authorization: str = Header(...)):
    """
    Dependency to check for the correct bearer token, handling multiple client behaviors
    by standardizing the token format.
    """
    # Remove any instances of "Bearer" (case-insensitive) and strip whitespace
    cleaned_token = authorization.replace("Bearer", "").strip()

    # Compare the cleaned token with the expected token
    if cleaned_token != HACKATHON_TOKEN:
        raise HTTPException(
            status_code=403,
            detail="Forbidden: Invalid token"
        )
    return True

# ✅ Protected endpoint
@app.post("/api/v1/hackrx/run", response_model=HackRxRunResponse, dependencies=[Depends(verify_token)])
async def hackrx_run(request: HackRxRunRequest):
    """
    Hackathon API endpoint to process a document URL and a list of questions.
    """
    print(f"Received request for document: {request.documents}")
    print(f"Questions to process: {request.questions}")
    try:
        response = await process_hackrx_run(request)
        return response
    except Exception as e:
        print("❌ Error in /hackrx/run endpoint:", e)
        raise HTTPException(status_code=500, detail=str(e))
