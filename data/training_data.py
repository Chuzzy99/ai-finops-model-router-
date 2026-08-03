# data/training_data.py

# Easy prompts: Factual, simple formatting, basic logic
EASY_PROMPTS = [
    "What is the capital of France?",
    "Write a hello world program in Python.",
    "Who wrote Romeo and Juliet?",
    "What is 2 + 2?",
    "Translate 'good morning' to Spanish.",
    "What is the boiling point of water?",
    "Give me a list of 3 primary colors.",
    "What does HTML stand for?",
    "Who painted the Mona Lisa?",
    "What is the formula for the area of a circle?",
    "Define the word 'ephemeral'.",
    "What year did World War II end?",
    "How many days are in a leap year?",
    "What is the largest planet in our solar system?",
    "Write a short email to call in sick tomorrow."
]

# Hard prompts: Complex reasoning, multi-step logic, code architecture, deep analysis
HARD_PROMPTS = [
    "Refactor this monolithic Python script into a clean, maintainable microservices architecture using FastAPI and RabbitMQ.",
    "Explain the theoretical implications of quantum entanglement on classical cryptography, assuming P != NP.",
    "Debug this concurrent async Python code that is causing a race condition and deadlock in my database connection pool.",
    "Compare and contrast the attention mechanisms in Transformer-XL versus Sparse Transformer for long-context language modeling.",
    "Design a highly available, distributed SQL database schema for a global ride-sharing app that handles 100k writes per second.",
    "Write a custom PyTorch autograd function for a novel activation function and explain its backward pass gradient flow.",
    "Analyze the macroeconomic impact of shifting from fiat currency to a decentralized Bitcoin standard over a 10-year period.",
    "Implement a A* pathfinding algorithm in C++ that dynamically avoids moving obstacles in a 3D space.",
    "Critique this research paper on RAG evaluation metrics and propose a statistically rigorous alternative methodology.",
    "Optimize the time complexity of this O(n^3) dynamic programming problem to O(n log n) and prove its correctness."
]