// src/components/admin/Admin-ManageEmployees.tsx

import React, { useEffect, useState } from 'react';
import { FiPlus, FiMail, FiPhone } from 'react-icons/fi';
import { getAllEmployees } from '../api/employeeDataApi';

interface Employee {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  department: string;
  position: string;
  hireDate: string;
  profileImage?: string;
}

const AdminManageEmployees = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEmp, setSelectedEmp] = useState<Employee | null>(null);
  const [showSalaryPopup, setShowSalaryPopup] = useState(false);

  const handleCardClick = (emp: Employee) => {
    setSelectedEmp(emp);
    setShowSalaryPopup(true);
  };

  const handleClosePopup = () => {
    setShowSalaryPopup(false);
    setSelectedEmp(null);
  };


  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await getAllEmployees();
        console.log('Employee Data:', res);
        setEmployees(res);
      } catch (err) {
        console.error('Error fetching employees:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <section className="p-6">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-1">
          <span
            key={employees.length}
            className="text-orange-600 dark:text-orange-400 font-medium px-1 animate-fade-in"
          >
            ({employees.length})
          </span>
          <span>Employee</span>
        </h2>

        <button className="flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 transition-colors text-white text-sm font-semibold rounded-md shadow-md">
          <FiPlus className="text-base" />
          <span>Add Candidate</span>
        </button>
      </div>

      {loading ? (
        <p className="text-gray-500 text-lg animate-pulse">Loading...</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {employees.map((emp, index) => (
            <div
              key={emp.id}
              onClick={() => handleCardClick(emp)}
              className={`bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-sm hover:shadow-lg transform-gpu hover:scale-[1.02] transition-all duration-300 p-6 animate-fade-up`}
              style={{ animationDelay: `${index * 100}ms`, animationFillMode: 'both' }}
            >
              <div className="flex items-center gap-4 mb-5">
                <div className="relative">
                  <img
                    src={
                      emp.profileImage
                        ? `http://localhost:5000${emp.profileImage}`
                        : '/default-profile.png'
                    }
                    alt={emp.fullName}
                    className="w-16 h-16 rounded-full object-cover border-2 border-gray-300"
                  />
                  <span className="absolute bottom-0 right-0 h-3.5 w-3.5 bg-green-500 border-2 border-white dark:border-gray-900 rounded-full" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {emp.fullName}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{emp.position}</p>
                </div>
              </div>
              <div className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                <p className="flex items-center gap-2">
                  <FiMail className="text-blue-600" /> {emp.email}
                </p>
                <p className="flex items-center gap-2">
                  <FiPhone className="text-green-600" /> {emp.phone}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {showSalaryPopup && selectedEmp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-lg p-6 relative animate-fade-in">
            {/* Close Button */}
            <button
              onClick={handleClosePopup}
              className="absolute top-4 right-4 text-gray-500 hover:text-red-500 text-xl font-bold"
            >
              &times;
            </button>

            {/* Header */}
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              Salary Details - {selectedEmp.fullName}
            </h2>

            {/* Month & Year */}
            <div className="flex gap-4 mb-4">
              <select className="w-1/2 border border-gray-300 p-2 rounded-md text-sm">
                {[
                  'January', 'February', 'March', 'April', 'May', 'June',
                  'July', 'August', 'September', 'October', 'November', 'December',
                ].map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
              <select className="w-1/2 border border-gray-300 p-2 rounded-md text-sm">
                {Array.from({ length: 5 }).map((_, i) => {
                  const year = new Date().getFullYear() - i;
                  return <option key={year}>{year}</option>;
                })}
              </select>
            </div>

            {/* Salary Breakdown */}
            <div className="divide-y divide-gray-200 dark:divide-gray-700 text-sm text-gray-700 dark:text-gray-300">
              <div className="flex justify-between py-2">
                <span>Basic Salary</span>
                <span>₹30,000</span>
              </div>
              <div className="flex justify-between py-2">
                <span>HRA</span>
                <span>₹8,000</span>
              </div>
              <div className="flex justify-between py-2">
                <span>Travel Allowance</span>
                <span>₹2,000</span>
              </div>
              <div className="flex justify-between py-2">
                <span>Medical</span>
                <span>₹1,500</span>
              </div>
              <div className="flex justify-between py-2">
                <span>PF</span>
                <span>₹2,500</span>
              </div>
              <div className="flex justify-between py-2 font-semibold text-blue-600 dark:text-blue-400">
                <span>Net Pay</span>
                <span>₹43,000</span>
              </div>
            </div>
          </div>
        </div>
      )}

    </section>

  );
};

export default AdminManageEmployees;
