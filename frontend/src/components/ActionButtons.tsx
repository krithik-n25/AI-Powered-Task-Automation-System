import React from 'react';
import { executeTask, executeAllTasks } from '../redux/taskSlice';
import { useAppDispatch } from '../redux/hooks';
import { Task } from '../types';

interface ActionButtonsProps {
  tasks: Task[];
}

const ActionButtons: React.FC<ActionButtonsProps> = ({ tasks }) => {
  const dispatch = useAppDispatch();

  const handleExecuteTask = (taskId: string) => {
    dispatch(executeTask(taskId));
  };

  const handleExecuteAll = () => {
    // Get the ideaId from the first task
    if (tasks.length > 0) {
      // Assuming all tasks have the same ideaId
      const ideaId = tasks[0].id.split('-')[0]; // Extract ideaId from taskId if it's formatted as 'ideaId-taskNumber'
      dispatch(executeAllTasks(ideaId));
    }
  };

  return (
    <div className="flex flex-col space-y-4">
      <div className="flex flex-wrap gap-2">
        {tasks.map((task) => (
          <button
            key={task.id}
            onClick={() => handleExecuteTask(task.id)}
            className="px-4 py-2 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {task.type === 'email' && 'Send Email'}
            {task.type === 'call' && 'Make Call'}
            {task.type === 'whatsapp' && 'Send WhatsApp'}
          </button>
        ))}
      </div>
      
      {tasks.length > 1 && (
        <button
          onClick={handleExecuteAll}
          className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
        >
          Execute All Tasks
        </button>
      )}
    </div>
  );
};

export default ActionButtons;