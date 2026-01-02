import React, { useState } from 'react';
import { FiX, FiZap, FiCheck } from 'react-icons/fi';
import { aiAPI } from '../services/api';
import './AIAssistant.css';

const FORM_TYPES = [
  { value: 'survey', label: 'Survey' },
  { value: 'feedback', label: 'Feedback Form' },
  { value: 'registration', label: 'Registration' },
  { value: 'contact', label: 'Contact Form' },
  { value: 'application', label: 'Application' },
  { value: 'quiz', label: 'Quiz/Assessment' },
  { value: 'order', label: 'Order Form' },
  { value: 'general', label: 'General' }
];

function AIAssistant({ onClose, onApply, currentPurpose }) {
  const [purpose, setPurpose] = useState(currentPurpose || '');
  const [formType, setFormType] = useState('general');
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState(null);
  const [error, setError] = useState(null);

  const handleGenerate = async () => {
    if (!purpose.trim()) {
      setError('Please enter a form purpose');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await aiAPI.generateForm(purpose, formType);
      setSuggestions(response.data);
    } catch (err) {
      // Display the server error message if available
      const errorMessage = err.response?.data?.message || 
        'Failed to generate suggestions. Please try again.';
      setError(errorMessage);
      console.error('AI Generation Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = () => {
    if (suggestions) {
      onApply(suggestions);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal ai-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>
            <FiZap className="ai-icon" />
            AI Form Generator
          </h2>
          <button className="btn btn-icon btn-secondary" onClick={onClose}>
            <FiX />
          </button>
        </div>

        <div className="modal-body">
          {!suggestions ? (
            <>
              <p className="ai-description">
                Describe what your form is for, and AI will suggest the best fields and questions.
              </p>

              <div className="form-group">
                <label className="form-label">Form Type</label>
                <select
                  value={formType}
                  onChange={(e) => setFormType(e.target.value)}
                  className="form-select"
                >
                  {FORM_TYPES.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Form Purpose</label>
                <textarea
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  className="form-textarea"
                  placeholder="E.g., Customer satisfaction survey for an e-commerce website to understand shopping experience..."
                  rows={4}
                />
              </div>

              {error && (
                <div className="ai-error">{error}</div>
              )}

              <button 
                className="btn btn-primary btn-lg btn-block"
                onClick={handleGenerate}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div className="spinner"></div>
                    Generating...
                  </>
                ) : (
                  <>
                    <FiZap />
                    Generate Form
                  </>
                )}
              </button>
            </>
          ) : (
            <div className="ai-results">
              <div className="result-header">
                <h3>{suggestions.title}</h3>
                <p>{suggestions.description}</p>
              </div>

              <div className="suggested-fields">
                <h4>Suggested Fields ({suggestions.fields?.length || 0})</h4>
                <div className="fields-preview">
                  {suggestions.fields?.map((field, index) => (
                    <div key={index} className="field-preview-item">
                      <span className="field-preview-type">{field.type}</span>
                      <span className="field-preview-label">
                        {field.label}
                        {field.required && <span className="required">*</span>}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {suggestions && (
          <div className="modal-footer">
            <button 
              className="btn btn-secondary"
              onClick={() => setSuggestions(null)}
            >
              Regenerate
            </button>
            <button 
              className="btn btn-primary"
              onClick={handleApply}
            >
              <FiCheck />
              Apply to Form
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default AIAssistant;
