import React, { useEffect, useState } from 'react';
import { FiEdit2 } from 'react-icons/fi';
import {
  getEmployeeData,
  createEmployeeData,
  updateEmployeeData
} from '../api/employeeDataApi';

import toast from 'react-hot-toast';
import { FiUpload } from 'react-icons/fi';


toast.success('Saved successfully!', {
  position: 'top-center',
  style: {
    background: '#0D8ABC',
    color: '#fff',
    padding: '16px',
    borderRadius: '12px',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
  }
});

interface EmployeeSettingProps {
  userId: number;
}

interface FormDataShape {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  position: string;
  profileImage: File | null;
}


const initialFormState = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  position: '',
  profileImage: null as File | null,
};

const positions = [
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'DevOps Engineer',
  'QA Engineer',
  'UI/UX Designer',
  'Product Manager',
];

const EmployeeSetting: React.FC<EmployeeSettingProps> = ({ userId }) => {
  const [formData, setFormData] = useState(initialFormState);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [hasData, setHasData] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [showSalaryPopup, setShowSalaryPopup] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState<string>('July');
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());


  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getEmployeeData(userId);

        setFormData({
          ...data,
          profileImage: null, // keep it null to allow upload
        });

        // 👇 Fix is here
        if (data.profileImage) {
          setPreviewUrl(`http://localhost:5000${data.profileImage}`);
        }

        setHasData(true);
      } catch {
        console.error('No existing employee data');
      }
    };

    fetchData();
  }, [userId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setFormData((prev) => ({ ...prev, profileImage: file }));

    if (file) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleCancel = () => {
    setIsEditMode(false);
  };

  const handleSave = async () => {
    const form = new FormData();
    form.append('fullName', formData.fullName);
    form.append('email', formData.email);
    form.append('phone', formData.phone);
    form.append('address', formData.address);
    form.append('position', formData.position);
    // form.append('userId', user?.id); // don't send userId from client, backend grabs from token

    if (formData.profileImage) {
      form.append('profileImage', formData.profileImage);
    }

    try {
      if (hasData) {
        await updateEmployeeData(userId, form);
      } else {
        await createEmployeeData(form);
      }

      alert('Saved successfully!');
      setIsEditMode(false);
      setHasData(true);
    } catch (err) {
      console.error('Save failed:', err);
      alert('Something went wrong!');
    }
  };


  return (
    <div className="max-w-5xl mx-auto bg-white dark:bg-gray-900 p-10 sm:p-12 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-gray-100 dark:border-gray-800 transition-all duration-300 backdrop-blur-sm bg-opacity-90">
      <div className="flex flex-col sm:flex-row items-center justify-between mb-12">
        <div className="flex items-center gap-6">
          <div className="relative">
            <img
              src={
                previewUrl
                  ? previewUrl
                  : formData.profileImage
                    ? `http://localhost:5000${formData.profileImage}`
                    : `https://ui-avatars.com/api/?name=${formData.fullName?.replace(' ', '+')}&background=0D8ABC&color=fff`
              }
              onError={(e) => {
                e.currentTarget.src = `https://ui-avatars.com/api/?name=${formData.fullName?.replace(' ', '+')}&background=0D8ABC&color=fff`;
              }}
              alt="Profile"
              className="w-28 h-28 rounded-full shadow-xl ring-4 ring-blue-500/20 object-cover transition-all duration-500 hover:ring-6 hover:ring-blue-500/30"
            />

            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-transparent via-transparent to-blue-500/10 pointer-events-none"></div>
          </div>
          <div>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white bg-gradient-to-r from-blue-600 to-blue-400 bg-clip-text text-transparent">
              {formData.fullName || 'Employee Name'}
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 font-medium">
              {formData.position || '—'}
            </p>
          </div>
        </div>

                

        {hasData && !isEditMode && (
          <>
          <button
          onClick={() => setShowSalaryPopup(true)}
          className="ml-4 group relative overflow-hidden px-4 py-2 rounded-lg bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700 shadow-sm hover:shadow-md transition-all duration-300 mt-4 sm:mt-0"
        >
          <div className="absolute inset-0 w-0 bg-blue-200/40 transition-all duration-300 group-hover:w-full"></div>
          <div className="relative text-blue-700 dark:text-blue-300 text-sm font-semibold">
            💰 View Salary
          </div>
        </button>
          <button
            onClick={() => setIsEditMode(true)}
            className="group relative overflow-hidden px-4 py-2 rounded-lg bg-white dark:bg-gray-800  dark:border-gray-700 hover:shadow-md transition-all duration-300 mt-4 sm:mt-0"
            title="Edit"
          >
            <div className="absolute inset-0 w-0 bg-blue-100 dark:bg-blue-900/30 transition-all duration-300 group-hover:w-full"></div>
            <div className="relative flex items-center gap-2 text-blue-600 dark:text-blue-400">
              <FiEdit2 size={18} />
              {/* <span className="text-sm font-medium">Edit Profile</span> */}
            </div>
          </button>
        </>
        )}
       
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-8">
        {[
          { name: 'fullName', label: 'Full Name' },
          { name: 'email', label: 'Email' },
          { name: 'phone', label: 'Phone' },
          { name: 'address', label: 'Address' },
        ].map(({ name, label }) => (
          <div key={name} className="relative">
            <label className="block mb-3 text-sm font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
              {label}
            </label>
            {isEditMode || !hasData ? (
              <input
                type="text"
                name={name}
                value={typeof formData[name as keyof FormDataShape] === 'string'
                  ? formData[name as keyof FormDataShape] as string
                  : ''}
                onChange={handleChange}
                className="w-full px-5 py-3 text-sm rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 shadow-sm transition-all duration-300 hover:shadow-md"
              />
            ) : (
              <div className="px-5 py-3 rounded-xl border border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50 text-gray-800 dark:text-gray-100 shadow-inner backdrop-blur-sm">
                {(formData[name as keyof typeof formData] ?? '—').toString()}
              </div>
            )}
          </div>
        ))}

        {/* Position Select */}
        <div className="relative">
          <label className="block mb-3 text-sm font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
            Position
          </label>
          {isEditMode || !hasData ? (
            <select
              name="position"
              value={formData.position}
              onChange={handleChange}
              className="w-full px-5 py-3 text-sm rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 shadow-sm transition-all duration-300 appearance-none hover:shadow-md"
            >
              <option value="">Select Position</option>
              {positions.map((pos) => (
                <option key={pos} value={pos}>
                  {pos}
                </option>
              ))}
            </select>
          ) : (
            <div className="px-5 py-3 rounded-xl border border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50 text-gray-800 dark:text-gray-100 shadow-inner backdrop-blur-sm">
              {formData.position || '—'}
            </div>
          )}
        </div>

        {/* Upload */}
        {(isEditMode || !hasData) && (
          <div className="relative">
            <label className="block mb-3 text-sm font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
              Profile Picture
            </label>
            <div className="relative group">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="w-full opacity-0 absolute inset-0 z-20 cursor-pointer"
              />
              <div className="px-5 py-3 rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 group-hover:border-blue-500 transition-all duration-300 shadow-sm group-hover:shadow-md">
                <div className="flex items-center justify-center gap-3">
                  <FiUpload className="text-blue-500" size={18} />
                  <span className="text-sm text-gray-600 dark:text-gray-300">
                    Click to upload or drag and drop
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Save / Cancel Buttons */}
      {(isEditMode || !hasData) && (
        <div className="flex justify-end gap-4 mt-16">
          <button
            onClick={handleCancel}
            className="px-8 py-3 rounded-xl border border-gray-300 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 hover:dark:bg-gray-700 transition-all duration-300 shadow-sm hover:shadow-md font-medium"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-8 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white shadow-lg hover:shadow-xl transition-all duration-300 font-medium relative overflow-hidden group"
          >
            <span className="relative z-10">Save Changes</span>
            <span className="absolute inset-0 bg-gradient-to-r from-blue-700 to-blue-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
          </button>
        </div>
      )}

      {showSalaryPopup && (
        <div className="fixed inset-0 z-[9999] bg-black/30 backdrop-blur-sm flex items-center justify-center">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-xl w-full max-w-md p-6 relative animate-fade-in">
            {/* Close */}
            <button
              onClick={() => setShowSalaryPopup(false)}
              className="absolute top-3 right-4 text-xl text-gray-400 hover:text-red-500"
            >
              &times;
            </button>

            <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">
              Salary - {formData.fullName || 'Employee'}
            </h2>

            {/* Month & Year Dropdowns */}
            <div className="flex gap-4 mb-4">
              <select
                className="w-1/2 border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 p-2 rounded text-sm"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
              >
                {[
                  'January', 'February', 'March', 'April', 'May', 'June',
                  'July', 'August', 'September', 'October', 'November', 'December',
                ].map((month) => (
                  <option key={month}>{month}</option>
                ))}
              </select>
              <select
                className="w-1/2 border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 p-2 rounded text-sm"
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
              >
                {Array.from({ length: 5 }).map((_, i) => {
                  const y = new Date().getFullYear() - i;
                  return <option key={y}>{y}</option>;
                })}
              </select>
            </div>

            {/* Breakdown */}
            <div className="divide-y divide-gray-200 dark:divide-gray-700 text-sm text-gray-700 dark:text-gray-300">
              <div className="flex justify-between py-2">
                <span>Basic</span>
                <span>₹30,000</span>
              </div>
              <div className="flex justify-between py-2">
                <span>HRA</span>
                <span>₹8,000</span>
              </div>
              <div className="flex justify-between py-2">
                <span>Travel</span>
                <span>₹2,000</span>
              </div>
              <div className="flex justify-between py-2">
                <span>PF</span>
                <span>₹2,500</span>
              </div>
              <div className="flex justify-between py-2 font-semibold text-blue-600 dark:text-blue-400">
                <span>Net Pay</span>
                <span>₹43,500</span>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}


export default EmployeeSetting;
