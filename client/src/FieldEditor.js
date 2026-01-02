import React, { useState } from 'react';
import { FiTrash2, FiPlus, FiZap } from 'react-icons/fi';
import { aiAPI } from '../services/api';
import './FieldEditor.css';

function FieldEditor({ field, onUpdate, onDelete, formPurpose }) {
  const [improving, setImproving] = useState(false);
  const [suggestion, setSuggestion] = useState(null);

  if (!field) return null;

  const handleImproveLabel = async () => {
    try {
      setImproving(true);
      const response = await aiAPI.improveQuestion(field.label, field.type, formPurpose);
      setSuggestion(response.data);
    } catch (err) {
      alert('Failed to get AI suggestion');
    } finally {
      setImproving(false);
    }
  };

  const applySuggestion = (newLabel) => {
    onUpdate({ label: newLabel });
    setSuggestion(null);
  };

  const addOption = () => {
    const newOptions = [...(field.options || []), `Option ${(field.options?.length || 0) + 1}`];
    onUpdate({ options: newOptions });
  };

  const updateOption = (index, value) => {
    const newOptions = [...field.options];
    newOptions[index] = value;
    onUpdate({ options: newOptions });
  };

  const removeOption = (index) => {
    const newOptions = field.options.filter((_, i) => i !== index);
    onUpdate({ options: newOptions });
  };

  const hasOptions = ['select', 'radio', 'checkbox'].includes(field.type);

  return (
    <div className="field-editor">
      <div className="editor-header">
        <h3>Edit Field</h3>
        <button className="btn btn-danger btn-sm" onClick={onDelete}>
          <FiTrash2 />
          Delete
        </button>
      </div>

      <div className="editor-content">
        {/* Label */}
        <div className="form-group">
          <label className="form-label">Question Label</label>
          <div className="input-with-action">
            <input
              type="text"
              value={field.label}
              onChange={(e) => onUpdate({ label: e.target.value })}
              className="form-input"
            />
            <button 
              className="btn btn-sm btn-outline"
              onClick={handleImproveLabel}
              disabled={improving}
              title="Improve with AI"
            >
              {improving ? <div className="spinner"></div> : <FiZap />}
            </button>
          </div>
        </div>

        {/* AI Suggestion */}
        {suggestion && (
          <div className="ai-suggestion">
            <p className="suggestion-label">AI Suggestions:</p>
            <button 
              className="suggestion-item"
              onClick={() => applySuggestion(suggestion.improvedLabel)}
            >
              {suggestion.improvedLabel}
            </button>
            {suggestion.alternatives?.map((alt, i) => (
              <button 
                key={i}
                className="suggestion-item"
                onClick={() => applySuggestion(alt)}
              >
                {alt}
              </button>
            ))}
            {suggestion.tips && (
              <p className="suggestion-tip">{suggestion.tips}</p>
            )}
          </div>
        )}

        {/* Placeholder */}
        <div className="form-group">
          <label className="form-label">Placeholder</label>
          <input
            type="text"
            value={field.placeholder || ''}
            onChange={(e) => onUpdate({ placeholder: e.target.value })}
            className="form-input"
            placeholder="Enter placeholder text"
          />
        </div>

        {/* Required */}
        <div className="form-group">
          <label className="form-checkbox">
            <input
              type="checkbox"
              checked={field.required}
              onChange={(e) => onUpdate({ required: e.target.checked })}
            />
            Required field
          </label>
        </div>

        {/* Options for select, radio, checkbox */}
        {hasOptions && (
          <div className="form-group">
            <label className="form-label">Options</label>
            <div className="options-list">
              {field.options?.map((option, index) => (
                <div key={index} className="option-item">
                  <input
                    type="text"
                    value={option}
                    onChange={(e) => updateOption(index, e.target.value)}
                    className="form-input"
                  />
                  <button
                    className="btn btn-icon btn-sm btn-outline"
                    onClick={() => removeOption(index)}
                    disabled={field.options.length <= 1}
                  >
                    <FiTrash2 />
                  </button>
                </div>
              ))}
            </div>
            <button className="btn btn-sm btn-secondary mt-2" onClick={addOption}>
              <FiPlus />
              Add Option
            </button>
          </div>
        )}

        {/* Validation for number */}
        {field.type === 'number' && (
          <div className="form-group">
            <label className="form-label">Validation</label>
            <div className="validation-grid">
              <div>
                <label className="form-label text-sm">Min</label>
                <input
                  type="number"
                  value={field.validation?.min || ''}
                  onChange={(e) => onUpdate({ 
                    validation: { ...field.validation, min: e.target.value ? Number(e.target.value) : undefined } 
                  })}
                  className="form-input"
                />
              </div>
              <div>
                <label className="form-label text-sm">Max</label>
                <input
                  type="number"
                  value={field.validation?.max || ''}
                  onChange={(e) => onUpdate({ 
                    validation: { ...field.validation, max: e.target.value ? Number(e.target.value) : undefined } 
                  })}
                  className="form-input"
                />
              </div>
            </div>
          </div>
        )}

        {/* Validation for text */}
        {(field.type === 'text' || field.type === 'textarea') && (
          <div className="form-group">
            <label className="form-label">Validation</label>
            <div className="validation-grid">
              <div>
                <label className="form-label text-sm">Min Length</label>
                <input
                  type="number"
                  value={field.validation?.minLength || ''}
                  onChange={(e) => onUpdate({ 
                    validation: { ...field.validation, minLength: e.target.value ? Number(e.target.value) : undefined } 
                  })}
                  className="form-input"
                />
              </div>
              <div>
                <label className="form-label text-sm">Max Length</label>
                <input
                  type="number"
                  value={field.validation?.maxLength || ''}
                  onChange={(e) => onUpdate({ 
                    validation: { ...field.validation, maxLength: e.target.value ? Number(e.target.value) : undefined } 
                  })}
                  className="form-input"
                />
              </div>
            </div>
          </div>
        )}

        {/* Rating Scale */}
        {field.type === 'rating' && (
          <div className="form-group">
            <label className="form-label">Rating Scale</label>
            <select
              value={field.validation?.max || 5}
              onChange={(e) => onUpdate({ 
                validation: { ...field.validation, max: Number(e.target.value) } 
              })}
              className="form-select"
            >
              <option value={5}>1-5 Stars</option>
              <option value={10}>1-10 Scale</option>
            </select>
          </div>
        )}
      </div>
    </div>
  );
}

export default FieldEditor;
