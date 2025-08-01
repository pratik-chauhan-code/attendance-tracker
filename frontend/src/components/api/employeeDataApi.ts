import axios from 'axios';

const API_BASE = 'http://localhost:5000/api/employee-data';

const apiClient = axios.create({
  baseURL: API_BASE,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const createEmployeeData = async (formData: FormData) => {
  const res = await apiClient.post('/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
};

export const getEmployeeData = async (userId: number) => {
  const res = await apiClient.get(`/data/${userId}`);
  return res.data;
};

export const getData = async (userId: number) => {
  const res = await apiClient.get(`/employee/${userId}`);
  return res.data;
};

export const updateEmployeeData = async (userId: number, formData: FormData) => {
  const res = await apiClient.put(`/update/${userId}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
};

// 👇 NEW: Get all employees for admin view
export const getAllEmployees = async () => {
  const res = await apiClient.get('/all-data');
  return res.data;
};

// 🧨 NEW: Delete employee by ID
export const deleteEmployeeData = async (userId: number) => {
  const res = await apiClient.delete(`/delete/${userId}`);
  return res.data;
};
