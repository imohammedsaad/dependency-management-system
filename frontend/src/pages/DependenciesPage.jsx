import React, { useEffect, useState } from 'react';
import { fetchDependencies } from '../api';
import { riskClass, scoreColor } from '../utils';

/**
 * Dependencies page — paginated table of all tracked packages with risk scores
 */
export default function DependenciesPage() {
  const [data, setData]       = useState(null);
  const [page, setPage]       = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);
  const [selected, setSelected] = useState(null);

  const load = (p) => {
    setLoading(true);
    fetchDependencies(p, 10)
      .then(d => { setData(d); setPage(p); })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(0); }, []);

  if (error) return <div className="alert alert-error">Error: {error}</div>;

  const rows = data?.content || [];

  return (
    <div>
      <h1 className="page-title">Dependencies</h1>
      <p className="page-subtitle">All tracked packages — click a row to inspect CVEs</p>

      {loading ? (
        <div className="loading">Loading packages…</div>
      ) : rows.length === 0 ? (
        <div className="empty-state card">No packages tracked yet. Upload a dependency to get started.</div>
      ) : (
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Package</th>
                  <th>Version</th>
                  <th>License</th>
                  <th>Ecosystem</th>
                  <th>Risk Score</th>
                  <th>Level</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(pkg => (
                  <React.Fragment key={pkg.id}>
                    <tr
                      style={{ cursor: 'pointer' }}
                      onClick={() => setSelected(selected?.id === pkg.id ? null : pkg)}
                    >
                      <td style={{ fontWeight: 500 }}>{pkg.name}</td>
                      <td><span className="tag">{pkg.version}</span></td>
                      <td style={{ color: 'var(--muted)' }}>{pkg.license || '—'}</td>
                      <td style={{ color: 'var(--muted)' }}>{pkg.ecosystem}</td>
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
                        <span className={`badge ${riskClass(pkg.riskLevel)}`}>
                          {pkg.riskLevel}
                        </span>
                      </td>
                    </tr>

                    {/* Inline CVE detail row */}
                    {selected?.id === pkg.id && (
                      <tr>
                        <td colSpan={6} style={{ padding: '0 14px 16px' }}>
                          <VulnDetail vulns={pkg.vulnerabilities} />
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {data && data.totalPages > 1 && (
            <div style={{ display: 'flex', gap: 8, marginTop: 16, justifyContent: 'flex-end' }}>
              <button
                className="btn btn-outline"
                disabled={page === 0}
                onClick={() => load(page - 1)}
              >← Prev</button>
              <span style={{ padding: '10px 4px', fontSize: '0.8rem', color: 'var(--muted)' }}>
                Page {page + 1} / {data.totalPages}
              </span>
              <button
                className="btn btn-outline"
                disabled={page >= data.totalPages - 1}
                onClick={() => load(page + 1)}
              >Next →</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function VulnDetail({ vulns }) {
  if (!vulns || vulns.length === 0) {
    return <div style={{ color: 'var(--low)', fontSize: '0.875rem', paddingTop: 8 }}>✓ No known vulnerabilities</div>;
  }
  return (
    <div style={{ background: 'var(--surface2)', borderRadius: 8, padding: 12, marginTop: 4 }}>
      <div style={{ fontSize: '0.75rem', color: 'var(--muted)', fontWeight: 600, marginBottom: 8 }}>KNOWN CVEs</div>
      {vulns.map(v => (
        <div key={v.cveId} style={{
          display: 'flex', gap: 12, alignItems: 'flex-start',
          padding: '8px 0', borderBottom: '1px solid var(--border)'
        }}>
          <span className={`badge badge-${v.severity.toLowerCase()}`} style={{ flexShrink: 0 }}>
            {v.severity}
          </span>
          <div>
            <div style={{ fontWeight: 600, fontSize: '0.8rem' }}>
              {v.cveId}
              {v.cvssScore && (
                <span style={{ color: 'var(--muted)', marginLeft: 8, fontWeight: 400 }}>
                  CVSS {v.cvssScore}
                </span>
              )}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--muted)', marginTop: 2 }}>{v.description}</div>
            <div style={{ fontSize: '0.75rem', marginTop: 4 }}>
              {v.fixVersion
                ? <span style={{ color: 'var(--low)' }}>Fix: v{v.fixVersion}</span>
                : <span style={{ color: 'var(--critical)' }}>No fix available</span>
              }
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
