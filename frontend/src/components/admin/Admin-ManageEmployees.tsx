// src/components/admin/Admin-ManageEmployees.tsx

import React, { useEffect, useState } from 'react';
import { FiPlus, FiMail, FiPhone, FiEdit2, FiTrash2 } from 'react-icons/fi';
import {
  getAllEmployees,
  deleteEmployeeData,
  getData,
  updateEmployeeData,
} from '../api/employeeDataApi';
import { toast } from 'react-toastify';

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

const positions = [
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'DevOps Engineer',
  'QA Engineer',
  'UI/UX Designer',
  'Product Manager',
];


const AdminManageEmployees = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEmp, setSelectedEmp] = useState<Employee | null>(null);
  const [showSalaryPopup, setShowSalaryPopup] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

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
        setEmployees(res);
      } catch (err) {
        console.error('Error fetching employees:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleDelete = async (emp: Employee) => {
    const confirm = window.confirm(`Are you sure you want to delete ${emp.fullName}?`);
    if (!confirm) return;
  
    try {
      await deleteEmployeeData(emp.id);
      toast.success('🗑️ Employee deleted!');
      setEmployees((prev) => prev.filter((e) => e.id !== emp.id));
    } catch (err) {
      console.error('❌ Delete failed:', err);
      toast.error('Something went wrong while deleting.');
    }
  };

  const handleEdit = async (emp: Employee) => {
    try {
      const data = await getData(emp.id); // 👈 make sure this hits your backend API correctly
      setSelectedEmp(data);
      setIsEditModalOpen(true);
      console.log('✏️ Editing employee:', emp.id);
    } catch (err) {
      console.error('❌ Failed to fetch employee for edit:', err);
      toast.error('Could not fetch employee data.');
    }
  };

  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedEmp) return;
  
    const formData = new FormData();
    formData.append('fullName', selectedEmp.fullName);
    formData.append('email', selectedEmp.email);
    formData.append('phone', selectedEmp.phone);
    formData.append('position', selectedEmp.position);
  
    try {
      await updateEmployeeData(selectedEmp.id, formData); // ← get the latest updated data if your API returns it
  
      // 🔁 Update the employee in UI
      setEmployees((prev) =>
        prev.map((emp) =>
          emp.id === selectedEmp.id ? { ...emp, ...selectedEmp } : emp
        )
      );
  
      toast.success('Updated!');
      setIsEditModalOpen(false);
      setSelectedEmp(null);
    } catch (err) {
      console.error('❌ Update error:', err);
      toast.error('Update failed');
    }
  };
  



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
              className={`relative bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-sm hover:shadow-lg transform-gpu hover:scale-[1.02] transition-all duration-300 p-6 animate-fade-up`}
              style={{ animationDelay: `${index * 100}ms`, animationFillMode: 'both' }}
            >
              {/* Edit & Delete icons */}
              <div
                className="absolute top-4 right-4 flex gap-3 z-10"
                onClick={(e) => e.stopPropagation()} // stop card click when clicking icons
              >
                <button
                  type="button"
                  onClick={() => handleEdit(emp)}
                  className="text-blue-500 hover:text-blue-700 transition-colors"
                  title="Edit"
                >
                  <FiEdit2 className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(emp)}
                  className="text-red-500 hover:text-red-700 transition-colors"
                  title="Delete"
                >
                  <FiTrash2 className="w-5 h-5" />
                </button>
              </div>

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

      {isEditModalOpen && selectedEmp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl w-full max-w-md p-6 relative animate-fade-in">

            {/* ❌ Close Button */}
            <button
              onClick={() => setIsEditModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-red-500 text-2xl font-bold"
            >
              &times;
            </button>

            <h2 className="text-xl font-semibold mb-6 text-gray-800 dark:text-white">
              Edit Employee - {selectedEmp.fullName}
            </h2>

            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-600 dark:text-gray-300 mb-1">Full Name</label>
                <input
                  className="w-full p-2 rounded-lg border border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  type="text"
                  value={selectedEmp.fullName}
                  onChange={(e) => setSelectedEmp({ ...selectedEmp, fullName: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm text-gray-600 dark:text-gray-300 mb-1">Email</label>
                <input
                  className="w-full p-2 rounded-lg border border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  type="email"
                  value={selectedEmp.email}
                  onChange={(e) => setSelectedEmp({ ...selectedEmp, email: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm text-gray-600 dark:text-gray-300 mb-1">Phone</label>
                <input
                  className="w-full p-2 rounded-lg border border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  type="text"
                  value={selectedEmp.phone}
                  onChange={(e) => setSelectedEmp({ ...selectedEmp, phone: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm text-gray-600 dark:text-gray-300 mb-1">Position</label>
                <select
                  value={selectedEmp?.position || ''}
                  onChange={(e) =>
                    setSelectedEmp((prev) =>
                      prev ? { ...prev, position: e.target.value } : prev
                    )
                  }
                  className="w-full p-2 rounded-lg border border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select Position</option>
                  {positions.map((pos) => (
                    <option key={pos} value={pos}>
                      {pos}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors duration-200"
                >
                  Save Changes
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </section>
  );
};

export default AdminManageEmployees;
