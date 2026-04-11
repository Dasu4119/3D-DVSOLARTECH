import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000/api/v1';

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
client.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const apiService = {
  // Auth
  login: async (email, password) => {
    try {
      const response = await client.post('/auth/login', { email, password });
      await AsyncStorage.setItem('token', response.data.token);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Login failed');
    }
  },

  register: async (name, email, password) => {
    try {
      const response = await client.post('/auth/register', { name, email, password });
      await AsyncStorage.setItem('token', response.data.token);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Registration failed');
    }
  },

  logout: async () => {
    await AsyncStorage.removeItem('token');
  },

  // Projects
  getProjects: async () => {
    try {
      const response = await client.get('/projects');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to fetch projects');
    }
  },

  getProject: async (id) => {
    try {
      const response = await client.get(`/projects/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to fetch project');
    }
  },

  createProject: async (data) => {
    try {
      const response = await client.post('/projects', data);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to create project');
    }
  },

  updateProject: async (id, data) => {
    try {
      const response = await client.put(`/projects/${id}`, data);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to update project');
    }
  },

  deleteProject: async (id) => {
    try {
      const response = await client.delete(`/projects/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to delete project');
    }
  },

  // Calculations
  getCalculations: async (projectId) => {
    try {
      const response = await client.get(`/calculations/project/${projectId}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to fetch calculations');
    }
  },

  createCalculation: async (data) => {
    try {
      const response = await client.post('/calculations', data);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to create calculation');
    }
  },
};

export default apiService;
