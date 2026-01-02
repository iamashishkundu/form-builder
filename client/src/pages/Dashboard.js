import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  FiPlus, FiEdit2, FiTrash2, FiCopy, FiEye, 
  FiBarChart2, FiShare2, FiCheck, FiX 
} from 'react-icons/fi';
import { formAPI } from '../services/api';
import './Dashboard.css';

function Dashboard() {
  const [forms, setForms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchForms();
  }, []);

  const fetchForms = async () => {
    try {
      setLoading(true);
      const response = await formAPI.getAll();
      setForms(response.data);
    } catch (err) {
      setError('Failed to load forms');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this form?')) return;
    
    try {
      await formAPI.delete(id);
      setForms(forms.filter(f => f._id !== id));
    } catch (err) {
      alert('Failed to delete form');
    }
  };

  const handleDuplicate = async (id) => {
    try {
      const response = await formAPI.duplicate(id);
      setForms([response.data, ...forms]);
    } catch (err) {
      alert('Failed to duplicate form');
    }
  };

  const handleTogglePublish = async (form) => {
    try {
      if (form.isPublished) {
        await formAPI.unpublish(form._id);
      } else {
        await formAPI.publish(form._id);
      }
      fetchForms();
    } catch (err) {
      alert('Failed to update form status');
    }
  };

  const copyShareLink = (shareableLink) => {
    const url = `${window.location.origin}/form/${shareableLink}`;
    navigator.clipboard.writeText(url);
    alert('Link copied to clipboard!');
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
      <div className="dashboard-header">
        <div>
          <h1>My Forms</h1>
          <p className="text-muted">Create, manage, and analyze your forms</p>
        </div>
        <Link to="/builder" className="btn btn-primary btn-lg">
          <FiPlus />
          Create New Form
        </Link>
      </div>

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {forms.length === 0 ? (
        <div className="empty-state card">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <h3>No forms yet</h3>
          <p>Get started by creating your first form with AI-powered suggestions</p>
          <Link to="/builder" className="btn btn-primary">
            <FiPlus />
            Create Your First Form
          </Link>
        </div>
      ) : (
        <div className="grid grid-3">
          {forms.map(form => (
            <div key={form._id} className="card form-card">
              <div className="card-body">
                <div className="form-card-header">
                  <h3 className="form-title">{form.title}</h3>
                  <span className={`badge ${form.isPublished ? 'badge-success' : 'badge-warning'}`}>
                    {form.isPublished ? 'Published' : 'Draft'}
                  </span>
                </div>
                <p className="form-description">
                  {form.description || 'No description'}
                </p>
                <div className="form-meta">
                  <span>{form.fields?.length || 0} fields</span>
                  <span>Updated {new Date(form.updatedAt).toLocaleDateString()}</span>
                </div>
              </div>
              <div className="form-card-actions">
                <Link 
                  to={`/builder/${form._id}`} 
                  className="btn btn-secondary btn-sm"
                  title="Edit"
                >
                  <FiEdit2 />
                </Link>
                <Link 
                  to={`/preview/${form._id}`} 
                  className="btn btn-secondary btn-sm"
                  title="Preview"
                >
                  <FiEye />
                </Link>
                <Link 
                  to={`/analytics/${form._id}`} 
                  className="btn btn-secondary btn-sm"
                  title="Analytics"
                >
                  <FiBarChart2 />
                </Link>
                <button 
                  onClick={() => handleDuplicate(form._id)}
                  className="btn btn-secondary btn-sm"
                  title="Duplicate"
                >
                  <FiCopy />
                </button>
                <button 
                  onClick={() => handleTogglePublish(form)}
                  className={`btn btn-sm ${form.isPublished ? 'btn-outline' : 'btn-success'}`}
                  title={form.isPublished ? 'Unpublish' : 'Publish'}
                >
                  {form.isPublished ? <FiX /> : <FiCheck />}
                </button>
                {form.isPublished && form.shareableLink && (
                  <button 
                    onClick={() => copyShareLink(form.shareableLink)}
                    className="btn btn-secondary btn-sm"
                    title="Copy Share Link"
                  >
                    <FiShare2 />
                  </button>
                )}
                <button 
                  onClick={() => handleDelete(form._id)}
                  className="btn btn-danger btn-sm"
                  title="Delete"
                >
                  <FiTrash2 />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Dashboard;
