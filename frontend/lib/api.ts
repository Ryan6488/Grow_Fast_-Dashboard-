import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    // Only access localStorage in browser environment
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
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
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/auth/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data: { email: string; password: string; full_name: string; role: string }) =>
    api.post('/auth/register', data),
  
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  
  logout: () => api.post('/auth/logout'),
  
  getMe: () => api.get('/auth/me'),
  
  updateProfile: (data: { full_name?: string; bio?: string; avatar_url?: string }) =>
    api.put('/auth/update-profile', data),
  
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.put('/auth/change-password', data),
};

// Courses API
export const coursesAPI = {
  getAll: (params?: { category?: string; level?: string; search?: string; page?: number; limit?: number }) =>
    api.get('/courses', { params }),
  
  getById: (id: string) => api.get(`/courses/${id}`),
  
  create: (data: any) => api.post('/courses', data),
  
  update: (id: string, data: any) => api.put(`/courses/${id}`, data),
  
  delete: (id: string) => api.delete(`/courses/${id}`),
  
  publish: (id: string, is_published: boolean) =>
    api.put(`/courses/${id}/publish`, { is_published }),
};

// Enrollments API
export const enrollmentsAPI = {
  enroll: (course_id: string) => api.post('/enrollments', { course_id }),
  
  getMyCourses: () => api.get('/enrollments/my-courses'),
  
  updateProgress: (id: string, data: { lesson_id: string; completed: boolean }) =>
    api.put(`/enrollments/${id}/progress`, data),
  
  getCertificate: (id: string) => api.get(`/enrollments/${id}/certificate`),
};

// Instructor API
export const instructorAPI = {
  getDashboard: () => api.get('/instructor/dashboard'),
  
  getCourses: () => api.get('/instructor/courses'),
  
  getStudents: () => api.get('/instructor/students'),
  
  getEarnings: () => api.get('/instructor/earnings'),
  
  getAnalytics: () => api.get('/instructor/analytics'),
};

// Student API
export const studentAPI = {
  getDashboard: () => api.get('/student/dashboard'),
  
  getCourses: (status?: string) => api.get('/student/courses', { params: { status } }),
  
  getCertificates: () => api.get('/student/certificates'),
  
  browse: (params?: { category?: string; level?: string; search?: string; page?: number; limit?: number }) =>
    api.get('/student/browse', { params }),
  
  addReview: (data: { course_id: string; rating: number; comment?: string }) =>
    api.post('/student/reviews', data),
  
  getWishlist: () => api.get('/student/wishlist'),
};

// Users API
export const usersAPI = {
  getProfile: () => api.get('/users/profile'),
  
  getInstructors: () => api.get('/users/instructors'),
  
  getStudents: () => api.get('/users/students'),
};

export default api;
