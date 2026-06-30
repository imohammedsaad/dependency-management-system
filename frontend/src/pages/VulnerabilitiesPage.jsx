import React, { useEffect, useState } from 'react';
import { fetchVulnerabilities } from '../api';
import { riskClass, fmtDate } from '../utils';

/**
 * Vulnerabilities page — all known CVEs in the mock dataset
 */
export default function VulnerabilitiesPage() {
  const [data, setData]       = useState(null);
  const [page, setPage]       = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  const load = (p) => {
    setLoading(true);
    fetchVulnerabilities(p, 10)
      .then(d => { setData(d); setPage(p); })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(0); }, []);

  if (error) return <div className="alert alert-error">Error: {error}</div>;

  const rows = data?.content || [];

  return (
    <div>
      <h1 className="page-title">Vulnerabilities</h1>
      <p className="page-subtitle">All CVEs in the mock security dataset</p>

      {loading ? (
        <div className="loading">Loading CVEs…</div>
      ) : (
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>CVE ID</th>
                  <th>Severity</th>
                  <th>CVSS</th>
                  <th>Package</th>
                  <th>Fix Version</th>
                  <th>Published</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(v => (
                  <tr key={v.id}>
                    <td style={{ fontWeight: 600, fontFamily: 'monospace', fontSize: '0.85rem' }}>
                      {v.cveId}
                    </td>
                    <td>
                      <span className={`badge ${riskClass(v.severity)}`}>{v.severity}</span>
                    </td>
                    <td>
                      <span style={{ fontWeight: 700, color: cvssColor(v.cvssScore) }}>
                        {v.cvssScore ?? '—'}
                      </span>
                    </td>
                    <td style={{ color: 'var(--muted)' }}>
                      {v.pkg?.name ? `${v.pkg.name} v${v.pkg.version}` : '—'}
                    </td>
                    <td>
                      {v.fixVersion
                        ? <span style={{ color: 'var(--low)' }}>v{v.fixVersion}</span>
                        : <span style={{ color: 'var(--critical)', fontWeight: 600 }}>No Fix</span>
                      }
                    </td>
                    <td style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>
                      {fmtDate(v.publishedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {data && data.totalPages > 1 && (
            <div style={{ display: 'flex', gap: 8, marginTop: 16, justifyContent: 'flex-end' }}>
              <button className="btn btn-outline" disabled={page === 0} onClick={() => load(page - 1)}>← Prev</button>
              <span style={{ padding: '10px 4px', fontSize: '0.8rem', color: 'var(--muted)' }}>
                Page {page + 1} / {data.totalPages}
              </span>
              <button className="btn btn-outline" disabled={page >= data.totalPages - 1} onClick={() => load(page + 1)}>Next →</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function cvssColor(score) {
  if (!score) return 'var(--muted)';
  if (score >= 9) return 'var(--critical)';
  if (score >= 7) return 'var(--high)';
  if (score >= 4) return 'var(--medium)';
  return 'var(--low)';
}
