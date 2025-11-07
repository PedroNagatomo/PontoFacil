import axios from 'axios';

// Configuração base da API
const BASE_URL = 'http://13.222.174.193:5000/api';  // SUBSTITUA pelo SEU IP

// Configuração base da API
export const authAPI = axios.create({
  baseURL: `${BASE_URL}/auth`,
});

export const timeRecordsAPI = axios.create({
  baseURL: `${BASE_URL}/time-records`,
});

export const adminAPI = axios.create({
  baseURL: `${BASE_URL}/admin`,
});

export const absenceAPI = axios.create({
  baseURL: `${BASE_URL}/absence`,
});

// Interceptor para adicionar token automaticamente
const addAuthToken = (config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
};

[authAPI, timeRecordsAPI, adminAPI, absenceAPI].forEach(api => {
  api.interceptors.request.use(addAuthToken);
  api.interceptors.response.use(
    response => response,
    error => {
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      return Promise.reject(error);
    }
  );
});