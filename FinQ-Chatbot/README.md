# FinQ – AI Finance Assistant (Python / Flask + Groq Qwen3)

FinQ is a finance-only AI assistant and financial calculator suite built with Flask, Groq API, and the `qwen/qwen3-32b` model.

## Project Structure

```text
FinQ-Chatbot/
├── .env.example
├── .gitignore
├── app.py
├── requirements.txt
├── templates/
│   └── index.html
└── static/
    ├── style.css
    └── script.js
```

## Setup Instructions

1. Create and activate a virtual environment:
   ```bash
   cd FinQ-Chatbot
   python3 -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Configure your Groq API key:
   ```bash
   cp .env.example .env
   # Edit .env and set GROQ_API_KEY=your_actual_groq_api_key
   ```
4. Run the Flask server:
   ```bash
   python app.py
   ```
5. Open `http://127.0.0.1:5000` in your browser.
