const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const PLACEHOLDER_IMAGE = `${import.meta.env.BASE_URL}food-placeholder.svg`;

export function assetUrl(url) {
  if (url?.startsWith('/uploads/')) return `${API_BASE}${url}`;
  return url || PLACEHOLDER_IMAGE;
}

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}/api${path}`, {
    credentials: 'include',
    ...options,
    headers: {
      ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...options.headers,
    },
  });

  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || 'Unable to complete your request.');
    error.status = response.status;
    error.details = data.details || [];
    throw error;
  }
  return data;
}

export const api = {
  getCategories: () => request('/categories'),
  getMenu: (params = {}) => {
    const query = new URLSearchParams();
    if (params.search) query.set('search', params.search);
    if (params.category) query.set('category', params.category);
    return request(`/menu${query.size ? `?${query}` : ''}`);
  },
  getFeatured: () => request('/featured'),
  login: (credentials) => request('/admin/login', { method: 'POST', body: JSON.stringify(credentials) }),
  logout: () => request('/admin/logout', { method: 'POST' }),
  getSession: () => request('/admin/session'),
  getStats: () => request('/admin/stats'),
  getAdminItems: () => request('/admin/items'),
  createItem: (item) => request('/admin/items', { method: 'POST', body: JSON.stringify(item) }),
  updateItem: (id, item) => request(`/admin/items/${id}`, { method: 'PUT', body: JSON.stringify(item) }),
  deleteItem: (id) => request(`/admin/items/${id}`, { method: 'DELETE' }),
  createCategory: (category) => request('/admin/categories', { method: 'POST', body: JSON.stringify(category) }),
  updateCategory: (id, category) => request(`/admin/categories/${id}`, { method: 'PUT', body: JSON.stringify(category) }),
  deleteCategory: (id) => request(`/admin/categories/${id}`, { method: 'DELETE' }),
  uploadImage: (file) => {
    const formData = new FormData();
    formData.append('image', file);
    return request('/admin/upload', { method: 'POST', body: formData });
  },
  getSettings: () => request('/admin/settings'),
};
