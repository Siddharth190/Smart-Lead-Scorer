import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import './App.css';

function App() {
  const [text, setText] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [leads, setLeads] = useState([]);

  const API_URL = 'http://localhost:5000';

  // Fetch leads on load
  useEffect(() => {
    fetchLeads();
    // Refresh leads every 10 seconds
    const interval = setInterval(fetchLeads, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchLeads = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/leads`);
      setLeads(response.data.leads || []);
    } catch (error) {
      console.error('Error fetching leads:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/api/analyze`, {
        text,
        customerName,
        customerEmail
      });
      setResult(response.data.analysis);

      // High urgency alert simulation
      if (response.data.analysis.urgency_level === 'High') {
        setTimeout(() => {
          alert(`⚠️ HIGH URGENCY ALERT!\n\nCustomer: ${customerName || 'Anonymous'}\nSentiment: ${response.data.analysis.sentiment_label}\nUrgency: High\n\nThis lead requires immediate attention!`);
        }, 100);
      }

      fetchLeads(); // Refresh the list
      setText(''); // Clear form
      setCustomerName('');
      setCustomerEmail('');
    } catch (error) {
      console.error('Error:', error);
      alert('Analysis failed. Make sure backend servers are running.');
    }
    setLoading(false);
  };

  // Export to CSV
  const exportToCSV = () => {
    const headers = ['Customer', 'Email', 'Message', 'Sentiment', 'Score', 'Urgency', 'Date', 'Keywords'];
    const csvData = leads.map(lead => [
      lead.customer_name || 'Anonymous',
      lead.email || '',
      `"${(lead.original_text || '').replace(/"/g, '""')}"`,
      lead.sentiment_label || 'N/A',
      lead.sentiment_score || 0,
      lead.urgency_level || 'N/A',
      new Date(lead.created_at).toLocaleString(),
      lead.keywords || 'N/A'
    ]);

    const csvContent = [headers, ...csvData].map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leads_export_${new Date().toISOString().slice(0,19)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Get chart data
  const getChartData = () => {
    const sentimentCount = { Positive: 0, Neutral: 0, Negative: 0 };
    const urgencyCount = { High: 0, Medium: 0, Low: 0 };

    leads.forEach(lead => {
      if (lead.sentiment_label) sentimentCount[lead.sentiment_label]++;
      if (lead.urgency_level) urgencyCount[lead.urgency_level]++;
    });

    return {
      sentiment: Object.entries(sentimentCount).map(([name, value]) => ({ name, value })),
      urgency: Object.entries(urgencyCount).map(([name, value]) => ({ name, value }))
    };
  };

  const getUrgencyColor = (urgency) => {
    switch(urgency) {
      case 'High': return '#dc3545';
      case 'Medium': return '#ffc107';
      default: return '#28a745';
    }
  };

  const getSentimentEmoji = (label) => {
    switch(label) {
      case 'Positive': return '😊';
      case 'Negative': return '😠';
      default: return '😐';
    }
  };

  const COLORS = { Positive: '#28a745', Neutral: '#ffc107', Negative: '#dc3545' };
  const URGENCY_COLORS = { High: '#dc3545', Medium: '#ffc107', Low: '#28a745' };
  const chartData = getChartData();

  return (
    <div className="App">
      <header className="header">
        <h1>🎯 Smart Lead Scorer</h1>
        <p>AI-Powered Sentiment & Urgency Analysis for Enterprises</p>
      </header>

      <div className="container">
        <div className="input-section">
          <h2>📝 Submit Customer Message</h2>
          <form onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Customer Name (optional)"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="input-field"
            />
            <input
              type="email"
              placeholder="Customer Email (optional)"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              className="input-field"
            />
            <textarea
              placeholder="Paste customer email, chat message, or feedback here..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows="5"
              className="text-area"
              required
            />
            <button type="submit" disabled={loading} className="submit-btn">
              {loading ? (
                <span className="loading-spinner"></span>
              ) : (
                '🔍 Analyze Sentiment'
              )}
            </button>
          </form>

          {result && (
            <div className="result-card slide-in">
              <h3>Analysis Result</h3>
              <div className="result-grid">
                <div className="result-item">
                  <span className="label">Sentiment:</span>
                  <span className={`value sentiment-${result.sentiment_label.toLowerCase()}`}>
                    {getSentimentEmoji(result.sentiment_label)} {result.sentiment_label}
                  </span>
                </div>
                <div className="result-item">
                  <span className="label">Score:</span>
                  <span className="value">{result.sentiment_score}</span>
                </div>
                <div className="result-item">
                  <span className="label">Urgency:</span>
                  <span className="value" style={{ color: getUrgencyColor(result.urgency_level), fontWeight: 'bold' }}>
                    ⚡ {result.urgency_level}
                  </span>
                </div>
                <div className="result-item">
                  <span className="label">Keywords:</span>
                  <span className="value">{result.keywords?.join(', ') || 'None'}</span>
                </div>
                <div className="result-item full-width">
                  <span className="label">Original Text:</span>
                  <span className="value">{result.original_text}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="leads-section">
          <div className="section-header">
            <h2>📊 Recent Leads</h2>
            <div className="header-buttons">
              <button onClick={fetchLeads} className="refresh-btn" title="Refresh leads">
                🔄 Refresh
              </button>
              <button onClick={exportToCSV} className="export-btn" disabled={leads.length === 0}>
                📎 Export CSV
              </button>
            </div>
          </div>

          {leads.length === 0 ? (
            <div className="empty-state">
              <p>No leads yet. Submit a message above.</p>
            </div>
          ) : (
            <div className="leads-table">
              <table>
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Message Preview</th>
                    <th>Sentiment</th>
                    <th>Urgency</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {leads.map((lead) => (
                    <tr key={lead.id} className={`urgency-${lead.urgency_level?.toLowerCase()}`}>
                      <td className="customer-name">{lead.customer_name || 'Anonymous'}</td>
                      <td className="message-preview">{lead.original_text?.substring(0, 60)}...</td>
                      <td className={`sentiment-${lead.sentiment_label?.toLowerCase()}`}>
                        {getSentimentEmoji(lead.sentiment_label)} {lead.sentiment_label}
                      </td>
                      <td className="urgency-cell" style={{ color: getUrgencyColor(lead.urgency_level), fontWeight: 'bold' }}>
                        ⚡ {lead.urgency_level}
                      </td>
                      <td className="time-cell">{new Date(lead.created_at).toLocaleTimeString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Analytics Dashboard */}
      {leads.length > 0 && (
        <div className="analytics-section">
          <h2>📈 Analytics Dashboard</h2>
          <div className="charts-container">
            <div className="chart-card">
              <h3>Sentiment Distribution</h3>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={chartData.sentiment}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {chartData.sentiment.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[entry.name]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="chart-card">
              <h3>Urgency Levels</h3>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={chartData.urgency}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="value" name="Count">
                    {chartData.urgency.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={URGENCY_COLORS[entry.name]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Summary Stats */}
          <div className="stats-cards">
            <div className="stat-card">
              <div className="stat-value">{leads.length}</div>
              <div className="stat-label">Total Leads</div>
            </div>
            <div className="stat-card high">
              <div className="stat-value">{leads.filter(l => l.urgency_level === 'High').length}</div>
              <div className="stat-label">High Urgency</div>
            </div>
            <div className="stat-card negative">
              <div className="stat-value">{leads.filter(l => l.sentiment_label === 'Negative').length}</div>
              <div className="stat-label">Negative Sentiment</div>
            </div>
            <div className="stat-card positive">
              <div className="stat-value">{leads.filter(l => l.sentiment_label === 'Positive').length}</div>
              <div className="stat-label">Positive Sentiment</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;