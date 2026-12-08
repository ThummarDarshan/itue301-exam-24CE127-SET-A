const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

/**
 * Reusable Fetch API wrapper with automatic Bearer token injection.
 */
async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('swiftparcel_token');

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401 && token) {
      localStorage.removeItem('swiftparcel_token');
      localStorage.removeItem('swiftparcel_user');
      window.dispatchEvent(new Event('swiftparcel:unauthorized'));
    }
    const error = new Error(data.message || `Request failed with status ${response.status}`);
    error.status = response.status;
    throw error;
  }

  return data;
}

export const authAPI = {
  register: (payload) =>
    apiRequest('/api/v1/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  login: (payload) =>
    apiRequest('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getCurrentUser: () => apiRequest('/api/v1/auth/me'),
};

export const hubAPI = {
  getAll: () => apiRequest('/api/v1/hubs'),
  create: (payload) =>
    apiRequest('/api/v1/hubs', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  toggleStatus: (hubId, isOperational) =>
    apiRequest(`/api/v1/hubs/${hubId}`, {
      method: 'PATCH',
      body: JSON.stringify(
        typeof isOperational === 'boolean' ? { isOperational } : {}
      ),
    }),
};

export const parcelAPI = {
  book: (payload) =>
    apiRequest('/api/v1/parcels', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getMyParcels: (status = 'all') => {
    const query = status && status !== 'all' ? `?status=${encodeURIComponent(status)}` : '';
    return apiRequest(`/api/v1/parcels/my${query}`);
  },
  getAllParcels: () => apiRequest('/api/v1/parcels'),
  cancel: (parcelId) =>
    apiRequest(`/api/v1/parcels/${parcelId}/cancel`, {
      method: 'PATCH',
    }),
  updateStatus: (parcelId, status) =>
    apiRequest(`/api/v1/parcels/${parcelId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
};
