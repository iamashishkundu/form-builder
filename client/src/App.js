import React from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { FiFileText, FiBarChart2, FiPlus } from 'react-icons/fi';
import Dashboard from './pages/Dashboard';
import FormBuilder from './pages/FormBuilder';
import FormPreview from './pages/FormPreview';
import PublicForm from './pages/PublicForm';
import Analytics from './pages/Analytics';
import Responses from './pages/Responses';

function App() {
  const location = useLocation();
  const isPublicForm = location.pathname.startsWith('/form/');

  if (isPublicForm) {
    return (
      <Routes>
        <Route path="/form/:shareableLink" element={<PublicForm />} />
      </Routes>
    );
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <Link to="/" className="logo">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              <path d="M12 12h.01M12 16h.01M8 12h.01M16 12h.01" />
            </svg>
            AI Form Builder
          </Link>
          <nav className="nav">
            <Link 
              to="/" 
              className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
            >
              <FiFileText style={{ marginRight: '0.25rem' }} />
              Forms
            </Link>
            <Link 
              to="/analytics" 
              className={`nav-link ${location.pathname === '/analytics' ? 'active' : ''}`}
            >
              <FiBarChart2 style={{ marginRight: '0.25rem' }} />
              Analytics
            </Link>
            <Link to="/builder" className="btn btn-primary btn-sm">
              <FiPlus />
              New Form
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/builder" element={<FormBuilder />} />
          <Route path="/builder/:id" element={<FormBuilder />} />
          <Route path="/preview/:id" element={<FormPreview />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/analytics/:id" element={<Analytics />} />
          <Route path="/responses/:id" element={<Responses />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
