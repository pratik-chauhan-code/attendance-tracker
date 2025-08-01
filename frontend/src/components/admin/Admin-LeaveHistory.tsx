import { useEffect, useState } from 'react';
import { getAllLeaves, updateLeaveStatus } from '../api/leaveApi';

type Leave = {
  id: number;
  username: string;
  role: string;
  fromDate: string;
  toDate: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  totalDays: number;
  leaveType?: 'Paid' | 'Unpaid' | null;
};

const LeaveTable = () => {
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [selectedLeave, setSelectedLeave] = useState<Leave | null>(null);
  const [actionType, setActionType] = useState<'Approved' | 'Rejected' | null>(null);

  const fetchLeaves = async () => {
    try {
      const res = await getAllLeaves();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const processed = res.map((leave: any) => ({
        ...leave,
        username: leave.User?.username,
        role: leave.User?.role,
        totalDays: getDaysBetween(leave.fromDate, leave.toDate),
        status: leave.status || 'Pending'
      }));
      setLeaves(processed);
    } catch (err) {
      console.error('Error fetching leaves:', err);
    }
  };


  const getDaysBetween = (from: string, to: string): number => {
    const fromDate = new Date(from);
    const toDate = new Date(to);
    const diffTime = Math.abs(toDate.getTime() - fromDate.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  };

  const confirmAction = (leave: Leave, status: 'Approved' | 'Rejected') => {
    setSelectedLeave(leave);
    setActionType(status);
  };

  const handleConfirm = async () => {
    if (selectedLeave && actionType) {
      await updateLeaveStatus(selectedLeave.id, actionType, selectedLeave?.leaveType || 'Paid');
      setSelectedLeave(null);
      setActionType(null);
      fetchLeaves();
    }
  };

  const handleCancel = () => {
    setSelectedLeave(null);
    setActionType(null);
  };

  useEffect(() => {
    fetchLeaves();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // const pendingLeaves = leaves.filter(l => l.status === 'Pending');
  const pendingLeaves = leaves.filter((leave) => leave.status === 'Pending');

  const historyLeaves = leaves.filter(l => l.status !== 'Pending');

  const renderTable = (data: Leave[], isPending: boolean) => (
    <div className="bg-white dark:bg-gray-900 rounded-xl shadow-xl overflow-x-auto border border-gray-200 dark:border-gray-700">
      <table className="min-w-full text-m text-left">
        <thead className="bg-blue-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-xs uppercase tracking-wide">
          <tr>
            <th className="px-6 py-5">Employee</th>
            <th className="px-6 py-5">Leave Dates</th>
            <th className="px-6 py-5">Days</th>
            <th className="px-6 py-5">Status</th>
            {isPending && <th className="px-6 py-5">Actions</th>}
          </tr>
        </thead>
        <tbody className="text-gray-900 dark:text-gray-100 divide-y divide-gray-200 dark:divide-gray-700">
          {data.map((leave) => (
            <tr key={leave.id} className="hover:bg-blue-50 dark:hover:bg-gray-800 transition">
              <td className="px-6 py-4">
                <div className="font-bold">{leave.username}</div>
                <div className="text-xs text-gray-500">{leave.role}</div>
              </td>
              <td className="px-6 py-4">{leave.fromDate} — {leave.toDate}</td>
              <td className="px-6 py-4">{leave.totalDays} days</td>
              <td className="px-6 py-4">
                <span
                  className={`inline-block px-3 py-1 rounded-full text-xs font-medium 
                  ${leave.status === 'Approved'
                      ? 'bg-green-100 text-green-700'
                      : leave.status === 'Rejected'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-yellow-100 text-yellow-700'
                    }`}
                >
                  {leave.status}
                </span>
              </td>
              {isPending && (
                <td className="px-6 py-4 flex flex-wrap gap-2">
                  <button
                    onClick={() => confirmAction(leave, 'Approved')}
                    className="bg-green-500 hover:bg-green-600 text-white px-4 py-1.5 rounded-lg text-xs font-semibold transition"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => confirmAction(leave, 'Rejected')}
                    className="bg-red-500 hover:bg-red-600 text-white px-4 py-1.5 rounded-lg text-xs font-semibold transition"
                  >
                    Reject
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white dark:from-gray-900 dark:to-gray-800 p-6">

      <div className="max-w-7xl mx-auto space-y-10">
        {/* Pending Requests */}
        {pendingLeaves.length > 0 ? (
          <>
            <h2
              className="text-xl font-bold text-yellow-700 dark:text-yellow-400 mb-4 bg-yellow-100 dark:bg-yellow-800 px-4 py-2 rounded-lg shadow animate-fade-in"
            >
              🕐 Pending Leave Requests
            </h2>
            <div className="animate-fade-in-slow">
              {renderTable(pendingLeaves, true)}
            </div>
          </>
        ) : (
          <div className="mb-4 flex items-center justify-between bg-green-100 dark:bg-green-800 px-4 py-3 rounded-lg shadow animate-slide-up-fade">
            <h2 className="text-lg font-semibold text-green-700 dark:text-green-300">
              ✅ No Pending Leave Requests
            </h2>
            <span className="text-sm text-green-600 dark:text-green-200">All caught up!</span>
          </div>
        )}

        {/* History */}
        {historyLeaves.length > 0 && (
          <>
            {/* <h2 className="text-2xl font-bold text-gray-800 text-left dark:text-gray-100">History</h2> */}
            <h2
              className="text-xl font-bold text-blue-700 dark:text-blue-400 mb-4 bg-sky-200 dark:bg-blue-800 px-4 py-2 rounded-lg shadow animate-fade-in"
            >
              📜 Leave History
            </h2>

            {renderTable(historyLeaves, false)}
          </>
        )}

        {/* Confirmation Modal */}
        {selectedLeave && actionType && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-blue-300 dark:border-blue-700 w-[90%] max-w-lg p-6 sm:p-8 transition-all scale-100">

              {/* Heading */}
              <h2
                className={`text-xl font-bold mb-2 ${actionType === 'Approved'
                    ? 'text-green-600 dark:text-green-400'
                    : 'text-red-600 dark:text-red-400'
                  }`}
              >
                {actionType === 'Approved' ? 'Approve Leave' : 'Reject Leave'}
              </h2>


              {/* Message */}
              <p className="text-sm text-gray-700 dark:text-gray-300 mb-1">
                Are you sure you want to <span className="font-semibold">{actionType.toLowerCase()}</span> this leave request from <span className="font-semibold text-black dark:text-white">{selectedLeave.username}</span>?
              </p>

              {/* Duration */}
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                🗓️ {selectedLeave.totalDays === 1 ? 'Single Day' : `${selectedLeave.totalDays} Days`} (
                {selectedLeave.fromDate} ➡ {selectedLeave.toDate})
              </p>

              {/* Only show for approval */}
              {actionType === 'Approved' && (
                <div className="mb-5">
                  {/* <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
                    🎫 Select Leave Type
                  </label> */}
                  <div className="relative">
                    <select
                      value={selectedLeave.leaveType || 'Paid'}
                      onChange={(e) =>
                        setSelectedLeave((prev) =>
                          prev ? { ...prev, leaveType: e.target.value as 'Paid' | 'Unpaid' } : prev
                        )
                      }
                      className="w-full appearance-none rounded-lg px-4 py-2 bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 border border-gray-300 dark:border-gray-700 text-gray-800 dark:text-gray-100 text-sm font-medium shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 transition-all duration-200"
                    >
                      <option
                        value="Paid"
                        className="text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800"
                      >
                        Paid Leave
                      </option>
                      <option
                        value="Unpaid"
                        className="text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800"
                      >
                        Unpaid Leave
                      </option>
                    </select>

                    {/* Dropdown Icon */}
                    <div className="absolute right-3 top-2.5 pointer-events-none text-gray-500 dark:text-gray-400">
                      ⏷
                    </div>
                  </div>
                </div>

              )}

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 mt-6">
                <button
                  onClick={handleCancel}
                  className="px-4 py-2 text-sm rounded-lg border border-gray-400 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirm}
                  className={`px-4 py-2 text-sm rounded-lg font-semibold text-white transition 
            ${actionType === 'Approved' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}
          `}
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        )}


      </div>
      
    </div>
  );
};

export default LeaveTable;
