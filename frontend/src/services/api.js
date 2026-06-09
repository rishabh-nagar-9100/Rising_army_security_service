import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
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

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Authentication API
export const authAPI = {
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },
  
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },
  
  getProfile: async () => {
    const response = await api.get('/auth/profile');
    return response.data;
  }
};

// Employees API
export const employeesAPI = {
  getAll: async () => {
    const response = await api.get('/employees');
    return response.data;
  },
  
  getById: async (id) => {
    const response = await api.get(`/employees/${id}`);
    return response.data;
  },
  
  getStats: async () => {
    const response = await api.get('/employees/stats');
    return response.data;
  },
  
  create: async (employeeData) => {
    const response = await api.post('/employees', employeeData);
    return response.data;
  },
  
  update: async (id, employeeData) => {
    const response = await api.put(`/employees/${id}`, employeeData);
    return response.data;
  },
  
  delete: async (id) => {
    const response = await api.delete(`/employees/${id}`);
    return response.data;
  }
};

// Sites API
export const sitesAPI = {
  getAll: async () => {
    const response = await api.get('/sites');
    return response.data;
  },
  
  getById: async (id) => {
    const response = await api.get(`/sites/${id}`);
    return response.data;
  },
  
  getStats: async () => {
    const response = await api.get('/sites/stats');
    return response.data;
  },
  
  create: async (siteData) => {
    const response = await api.post('/sites', siteData);
    return response.data;
  },
  
  update: async (id, siteData) => {
    const response = await api.put(`/sites/${id}`, siteData);
    return response.data;
  },
  
  delete: async (id) => {
    const response = await api.delete(`/sites/${id}`);
    return response.data;
  }
};

// Salary API
export const salaryAPI = {
  getAll: async (params = {}) => {
    const response = await api.get('/salary', { params });
    return response.data;
  },
  
  getStats: async (params = {}) => {
    const response = await api.get('/salary/stats', { params });
    return response.data;
  },
  
  generate: async (salaryData) => {
    const response = await api.post('/salary/generate', salaryData);
    return response.data;
  },
  
  update: async (id, salaryData) => {
    const response = await api.put(`/salary/${id}`, salaryData);
    return response.data;
  },
  
  updatePaymentStatus: async (id, paymentData) => {
    const response = await api.put(`/salary/pay/${id}`, paymentData);
    return response.data;
  },
  
  delete: async (id) => {
    const response = await api.delete(`/salary/${id}`);
    return response.data;
  }
};

// Dashboard API
export const dashboardAPI = {
  getStats: async () => {
    const response = await api.get('/dashboard/stats');
    return response.data;
  }
};

// Import/Export API
export const importAPI = {
  // Import employees from Excel
  importEmployees: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await api.post('/import/employees', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
  
  // Import attendance from Excel
  importAttendance: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await api.post('/import/attendance', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
  
  // Download employee template
  downloadEmployeeTemplate: async () => {
    const response = await api.get('/import/templates/employees', {
      responseType: 'blob',
    });
    
    // Create download link
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'employee_import_template.xlsx');
    document.body.appendChild(link);
    link.click();
    link.remove();
    
    return { success: true };
  },
  
  // Download attendance template
  downloadAttendanceTemplate: async () => {
    const response = await api.get('/import/templates/attendance', {
      responseType: 'blob',
    });
    
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'attendance_import_template.xlsx');
    document.body.appendChild(link);
    link.click();
    link.remove();
    
    return { success: true };
  },
  
  // Export employees to Excel
  exportEmployees: async () => {
    const response = await api.get('/import/export/employees', {
      responseType: 'blob',
    });
    
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `employees_export_${Date.now()}.xlsx`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    
    return { success: true };
  }
};

export default api;
