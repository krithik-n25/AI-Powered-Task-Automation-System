import React from 'react';
import { Task } from '../types';

interface TaskPreviewProps {
  tasks: Task[];
}

const TaskPreview: React.FC<TaskPreviewProps> = ({ tasks }) => {
  const getTaskIcon = (type: string) => {
    switch (type) {
      case 'email':
        return '📧';
      case 'call':
        return '📞';
      case 'whatsapp':
        return '💬';
      default:
        return '📝';
    }
  };

  const getPriorityClass = (priority: number) => {
    switch (priority) {
      case 1:
        return 'bg-red-100 text-red-800';
      case 2:
        return 'bg-orange-100 text-orange-800';
      case 3:
        return 'bg-yellow-100 text-yellow-800';
      case 4:
        return 'bg-blue-100 text-blue-800';
      case 5:
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="mb-8">
      <h2 className="text-xl font-semibold mb-4">Suggested Tasks</h2>
      <div className="space-y-4">
        {tasks.map((task, index) => (
          <div key={index} className="p-4 border rounded-md shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center">
                <span className="text-2xl mr-2">{getTaskIcon(task.type)}</span>
                <h3 className="text-lg font-medium capitalize">{task.type}</h3>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityClass(task.priority)}`}>
                Priority {task.priority}
              </span>
            </div>
            <div className="mb-2">
              <span className="text-sm font-medium text-gray-500">To:</span>
              <span className="ml-2">{task.recipient}</span>
            </div>
            <p className="text-gray-700 mb-2">{task.content}</p>
            {task.scheduled_time && (
              <div className="text-sm text-gray-500">
                Scheduled: {new Date(task.scheduled_time).toLocaleString()}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default TaskPreview;