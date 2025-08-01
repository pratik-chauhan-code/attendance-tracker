import { useEffect, useState } from 'react';
import { useAuthStore } from '../store/auth';
import { useNavigate } from 'react-router-dom';
import AttendanceHistory from '../components/employee/Employee-AttendanceHistory';
import {
  FiCalendar as Calendar,
  FiLogOut as LogOut,
  FiBarChart2 as BarChart,
  FiList as TaskIcon,
  FiSettings as SettingsIcon,
} from 'react-icons/fi';

import { Menu, FileBarChart2 } from 'lucide-react';

import LeaveForm from '../components/employee/Employee-LeaveForm';
import EmployeeLeaveTable from '../components/employee/Employee-LeaveHistory';
import EmployeeTaskPanel from '../components/employee/Employee-Tasks';
import DashboardPanel from '../components/employee/Employee-Dashboard';
import EmployeeSettings from '../components/employee/Employee-Setting';



const DashboardPage = () => {
  const { token, user, logout } = useAuthStore();
  const navigate = useNavigate();

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [currentTime, setCurrentTime] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(
        new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!token) {
      navigate('/');
    }
  }, []);

  const sidebarItems = [
    { label: 'Dashboard', tab: 'dashboard', icon: <Calendar className="w-5 h-5" /> },
    { label: 'Attendance History', tab: 'history', icon: <BarChart className="w-5 h-5" /> },
    { label: 'Leave Application', tab: 'leave', icon: <FileBarChart2 className="w-5 h-5" /> },
    { label: "Today's Tasks", tab: 'tasks', icon: <TaskIcon className="w-5 h-5" /> },
    { label: 'Settings', tab: 'settings', icon: <SettingsIcon className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gradient-to-br from-gray-50 to-gray-200">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between bg-blue-800 text-white px-4 py-3">
        <h2 className="text-lg font-semibold">Employee Panel</h2>
        <button onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}>
          <Menu className="w-6 h-6" />
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`${mobileSidebarOpen ? 'block' : 'hidden'} md:flex w-full md:w-64 bg-gradient-to-b from-blue-900 to-blue-700 text-white p-6 shadow-md flex-col justify-between`}
      >
        <div className="space-y-4">
          <h2 className="text-2xl font-bold mb-8 tracking-wide flex items-center gap-2">
            Employee Panel
          </h2>
          {sidebarItems.map(({ label, tab, icon }) => (
            <button
              key={tab}
              onClick={() => {
                setActiveTab(tab);
                setMobileSidebarOpen(false);
              }}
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

        <div className="mt-6">
          <button
            onClick={logout}
            className="flex items-center gap-2 w-full bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg font-semibold transition duration-200"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6 space-y-6">
        {activeTab === 'dashboard' && user && (
          <>
            <div className="mb-6 text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
              Welcome!
            </div>

            <DashboardPanel time={currentTime} />
          </>
        )}

        {activeTab === 'history' && (
          <>
            <h2 className="text-4xl font-extrabold text-center text-blue-800 mb-4">
              Monthly Attendance Summary
            </h2>
            <AttendanceHistory />
          </>
        )}

        {activeTab === 'leave' && (
          <div className="animate-slide-up-fade">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-blue-800 dark:text-blue-300 mb-6 tracking-tight text-left animate-slideInDown">
              Leave Application
            </h2>


            <div className="w-full px-2 sm:px-4 py-10 bg-gradient-to-br from-white via-blue-50 to-white dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 rounded-3xl shadow-2xl border border-blue-100 dark:border-gray-700 transition-all duration-500 ease-in-out">
              <div className="flex flex-col gap-10">
                {/* Leave Form on Top */}
                <div className="w-full animate-slideInUp bg-white dark:bg-gray-900 rounded-xl shadow-md border border-blue-200 dark:border-gray-700 p-6">
                  <h3 className="text-xl font-bold text-blue-700 dark:text-blue-300 mb-4 border-b pb-2 border-blue-300 dark:border-gray-600 text-center">
                    Leave Request
                  </h3>
                  <LeaveForm />
                </div>

                {/* Leave History Table Below */}
                <div className="w-full animate-slideInUp bg-white dark:bg-gray-900 rounded-xl shadow-md border border-blue-200 dark:border-gray-700 p-6">
                  <h3 className="text-xl font-bold text-blue-700 dark:text-blue-300 mb-4 border-b pb-2 border-blue-300 dark:border-gray-600 text-center">
                    My Leave History
                  </h3>
                  <EmployeeLeaveTable />
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'tasks' && (
          <div className="bg-gradient-to-br from-white via-blue-50 to-white dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-6 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 transition-all duration-300">
            <div className="flex items-center justify-between mb-4 border-b pb-3">
              <h2 className="text-3xl font-extrabold text-blue-800 dark:text-blue-300 tracking-tight flex items-center gap-2">
                <TaskIcon className="w-6 h-6 text-blue-700 dark:text-blue-300" />
                Today's Tasks
              </h2>
            </div>
            <EmployeeTaskPanel />
          </div>
        )}

        {activeTab === 'settings' && user?.id !== undefined && (
          <EmployeeSettings userId={user.id} />
        )}


      </main>
    </div>
  );
};

export default DashboardPage;
