import axios from 'axios';

// API base URL - change based on environment
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - handle errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Handle network errors
    if (!error.response) {
      console.error('Network error:', error.message);
      throw new Error('Нет подключения к серверу. Проверьте интернет-соединение.');
    }

    // Handle 401 Unauthorized
    if (error.response.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      // Try to refresh token
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
            refresh_token: refreshToken
          });
          
          const { token } = response.data;
          localStorage.setItem('token', token);
          
          // Retry original request
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        // Refresh failed, logout user
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }

    // Handle 403 Forbidden
    if (error.response.status === 403) {
      console.error('Access forbidden:', error.response.data);
    }

    // Handle 429 Too Many Requests
    if (error.response.status === 429) {
      const retryAfter = error.response.headers['retry-after'] || 60;
      throw new Error(`Слишком много запросов. Попробуйте через ${retryAfter} секунд.`);
    }

    // Handle 500 Server Error
    if (error.response.status >= 500) {
      console.error('Server error:', error.response.data);
      throw new Error('Ошибка сервера. Мы уже работаем над её исправлением.');
    }

    return Promise.reject(error);
  }
);

// Retry logic for failed requests
const retryRequest = async (fn, retries = 3, delay = 1000) => {
  try {
    return await fn();
  } catch (error) {
    if (retries === 0 || error.response?.status < 500) {
      throw error;
    }
    
    console.log(`Retrying request... (${retries} attempts left)`);
    await new Promise(resolve => setTimeout(resolve, delay));
    return retryRequest(fn, retries - 1, delay * 2);
  }
};

// API methods

export const authAPI = {
  login: (phone, password) => api.post('/auth/login', { phone, password }),
  register: (data) => api.post('/auth/register', data),
  logout: () => api.post('/auth/logout'),
  refreshToken: (refreshToken) => api.post('/auth/refresh', { refresh_token: refreshToken }),
  getCurrentUser: () => api.get('/auth/me'),
};

export const ordersAPI = {
  create: (orderData) => api.post('/orders', orderData),
  getById: (id) => api.get(`/orders/${id}`),
  getMyOrders: (params) => api.get('/orders/my', { params }),
  updateStatus: (id, status) => api.patch(`/orders/${id}/status`, { status }),
  cancel: (id, reason) => api.post(`/orders/${id}/cancel`, { reason }),
  rate: (id, rating, comment) => api.post(`/orders/${id}/rate`, { rating, comment }),
};

export const establishmentsAPI = {
  getAll: (params) => retryRequest(() => api.get('/establishments', { params })),
  getById: (id) => retryRequest(() => api.get(`/establishments/${id}`)),
  search: (query) => api.get('/establishments/search', { params: { q: query } }),
};

export const dishesAPI = {
  getByEstablishment: (establishmentId) => 
    retryRequest(() => api.get(`/establishments/${establishmentId}/dishes`)),
  getById: (id) => api.get(`/dishes/${id}`),
  search: (query) => api.get('/dishes/search', { params: { q: query } }),
};

export const spotsAPI = {
  getAll: () => retryRequest(() => api.get('/spots')),
  getById: (id) => api.get(`/spots/${id}`),
  getAvailable: () => api.get('/spots/available'),
};

export const couriersAPI = {
  getAvailable: () => api.get('/couriers/available'),
  getById: (id) => api.get(`/couriers/${id}`),
  updateLocation: (location) => api.post('/couriers/location', location),
};

export const paymentsAPI = {
  createIntent: (orderId) => api.post('/payments/intent', { order_id: orderId }),
  confirmPayment: (paymentId, paymentIntentId) => 
    api.post('/payments/confirm', { payment_id: paymentId, payment_intent_id: paymentIntentId }),
  getStatus: (paymentId) => api.get(`/payments/${paymentId}`),
};

export const reviewsAPI = {
  create: (reviewData) => api.post('/reviews', reviewData),
  getByEstablishment: (establishmentId) => api.get(`/establishments/${establishmentId}/reviews`),
  update: (id, data) => api.patch(`/reviews/${id}`, data),
  delete: (id) => api.delete(`/reviews/${id}`),
};

export const favoritesAPI = {
  getAll: () => api.get('/favorites'),
  add: (dishId) => api.post('/favorites', { dish_id: dishId }),
  remove: (dishId) => api.delete(`/favorites/${dishId}`),
};

export const loyaltyAPI = {
  getPoints: () => api.get('/loyalty/points'),
  getHistory: () => api.get('/loyalty/history'),
  redeem: (points) => api.post('/loyalty/redeem', { points }),
};

export const notificationsAPI = {
  getAll: (params) => api.get('/notifications', { params }),
  markAsRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllAsRead: () => api.post('/notifications/read-all'),
};

// Health check
export const healthAPI = {
  check: () => api.get('/health'),
  detailed: () => api.get('/health/detailed'),
};

export default api;

