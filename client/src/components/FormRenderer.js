import React, { useState } from 'react';
import { FiStar, FiUpload } from 'react-icons/fi';
import './FormRenderer.css';

function FormRenderer({ form, onSubmit, isPreview = false, submitting = false }) {
  const [answers, setAnswers] = useState({});
  const [errors, setErrors] = useState({});

  const updateAnswer = (fieldId, value) => {
    setAnswers(prev => ({ ...prev, [fieldId]: value }));
    setErrors(prev => ({ ...prev, [fieldId]: null }));
  };

  const validate = () => {
    const newErrors = {};
    form.fields.forEach(field => {
      if (field.required) {
        const value = answers[field.id];
        if (value === undefined || value === '' || (Array.isArray(value) && value.length === 0)) {
          newErrors[field.id] = 'This field is required';
        }
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isPreview) {
      alert('This is a preview. Submission disabled.');
      return;
    }
    
    if (!validate()) return;

    const formattedAnswers = form.fields.map(field => ({
      fieldId: field.id,
      value: answers[field.id] || ''
    }));

    onSubmit(formattedAnswers);
  };

  const renderField = (field) => {
    const value = answers[field.id] || '';
    const error = errors[field.id];

    switch (field.type) {
      case 'text':
      case 'email':
      case 'phone':
        return (
          <input
            type={field.type === 'phone' ? 'tel' : field.type}
            value={value}
            onChange={(e) => updateAnswer(field.id, e.target.value)}
            placeholder={field.placeholder}
            className={`form-input ${error ? 'error' : ''}`}
          />
        );

      case 'textarea':
        return (
          <textarea
            value={value}
            onChange={(e) => updateAnswer(field.id, e.target.value)}
            placeholder={field.placeholder}
            className={`form-textarea ${error ? 'error' : ''}`}
            rows={4}
          />
        );

      case 'number':
        return (
          <input
            type="number"
            value={value}
            onChange={(e) => updateAnswer(field.id, e.target.value)}
            placeholder={field.placeholder}
            min={field.validation?.min}
            max={field.validation?.max}
            className={`form-input ${error ? 'error' : ''}`}
          />
        );

      case 'date':
        return (
          <input
            type="date"
            value={value}
            onChange={(e) => updateAnswer(field.id, e.target.value)}
            className={`form-input ${error ? 'error' : ''}`}
          />
        );

      case 'select':
        return (
          <select
            value={value}
            onChange={(e) => updateAnswer(field.id, e.target.value)}
            className={`form-select ${error ? 'error' : ''}`}
          >
            <option value="">Select an option...</option>
            {field.options?.map((option, i) => (
              <option key={i} value={option}>{option}</option>
            ))}
          </select>
        );

      case 'radio':
        return (
          <div className="options-group">
            {field.options?.map((option, i) => (
              <label key={i} className="option-item">
                <input
                  type="radio"
                  name={field.id}
                  value={option}
                  checked={value === option}
                  onChange={(e) => updateAnswer(field.id, e.target.value)}
                />
                <span className="option-label">{option}</span>
              </label>
            ))}
          </div>
        );

      case 'checkbox':
        return (
          <div className="options-group">
            {field.options?.map((option, i) => (
              <label key={i} className="option-item">
                <input
                  type="checkbox"
                  checked={(value || []).includes(option)}
                  onChange={(e) => {
                    const currentValues = value || [];
                    const newValues = e.target.checked
                      ? [...currentValues, option]
                      : currentValues.filter(v => v !== option);
                    updateAnswer(field.id, newValues);
                  }}
                />
                <span className="option-label">{option}</span>
              </label>
            ))}
          </div>
        );

      case 'rating':
        const maxRating = field.validation?.max || 5;
        return (
          <div className="rating-group">
            {[...Array(maxRating)].map((_, i) => (
              <button
                key={i}
                type="button"
                className={`rating-star ${(value || 0) > i ? 'active' : ''}`}
                onClick={() => updateAnswer(field.id, i + 1)}
              >
                <FiStar />
              </button>
            ))}
            {value > 0 && <span className="rating-value">{value}/{maxRating}</span>}
          </div>
        );

      case 'file':
        return (
          <div className="file-upload">
            <FiUpload />
            <span>File upload (preview only)</span>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="form-renderer">
      <div className="form-header">
        <h1>{form.title}</h1>
        {form.description && <p>{form.description}</p>}
      </div>

      <form onSubmit={handleSubmit}>
        {form.fields.map((field, index) => (
          <div key={field.id} className="form-field">
            <label className="field-label">
              {field.label}
              {field.required && <span className="required-mark">*</span>}
            </label>
            {renderField(field)}
            {errors[field.id] && (
              <span className="field-error">{errors[field.id]}</span>
            )}
          </div>
        ))}

        <button 
          type="submit" 
          className="btn btn-primary btn-lg btn-block submit-btn"
          disabled={submitting}
        >
          {submitting ? (
            <>
              <div className="spinner"></div>
              Submitting...
            </>
          ) : (
            'Submit'
          )}
        </button>
      </form>
    </div>
  );
}

export default FormRenderer;
