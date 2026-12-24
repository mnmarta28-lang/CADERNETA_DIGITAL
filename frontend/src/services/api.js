const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export async function api(path, { method = 'GET', body, token } = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && token) {
    sessionStorage.removeItem('caderneta-sessao');
    localStorage.removeItem('caderneta-sessao');
    window.location.assign('/login');
  }
  if (!res.ok) throw new Error(data.message || 'Ocorreu um erro. Tente novamente.');
  return data;
}
