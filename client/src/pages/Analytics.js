import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  BarElement, 
  LineElement,
  PointElement,
  ArcElement,
  Title, 
  Tooltip, 
  Legend 
} from 'chart.js';
import { Bar, Line, Pie, Doughnut } from 'react-chartjs-2';
import { FiDownload, FiList, FiArrowLeft, FiClock, FiUsers, FiFileText } from 'react-icons/fi';
import { analyticsAPI, formAPI } from '../services/api';
import './Analytics.css';

ChartJS.register(
  CategoryScale, 
  LinearScale, 
  BarElement, 
  LineElement,
  PointElement,
  ArcElement,
  Title, 
  Tooltip, 
  Legend
);

function Analytics() {
  const { id } = useParams();
  const [forms, setForms] = useState([]);
  const [selectedFormId, setSelectedFormId] = useState(id || null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    fetchForms();
    if (!id) {
      fetchSummary();
    }
  }, []);

  useEffect(() => {
    if (selectedFormId) {
      fetchAnalytics(selectedFormId);
    }
  }, [selectedFormId]);

  const fetchForms = async () => {
    try {
      const response = await formAPI.getAll();
      setForms(response.data);
      if (response.data.length > 0 && !selectedFormId) {
        setSelectedFormId(response.data[0]._id);
      }
    } catch (err) {
      console.error('Failed to fetch forms');
    }
  };

  const fetchSummary = async () => {
    try {
      const response = await analyticsAPI.getSummary();
      setSummary(response.data);
    } catch (err) {
      console.error('Failed to fetch summary');
    }
  };

  const fetchAnalytics = async (formId) => {
    try {
      setLoading(true);
      const response = await analyticsAPI.getFormAnalytics(formId);
      setAnalytics(response.data);
    } catch (err) {
      console.error('Failed to fetch analytics');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const response = await analyticsAPI.exportCSV(selectedFormId);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${analytics.formTitle}-responses.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Failed to export data');
    }
  };

  const formatTime = (seconds) => {
    if (seconds < 60) return `${seconds}s`;
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const renderFieldChart = (field) => {
    const colors = [
      '#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6',
      '#EC4899', '#06B6D4', '#84CC16', '#F97316', '#6366F1'
    ];

    if (field.type === 'select' || field.type === 'radio') {
      const labels = Object.keys(field.data);
      const data = Object.values(field.data);
      
      return (
        <Doughnut
          data={{
            labels,
            datasets: [{
              data,
              backgroundColor: colors.slice(0, labels.length),
              borderWidth: 0
            }]
          }}
          options={{
            responsive: true,
            plugins: {
              legend: { position: 'bottom' }
            }
          }}
        />
      );
    }

    if (field.type === 'checkbox') {
      const labels = Object.keys(field.data);
      const data = Object.values(field.data);
      
      return (
        <Bar
          data={{
            labels,
            datasets: [{
              label: 'Selections',
              data,
              backgroundColor: colors[0]
            }]
          }}
          options={{
            responsive: true,
            plugins: { legend: { display: false } },
            scales: {
              y: { beginAtZero: true, ticks: { stepSize: 1 } }
            }
          }}
        />
      );
    }

    if (field.type === 'rating' && field.data.distribution) {
      const maxRating = Math.max(...Object.keys(field.data.distribution).map(Number));
      const labels = [...Array(maxRating)].map((_, i) => `${i + 1} Star${i === 0 ? '' : 's'}`);
      const data = labels.map((_, i) => field.data.distribution[i + 1] || 0);
      
      return (
        <Bar
          data={{
            labels,
            datasets: [{
              label: 'Ratings',
              data,
              backgroundColor: '#FBBF24'
            }]
          }}
          options={{
            responsive: true,
            plugins: { legend: { display: false } },
            scales: {
              y: { beginAtZero: true, ticks: { stepSize: 1 } }
            }
          }}
        />
      );
    }

    if (field.type === 'number' && field.data.statistics) {
      const stats = field.data.statistics;
      return (
        <div className="stats-display">
          <div className="stat-item">
            <span className="stat-label">Min</span>
            <span className="stat-value">{stats.min}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Max</span>
            <span className="stat-value">{stats.max}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Average</span>
            <span className="stat-value">{stats.average.toFixed(1)}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Median</span>
            <span className="stat-value">{stats.median}</span>
          </div>
        </div>
      );
    }

    if ((field.type === 'text' || field.type === 'textarea') && field.data.responses) {
      return (
        <div className="text-responses">
          {field.data.responses.slice(0, 5).map((response, i) => (
            <div key={i} className="text-response-item">
              "{response}"
            </div>
          ))}
          {field.data.responses.length > 5 && (
            <p className="text-sm text-muted">
              +{field.data.responses.length - 5} more responses
            </p>
          )}
        </div>
      );
    }

    return <p className="text-muted">No visualization available</p>;
  };

  if (!selectedFormId && forms.length === 0) {
    return (
      <div className="container">
        <div className="empty-state card">
          <h3>No forms to analyze</h3>
          <p>Create a form first to see analytics</p>
          <Link to="/builder" className="btn btn-primary">Create Form</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="analytics-header">
        <div>
          <h1>Analytics</h1>
          <p className="text-muted">View response statistics and insights</p>
        </div>
        
        <div className="analytics-actions">
          <select
            value={selectedFormId || ''}
            onChange={(e) => setSelectedFormId(e.target.value)}
            className="form-select"
          >
            {forms.map(form => (
              <option key={form._id} value={form._id}>
                {form.title}
              </option>
            ))}
          </select>
          
          {analytics && analytics.totalResponses > 0 && (
            <>
              <Link 
                to={`/responses/${selectedFormId}`} 
                className="btn btn-secondary"
              >
                <FiList />
                View Responses
              </Link>
              <button className="btn btn-primary" onClick={handleExport}>
                <FiDownload />
                Export CSV
              </button>
            </>
          )}
        </div>
      </div>

      {loading ? (
        <div className="loading-overlay">
          <div className="spinner"></div>
        </div>
      ) : analytics ? (
        <>
          {/* Summary Cards */}
          <div className="grid grid-4 mb-4">
            <div className="stat-card">
              <div className="stat-icon">
                <FiUsers />
              </div>
              <div>
                <div className="stat-number">{analytics.totalResponses}</div>
                <div className="stat-title">Total Responses</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <FiFileText />
              </div>
              <div>
                <div className="stat-number">{Object.keys(analytics.fieldAnalytics).length}</div>
                <div className="stat-title">Questions</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <FiClock />
              </div>
              <div>
                <div className="stat-number">
                  {analytics.averageCompletionTime > 0 
                    ? formatTime(analytics.averageCompletionTime) 
                    : 'N/A'}
                </div>
                <div className="stat-title">Avg. Completion Time</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <FiList />
              </div>
              <div>
                <div className="stat-number">
                  {analytics.responsesTrend?.length > 0 
                    ? analytics.responsesTrend[analytics.responsesTrend.length - 1].count 
                    : 0}
                </div>
                <div className="stat-title">Latest Day Responses</div>
              </div>
            </div>
          </div>

          {analytics.totalResponses === 0 ? (
            <div className="card">
              <div className="empty-state">
                <h3>No responses yet</h3>
                <p>Share your form to start collecting responses</p>
              </div>
            </div>
          ) : (
            <>
              {/* Response Trend */}
              {analytics.responsesTrend?.length > 1 && (
                <div className="card mb-4">
                  <div className="card-header">
                    <h3>Response Trend</h3>
                  </div>
                  <div className="card-body">
                    <Line
                      data={{
                        labels: analytics.responsesTrend.map(r => r.date),
                        datasets: [{
                          label: 'Responses',
                          data: analytics.responsesTrend.map(r => r.count),
                          borderColor: '#4F46E5',
                          backgroundColor: 'rgba(79, 70, 229, 0.1)',
                          fill: true,
                          tension: 0.3
                        }]
                      }}
                      options={{
                        responsive: true,
                        plugins: { legend: { display: false } },
                        scales: {
                          y: { beginAtZero: true, ticks: { stepSize: 1 } }
                        }
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Field Analytics */}
              <h2 className="section-title">Question Analytics</h2>
              <div className="grid grid-2">
                {Object.values(analytics.fieldAnalytics).map(field => (
                  <div key={field.fieldId} className="card">
                    <div className="card-header">
                      <h4>{field.label}</h4>
                      <span className="badge badge-primary">{field.type}</span>
                    </div>
                    <div className="card-body">
                      <p className="response-count">{field.responses} responses</p>
                      {renderFieldChart(field)}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </>
      ) : (
        <div className="card">
          <div className="empty-state">
            <h3>Select a form to view analytics</h3>
          </div>
        </div>
      )}
    </div>
  );
}

export default Analytics;
