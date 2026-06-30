import React, { useState } from 'react';
import { uploadDependency } from '../api';
import { riskClass, scoreColor } from '../utils';

/**
 * Upload page — POST /api/dependencies
 * Simple form to add a new package and immediately see its risk score
 */
export default function UploadPage() {
  const [form, setForm]       = useState({ name: '', version: '', license: '', ecosystem: 'maven' });
  const [result, setResult]   = useState(null);
  const [error, setError]     = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const res = await uploadDependency(form);
      setResult(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="page-title">Upload Dependency</h1>
      <p className="page-subtitle">Add a new package to track — the system will compute its risk score immediately</p>

      <div className="card form-card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Package Name *</label>
            <input
              className="form-input"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. log4j-core"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Version *</label>
            <input
              className="form-input"
              name="version"
              value={form.version}
              onChange={handleChange}
              placeholder="e.g. 2.14.1"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">License</label>
            <input
              className="form-input"
              name="license"
              value={form.license}
              onChange={handleChange}
              placeholder="e.g. Apache-2.0"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Ecosystem</label>
            <select
              className="form-input"
              name="ecosystem"
              value={form.ecosystem}
              onChange={handleChange}
            >
              <option value="maven">Maven</option>
              <option value="npm">npm</option>
              <option value="pypi">PyPI</option>
              <option value="nuget">NuGet</option>
            </select>
          </div>
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? 'Uploading…' : 'Upload Dependency'}
          </button>
        </form>
      </div>

      {error && <div className="alert alert-error" style={{ marginTop: 20 }}>Error: {error}</div>}

      {result && (
        <div className="card" style={{ marginTop: 20, maxWidth: 480 }}>
          <div style={{ marginBottom: 12, fontSize: '0.8rem', color: 'var(--low)' }}>
            ✓ Dependency recorded (HTTP 201)
          </div>
          <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>
            {result.name}
            <span className="tag" style={{ marginLeft: 10, verticalAlign: 'middle' }}>v{result.version}</span>
          </div>
          <div style={{ color: 'var(--muted)', fontSize: '0.8rem', margin: '4px 0 16px' }}>
            {result.license || 'No license'} · {result.ecosystem}
          </div>

          {/* Risk score display */}
          <div style={{ marginBottom: 12 }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginBottom: 6, fontWeight: 600 }}>
              RISK SCORE
            </div>
            <div className="score-bar" style={{ marginBottom: 8 }}>
              <div className="score-track" style={{ height: 10 }}>
                <div
                  className="score-fill"
                  style={{ width: `${result.riskScore}%`, background: scoreColor(result.riskScore) }}
                />
              </div>
              <span className="score-num" style={{ fontSize: '1rem' }}>{result.riskScore}</span>
            </div>
            <span className={`badge ${riskClass(result.riskLevel)}`}>{result.riskLevel}</span>
          </div>

          {result.vulnerabilities?.length > 0 && (
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--muted)', fontWeight: 600, marginBottom: 8 }}>
                {result.vulnerabilities.length} CVE(s) FOUND
              </div>
              {result.vulnerabilities.map(v => (
                <div key={v.cveId} style={{
                  padding: '8px 0', borderTop: '1px solid var(--border)',
                  display: 'flex', gap: 10, alignItems: 'flex-start'
                }}>
                  <span className={`badge badge-${v.severity.toLowerCase()}`}>{v.severity}</span>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.8rem' }}>
                      {v.cveId} · CVSS {v.cvssScore}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{v.description}</div>
                    <div style={{ fontSize: '0.72rem', marginTop: 2 }}>
                      {v.fixVersion
                        ? <span style={{ color: 'var(--low)' }}>Fix: v{v.fixVersion}</span>
                        : <span style={{ color: 'var(--critical)' }}>No fix available</span>
                      }
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          {result.vulnerabilities?.length === 0 && (
            <div style={{ color: 'var(--low)', fontSize: '0.875rem' }}>✓ No known vulnerabilities</div>
          )}
        </div>
      )}
    </div>
  );
}
