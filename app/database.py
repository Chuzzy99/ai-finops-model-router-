# app/database.py
import sqlite3
import os

DB_PATH = "router_logs.db"

def init_db():
    """Creates the database and table if they don't exist."""
    if not os.path.exists(DB_PATH):
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        # Create a table to store our routing history
        cursor.execute('''
            CREATE TABLE logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
                prompt TEXT,
                routing_decision TEXT,
                complexity_score REAL,
                model_used TEXT,
                latency_seconds REAL,
                cost_usd REAL
            )
        ''')
        conn.commit()
        conn.close()
        print("Database created successfully!")

def log_request(data: dict):
    """Saves a single routing request to the database."""
    # Extract the specific data we want to save
    llm_data = data.get("llm_response", {})
    
    # Only save if there wasn't an error calling the LLM
    if "error" not in llm_data:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        cursor.execute('''
            INSERT INTO logs (
                prompt, routing_decision, complexity_score, 
                model_used, latency_seconds, cost_usd
            ) VALUES (?, ?, ?, ?, ?, ?)
        ''', (
            data.get("input_prompt"),
            data.get("routing_decision"),
            data.get("complexity_score"),
            llm_data.get("model_used"),
            llm_data.get("latency_seconds"),
            llm_data.get("cost_usd")
        ))
        conn.commit()
        conn.close()