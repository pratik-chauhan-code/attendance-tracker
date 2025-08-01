import { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/auth';
import {
  getAllTasks,
  assignTaskToEmployee,
  getAllUsers,
} from '../api/taskApi';

type Task = {
  id: number;
  title: string;
  description: string;
  dueDate: string;
  status: string;
  employeeId: number;
  employee?: {
    username: string;
  };
};

type Employee = {
  id: number;
  username: string;
};

export default function AdminTaskPanel() {
  const { token } = useAuthStore();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [form, setForm] = useState({
    title: '',
    description: '',
    dueDate: '',
    employeeId: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false); // ✅ Modal toggle

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const res = await getAllTasks();
      setTasks(res);
    } catch (err) {
      console.error('Error fetching tasks:', err);
      setError('Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const data = await getAllUsers();
      setEmployees(data);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    }
  };

  const assignTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const parsedId = parseInt(form.employeeId);
    if (!parsedId || isNaN(parsedId)) {
      setError('Please select a valid employee.');
      return;
    }

    const payload = {
      title: form.title,
      description: form.description,
      dueDate: form.dueDate,
      employeeId: parsedId,
    };

    try {
      await assignTaskToEmployee(payload);
      setForm({ title: '', description: '', dueDate: '', employeeId: '' });
      fetchTasks();
    } catch (err) {
      console.error('❌ Failed to assign task:', err);
      setError('Failed to assign task.');
    }
  };

  useEffect(() => {
    if (token) {
      fetchTasks();
      fetchUsers();
    }
  }, [token]);

  return (
    <div className="space-y-12 px-6 py-10 max-w-6xl mx-auto">
      {error && <p className="text-red-500 font-semibold">{error}</p>}

      {/* Assign Task Form */}
      <form
        onSubmit={assignTask}
        className="space-y-6 bg-gradient-to-br from-white to-blue-50 dark:from-gray-900 dark:to-gray-800 p-10 rounded-3xl shadow-xl border border-gray-200 dark:border-gray-700"
      >
        <h2 className="text-3xl text-center font-bold text-gray-600 dark:text-blue-400">Assign New Task</h2>
        <hr className="border-t dark:border-gray-600" />
        <div className="grid md:grid-cols-2 gap-6">
          <input
            type="text"
            placeholder="Task Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="border border-gray-300 dark:border-gray-600 p-4 rounded-xl w-full focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-900 dark:text-white"
            required
          />

          <input
            type="date"
            value={form.dueDate}
            onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
            className="border border-gray-300 dark:border-gray-600 p-4 rounded-xl w-full focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-900 dark:text-white"
            required
          />
        </div>

        <textarea
          placeholder="Task Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="border border-gray-300 dark:border-gray-600 p-4 rounded-xl w-full min-h-[120px] focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-900 dark:text-white"
          required
        />

        <select
          value={form.employeeId}
          onChange={(e) => setForm({ ...form, employeeId: e.target.value })}
          className="block w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-900 dark:text-white"
          required
        >
          <option value="">Select Employee</option>
          {employees.map((emp) => (
            <option key={emp.id} value={emp.id}>
              {emp?.username}
            </option>
          ))}
        </select>

        <button
          type="submit"
          className="bg-green-600 hover:bg-green-700 transition-all duration-300 text-white font-semibold px-6 py-3 rounded-xl shadow-md hover:shadow-lg"
        >
          Assign Task
        </button>
      </form>

      {/* Show Task History Button */}
      <button
        onClick={() => setShowModal(true)}
        className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-xl shadow-md hover:shadow-lg transition-all duration-300"
      >
        Show Task History
      </button>

      {/* Task History Modal */}
     
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm transition-all">
            <div className="relative bg-white dark:bg-gray-900 w-full max-w-5xl max-h-[80vh] overflow-y-auto p-8 rounded-3xl shadow-2xl border border-gray-300 dark:border-gray-700 animate-fade-in">
              {/* Close Button */}
              <button
                onClick={() => setShowModal(false)}
                className="absolute top-4 right-4 text-gray-500 hover:text-red-600 text-3xl font-bold"
              >
                &times;
              </button>
        
              {/* Modal Title */}
              <h2 className="text-3xl text-center font-bold text-black-600 dark:text-blue-400 mb-6">
                Task History
              </h2>
        
              {/* Loading State */}
              {loading ? (
                <p className="text-gray-600 dark:text-gray-300">Loading tasks...</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full table-auto text-sm border-separate border-spacing-y-2">
                    <thead className="bg-blue-100 dark:bg-gray-800 text-gray-800 dark:text-white">
                      <tr>
                        <th className="px-4 py-2 text-left">Title</th>
                        <th className="px-4 py-2 text-left">Employee</th>
                        <th className="px-4 py-2 text-left">Due Date</th>
                        <th className="px-4 py-2 text-left">Status</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-900">
                      {tasks.map((task) => (
                        <tr
                          key={task.id}
                          className="bg-gray-50 dark:bg-gray-800 hover:bg-blue-50 dark:hover:bg-gray-700 rounded-lg shadow-sm"
                        >
                          <td className="px-4 py-2 text-gray-800 dark:text-gray-200">
                            {task.title}
                          </td>
                          <td className="px-4 py-2 text-gray-800 dark:text-gray-200">
                            {task.employee?.username || 'Unknown'}
                          </td>
                          <td className="px-4 py-2 text-gray-800 dark:text-gray-200">
                            {task.dueDate?.split('T')[0]}
                          </td>
                          <td className="px-4 py-2">
                            <span
                              className={`inline-block px-3 py-1 rounded-full text-xs font-semibold shadow 
                                ${task.status === 'completed'
                                  ? 'bg-green-100 text-green-800 dark:bg-green-700 dark:text-white'
                                  : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-700 dark:text-white'
                                }`}
                            >
                              {task.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
    </div>
  );
}
