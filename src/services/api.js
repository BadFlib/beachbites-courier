import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = 'https://p9hwiqcqdpw9.manus.space/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired, clear storage
      await AsyncStorage.removeItem('authToken');
      await AsyncStorage.removeItem('userData');
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (phone, password) => api.post('/auth/login', { phone, password }),
  register: (userData) => api.post('/auth/register', userData),
  logout: () => api.post('/auth/logout'),
};

export const spotsAPI = {
  getAll: () => api.get('/spots'),
  getById: (id) => api.get(`/spots/${id}`),
};

export const establishmentsAPI = {
  getAll: () => api.get('/establishments'),
  getById: (id) => api.get(`/establishments/${id}`),
  getMenu: (id) => api.get(`/establishments/${id}/menu`),
};

export const dishesAPI = {
  getAll: () => api.get('/dishes'),
  getById: (id) => api.get(`/dishes/${id}`),
  search: (query) => api.get(`/dishes/search?q=${query}`),
};

export const ordersAPI = {
  create: (orderData) => api.post('/orders', orderData),
  getAll: () => api.get('/orders'),
  getById: (id) => api.get(`/orders/${id}`),
  updateStatus: (id, status) => api.patch(`/orders/${id}/status`, { status }),
};

export const favoritesAPI = {
  getAll: () => api.get('/favorites'),
  add: (dishId) => api.post('/favorites', { dish_id: dishId }),
  remove: (dishId) => api.delete(`/favorites/${dishId}`),
};

export const loyaltyAPI = {
  getPoints: () => api.get('/loyalty/points'),
  getHistory: () => api.get('/loyalty/history'),
};

export const reviewsAPI = {
  create: (reviewData) => api.post('/reviews', reviewData),
  getByEstablishment: (id) => api.get(`/reviews/establishment/${id}`),
};

export const geolocationAPI = {
  getNearbySpots: (lat, lon) => api.get(`/geolocation/nearby?lat=${lat}&lon=${lon}`),
};

export default api;
