const express = require('express');
const cors = require('cors');
const axios = require('axios');
const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

let db;

async function initDatabase() {
    // Open SQLite database (file-based, no server needed)
    db = await open({
        filename: './leads.db',
        driver: sqlite3.Database
    });

    // Create table if not exists
    await db.exec(`
        CREATE TABLE IF NOT EXISTS leads (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            customer_name TEXT,
            email TEXT,
            original_text TEXT,
            sentiment_score REAL,
            sentiment_label TEXT,
            urgency_level TEXT,
            keywords TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    console.log('✅ SQLite database initialized');
}

// API Endpoint: Submit text for analysis
app.post('/api/analyze', async (req, res) => {
    const { text, customerName, customerEmail } = req.body;

    if (!text) {
        return res.status(400).json({ error: 'Text is required' });
    }

    try {
        // Call Python sentiment service
        const pythonResponse = await axios.post('http://localhost:5001/analyze', { text });
        const analysis = pythonResponse.data;

        // Store in SQLite
        const result = await db.run(
            `INSERT INTO leads (customer_name, email, original_text, sentiment_score, sentiment_label, urgency_level, keywords)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [customerName || 'Anonymous', customerEmail || '', text, analysis.sentiment_score, analysis.sentiment_label, analysis.urgency_level, JSON.stringify(analysis.keywords)]
        );

        res.json({
            success: true,
            lead_id: result.lastID,
            analysis: analysis
        });

    } catch (error) {
        console.error('Error:', error.message);
        res.status(500).json({ error: 'Analysis failed', details: error.message });
    }
});

// API Endpoint: Get all leads
app.get('/api/leads', async (req, res) => {
    try {
        const rows = await db.all(
            'SELECT id, customer_name, original_text, sentiment_score, sentiment_label, urgency_level, created_at FROM leads ORDER BY created_at DESC LIMIT 50'
        );
        res.json({ leads: rows });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', database: 'SQLite' });
});

// Start server
async function start() {
    await initDatabase();

    app.listen(5000, () => {
        console.log('🚀 Node.js backend running on port 5000');
        console.log('   Using SQLite (no MySQL needed!)');
    });
}

start();