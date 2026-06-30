import React, { useEffect, useState } from 'react';
import { fetchSummary } from '../api';

/**
 * Dashboard page — overview stats + dependency graph visualisation
 */
export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading]  = useState(true);
  const [error, setError]      = useState(null);

  useEffect(() => {
    fetchSummary()
      .then(setSummary)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading dashboard…</div>;
  if (error)   return <div className="alert alert-error">Error: {error}</div>;

  const stats = [
    { label: 'Total Packages',        value: summary.totalPackages,       color: 'var(--accent)' },
    { label: 'Projects Tracked',       value: summary.totalProjects,       color: 'var(--safe)' },
    { label: 'Known CVEs',             value: summary.totalVulnerabilities, color: 'var(--high)' },
    { label: 'Critical Vulns',         value: summary.criticalCount,       color: 'var(--critical)' },
    { label: 'No Fix Available',       value: summary.packagesWithNoFix,   color: 'var(--medium)' },
    { label: 'Safe Packages',          value: summary.safePackages,        color: 'var(--low)' },
  ];

  // Mini severity breakdown for the bar chart
  const severities = [
    { label: 'Critical', count: summary.criticalCount, color: 'var(--critical)' },
    { label: 'High',     count: summary.highCount,     color: 'var(--high)' },
    { label: 'Medium',   count: summary.mediumCount,   color: 'var(--medium)' },
    { label: 'Low',      count: summary.lowCount,      color: 'var(--low)' },
  ];
  const maxCount = Math.max(...severities.map(s => s.count), 1);

  return (
    <div>
      <h1 className="page-title">Dashboard</h1>
      <p className="page-subtitle">Aggregate security posture across all tracked projects</p>

      {/* Stat cards */}
      <div className="stats-grid">
        {stats.map(s => (
          <div className="card" key={s.label}>
            <div className="card-title">{s.label}</div>
            <div className="card-value" style={{ color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Severity breakdown */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="section-header">
          <span className="section-title">Vulnerability Severity Breakdown</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {severities.map(s => (
            <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ width: 64, fontSize: '0.8rem', color: s.color, fontWeight: 600 }}>{s.label}</span>
              <div style={{ flex: 1, height: 10, background: 'var(--border)', borderRadius: 99, overflow: 'hidden' }}>
                <div style={{
                  height: '100%', borderRadius: 99,
                  background: s.color,
                  width: `${(s.count / maxCount) * 100}%`,
                  transition: 'width 0.5s ease'
                }} />
              </div>
              <span style={{ fontSize: '0.8rem', color: 'var(--muted)', minWidth: 20, textAlign: 'right' }}>{s.count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Dependency graph (visual bubble map) */}
      <DependencyGraph summary={summary} />
    </div>
  );
}

/**
 * Simple bubble graph — each package represented as a coloured circle
 * sized by CVE count, coloured by worst severity
 */
const MOCK_NODES = [
  { name: 'log4j-core',        version: '2.14.1', level: 'CRITICAL', cves: 2 },
  { name: 'commons-text',      version: '1.9',    level: 'CRITICAL', cves: 1 },
  { name: 'spring-core',       version: '5.3.9',  level: 'CRITICAL', cves: 1 },
  { name: 'snakeyaml',         version: '1.29',   level: 'CRITICAL', cves: 1 },
  { name: 'jackson-databind',  version: '2.12.3', level: 'HIGH',     cves: 1 },
  { name: 'netty-handler',     version: '4.1.68', level: 'MEDIUM',   cves: 1 },
  { name: 'hibernate-core',    version: '5.4.32', level: 'SAFE',     cves: 0 },
  { name: 'bcprov-jdk15on',    version: '1.68',   level: 'SAFE',     cves: 0 },
];

const LEVEL_STYLE = {
  CRITICAL: { bg: 'rgba(239,68,68,0.18)',  border: 'var(--critical)', text: 'var(--critical)' },
  HIGH:     { bg: 'rgba(249,115,22,0.18)', border: 'var(--high)',     text: 'var(--high)' },
  MEDIUM:   { bg: 'rgba(234,179,8,0.18)',  border: 'var(--medium)',   text: 'var(--medium)' },
  LOW:      { bg: 'rgba(34,197,94,0.18)',  border: 'var(--low)',      text: 'var(--low)' },
  SAFE:     { bg: 'rgba(59,130,246,0.12)', border: 'var(--safe)',     text: 'var(--safe)' },
};

function DependencyGraph() {
  const [selected, setSelected] = useState(null);

  return (
    <div className="card">
      <div className="section-title" style={{ marginBottom: 16 }}>Dependency Graph — Risk Map</div>
      <p style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: 20 }}>
        Each bubble represents a package. Size scales with CVE count. Click for details.
      </p>
      <div className="graph-nodes">
        {MOCK_NODES.map(node => {
          const style = LEVEL_STYLE[node.level] || LEVEL_STYLE.SAFE;
          const size = 56 + node.cves * 16;
          return (
            <div
              key={node.name}
              className="graph-node"
              onClick={() => setSelected(selected?.name === node.name ? null : node)}
            >
              <div
                className="node-circle"
                style={{
                  width: size, height: size,
                  background: style.bg,
                  borderColor: style.border,
                  color: style.text,
                }}
              >
                {node.cves > 0 ? `${node.cves} CVE` : '✓'}
              </div>
              <div className="node-label" style={{ maxWidth: size + 12 }}>
                {node.name.split('-')[0]}
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected node detail */}
      {selected && (
        <div style={{
          marginTop: 20, padding: '12px 16px',
          background: 'var(--surface2)', borderRadius: 8, fontSize: '0.875rem',
          border: `1px solid ${LEVEL_STYLE[selected.level]?.border || 'var(--border)'}`
        }}>
          <strong>{selected.name}</strong> <span style={{ color: 'var(--muted)' }}>v{selected.version}</span>
          <span
            className={`badge badge-${selected.level.toLowerCase()}`}
            style={{ marginLeft: 10 }}
          >
            {selected.level}
          </span>
          <div style={{ color: 'var(--muted)', marginTop: 4 }}>
            {selected.cves === 0 ? 'No known vulnerabilities.' : `${selected.cves} known CVE(s) — check the Vulnerabilities tab.`}
          </div>
        </div>
      )}
    </div>
  );
}
