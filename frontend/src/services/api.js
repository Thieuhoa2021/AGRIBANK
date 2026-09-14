import axios from 'axios';

// Local: dùng proxy Vite (/api → localhost:5000)
// Production: dùng VITE_API_URL từ biến môi trường
const baseURL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({ baseURL });

api.interceptors.request.use(config => {
  const token = localStorage.getItem('hrm_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('hrm_token');
      localStorage.removeItem('hrm_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;
