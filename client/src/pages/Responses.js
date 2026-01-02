import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiArrowLeft, FiTrash2, FiDownload, FiChevronDown, FiChevronUp } from 'react-icons/fi';
import { responseAPI, formAPI, analyticsAPI } from '../services/api';
import './Responses.css';

function Responses() {
  const { id } = useParams();
  const [form, setForm] = useState(null);
  const [responses, setResponses] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedResponse, setExpandedResponse] = useState(null);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [formRes, responsesRes] = await Promise.all([
        formAPI.getById(id),
        responseAPI.getByFormId(id)
      ]);
      setForm(formRes.data);
      setResponses(responsesRes.data.responses);
      setPagination(responsesRes.data.pagination);
    } catch (err) {
      console.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteResponse = async (responseId) => {
    if (!window.confirm('Delete this response?')) return;
    
    try {
      await responseAPI.delete(responseId);
      setResponses(responses.filter(r => r._id !== responseId));
    } catch (err) {
      alert('Failed to delete response');
    }
  };

  const handleDeleteAll = async () => {
    if (!window.confirm('Delete ALL responses? This cannot be undone.')) return;
    
    try {
      await responseAPI.deleteByFormId(id);
      setResponses([]);
    } catch (err) {
      alert('Failed to delete responses');
    }
  };

  const handleExport = async () => {
    try {
      const response = await analyticsAPI.exportCSV(id);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${form.title}-responses.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Failed to export data');
    }
  };

  const toggleExpand = (responseId) => {
    setExpandedResponse(expandedResponse === responseId ? null : responseId);
  };

  if (loading) {
    return (
      <div className="loading-overlay">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="responses-header">
        <div>
          <Link to={`/analytics/${id}`} className="back-link">
            <FiArrowLeft />
            Back to Analytics
          </Link>
          <h1>{form?.title} - Responses</h1>
          <p className="text-muted">{pagination?.total || 0} total responses</p>
        </div>
        
        {responses.length > 0 && (
          <div className="responses-actions">
            <button className="btn btn-secondary" onClick={handleExport}>
              <FiDownload />
              Export CSV
            </button>
            <button className="btn btn-danger" onClick={handleDeleteAll}>
              <FiTrash2 />
              Delete All
            </button>
          </div>
        )}
      </div>

      {responses.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <h3>No responses yet</h3>
            <p>Share your form to start collecting responses</p>
          </div>
        </div>
      ) : (
        <div className="responses-list">
          {responses.map((response, index) => (
            <div key={response._id} className="response-card card">
              <div 
                className="response-header"
                onClick={() => toggleExpand(response._id)}
              >
                <div className="response-info">
                  <span className="response-number">#{pagination.total - index}</span>
                  <span className="response-date">
                    {new Date(response.submittedAt).toLocaleString()}
                  </span>
                  {response.metadata?.completionTime && (
                    <span className="response-time">
                      {Math.round(response.metadata.completionTime / 60)}m {response.metadata.completionTime % 60}s
                    </span>
                  )}
                </div>
                <div className="response-actions">
                  <button 
                    className="btn btn-icon btn-sm btn-secondary"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteResponse(response._id);
                    }}
                  >
                    <FiTrash2 />
                  </button>
                  {expandedResponse === response._id ? <FiChevronUp /> : <FiChevronDown />}
                </div>
              </div>
              
              {expandedResponse === response._id && (
                <div className="response-details">
                  {response.answers.map((answer, i) => (
                    <div key={i} className="answer-item">
                      <div className="answer-label">{answer.fieldLabel}</div>
                      <div className="answer-value">
                        {Array.isArray(answer.value) 
                          ? answer.value.join(', ') 
                          : answer.value || '-'}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Responses;
