import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { formAPI, responseAPI } from '../services/api';
import FormRenderer from '../components/FormRenderer';
import './PublicForm.css';

function PublicForm() {
  const { shareableLink } = useParams();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [confirmationMessage, setConfirmationMessage] = useState('');
  const [startTime] = useState(Date.now());

  useEffect(() => {
    fetchForm();
  }, [shareableLink]);

  const fetchForm = async () => {
    try {
      const response = await formAPI.getByShareableLink(shareableLink);
      setForm(response.data);
    } catch (err) {
      setError('Form not found or no longer accepting responses');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (answers) => {
    try {
      setSubmitting(true);
      const completionTime = Math.round((Date.now() - startTime) / 1000);
      
      const response = await responseAPI.submit({
        formId: form._id,
        answers,
        metadata: { completionTime }
      });
      
      setConfirmationMessage(response.data.message);
      setSubmitted(true);
    } catch (err) {
      setError('Failed to submit response. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="public-form-page">
        <div className="loading-overlay">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="public-form-page">
        <div className="public-form-container">
          <div className="error-state">
            <h2>Oops!</h2>
            <p>{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="public-form-page">
        <div className="public-form-container">
          <div className="success-state">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
            <h2>Thank You!</h2>
            <p>{confirmationMessage}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="public-form-page">
      <div className="public-form-container">
        <FormRenderer 
          form={form} 
          onSubmit={handleSubmit}
          submitting={submitting}
        />
      </div>
    </div>
  );
}

export default PublicForm;
