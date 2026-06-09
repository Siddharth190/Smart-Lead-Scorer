import nltk
import ssl

try:
    _create_unverified_https_context = ssl._create_unverified_context
except AttributeError:
    pass
else:
    ssl._create_default_https_context = _create_unverified_https_context

try:
    nltk.data.find('tokenizers/punkt')
except LookupError:
    nltk.download('punkt')
    nltk.download('punkt_tab')
    nltk.download('averaged_perceptron_tagger')
    nltk.download('brown')

from flask import Flask, request, jsonify
from flask_cors import CORS
from textblob import TextBlob
import re

app = Flask(__name__)
CORS(app)


def extract_keywords(text):
    """Extract meaningful keywords from text"""
    words = re.findall(r'\b[a-zA-Z]{4,}\b', text.lower())
    stop_words = {'this', 'that', 'have', 'with', 'from', 'your', 'were', 'their', 'will', 'what', 'when', 'been',
                  'there', 'would', 'should', 'could', 'please', 'just'}
    filtered_words = [w for w in words if w not in stop_words]
    return list(set(filtered_words[:5]))


def analyze_urgency(sentiment_score, sentiment_label, text):
    """Determine urgency based on sentiment AND keywords"""
    text_lower = text.lower()

    # Positive messages are almost never urgent
    if sentiment_label == "Positive":
        return "Low"

    # Check for negation patterns first
    negation_patterns = [
        'not urgent', 'no rush', 'not critical', 'not important',
        'whenever', 'no problem', 'take your time', 'not an emergency',
        "don't need", "isn't urgent", 'just checking', 'just wanted',
        'thank you', 'thanks', 'great work', 'love your', 'not urgent'
    ]

    for pattern in negation_patterns:
        if pattern in text_lower:
            return "Low"

    # High urgency signals (for negative/neutral messages)
    high_signals = [
        'urgent', 'asap', 'immediately', 'critical', 'emergency',
        'production down', 'system down', 'not working', 'broken',
        'refund', 'disputing', 'charge', 'overdrawn', 'unacceptable',
        'fraud', 'terrible', 'horrible', 'never received', 'weeks ago',
        'where is my order', 'lost', 'missing', 'stolen'
    ]

    for signal in high_signals:
        if signal in text_lower:
            return "High"

    # Medium urgency for neutral complaints
    medium_signals = ['issue', 'problem', 'help', 'confused', 'clarify', 'checking']
    for signal in medium_signals:
        if signal in text_lower:
            return "Medium"

    # Very negative sentiment without urgency keywords
    if sentiment_score < -0.3:
        return "Medium"

    return "Low"


@app.route('/analyze', methods=['POST'])
def analyze_sentiment():
    data = request.get_json()

    if not data or 'text' not in data:
        return jsonify({'error': 'No text provided'}), 400

    text = data['text']

    # Perform sentiment analysis
    blob = TextBlob(text)
    sentiment_score = round(blob.sentiment.polarity, 3)

    # Determine sentiment label
    if sentiment_score > 0.1:
        sentiment_label = "Positive"
    elif sentiment_score < -0.1:
        sentiment_label = "Negative"
    else:
        sentiment_label = "Neutral"

    # Extract keywords and urgency
    keywords = extract_keywords(text)
    urgency = analyze_urgency(sentiment_score, sentiment_label, text)

    response = {
        'original_text': text,
        'sentiment_score': sentiment_score,
        'sentiment_label': sentiment_label,
        'urgency_level': urgency,
        'keywords': keywords,
        'word_count': len(text.split())
    }

    return jsonify(response)


if __name__ == '__main__':
    print("🚀 Sentiment Analysis Service Running on port 5001")
    app.run(port=5001, debug=True)