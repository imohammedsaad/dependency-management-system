import React, { useState } from 'react';
import { runScan } from '../api';
import { riskClass, scoreColor } from '../utils';

const PROJECTS = [
  { id: 1, name: 'PaymentService' },
  { id: 2, name: 'InventoryAPI' },
  { id: 3, name: 'AuthModule' },
];

/**
 * Scan page — POST /api/scan
 * Select a project, trigger a scan, see per-package risk results
 */
export default function ScanPage() {
  const [projectId, setProjectId] = useState(1);
  const [result, setResult]       = useState(null);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState(null);

  const handleScan = async () => {
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const res = await runScan(Number(projectId));
      setResult(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="page-title">Risk Scan</h1>
      <p className="page-subtitle">Run a full vulnerability scan against a project's dependency tree</p>

      {/* Project selector */}
      <div className="card form-card" style={{ marginBottom: 24 }}>
        <div className="form-group">
          <label className="form-label">Select Project</label>
          <select
            className="form-input"
            value={projectId}
            onChange={e => setProjectId(e.target.value)}
          >
            {PROJECTS.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>
        <button className="btn btn-primary" onClick={handleScan} disabled={loading}>
          {loading ? 'Scanning…' : '▶ Run Scan'}
        </button>
      </div>

      {error && <div className="alert alert-error">Error: {error}</div>}

      {result && (
        <div>
          {/* Overall result banner */}
          <div className="card" style={{
            marginBottom: 20,
            borderLeft: `4px solid ${borderColor(result.overallRiskLevel)}`
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--muted)', fontWeight: 600 }}>PROJECT</div>
                <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{result.projectName}</div>
              </div>
              <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--muted)', fontWeight: 600 }}>OVERALL RISK</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 4 }}>
                  <span className={`badge ${riskClass(result.overallRiskLevel)}`} style={{ fontSize: '0.85rem', padding: '4px 14px' }}>
                    {result.overallRiskLevel}
                  </span>
                  <span style={{ fontSize: '1.4rem', fontWeight: 700, color: borderColor(result.overallRiskLevel) }}>
                    {result.overallRiskScore}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Per-package results */}
          <div className="card">
            <div className="section-title" style={{ marginBottom: 16 }}>
              Package Scan Results ({result.packages.length})
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Package</th>
                    <th>Version</th>
                    <th>Risk Score</th>
                    <th>Level</th>
                    <th>CVEs</th>
                  </tr>
                </thead>
                <tbody>
                  {result.packages.map(pkg => (
                    <tr key={pkg.id}>
                      <td style={{ fontWeight: 500 }}>{pkg.name}</td>
                      <td><span className="tag">{pkg.version}</span></td>
                      <td>
                        <div className="score-bar">
                          <div className="score-track">
                            <div
                              className="score-fill"
                              style={{ width: `${pkg.riskScore}%`, background: scoreColor(pkg.riskScore) }}
                            />
                          </div>
                          <span className="score-num">{pkg.riskScore}</span>
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${riskClass(pkg.riskLevel)}`}>{pkg.riskLevel}</span>
                      </td>
                      <td style={{ color: pkg.vulnerabilities?.length > 0 ? 'var(--critical)' : 'var(--low)' }}>
                        {pkg.vulnerabilities?.length ?? 0}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function borderColor(level) {
  const map = {
    CRITICAL: 'var(--critical)',
    HIGH:     'var(--high)',
    MEDIUM:   'var(--medium)',
    LOW:      'var(--low)',
    SAFE:     'var(--safe)',
  };
  return map[level] || 'var(--border)';
}
