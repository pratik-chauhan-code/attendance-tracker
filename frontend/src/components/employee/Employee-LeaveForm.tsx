import { useState } from 'react';
import { createLeave } from '../api/leaveApi';
import { useAuthStore } from '../../store/auth';

const LeaveForm = () => {
  const [form, setForm] = useState({
    fromDate: '',
    toDate: '',
    reason: '',
  });

  const [showPopup, setShowPopup] = useState(false);
  const { user } = useAuthStore();

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user?.id) {
      alert('User not logged in!');
      return;
    }

    if (!form.fromDate || !form.toDate || !form.reason) {
      alert('Please fill in all fields.');
      return;
    }

    try {
      await createLeave({ ...form, userId: user.id.toString() });
      setForm({ fromDate: '', toDate: '', reason: '' });
      setShowPopup(true); // 👈 Show the confirmation popup
    } catch (error) {
      console.error('Failed to submit leave request:', error);
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="p-5 space-y-8">
        {/* Dates */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="animate-fadeIn">
            <label className="block mb-3 text-sm font-semibold text-gray-700 dark:text-gray-300">
              From Date
            </label>
            <input
              type="date"
              name="fromDate"
              value={form.fromDate}
              onChange={handleChange}
              className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm bg-white dark:bg-gray-800 dark:text-white cursor-pointer"
            />
          </div>

          <div className="animate-fadeIn">
            <label className="block mb-3 text-sm font-semibold text-gray-700 dark:text-gray-300">
              To Date
            </label>
            <input
              type="date"
              name="toDate"
              value={form.toDate}
              onChange={handleChange}
              className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm bg-white dark:bg-gray-800 dark:text-white cursor-pointer"
            />
          </div>
        </div>

        {/* Reason */}
        <div className="animate-fadeIn">
          <label className="block mb-3 text-sm font-semibold text-gray-700 dark:text-gray-300">
            Reason
          </label>
          <textarea
            name="reason"
            value={form.reason}
            onChange={handleChange}
            placeholder="Describe the reason for leave"
            rows={4}
            className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none shadow-sm bg-white dark:bg-gray-800 dark:text-white"
          />
        </div>

        {/* Submit Button */}
        <div className="animate-fadeIn">
          <button
            type="submit"
            className="w-full py-3 mb-3 rounded-lg bg-green-600 hover:bg-green-700 text-white font-semibold transition duration-300 shadow-md"
          >
            Submit Leave Request
          </button>
        </div>
      </form>

      {/* Confirmation Popup */}
      {showPopup && (
        <div className="fixed top-4 right-4 z-[9999]">
          <div className="bg-gradient-to-br from-green-500 to-green-600 dark:from-green-700 dark:to-green-800 rounded-lg shadow-xl p-4 pr-6 max-w-xs border border-green-400 dark:border-green-600 animate-smooth-popup">
            <div className="flex items-start gap-3 text-white">
              {/* Floating Icon */}
              <div className="animate-soft-float">
                <span className="text-xl">✅</span>
              </div>
              <div>
                <h3 className="font-semibold">Leave Submitted!</h3>
                <p className="text-sm opacity-90 mt-1">
                  Your leave request has been sent for approval.
                </p>
              </div>
            </div>
            {/* Glow effect */}
            <div className="absolute inset-0 rounded-lg opacity-10 pointer-events-none animate-pulse-glow" />
          </div>
        </div>
      )}

    </>
  );
};

export default LeaveForm;
