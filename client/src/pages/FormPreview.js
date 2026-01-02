import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiEdit2, FiArrowLeft, FiShare2 } from 'react-icons/fi';
import { formAPI } from '../services/api';
import FormRenderer from '../components/FormRenderer';
import './FormPreview.css';

function FormPreview() {
  const { id } = useParams();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchForm();
  }, [id]);

  const fetchForm = async () => {
    try {
      const response = await formAPI.getById(id);
      setForm(response.data);
    } catch (err) {
      alert('Failed to load form');
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async () => {
    try {
      const response = await formAPI.publish(id);
      setForm(response.data);
      const shareUrl = `${window.location.origin}/form/${response.data.shareableLink}`;
      navigator.clipboard.writeText(shareUrl);
      alert(`Form published! Link copied: ${shareUrl}`);
    } catch (err) {
      alert('Failed to publish form');
    }
  };

  if (loading) {
    return (
      <div className="loading-overlay">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!form) {
    return (
      <div className="container">
        <div className="empty-state card">
          <h3>Form not found</h3>
          <Link to="/" className="btn btn-primary">Go to Dashboard</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="preview-page">
      <div className="preview-header">
        <Link to={`/builder/${id}`} className="btn btn-secondary">
          <FiArrowLeft />
          Back to Editor
        </Link>
        <div className="preview-actions">
          <Link to={`/builder/${id}`} className="btn btn-secondary">
            <FiEdit2 />
            Edit
          </Link>
          {!form.isPublished ? (
            <button className="btn btn-success" onClick={handlePublish}>
              <FiShare2 />
              Publish Form
            </button>
          ) : (
            <span className="badge badge-success">Published</span>
          )}
        </div>
      </div>

      <div className="preview-container">
        <div className="preview-frame">
          <div className="preview-label">Preview Mode</div>
          <FormRenderer form={form} isPreview={true} />
        </div>
      </div>
    </div>
  );
}

export default FormPreview;
