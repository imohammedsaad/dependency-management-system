import React, { useState } from 'react';
import DashboardPage      from './pages/DashboardPage';
import DependenciesPage   from './pages/DependenciesPage';
import VulnerabilitiesPage from './pages/VulnerabilitiesPage';
import UploadPage         from './pages/UploadPage';
import ScanPage           from './pages/ScanPage';

const NAV = [
  { id: 'dashboard',       label: 'Dashboard',        icon: '▦' },
  { id: 'dependencies',    label: 'Dependencies',     icon: '⬡' },
  { id: 'vulnerabilities', label: 'Vulnerabilities',  icon: '⚠' },
  { id: 'upload',          label: 'Upload',           icon: '⊕' },
  { id: 'scan',            label: 'Risk Scan',        icon: '⏏' },
];

export default function App() {
  const [page, setPage] = useState('dashboard');

  const renderPage = () => {
    switch (page) {
      case 'dashboard':       return <DashboardPage />;
      case 'dependencies':    return <DependenciesPage />;
      case 'vulnerabilities': return <VulnerabilitiesPage />;
      case 'upload':          return <UploadPage />;
      case 'scan':            return <ScanPage />;
      default:                return <DashboardPage />;
    }
  };

  return (
    <div className="layout">
      {/* Sidebar */}
      <nav className="sidebar">
        <div className="sidebar-logo">
          DMS <span>/ Security</span>
        </div>
        {NAV.map(item => (
          <div
            key={item.id}
            className={`nav-item ${page === item.id ? 'active' : ''}`}
            onClick={() => setPage(item.id)}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </div>
        ))}
      </nav>

      {/* Main content */}
      <main className="main">
        {renderPage()}
      </main>
    </div>
  );
}
