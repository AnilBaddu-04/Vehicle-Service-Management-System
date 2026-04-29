import axios from 'axios';

const API_URL = 'http://127.0.0.1:8000/api/';

export const api = axios.create({
  baseURL: API_URL,
});

export const getComponents = () => api.get('components/');
export const addComponent = (data) => api.post('components/', data);

export const getVehicles = () => api.get('vehicles/');
export const addVehicle = (data) => api.post('vehicles/', data);

export const getIssues = () => api.get('issues/');
export const addIssue = (data) => api.post('issues/', data);

export const addRepairItem = (data) => api.post('repair-items/', data);

export const calculatePrice = (issueId) => api.post(`issues/${issueId}/calculate_price/`);
export const checkout = (issueId) => api.post(`issues/${issueId}/checkout/`);

export const getRevenueStats = () => api.get('payments/revenue_stats/');
