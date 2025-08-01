import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api';

// === Auth Header Helper ===
const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// === Weekday Types ===
export interface Weekday {
  id: number;
  dayName: string;     // e.g. "Monday"
  isActive: boolean;   // true / false
  createdAt: string;
  updatedAt: string;
}

// === API: GET all weekdays (Mon to Sun)
export const getWeekdays = () =>
  axios.get<Weekday[]>(`${BASE_URL}/weekday/current`, {
    headers: getAuthHeader(),
  });

// === API: Toggle a weekday's isActive status
export const updateWeekday = (id: number, isActive: boolean) =>
  axios.put(`${BASE_URL}/weekday/update/${id}`, { isActive }, {
    headers: getAuthHeader(),
  });

// === Holiday Types ===
export interface HolidayData {
  title: string;
  fromDate: string; // e.g. "2025-07-30"
  toDate: string;
}

export interface HolidayResponse {
  id: number;
  title: string;
  fromDate: string;
  toDate: string;
  createdAt: string;
  updatedAt: string;
}

// === API: Get all holidays
export const getHolidays = () =>
  axios.get<HolidayResponse[]>(`${BASE_URL}/holiday/all`, {
    headers: getAuthHeader(),
  });

// === API: Add a new holiday
export const addHoliday = (data: HolidayData) =>
  axios.post<HolidayResponse>(`${BASE_URL}/holiday/add`, data, {
    headers: getAuthHeader(),
  });

// === API: Delete a holiday by ID
export const deleteHoliday = (id: number) =>
  axios.delete(`${BASE_URL}/holiday/${id}`, {
    headers: getAuthHeader(),
  });
