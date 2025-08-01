import axios from 'axios';

const API_BASE = 'http://localhost:5000/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  // console.log('Token in frontend:', token);

  return {
    Authorization: `Bearer ${token}`,
  };
};

// ✅ GET all tasks (admin only)
export const getAllTasks = async () => {
  const res = await axios.get(`${API_BASE}/tasks/all-tasks`, {
    headers: getAuthHeaders(),
  });
  return res.data;
};

// ✅ POST assign a task
export const assignTaskToEmployee = async (data: {
  title: string;
  description: string;
  dueDate: string;
  employeeId: number;
}) => {
  const token = localStorage.getItem('token');
  return await axios.post('http://localhost:5000/api/tasks/assign', data, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });
};


// ✅ GET my tasks (employee)
export const getMyTasks = async () => {
  const res = await axios.get(`${API_BASE}/tasks/my-tasks`, {
    headers: getAuthHeaders(),
  });
  return res.data;
};

// ✅ PUT update task status (employee)
export const updateTaskStatus = async (id: number, status: string) => {
  const res = await axios.put(
    `${API_BASE}/tasks/${id}/status`,
    { status },
    { headers: getAuthHeaders() }
  );
  return res.data;
};



export const getAllUsers = async () => {
  const res = await axios.get('http://localhost:5000/api/tasks/users', {
    headers: {
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
  });
  return res.data;
};
