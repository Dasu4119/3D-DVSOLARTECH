import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1';

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const apiClient = {
  // Auth
  login: async (email, password) => {
    try {
      const response = await client.post('/auth/login', { email, password });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Login failed');
    }
  },

  register: async (name, email, password) => {
    try {
      const response = await client.post('/auth/register', { name, email, password });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Registration failed');
    }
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

  // Designs
  getDesigns: async (projectId) => {
    try {
      const response = await client.get(`/designs/project/${projectId}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to fetch designs');
    }
  },

  createDesign: async (data) => {
    try {
      const response = await client.post('/designs', data);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to create design');
    }
  },

  updateDesign: async (id, data) => {
    try {
      const response = await client.put(`/designs/${id}`, data);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to update design');
    }
  },

  // Calculations
  createCalculation: async (data) => {
    try {
      const response = await client.post('/calculations', data);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to create calculation');
    }
  },

  // Reports
  createReport: async (data) => {
    try {
      const response = await client.post('/reports', data);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to create report');
    }
  },

  // AI
  analyzeWithAI: async (question, projectId, designData) => {
    try {
      const response = await client.post('/ai/analyze', {
        question,
        projectId,
        designData,
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'AI analysis failed');
    }
  },
};

export default apiClient;
