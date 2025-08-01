import { useEffect, useState } from 'react';
import axios from 'axios';
import { format, parseISO, isAfter, isBefore } from 'date-fns';
import { useAuthStore } from '../../store/auth';
import { FiFilter, FiCalendar } from 'react-icons/fi';

type TimeObject = {
  h: number;
  m: number;
  s: number;
  totalSeconds?: number;
};

type AttendanceSummary = {
  username: string;
  date: string;
  totalTime: string | TimeObject | null;
  overTime: string | TimeObject | null;
  lowTime: string | TimeObject | null;
};

const formatTime = (time: TimeObject | null, fallback = '00:00:00') => {
  if (!time) return fallback;
  const h = String(time.h ?? 0).padStart(2, '0');
  const m = String(time.m ?? 0).padStart(2, '0');
  const s = String(time.s ?? 0).padStart(2, '0');
  return `${h}:${m}:${s}`;
};

const parseTimeString = (str: string): TimeObject => {
  const [h, m, s] = str.split(/[hms\s:]+/).filter(Boolean).map(Number);
  return {
    h: isNaN(h) ? 0 : h,
    m: isNaN(m) ? 0 : m,
    s: isNaN(s) ? 0 : s,
  };
};

const AdminAttendanceHistory = () => {
  const [data, setData] = useState<AttendanceSummary[]>([]);
  const [filteredUser, setFilteredUser] = useState<string>('all');
  const [fromDate, setFromDate] = useState(''); // 🆕
  const [toDate, setToDate] = useState('');     // 🆕
  const [loading, setLoading] = useState(true);
  const token = useAuthStore(state => state.token);

  const fetchAdminSummary = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/attendance/all-attendance', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const fixedData = (res.data as AttendanceSummary[]).map((entry) => ({
        username: entry.username,
        date: entry.date,
        totalTime:
          typeof entry.totalTime === 'string'
            ? parseTimeString(entry.totalTime)
            : entry.totalTime,
        overTime:
          entry.overTime && typeof entry.overTime === 'string'
            ? parseTimeString(entry.overTime)
            : entry.overTime,
        lowTime:
          entry.lowTime && typeof entry.lowTime === 'string'
            ? parseTimeString(entry.lowTime)
            : entry.lowTime,
      }));

      setData(fixedData);
    } catch (err) {
      console.error('❌ Failed to fetch admin attendance summary', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminSummary();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const usernames = Array.from(new Set(data.map(entry => entry.username)));

  const filteredData = data.filter(entry => {
    const userMatch = filteredUser === 'all' || entry.username === filteredUser;

    const entryDate = parseISO(entry.date);
    const fromMatch = !fromDate || !isBefore(entryDate, parseISO(fromDate));
    const toMatch = !toDate || !isAfter(entryDate, parseISO(toDate));

    return userMatch && fromMatch && toMatch;
  });

  return (
    <div className="bg-white p-6 md:p-8 rounded-2xl shadow-lg border border-gray-200">
  <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">
    <h2 className="text-2xl font-extrabold text-gray-800 tracking-tight">Attendance History</h2>

    <div className="flex flex-wrap gap-3 items-center">
      {/* Username Filter */}
      <div className="relative">
        <FiFilter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
        <select
          className="pl-10 pr-4 py-2 rounded-md text-sm border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:outline-none shadow-sm bg-white text-gray-700"
          value={filteredUser}
          onChange={(e) => setFilteredUser(e.target.value)}
        >
          <option value="all">All Employee</option>
          {usernames.map((name, idx) => (
            <option key={idx} value={name}>{name}</option>
          ))}
        </select>
      </div>

      {/* Date Filters */}
      <div className="flex items-center gap-2">
        <div className="relative">
          <FiCalendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="date"
            className="pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none shadow-sm"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
          />
        </div>
        <span className="text-sm text-gray-500">to</span>
        <div className="relative">
          <FiCalendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="date"
            className="pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none shadow-sm"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
          />
        </div>
      </div>
    </div>
  </div>

  {loading ? (
    <p className="text-gray-600 text-lg">Loading...</p>
  ) : (
    <div className="overflow-x-auto rounded-xl border border-gray-200">
      <table className="min-w-full text-sm text-left">
        <thead className="bg-blue-100 text-blue-800 uppercase text-xs font-semibold tracking-wide">
          <tr>
            <th className="px-6 py-3">Employee</th>
            <th className="px-6 py-3">Date</th>
            <th className="px-6 py-3">Total Time</th>
            <th className="px-6 py-3">Overtime</th>
            <th className="px-6 py-3">Low Time</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 bg-white">
          {filteredData.map((entry, idx) => {
            let formattedDate = 'Invalid date';
            try {
              formattedDate = format(new Date(entry.date), 'dd MMM yyyy');
            } catch {
              console.log('error');
              
            }

            const totalTime = formatTime(entry.totalTime as TimeObject);
            const overTime = formatTime(entry.overTime as TimeObject, '00:00:00');
            const lowTime = formatTime(entry.lowTime as TimeObject, '08:00:00');

            return (
              <tr key={idx} className="hover:bg-blue-50 transition duration-150 ease-in-out">
                <td className="px-6 py-4 font-semibold text-gray-900">{entry.username}</td>
                <td className="px-6 py-4 text-gray-700">{formattedDate}</td>
                <td className="px-6 py-4 text-blue-600 font-semibold">{totalTime}</td>
                <td className="px-6 py-4 text-green-600">{overTime}</td>
                <td className="px-6 py-4 text-red-500">{lowTime}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  )}
</div>

  );
};

export default AdminAttendanceHistory;
