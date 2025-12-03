const API_BASE_URL = 'http://localhost:8000/api';

function getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem('token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
}

export async function ingestRepo(repoUrl: string, githubToken?: string) {
  const headers = {
    'Content-Type': 'application/json',
    ...getAuthHeaders()
  };

  const response = await fetch(`${API_BASE_URL}/ingest`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ repo_url: repoUrl, github_token: githubToken }),
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.detail || 'Failed to start ingestion');
  }
  return response.json(); // Returns { task_id: string, message: string }
}

export async function checkIngestStatus(taskId: string) {
  const headers = { ...getAuthHeaders() };
  const response = await fetch(`${API_BASE_URL}/ingest/status/${taskId}`, { headers });
  if (!response.ok) throw new Error('Failed to check status');
  return response.json();
}

export async function chatWithRepo(query: string, history: any[]) {
  const headers = {
    'Content-Type': 'application/json',
    ...getAuthHeaders()
  };
  const response = await fetch(`${API_BASE_URL}/chat`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ query, history }),
  });
  if (!response.ok) throw new Error('Failed to chat');
  return response.json();
}

export async function generateReadme(repoUrl: string) {
  const headers = {
    'Content-Type': 'application/json',
    ...getAuthHeaders()
  };
  const response = await fetch(`${API_BASE_URL}/generate-readme`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ repo_url: repoUrl }),
  });
  if (!response.ok) throw new Error('Failed to generate README');
  return response.json();
}
