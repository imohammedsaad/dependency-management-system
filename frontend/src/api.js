// Central API layer — all fetch calls go through here
// The proxy in package.json forwards /api/* to http://localhost:8080

const BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.json();
}

// GET /api/dashboard/summary
export const fetchSummary = () => request('/dashboard/summary');

// GET /api/dependencies?page=0&size=20
export const fetchDependencies = (page = 0, size = 20) =>
  request(`/dependencies?page=${page}&size=${size}`);

// GET /api/dependencies/{id}
export const fetchDependencyById = (id) => request(`/dependencies/${id}`);

// POST /api/dependencies
export const uploadDependency = (data) =>
  request('/dependencies', { method: 'POST', body: JSON.stringify(data) });

// GET /api/vulnerabilities?page=0&size=20
export const fetchVulnerabilities = (page = 0, size = 20) =>
  request(`/vulnerabilities?page=${page}&size=${size}`);

// POST /api/scan  { projectId }
export const runScan = (projectId) =>
  request('/scan', { method: 'POST', body: JSON.stringify({ projectId }) });
