import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/auth';

type Employee = {
  id: number;
  username: string;
};

const AdminExportReports: React.FC = () => {
  const { token } = useAuthStore();

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [employeeId, setEmployeeId] = useState('');
  const [month, setMonth] = useState('');
  const [year, setYear] = useState('');
  const [error, setError] = useState('');

  const months = [
    { name: 'January', value: '1' },
    { name: 'February', value: '2' },
    { name: 'March', value: '3' },
    { name: 'April', value: '4' },
    { name: 'May', value: '5' },
    { name: 'June', value: '6' },
    { name: 'July', value: '7' },
    { name: 'August', value: '8' },
    { name: 'September', value: '9' },
    { name: 'October', value: '10' },
    { name: 'November', value: '11' },
    { name: 'December', value: '12' },
  ];

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 30 }, (_, i) => currentYear - i);

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/tasks/users', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await res.json();
        setEmployees(data);
      } catch (err) {
        console.error('Failed to load employees:', err);
      }
    };

    fetchEmployees();
  }, [token]);

  const handleExport = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!employeeId || !month || !year) {
      setError('Please fill in all fields.');
      return;
    }

    try {
      const query = `employeeId=${employeeId}&month=${month}&year=${year}`;
      const response = await fetch(`http://localhost:5000/api/attendance-report/monthly-report?${query}`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error('Failed to download PDF');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = url;
      link.download = `attendance_report-${employeeId}-${month}-${year}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error downloading PDF:', err);
      setError('Failed to export PDF.');
    }
  };

  return (
    <section className="max-w-2xl mx-auto mt-16 px-6 py-10 bg-gradient-to-br from-white/70 to-blue-50/70 dark:from-gray-800 dark:to-gray-900 rounded-3xl shadow-2xl backdrop-blur-xl border border-blue-100 dark:border-gray-700 transition-all duration-300">
    {error && (
      <p className="text-red-500 font-semibold mb-6 text-center">{error}</p>
    )}
  
    <form onSubmit={handleExport} className="space-y-8">
      {/* Employee Dropdown */}
      <div>
        <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
          Select Employee
        </label>
        <div className="relative">
          <select
            value={employeeId}
            onChange={(e) => setEmployeeId(e.target.value)}
            className="w-full appearance-none px-5 py-3 pr-10 rounded-2xl bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 text-gray-800 dark:text-white focus:ring-2 focus:ring-green-500 focus:outline-none shadow-md transition duration-200"
            required
          >
            <option value="">Choose an employee</option>
            {employees.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.username}
              </option>
            ))}
          </select>
  
          {/* Custom Dropdown Arrow */}
          <div className="absolute top-1/2 right-4 transform -translate-y-1/2 pointer-events-none">
            <svg
              className="w-4 h-4 text-gray-500 dark:text-gray-300"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </div>
  
      {/* Month and Year Dropdowns Side-by-Side */}
      <div className="flex flex-col sm:flex-row sm:gap-6 gap-6">
        {/* Month Dropdown */}
        <div className="w-full">
          <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
            Select Month
          </label>
          <div className="relative">
            <select
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="w-full px-4 py-3 pr-10 rounded-xl appearance-none bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 text-gray-800 dark:text-white focus:ring-2 focus:ring-green-500 focus:outline-none shadow-sm hover:border-green-500 transition-all"
              required
            >
              <option value="">Choose a month</option>
              {months.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.name}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
              <svg
                className="w-4 h-4 text-gray-500 dark:text-gray-300"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>
  
        {/* Year Dropdown */}
        <div className="w-full">
          <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
            Select Year
          </label>
          <div className="relative">
            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="w-full px-4 py-3 pr-10 rounded-xl appearance-none bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 text-gray-800 dark:text-white focus:ring-2 focus:ring-green-500 focus:outline-none shadow-sm hover:border-green-500 transition-all"
              required
            >
              <option value="">Choose a year</option>
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
              <svg
                className="w-4 h-4 text-gray-500 dark:text-gray-300"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>
      </div>
  
      {/* Submit Button */}
      <div className="pt-2">
        <button
          type="submit"
          className="w-full py-3 text-lg font-bold text-white bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 flex items-center justify-center gap-2"
        >
          Export Report PDF
        </button>
      </div>
    </form>
  </section>
  
  );
};

export default AdminExportReports;
