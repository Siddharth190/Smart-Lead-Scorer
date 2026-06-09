# 🚀 Smart Lead Scorer

An AI-powered Lead Scoring and Customer Sentiment Analysis platform that automatically analyzes customer messages, determines sentiment, identifies urgency, extracts important keywords, and stores results for business intelligence and customer support prioritization.

---

## 📌 Features

### 🤖 Sentiment Analysis
Analyze customer messages and classify them as:

- Positive
- Neutral
- Negative

Using Natural Language Processing (NLP) powered by TextBlob.

### ⚡ Urgency Detection

Automatically categorizes messages into:

- High Priority
- Medium Priority
- Low Priority

Based on:

- Sentiment score
- Customer intent
- Urgency keywords
- Complaint indicators

### 🔍 Keyword Extraction

Extracts important keywords from customer messages for:

- Lead qualification
- Customer intent analysis
- Sales insights
- Support ticket categorization

### 📊 Lead Management Dashboard

Store and manage analyzed leads with:

- Customer information
- Sentiment score
- Sentiment label
- Urgency level
- Extracted keywords
- Timestamp

### 💾 SQLite Database Integration

Stores all lead information locally using SQLite.

No external database server required.

### 🌐 REST API

Provides API endpoints for:

- Sentiment analysis
- Lead submission
- Lead retrieval
- Health monitoring

---

# 🏗️ System Architecture

```text
+----------------+
| React Frontend |
+--------+-------+
         |
         v
+----------------+
| Node.js API    |
| Express Server |
+--------+-------+
         |
         v
+--------------------+
| Flask NLP Service  |
| TextBlob Analysis  |
+--------+-----------+
         |
         v
+----------------+
| SQLite DB      |
+----------------+
```

---

# 🛠️ Tech Stack

## Frontend

- React.js
- Axios
- Recharts

## Backend

- Node.js
- Express.js
- CORS

## AI/NLP Service

- Python
- Flask
- TextBlob
- NLTK

## Database

- SQLite3

---

# 📂 Project Structure

```text
Smart-Lead-Scorer/
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│
├── backend/
│   ├── server.js
│   ├── leads.db
│   ├── package.json
│
├── ai-service/
│   ├── app.py
│   ├── requirements.txt
│
├── .gitignore
│
└── README.md
```

---

# ⚙️ Installation

## 1️⃣ Clone Repository

```bash
git clone https://github.com/Siddharth190/Smart-Lead-Scorer.git

cd Smart-Lead-Scorer
```

---

## 2️⃣ Setup Python NLP Service

Navigate to the Python service folder:

```bash
cd ai-service
```

Create virtual environment:

```bash
python -m venv venv
```

Activate environment:

### Windows

```bash
venv\Scripts\activate
```

### Linux / Mac

```bash
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start service:

```bash
python app.py
```

The NLP service will run on:

```text
http://localhost:5001
```

---

## 3️⃣ Setup Backend

Navigate to backend folder:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Start backend:

```bash
npm start
```

Server runs on:

```text
http://localhost:5000
```

---

## 4️⃣ Setup Frontend

Navigate to frontend:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start application:

```bash
npm start
```

Frontend runs on:

```text
http://localhost:3000
```

---

# 📡 API Endpoints

## Analyze Lead

### Request

```http
POST /api/analyze
```

### Body

```json
{
  "customerName": "John Doe",
  "customerEmail": "john@example.com",
  "text": "My order has not arrived and I need help urgently."
}
```

### Response

```json
{
  "success": true,
  "lead_id": 1,
  "analysis": {
    "sentiment_score": -0.5,
    "sentiment_label": "Negative",
    "urgency_level": "High",
    "keywords": [
      "order",
      "arrived",
      "help",
      "urgently"
    ]
  }
}
```

---

## Get Leads

```http
GET /api/leads
```

Returns latest analyzed leads.

---

## Health Check

```http
GET /api/health
```

Response:

```json
{
  "status": "OK",
  "database": "SQLite"
}
```

---

# 🧠 AI Logic

The NLP service performs:

### Sentiment Analysis

Using TextBlob polarity scores:

```text
> 0.1  → Positive
< -0.1 → Negative
Else   → Neutral
```

### Urgency Classification

Checks for keywords such as:

```text
urgent
asap
immediately
critical
refund
fraud
system down
not working
```

And classifies:

```text
High
Medium
Low
```

### Keyword Extraction

Extracts meaningful words while removing:

- Stopwords
- Common filler words
- Irrelevant tokens

---

# 📈 Future Improvements

- OpenAI-powered lead scoring
- BERT-based sentiment analysis
- Customer churn prediction
- Lead conversion probability
- CRM integration
- Email notifications
- Analytics dashboard
- Role-based authentication
- Cloud deployment

---

# 🎯 Use Cases

- Customer Support Automation
- Lead Qualification
- Sales Prioritization
- Complaint Management
- Customer Feedback Analysis
- CRM Enhancement

---

# 👨‍💻 Author

**Siddharth Shetty**

GitHub:
https://github.com/Siddharth190

---

# ⭐ Support

If you found this project useful:

⭐ Star the repository

🍴 Fork the repository

🛠️ Contribute improvements

---

Built with ❤️ using React, Node.js, Flask, SQLite, and NLP.
