// src/services/attendance.ts
import axios, { AxiosError } from 'axios';

const API_BASE = 'http://localhost:5000/api/attendance';

interface AttendanceRecord {
  clockIn: string | null;
  clockOut: string | null;
}

export const fetchAttendanceData = async (token: string): Promise<AttendanceRecord[]> => {
  try {
    const res = await axios.get(`${API_BASE}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return Array.isArray(res.data) ? res.data : [];
  } catch (err) {
    const error = err as AxiosError<{ message?: string }>;
    console.error('❌ Fetch Error:', error.response?.data?.message || 'Failed to fetch attendance');
    return [];
  }
};

export const handleClockAction = async (
  type: 'clock-in' | 'clock-out',
  token: string
): Promise<boolean> => {
  try {
    await axios.post(
      `${API_BASE}/${type}`,
      {},
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return true;
  } catch (err) {
    const error = err as AxiosError<{ message?: string }>;
    console.error(`❌ ${type} Error:`, error.response?.data?.message || `Failed to ${type}`);
    return false;
  }
};
