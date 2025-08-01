import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuthStore } from '../../store/auth';


interface AttendanceRecord {
  date: string;
  totalTime: string;
  overTime?: string;
  lowTime?: string;
}

const AttendanceHistory = () => {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const { token } = useAuthStore();

  useEffect(() => {
    const fetchMonthlySummary = async () => {
      setLoading(true);
      try {
        const res = await axios.get('http://localhost:5000/api/attendance/monthly-summary', {
          headers: { Authorization: `Bearer ${token}` },
        });

        console.log('📦 Monthly Summary Response:', res.data);

        // 👉 In case the API returns { summary: [] }
        const summary = Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data?.summary)
            ? res.data.summary
            : [];

        setRecords(summary);
        console.log('summary-------', summary);

      } catch {
        // console.error('🚨 Error fetching summary:', err.response?.data || err.message);
        setRecords([]);
      } finally {
        setLoading(false);
      }
    };

    fetchMonthlySummary();
  }, [token]);

  if (loading) return <p className="text-gray-500">Loading attendance history...</p>;
  if (!records.length) return <p className="text-gray-500">No attendance records found.</p>;

  return (
    <div className="bg-gradient-to-br  dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-8 rounded-3xl shadow-2xl border border-gray-300 dark:border-gray-700 transition-all duration-300">
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm text-left">
        <thead>
          <tr className="bg-gradient-to-r from-blue-200 to-blue-200 text-blue-900 font-bold">
            <th className="px-6 py-4 rounded-tl-xl">Date</th>
            <th className="px-6 py-4">Total Time</th>
            <th className="px-6 py-4">Overtime</th>
            <th className="px-6 py-4 rounded-tr-xl">Low Time</th>
          </tr>
        </thead>
        <tbody>
          {records.map((rec, i) => (
            <tr
              key={i}
              className="bg-white dark:bg-gray-800 shadow-md hover:scale-[1.01] hover:shadow-lg transition-all duration-150 border-b border-gray-200 dark:border-gray-700"
            >
              <td className="px-6 py-4 font-medium text-gray-800 dark:text-gray-200">
                {rec.date || '--'}
              </td>
              <td className="px-6 py-4 text-gray-700 dark:text-gray-300">
                {rec.totalTime || '--'}
              </td>
              <td
                className={`px-6 py-4 font-semibold ${
                  rec.overTime && rec.overTime !== 'Not yet'
                    ? 'text-green-600'
                    : 'text-gray-400 italic'
                }`}
              >
                ⚡ {rec.overTime || 'Not yet'}
              </td>
              <td className="px-6 py-4 text-red-500 font-bold">
                🔻 {rec.lowTime || '--'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
  
  );
};

export default AttendanceHistory;
