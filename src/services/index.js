import api from '../api/axios';

// Auth Service
export const authService = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post(`/auth/reset-password/${token}`, { password }),
  verifyEmail: (token) => api.get(`/auth/verify-email/${token}`),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/change-password', data),
};

// Project Service
export const projectService = {
  getProjects: (params) => api.get('/projects', { params }),
  getProject: (id) => api.get(`/projects/${id}`),
  getRunningProjects: () => api.get('/projects/running'),
  getProjectStats: () => api.get('/projects/stats'),
};

// Investment Service
export const investmentService = {
  getInvestments: (params) => api.get('/investments', { params }),
  getInvestment: (id) => api.get(`/investments/${id}`),
  createInvestment: (data) => api.post('/investments', data),
  calculateInvestment: (projectId, shares) => api.post('/investments/calculate', { projectId, shares }),
};

// Payment Service
export const paymentService = {
  getPaymentMethods: () => api.get('/payments/methods'),
  submitPaymentProof: (data) => api.post('/payments/proof', data),
};

// KYC Service
export const kycService = {
  submitKYC: (data) => api.post('/kyc/submit', data),
  getKYCStatus: () => api.get('/kyc/status'),
  getKYCDocuments: () => api.get('/kyc/documents'),
};

// Return Service
export const returnService = {
  getReturns: (params) => api.get('/returns', { params }),
  getReturn: (id) => api.get(`/returns/${id}`),
};

// Notification Service
export const notificationService = {
  getNotifications: (params) => api.get('/notifications', { params }),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
  getUnreadCount: () => api.get('/notifications/unread-count'),
};

// Admin Service
export const adminService = {
  getDashboardStats: () => api.get('/admin/dashboard'),
  getInvestors: (params) => api.get('/admin/investors', { params }),
  getInvestor: (id) => api.get(`/admin/investors/${id}`),
  updateInvestor: (id, data) => api.put(`/admin/investors/${id}`, data),
  deleteInvestor: (id) => api.delete(`/admin/investors/${id}`),
  
  // Project Management
  createProject: (data) => api.post('/admin/projects', data),
  updateProject: (id, data) => api.put(`/admin/projects/${id}`, data),
  deleteProject: (id) => api.delete(`/admin/projects/${id}`),
  publishProject: (id) => api.put(`/admin/projects/${id}/publish`),
  unpublishProject: (id) => api.put(`/admin/projects/${id}/unpublish`),
  closeProject: (id) => api.put(`/admin/projects/${id}/close`),
  markProjectRunning: (id) => api.put(`/admin/projects/${id}/running`),
  markProjectCompleted: (id) => api.put(`/admin/projects/${id}/completed`),
  
  // Investment Management
  getPendingInvestments: (params) => api.get('/admin/investments/pending', { params }),
  getAllInvestments: (params) => api.get('/admin/investments', { params }),
  approveInvestment: (id) => api.put(`/admin/investments/${id}/approve`),
  rejectInvestment: (id, reason) => api.put(`/admin/investments/${id}/reject`, { reason }),
  requestCorrection: (id, reason) => api.put(`/admin/investments/${id}/correction`, { reason }),
  
  // KYC Management
  getPendingKYC: (params) => api.get('/admin/kyc/pending', { params }),
  getAllKYC: (params) => api.get('/admin/kyc', { params }),
  approveKYC: (id) => api.put(`/admin/kyc/${id}/approve`),
  rejectKYC: (id, reason) => api.put(`/admin/kyc/${id}/reject`, { reason }),
  requestResubmission: (id, reason) => api.put(`/admin/kyc/${id}/resubmit`, { reason }),
  
  // Return Management
  createReturn: (data) => api.post('/admin/returns', data),
  updateReturn: (id, data) => api.put(`/admin/returns/${id}`, data),
  markReturnDistributed: (id) => api.put(`/admin/returns/${id}/distribute`),
  
  // Reports
  getReport: (type, params) => api.get(`/admin/reports/${type}`, { params }),
  exportReport: (type, format, params) => api.get(`/admin/reports/${type}/export/${format}`, { params, responseType: 'blob' }),
};

// Report Service (for investors)
export const reportService = {
  getInvestorReport: (params) => api.get('/reports/investor', { params }),
  exportInvestorReport: (format, params) => api.get(`/reports/investor/export/${format}`, { params, responseType: 'blob' }),
};
