# app/main.py
from fastapi import FastAPI
from pydantic import BaseModel
from app.classifier import PromptClassifier
from app.llm_client import call_llm
from app.database import init_db, log_request  # NEW: Import database functions

app = FastAPI(
    title="LLM Cost-Latency Router",
    description="An API that routes prompts to cheap or expensive LLMs based on complexity."
)

classifier = PromptClassifier()

# NEW: Create the database file when the server starts
init_db() 

class PromptRequest(BaseModel):
    prompt: str

@app.post("/route")
def route_prompt(request: PromptRequest):
    # 1. Classify the prompt
    classification = classifier.predict(request.prompt)
    
    # 2. Route to the correct LLM
    llm_result = call_llm(request.prompt, classification["label"])
    
    # 3. Combine everything into one neat response
    final_response = {
        "input_prompt": request.prompt,
        "routing_decision": classification["label"],
        "complexity_score": classification["complexity_score"],
        "llm_response": llm_result
    }

    # NEW: Save to database before returning
    log_request(final_response)

    return final_response

@app.get("/health")
def health_check():
    return {"status": "Router is running!"}