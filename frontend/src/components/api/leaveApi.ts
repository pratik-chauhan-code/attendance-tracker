import axios from 'axios';

const API_URL = 'http://localhost:5000/api/leave';

// Utility to get token dynamically
const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    Authorization: `Bearer ${token}`,
  };
};

export const createLeave = async (leave: {
  fromDate: string;
  toDate: string;
  reason: string;
  userId: string;
}) => {
  const res = await axios.post(API_URL, leave, {
    headers: getAuthHeaders(),
  });
  return res.data;
};

export const getUserLeaves = async (userId: string) => {
  const res = await axios.get(`${API_URL}/user/${userId}`, {
    headers: getAuthHeaders(),
  });
  return res.data;
};

export const getAllLeaves = async () => {
  const res = await axios.get(`${API_URL}/all-leave`, {
    headers: getAuthHeaders(),
  });
  return res.data;
};

export const updateLeaveStatus = async (id: number, status: string, leaveType: string) => {
  const res = await axios.put(
    `${API_URL}/${id}`,
    { status, leaveType },
    { headers: getAuthHeaders() }
  );
  return res.data;
};
