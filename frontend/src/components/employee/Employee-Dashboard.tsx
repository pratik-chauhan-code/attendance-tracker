import React, { useEffect, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

interface Log {
  id: number;
  userId: number;
  date: string;
  clockIn: string;
  clockOut: string;
  duration: string;
}



const DashboardPanel: React.FC = () => {
  const [currentTime, setCurrentTime] = useState<string>('00:00:00');
  const [logs, setLogs] = useState<Log[]>([]);
  const [clockInDisabled, setClockInDisabled] = useState(false);
  const [clockOutDisabled, setClockOutDisabled] = useState(true);
  const [totalTime, setTotalTime] = useState<string>('0m');

  const [showHolidayPopup, setShowHolidayPopup] = useState(false);
  const [holidayMessage, setHolidayMessage] = useState('');
  const [showProfilePopup, setShowProfilePopup] = useState(false);
  const [profileMessage, setProfileMessage] = useState('');

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const formatted = now.toLocaleTimeString();
      setCurrentTime(formatted);
    }, 1000);

    fetchTodayLogs();

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (showHolidayPopup) {
      const timer = setTimeout(() => {
        setShowHolidayPopup(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [showHolidayPopup]);

  useEffect(() => {
    if (showProfilePopup) {
      const timer = setTimeout(() => {
        setShowProfilePopup(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [showProfilePopup]);

  const fetchTodayLogs = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return console.error("No token found!");

      const res = await axios.get('http://localhost:5000/api/attendance/today', {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = res.data || {};
      setLogs(data.logs || []);
      setTotalTime(data.totalTime || '0m');

      const lastLog = data.logs?.[data.logs.length - 1];
      if (lastLog?.clockIn && !lastLog?.clockOut) {
        setClockInDisabled(true);
        setClockOutDisabled(false);
      } else {
        setClockInDisabled(false);
        setClockOutDisabled(true);
      }
    } catch (err) {
      console.error('Failed to fetch today logs', err);
    }
  };

  const handleClock = async (type: 'clock-in' | 'clock-out') => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return console.error("No token found!");
  
      await axios.post(`http://localhost:5000/api/attendance/${type}`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
  
      // ✅ Success toggle
      if (type === 'clock-in') {
        setClockInDisabled(true);
        setClockOutDisabled(false);
      } else {
        setClockInDisabled(false);
        setClockOutDisabled(true);
      }
  
      fetchTodayLogs();
  
    } catch (err: unknown) {
  if (axios.isAxiosError(err)) {
    const msg =
      err.response?.data?.message ||
      err.response?.data?.error ||
      `Failed to ${type}`;
    console.error(`❌ ${msg}`);

    // 🎯 Profile incomplete message check
    if (msg.toLowerCase().includes('complete your employee profile')) {
      setProfileMessage(msg);
      setShowProfilePopup(true);
      return;
    }

    // 🎯 Holiday check
    if (msg.toLowerCase().includes('holiday')) {
      setHolidayMessage(msg);
      setShowHolidayPopup(true);
      return;
    }

    // 🧯 Fallback toast
    toast.error(msg);
  } else {
    console.error(`❌ Unknown error during ${type}`, err);
    toast.error(`Failed to ${type}`);
  }
}

  };
  

  return (
    <div className="relative">

      {/* ✅ Profile Popup */}
      {showProfilePopup && (
  <div className="fixed top-6 right-6 z-[9999]">
    <div className="relative bg-yellow-100 border-l-4 border-yellow-500 text-yellow-900 p-4 rounded-lg shadow-lg max-w-sm animate-slide-in">
      <div className="flex items-start gap-3">
        <span className="text-2xl">⚠️</span>
        <div>
          <h3 className="font-bold text-sm">Profile Incomplete</h3>
          <p className="text-sm mt-1">{profileMessage}</p>
        </div>
      </div>

      {/* Glow effect */}
      <div className="absolute inset-0 rounded-lg pointer-events-none animate-glow" />
    </div>
  </div>
)}


      {/* Main Grid UI */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white-500 dark:from-gray-800 dark:to-gray-900 p-8 md:p-12 rounded-3xl shadow-2xl border border-gray-300 dark:border-gray-700 transition-all duration-300">

        {/* Left Panel */}
        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-lg flex flex-col justify-between h-full border border-blue-300 dark:border-gray-700">
          <div>
            <h2 className="text-2xl font-bold text-blue-800 dark:text-blue-300 mb-2">
              🕒 Mark Your Attendance
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-5 text-sm leading-relaxed">
              Clock in to start your work day and clock out for breaks or when you're done.
            </p>
            <div className="text-6xl font-mono font-black text-center text-black-600 dark:text-cyan-400 tracking-widest  drop-shadow-lg">
              {currentTime}
            </div>
          </div>

          <div className="flex justify-center gap-4 mt-6">
            <button
              onClick={() => handleClock('clock-in')}
              disabled={clockInDisabled}
              className={`px-3 py-1 rounded-xl font-semibold shadow-md transition-all duration-300 ${clockInDisabled
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-green-600 hover:bg-green-700 text-white'
                }`}
            >
              Clock In
            </button>
            <button
              onClick={() => handleClock('clock-out')}
              disabled={clockOutDisabled}
              className={`px-3 py-1 rounded-xl font-semibold shadow-md transition-all duration-300 ${clockOutDisabled
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-red-600 hover:bg-red-700 text-white'
                }`}
            >
              Clock Out
            </button>
          </div>
        </div>

        {/* Right Panel */}
        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-lg overflow-x-auto border border-yellow-400 dark:border-yellow-600 relative">
          <h2 className="text-2xl font-bold text-blue-800 dark:text-blue-300 mb-2">
            📋 Today’s Shifts
          </h2>
          <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
            A log of your clock-in and clock-out times for today.
          </p>

          {logs.length > 0 ? (
            <table className="w-full text-sm rounded-xl overflow-hidden border border-gray-200 dark:border-gray-600">
              <thead className="bg-blue-50 dark:bg-gray-800 text-gray-800 dark:text-gray-300">
                <tr>
                  <th className="py-3 px-4 text-left">Clock In</th>
                  <th className="py-3 px-4 text-left">Clock Out</th>
                  <th className="py-3 px-4 text-left">Duration</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {logs.map((log, i) => (
                  <tr key={i} className="hover:bg-blue-100 dark:hover:bg-gray-800 transition-colors">
                    <td className="py-2 px-4 text-gray-800 dark:text-gray-100">{log.clockIn || '--'}</td>
                    <td className="py-2 px-4 text-gray-800 dark:text-gray-100">{log.clockOut || '--'}</td>
                    <td className="py-2 px-4 text-gray-800 dark:text-gray-100">{log.duration || '--'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="text-gray-500 dark:text-gray-400 italic mt-4">
              No logs for today yet.
            </div>
          )}

          <div className="text-right mt-5 font-medium text-gray-800 dark:text-gray-100">
            Total Work Time:{' '}
            <span className="text-blue-700 dark:text-blue-400 font-semibold">
              {totalTime || '0m'}
            </span>
          </div>
        </div>
      </div>

      {/* 🚨 Holiday Popup */}
      {showHolidayPopup && (
        <div className="fixed top-4 right-4 z-[9999] overflow-visible">
          <div className="bg-gradient-to-br from-red-500 to-red-600 dark:from-red-700 dark:to-red-800 rounded-lg shadow-xl p-4 pr-6 max-w-xs border border-red-400 dark:border-red-600 animate-smooth-popup">
            <div className="flex items-start gap-3 text-white">
              <div className="animate-soft-float">
                <span className="text-xl">🎉</span>
              </div>
              <div>
                <h3 className="font-semibold">Holiday Notice</h3>
                <p className="text-sm opacity-90 mt-1">{holidayMessage}</p>
              </div>
            </div>
            <div className="absolute inset-0 rounded-lg opacity-10 pointer-events-none animate-pulse-glow" />
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPanel;
