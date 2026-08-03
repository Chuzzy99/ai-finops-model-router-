# app/llm_client.py
import litellm
import time

# Define our model routing map
# Define our model routing map (Using FREE Groq models)
# Define our model routing map (Using FREE Groq models - Updated names)
MODEL_POOL = {
    "easy": "groq/llama-3.1-8b-instant",         # Updated free, fast model
    "hard": "groq/llama-3.3-70b-versatile"        # Updated free, smart model
}

def call_llm(prompt: str, complexity_label: str) -> dict:
    """
    Sends the prompt to the correct LLM based on complexity.
    Measures latency and calculates cost.
    """
    # 1. Pick the model
    model_name = MODEL_POOL.get(complexity_label, MODEL_POOL["easy"])
    
    # 2. Start timer
    start_time = time.time()
    
    try:
        # 3. Call the LLM using LiteLLM (handles the API formatting for us)
        response = litellm.completion(
            model=model_name,
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7
        )
        
        # 4. Stop timer
        latency = time.time() - start_time
        
        # 5. Extract answer and cost (LiteLLM calculates cost automatically!)
        answer = response.choices[0].message.content
        cost = response._hidden_params.get("response_cost", 0.0)
        
        return {
            "model_used": model_name,
            "answer": answer,
            "latency_seconds": round(latency, 3),
            "cost_usd": round(cost, 6)
        }
        
    except Exception as e:
        return {"error": str(e)}