const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// MOCK MODE: active when running without a real backend
const MOCK = BASE_URL === 'MOCK';

const MOCK_USER = {
  student_code: 'STU001',
  email: 'demo@example.com',
  phone: '9999999999',
  name: 'Demo Student',
  batch: 'Batch 2024',
};

async function post(path, body) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function validateUser(identifier) {
  if (MOCK) {
    await new Promise(r => setTimeout(r, 800));
    return { success: true, user: MOCK_USER };
  }
  return post('/api/validate-user', { identifier });
}

export async function submitNPS(payload) {
  if (MOCK) {
    await new Promise(r => setTimeout(r, 1000));
    return { success: true, message: 'Mock submission successful' };
  }
  return post('/api/submit-nps', payload);
}
