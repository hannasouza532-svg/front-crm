const API_BASE_URL = (import.meta.env.VITE_API_URL || 'https://crmbackendmcf.mwebchat.com.br').replace(/\/$/, '');

const buildQuery = (params = {}) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.set(key, String(value));
    }
  });
  const asText = query.toString();
  return asText ? `?${asText}` : '';
};

const request = async (path, options = {}, query = null) => {
  const token = localStorage.getItem('authToken');
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}${query ? buildQuery(query) : ''}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    const detail = Array.isArray(payload?.detail)
      ? payload.detail.map((item) => item?.msg || 'Validation error').join(', ')
      : payload?.detail;

    if (response.status === 401) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('userEmail');
      localStorage.removeItem('userRole');
      localStorage.removeItem('companyId');
      localStorage.removeItem('companyName');
      if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
      throw new Error(detail || 'Sessão expirada. Faça login novamente.');
    }

    throw new Error(detail || `Erro HTTP ${response.status}`);
  }

  if (response.status === 204) return null;
  return response.json();
};

export const authApi = {
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
};

export const contactsApi = {
  list: (company_id) => request('/contacts', { method: 'GET' }, { company_id }),
  get: (id, company_id) => request(`/contacts/${id}`, { method: 'GET' }, { company_id }),
  create: (body, company_id) => request('/contacts', { method: 'POST', body: JSON.stringify(body) }, { company_id }),
  update: (id, body, company_id) => request(`/contacts/${id}`, { method: 'PUT', body: JSON.stringify(body) }, { company_id }),
  remove: (id, company_id) => request(`/contacts/${id}`, { method: 'DELETE' }, { company_id }),
};

export const opportunitiesApi = {
  list: (company_id) => request('/opportunities', { method: 'GET' }, { company_id }),
  create: (body, company_id) => request('/opportunities', { method: 'POST', body: JSON.stringify(body) }, { company_id }),
  remove: (id, company_id) => request(`/opportunities/${id}`, { method: 'DELETE' }, { company_id }),
  update: (id, body, company_id) => request(`/opportunities/${id}`, { method: 'PUT', body: JSON.stringify(body) }, { company_id }),
};

export const activitiesApi = {
  list: (query) => request('/activities', { method: 'GET' }, query),
  create: (body, company_id) => request('/activities', { method: 'POST', body: JSON.stringify(body) }, { company_id }),
};

export const tasksApi = {
  list: (query) => request('/tasks', { method: 'GET' }, query),
  create: (body, company_id) => request('/tasks', { method: 'POST', body: JSON.stringify(body) }, { company_id }),
  update: (id, body, company_id) => request(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(body) }, { company_id }),
  remove: (id, company_id) => request(`/tasks/${id}`, { method: 'DELETE' }, { company_id }),
};

export const reportsApi = {
  summary: (company_id) => request('/reports/summary', { method: 'GET' }, { company_id }),
  adminSummary: () => request('/reports/admin-summary', { method: 'GET' }),
};

export const companiesApi = {
  list: () => request('/companies', { method: 'GET' }),
  create: (body) => request('/companies', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => request(`/companies/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
};

export const usersApi = {
  list: (company_id) => request('/users', { method: 'GET' }, { company_id }),
  create: (body) => request('/users', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => request(`/users/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  me: () => request('/users/me', { method: 'GET' }),
};

export { API_BASE_URL };
