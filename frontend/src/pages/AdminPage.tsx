import { useState, useEffect } from 'react';
import { useAuthStore } from '../store/auth';
import axios from 'axios';
import { LayoutDashboard, UserCog, CalendarCheck, FileClock, BarChart3, ClipboardCheck, LogOut } from 'lucide-react'
import AdminAttendanceHistory from '../components/admin/Admin-AttendanceHistory';
import LeaveTable from '../components/admin/Admin-LeaveHistory';
import AdminTaskPanel from '../components/admin/Admin-TaskForm';
import AdminManageEmployees from '../components/admin/Admin-ManageEmployees';
import AdminExportReports from '../components/admin/Admin-ExportReports';
import DashboardPage from '../components/admin/Admin-Dashboard';

const AdminPage = () => {
  const logout = useAuthStore((state) => state.logout);
  const [activeTab, setActiveTab] = useState('dashboard');
  const { token } = useAuthStore();
  console.log('token---------', token);
  const [totalToday, setTotalToday] = useState(0);
  console.log('today===',totalToday);
  

  const fetchSummary = async () => {
    try {
      const token = localStorage.getItem('token'); // or wherever you store it
  
      const res = await axios.get('http://localhost:5000/api/attendance/today-count', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
  
      setTotalToday(res.data.count);
    } catch (err) {
      console.error('Failed to fetch today\'s attendance count:', err);
    }
  };
  

  useEffect(() => {
    if (activeTab === 'dashboard') fetchSummary();
  }, [activeTab]);

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-blue-50 to-gray-100">
      {/* Sidebar */}
      <div className="w-64 bg-gradient-to-b from-blue-900 to-blue-600 text-white p-6 shadow-md hidden md:flex flex-col justify-between">
        {/* Top Section */}
        <div className="space-y-4">
          <h2 className="text-2xl  font-bold mb-8 tracking-wide flex items-center gap-2">
            Admin Panel
          </h2>
          {[
            {
              label: 'Dashboard',
              tab: 'dashboard',
              icon: <LayoutDashboard className="w-5 h-5" />,
            },
            {
              label: 'Manage Employees',
              tab: 'employees',
              icon: <UserCog className="w-5 h-5" />, // More appropriate than `Users`
            },
            {
              label: 'Attendance Logs',
              tab: 'attendance',
              icon: <CalendarCheck className="w-5 h-5" />, // Better suited than `ClipboardList`
            },
            {
              label: 'Leave Notices',
              tab: 'leave',
              icon: <FileClock className="w-5 h-5" />, // Better for leaves/requests
            },
            {
              label: 'Reports',
              tab: 'reports',
              icon: <BarChart3 className="w-5 h-5" />, // Better than `FileBarChart2`
            },
            {
              label: 'Tasks',
              tab: 'tasks', // lowercase for consistency
              icon: <ClipboardCheck className="w-5 h-5" />, // Perfect for task management
            },
          ]
            .map(({ label, tab, icon }) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex items-center gap-2 w-full text-left px-3 py-2 rounded-lg transition duration-150 ${activeTab === tab
                  ? 'bg-blue-600 font-semibold shadow-md'
                  : 'hover:bg-blue-600'
                  }`}
              >
                {icon}
                {label}
              </button>
            ))}
        </div>

        {/* Bottom Section */}
        <div>
          <button
            onClick={logout}
            className="flex items-center text-center gap-2 w-full bg-red-500 hover:bg-red-600 px-2 py-2 rounded-lg font-semibold transition duration-200"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-2 md:p-10 space-y-6">
        {activeTab === 'dashboard' && (
          <>
            <DashboardPage
              totalToday={totalToday}
              nextHoliday={null}
              approvedLeavesCount={0}
            />

          </>
        )}


        {activeTab === 'attendance' && (
          <>
            <h1 className="text-3xl font-extrabold mb-4 text-blue-800"> Employee Attendance Summary</h1>
            <AdminAttendanceHistory />
          </>
        )}

        {activeTab === 'employees' && (
          <>
            <h1 className="text-3xl font-extrabold mb-4 text-blue-800">Manage Employees</h1>
            <AdminManageEmployees />
          </>
        )}

        {activeTab === 'leave' && (
          <div className="p-4">
            <h1 className="text-3xl  font-extrabold mb-6 text-blue-800">Leave Requests</h1>
            <LeaveTable />
          </div>
        )}

        {activeTab === 'tasks' && (
          <div className="p-4">
            <h1 className="text-3xl  font-extrabold mb-6 text-blue-800">Task Management</h1>
            <AdminTaskPanel />
          </div>
        )}

        {activeTab === 'reports' && (
          <>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-center text-blue-900 dark:text-white mb-4">
              Export Attendance Report
            </h1>

            <div className="mt-4">
              <AdminExportReports />
            </div>
          </>
        )}

      </div>
    </div>
  );
};

export default AdminPage;
