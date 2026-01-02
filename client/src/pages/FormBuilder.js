import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { v4 as uuidv4 } from 'uuid';
import { 
  FiPlus, FiTrash2, FiMove, FiSave, FiEye, FiZap,
  FiType, FiAlignLeft, FiHash, FiMail, FiPhone, FiCalendar,
  FiList, FiCheckCircle, FiCheckSquare, FiStar, FiUpload
} from 'react-icons/fi';
import { formAPI, aiAPI } from '../services/api';
import FieldEditor from '../components/FieldEditor';
import AIAssistant from '../components/AIAssistant';
import './FormBuilder.css';

const FIELD_TYPES = [
  { type: 'text', label: 'Short Text', icon: FiType },
  { type: 'textarea', label: 'Long Text', icon: FiAlignLeft },
  { type: 'number', label: 'Number', icon: FiHash },
  { type: 'email', label: 'Email', icon: FiMail },
  { type: 'phone', label: 'Phone', icon: FiPhone },
  { type: 'date', label: 'Date', icon: FiCalendar },
  { type: 'select', label: 'Dropdown', icon: FiList },
  { type: 'radio', label: 'Single Choice', icon: FiCheckCircle },
  { type: 'checkbox', label: 'Multiple Choice', icon: FiCheckSquare },
  { type: 'rating', label: 'Rating', icon: FiStar },
  { type: 'file', label: 'File Upload', icon: FiUpload }
];

const createField = (type) => ({
  id: uuidv4(),
  type,
  label: `New ${type} field`,
  placeholder: '',
  required: false,
  options: type === 'select' || type === 'radio' || type === 'checkbox' 
    ? ['Option 1', 'Option 2', 'Option 3'] 
    : [],
  validation: {},
  order: 0
});

function FormBuilder() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;

  const [form, setForm] = useState({
    title: 'Untitled Form',
    description: '',
    purpose: '',
    fields: [],
    settings: {
      allowMultipleSubmissions: true,
      showProgressBar: true,
      confirmationMessage: 'Thank you for your submission!'
    }
  });
  const [selectedField, setSelectedField] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showAI, setShowAI] = useState(false);

  useEffect(() => {
    if (isEditing) {
      fetchForm();
    }
  }, [id]);

  const fetchForm = async () => {
    try {
      setLoading(true);
      const response = await formAPI.getById(id);
      setForm(response.data);
    } catch (err) {
      alert('Failed to load form');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const fieldsWithOrder = form.fields.map((field, index) => ({
        ...field,
        order: index
      }));

      const formData = { ...form, fields: fieldsWithOrder };

      if (isEditing) {
        await formAPI.update(id, formData);
      } else {
        const response = await formAPI.create(formData);
        navigate(`/builder/${response.data._id}`);
      }
      alert('Form saved successfully!');
    } catch (err) {
      alert('Failed to save form');
    } finally {
      setSaving(false);
    }
  };

  const addField = (type) => {
    const newField = createField(type);
    setForm({
      ...form,
      fields: [...form.fields, newField]
    });
    setSelectedField(newField.id);
  };

  const updateField = (fieldId, updates) => {
    setForm({
      ...form,
      fields: form.fields.map(f => 
        f.id === fieldId ? { ...f, ...updates } : f
      )
    });
  };

  const deleteField = (fieldId) => {
    setForm({
      ...form,
      fields: form.fields.filter(f => f.id !== fieldId)
    });
    if (selectedField === fieldId) {
      setSelectedField(null);
    }
  };

  const handleDragEnd = (result) => {
    if (!result.destination) return;

    const items = Array.from(form.fields);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    setForm({
      ...form,
      fields: items
    });
  };

  const handleAISuggestions = async (suggestions) => {
    if (suggestions.title) {
      setForm(prev => ({
        ...prev,
        title: suggestions.title,
        description: suggestions.description || prev.description,
        fields: suggestions.fields.map((field, index) => ({
          ...createField(field.type),
          label: field.label,
          placeholder: field.placeholder || '',
          required: field.required || false,
          options: field.options || [],
          order: index
        }))
      }));
    }
    setShowAI(false);
  };

  if (loading) {
    return (
      <div className="loading-overlay">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="form-builder">
      {/* Sidebar - Field Types */}
      <aside className="builder-sidebar">
        <div className="sidebar-section">
          <h3>Add Fields</h3>
          <p className="text-sm text-muted">Drag or click to add</p>
          <div className="field-types">
            {FIELD_TYPES.map(({ type, label, icon: Icon }) => (
              <button
                key={type}
                className="field-type-btn"
                onClick={() => addField(type)}
              >
                <Icon />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="sidebar-section">
          <button 
            className="btn btn-primary btn-block"
            onClick={() => setShowAI(true)}
          >
            <FiZap />
            AI Generate Fields
          </button>
        </div>
      </aside>

      {/* Main Canvas */}
      <main className="builder-canvas">
        <div className="canvas-header">
          <div className="form-details">
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="form-title-input"
              placeholder="Form Title"
            />
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="form-description-input"
              placeholder="Form description (optional)"
              rows={2}
            />
          </div>
          <div className="canvas-actions">
            <button 
              className="btn btn-secondary"
              onClick={() => navigate(isEditing ? `/preview/${id}` : '/')}
            >
              <FiEye />
              Preview
            </button>
            <button 
              className="btn btn-primary"
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? <div className="spinner"></div> : <FiSave />}
              Save Form
            </button>
          </div>
        </div>

        <div className="canvas-content">
          {form.fields.length === 0 ? (
            <div className="empty-canvas">
              <FiPlus size={48} />
              <h3>Start building your form</h3>
              <p>Add fields from the sidebar or use AI to generate suggestions</p>
              <button 
                className="btn btn-primary"
                onClick={() => setShowAI(true)}
              >
                <FiZap />
                Generate with AI
              </button>
            </div>
          ) : (
            <DragDropContext onDragEnd={handleDragEnd}>
              <Droppable droppableId="fields">
                {(provided) => (
                  <div
                    {...provided.droppableProps}
                    ref={provided.innerRef}
                    className="fields-list"
                  >
                    {form.fields.map((field, index) => (
                      <Draggable 
                        key={field.id} 
                        draggableId={field.id} 
                        index={index}
                      >
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            className={`field-item ${selectedField === field.id ? 'selected' : ''} ${snapshot.isDragging ? 'dragging' : ''}`}
                            onClick={() => setSelectedField(field.id)}
                          >
                            <div 
                              {...provided.dragHandleProps}
                              className="field-drag-handle"
                            >
                              <FiMove />
                            </div>
                            <div className="field-content">
                              <div className="field-label">
                                {field.label}
                                {field.required && <span className="required-mark">*</span>}
                              </div>
                              <div className="field-type-tag">{field.type}</div>
                            </div>
                            <button
                              className="field-delete-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteField(field.id);
                              }}
                            >
                              <FiTrash2 />
                            </button>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </DragDropContext>
          )}
        </div>
      </main>

      {/* Right Sidebar - Field Editor */}
      <aside className="builder-editor">
        {selectedField ? (
          <FieldEditor
            field={form.fields.find(f => f.id === selectedField)}
            onUpdate={(updates) => updateField(selectedField, updates)}
            onDelete={() => deleteField(selectedField)}
            formPurpose={form.purpose}
          />
        ) : (
          <div className="no-selection">
            <p>Select a field to edit its properties</p>
          </div>
        )}
      </aside>

      {/* AI Assistant Modal */}
      {showAI && (
        <AIAssistant
          onClose={() => setShowAI(false)}
          onApply={handleAISuggestions}
          currentPurpose={form.purpose}
        />
      )}
    </div>
  );
}

export default FormBuilder;
