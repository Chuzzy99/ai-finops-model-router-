# 🧠 LLM Cost-Latency Router

> **An intelligent AI routing layer that minimizes LLM inference costs and latency by dynamically selecting the most appropriate language model based on prompt complexity.**

![Python](https://img.shields.io/badge/Python-3.10+-blue?logo=python)
![FastAPI](https://img.shields.io/badge/FastAPI-Production-009688?logo=fastapi)
![Scikit-Learn](https://img.shields.io/badge/Scikit--Learn-ML-orange?logo=scikitlearn)
![Streamlit](https://img.shields.io/badge/Streamlit-Dashboard-FF4B4B?logo=streamlit)
![SQLite](https://img.shields.io/badge/SQLite-Database-003B57?logo=sqlite)
![License](https://img.shields.io/badge/License-MIT-green)


---

## 📖 Overview

Large Language Models differ significantly in cost, speed, and reasoning capability. Using the most powerful model for every request is often unnecessary and expensive.

**LLM Cost-Latency Router** intelligently analyzes incoming prompts using Machine Learning and automatically routes them to the most cost-effective model.

- 🟢 **Simple prompts** → Fast & inexpensive models
- 🔵 **Complex prompts** → Advanced reasoning models

This approach maintains high-quality responses while significantly reducing inference costs and improving response times.

---

## 🎯 Key Benefits

- 💰 Reduce LLM API costs
- ⚡ Improve response latency
- 🤖 Automatic ML-based prompt classification
- 📊 Monitor routing decisions and analytics
- 🔌 Easily switch between multiple LLM providers

---

# 🏗️ System Architecture

```text
                   User Prompt
                        │
                        ▼
                FastAPI API Server
                        │
             Start Request Timer
                        │
                        ▼
          TF-IDF Complexity Classifier
         (Scikit-Learn ML Pipeline)
                        │
        ┌───────────────┴───────────────┐
        │                               │
        ▼                               ▼
   Easy Prompt                     Complex Prompt
        │                               │
        ▼                               ▼
 Fast/Cheap LLM                 Advanced LLM
 (Llama 3 8B)                   (Llama 3 70B)
        │                               │
        └───────────────┬───────────────┘
                        ▼
             SQLite Analytics Logger
        (Latency • Cost • Selected Model)
                        │
                        ▼
               JSON API Response
```

---

# ✨ Features

### 🧠 Intelligent Prompt Routing

Uses a TF-IDF + Scikit-Learn classifier to estimate prompt complexity in milliseconds.

---

### 💸 Cost Optimization

Routes requests to the cheapest model capable of handling the task, significantly lowering API expenses.

---

### ⚡ Low Latency

Simple requests bypass expensive reasoning models, resulting in much faster response times.

---

### 🔄 Multi-Provider Support

Powered by **LiteLLM**, enabling seamless integration with:

- OpenAI
- Groq
- Anthropic
- Gemini
- Ollama
- Local Models
- Together AI
- OpenRouter
- and many more

---

### 📊 Real-Time Analytics Dashboard

Built with Streamlit to visualize:

- Routing distribution
- Average latency
- Estimated API cost
- Model usage statistics
- Historical request logs

---

### 🚀 Production Ready

- Async FastAPI
- High concurrency
- SQLite logging
- Modular architecture
- Easily extensible

---

# 📂 Project Structure

```text
llm-cost-latency-router/

│
├── app/
│   ├── main.py
│   ├── router.py
│   ├── classifier.py
│   ├── logger.py
│   └── models.py
│
├── dashboard/
│   └── app.py
│
├── scripts/
│   └── train_and_test.py
│
├── data/
│
├── models/
│
├── logs/
│
├── requirements.txt
├── .env.example
└── README.md
```

---

# 🚀 Quick Start

## 1. Clone the Repository

```bash
git clone https://github.com/yourusername/llm-cost-latency-router.git

cd llm-cost-latency-router
```

---

## 2. Create Virtual Environment

### Windows

```bash
python -m venv venv

venv\Scripts\activate
```

### Linux / macOS

```bash
python3 -m venv venv

source venv/bin/activate
```

---

## 3. Install Dependencies

```bash
pip install -r requirements.txt
```

---

## 4. Configure Environment Variables

Rename

```
.env.example
```

to

```
.env
```

Then add your Groq API key.

```env
GROQ_API_KEY=your_groq_api_key_here
```

---

## 5. Train the Prompt Classifier

```bash
python scripts/train_and_test.py
```

---

## 6. Start the API

```bash
uvicorn app.main:app --reload
```

API Documentation

```
http://localhost:8000/docs
```

---

## 7. Launch Analytics Dashboard

Open another terminal and run

```bash
streamlit run dashboard/app.py --server.headless true
```

Dashboard URL

```
http://localhost:8501
```

---

# 📊 Example Routing

| Prompt | Complexity | Selected Model |
|---------|------------|----------------|
| What is Python? | Easy | Llama 3 8B |
| Summarize this article | Easy | Llama 3 8B |
| Solve this optimization problem | Hard | Llama 3 70B |
| Design a distributed system | Hard | Llama 3 70B |

---

# 📈 Analytics Collected

Every request logs:

- Prompt complexity score
- Selected model
- Estimated API cost
- Response latency
- Timestamp
- Token usage

Stored locally using SQLite.

---

# 🛠️ Tech Stack

| Category | Technologies |
|-----------|--------------|
| Backend | FastAPI, Uvicorn |
| Machine Learning | Scikit-Learn, TF-IDF |
| LLM Gateway | LiteLLM |
| LLM Provider | Groq API |
| Dashboard | Streamlit |
| Database | SQLite |
| Data Analysis | Pandas |
| Environment | Python, dotenv |

---

# 🔮 Future Improvements

- Redis caching
- Semantic complexity classifier using embeddings
- Cost prediction models
- User authentication
- Docker support
- Kubernetes deployment
- Grafana monitoring
- PostgreSQL support
- Multi-agent routing
- Adaptive reinforcement learning router

---

# 🤝 Contributing

Contributions are welcome!

1. Fork the repository

2. Create a feature branch

```bash
git checkout -b feature/my-feature
```

3. Commit your changes

```bash
git commit -m "Add new feature"
```

4. Push your branch

```bash
git push origin feature/my-feature
```

5. Open a Pull Request

---

# 📄 License

This project is licensed under the **MIT License**.

---

# ⭐ Support

If you found this project useful, consider giving it a ⭐ on GitHub.

It helps others discover the project and motivates future development.

---

## 👨‍💻 Author

**Syeda Sumayya**

Software Engineer • AI Engineer • Full-Stack Developer

Building scalable AI systems, intelligent automation, and modern web applications.
