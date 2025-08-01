import { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/auth';
import { getMyTasks, updateTaskStatus } from '../api/taskApi';

type Task = {
  id: number;
  title: string;
  description: string;
  dueDate: string;
  status: string;
};

export default function EmployeeTaskPanel() {
  const { token } = useAuthStore();
  const [tasks, setTasks] = useState<Task[]>([]);
  console.log(token);


  const fetchMyTasks = async () => {
    try {
      const data = await getMyTasks();
      // console.log('Fetched tasks:', data);
      setTasks((data || []).reverse());
    } catch (err) {
      console.error('Failed to fetch tasks', err);
    }
  };

  const updateStatus = async (id: number, status: string) => {
    try {
      await updateTaskStatus(id, status);
      fetchMyTasks();
    } catch (err) {
      console.error('Failed to update task status', err);
    }
  };

  useEffect(() => {
    fetchMyTasks();
  }, []);

  return (
    <div className="p-6 bg-gradient-to-b from-white via-blue-50 to-white dark:from-gray-800 dark:via-gray-900 dark:to-gray-800 rounded-xl shadow-lg">
  {tasks.length === 0 ? (
    <p className="text-gray-500 text-center text-lg">No tasks found.</p>
  ) : (
    <ul className="space-y-8">
      {tasks.map((task) => (
        <li
          key={task.id}
          className="relative bg-white dark:bg-gray-800 border-l-4 border-blue-500 rounded-xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300"
        >
          {/* Status Dropdown - Top Right */}
          <div className="absolute top-4 right-4">
            <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1 font-medium">
              Status
            </label>
            <select
              value={task.status}
              onChange={(e) => updateStatus(task.id, e.target.value)}
              className="bg-white/70 dark:bg-gray-700/60 backdrop-blur-md border border-blue-300 dark:border-gray-600 text-sm text-gray-800 dark:text-gray-100 rounded-md px-3 py-1 shadow-sm focus:ring-2 focus:ring-blue-400 focus:outline-none transition"
            >
              <option value="pending">Pending</option>
              <option value="in progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          {/* Title + Date */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <span className="text-blue-700 dark:text-blue-300 font-semibold">📌 Title</span>
              <p className="text-gray-900 dark:text-white text-lg font-bold mt-1">{task.title}</p>
            </div>

            <div>
              <span className="text-gray-500 dark:text-gray-400 font-semibold">📅 Due Date</span>
              <p className="text-gray-800 dark:text-gray-200 mt-1">{task.dueDate.slice(0, 10)}</p>
            </div>
          </div>

          {/* Description */}
          <div className="mt-4 bg-blue-50 dark:bg-gray-700/50 rounded-md p-4 border border-blue-100 dark:border-gray-600">
            <span className="text-gray-600 dark:text-gray-300 font-semibold">📝 Description</span>
            <p className="text-gray-700 dark:text-gray-200 mt-1 italic leading-relaxed tracking-wide">
              {task.description}
            </p>
          </div>
        </li>
      ))}
    </ul>
  )}
</div>

  );
}
