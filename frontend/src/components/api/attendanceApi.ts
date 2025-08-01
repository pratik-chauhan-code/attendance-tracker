import axios from 'axios';

const API_URL = 'http://localhost:5000/api/attendance';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    Authorization: `Bearer ${token}`,
  };
};

// 🧾 Monthly attendance summary for admin or employee
export const fetchAllAttendance = async () => {
  const res = await axios.get(`${API_URL}/all-attendance`, {
    headers: getAuthHeaders(),
  });
  return res.data;
};

// 🔢 Today’s clock-in/out count summary (optional, legacy)
export const fetchTodaySummary = async () => {
  const res = await axios.get(`${API_URL}/today-count`, {
    headers: getAuthHeaders(),
  });
  return res.data;
};

// 🔍 Filter records by user/date (admin side)
export const fetchFilteredRecords = async (searchUser: string, searchDate: string) => {
  const res = await axios.get(`${API_URL}/all`, {
    headers: getAuthHeaders(),
    params: { user: searchUser, date: searchDate },
  });
  return res.data;
};

// 📅 Fetch today’s detailed clock-in/out logs and total time
export const fetchTodayLogs = async () => {
  const res = await axios.get(`${API_URL}/today`, {
    headers: getAuthHeaders(),
  });
  return res.data;
};
