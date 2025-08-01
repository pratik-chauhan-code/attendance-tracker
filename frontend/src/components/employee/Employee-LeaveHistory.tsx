import { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/auth';
import { getUserLeaves } from '../api/leaveApi';

type LeaveRequest = {
  id: number;
  fromDate: string;
  toDate: string;
  reason: string;
  status: string;
  leaveType: string;
};

const EmployeeLeaveTable = () => {
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const { token, user } = useAuthStore(); // assuming you store user details too
  console.log('===>', token);

  useEffect(() => {
    const fetchLeaves = async () => {
      try {
        if (!user?.id) return;
        const data = await getUserLeaves(user.id.toString());
        if (Array.isArray(data)) {
          setLeaves(data);
        } else {
          console.error('Invalid leave data format:', data);
          setLeaves([]);
        }
      } catch (error) {
        console.error('Failed to fetch leave history:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaves();
  }, [user?.id]);

  return (
    <div className="mt-12 px-4 sm:px-12">
      {loading ? (
        <p className="text-center text-blue-600 text-lg font-semibold animate-pulse">
          Loading leave records...
        </p>
      ) : (
        <>
          {leaves.length > 0 ? (
            <>


              <div className="overflow-x-auto rounded-xl shadow-md border border-gray-200 dark:border-gray-700">
                <table className="min-w-full text-sm sm:text-base text-left text-gray-900 dark:text-gray-100">
                  <thead className="bg-sky-800 dark:bg-sky-700 text-white uppercase text-xs sm:text-sm font-semibold">
                    <tr>
                      <th className="px-4 sm:px-6 py-3">From</th>
                      <th className="px-4 sm:px-6 py-3">To</th>
                      <th className="px-4 sm:px-6 py-3">Reason</th>
                      <th className="px-4 sm:px-6 py-3">Type</th>
                      <th className="px-4 sm:px-6 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700 bg-white dark:bg-gray-900">
                    {leaves.map((leave) => (
                      <tr
                        key={leave.id}
                        className="hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                      >
                        <td className="px-4 sm:px-6 py-4">{leave.fromDate}</td>
                        <td className="px-4 sm:px-6 py-4">{leave.toDate}</td>
                        <td className="px-4 sm:px-6 py-4 max-w-xs break-words">{leave.reason}</td>
                        <td className="px-4 sm:px-6 py-4">
                          <span
                            className={`px-2 py-0.5  font-medium
                ${leave.leaveType === 'Paid'
                                ? 'border-green-600 text-green-700 dark:text-green-300 dark:border-green-500'
                                : 'border-red-600 text-red-700 dark:text-red-300 dark:border-red-500'
                              }`}
                          >
                            {leave.leaveType || 'Unpaid'}
                          </span>

                        </td>
                        <td className="px-4 sm:px-6 py-4">
                          <span
                            className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${leave.status === 'Approved'
                              ? 'bg-green-200 text-green-900 border-green-400 dark:bg-green-800 dark:text-green-100 dark:border-green-500'
                              : leave.status === 'Rejected'
                                ? 'bg-red-200 text-red-900 border-red-400 dark:bg-red-800 dark:text-red-100 dark:border-red-500'
                                : 'bg-yellow-100 text-yellow-800 border-yellow-300 dark:bg-yellow-900 dark:text-yellow-100 dark:border-yellow-500'
                              }`}
                          >
                            {leave.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

            </>
          ) : (
            <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-md text-center animate-fadeInUp">
              <h2 className="text-xl font-semibold text-gray-600 dark:text-gray-300">
                No leave records found.
              </h2>
            </div>
          )}
        </>
      )}
    </div>

  );
};

export default EmployeeLeaveTable;
