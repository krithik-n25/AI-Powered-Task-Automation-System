import React, { useState, useEffect } from 'react';
import { submitIdea, selectTasks, selectIsLoading } from '../redux/ideaSlice';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import TaskPreview from './TaskPreview';
import ActionButtons from './ActionButtons';

const IdeaProcessor: React.FC = () => {
  const [idea, setIdea] = useState('');
  const [streamedResponse, setStreamedResponse] = useState('');
  const dispatch = useAppDispatch();
  const tasks = useAppSelector(selectTasks);
  const isLoading = useAppSelector(selectIsLoading);

  // Connect to WebSocket for streaming responses
  useEffect(() => {
    const socket = new WebSocket('ws://localhost:8000/ws/stream');
    
    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'stream') {
        setStreamedResponse(prev => prev + data.content);
      }
    };
    
    return () => {
      socket.close();
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idea.trim()) return;
    
    setStreamedResponse('');
    await dispatch(submitIdea(idea));
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">AI Task Automation</h1>
      
      <form onSubmit={handleSubmit} className="mb-8">
        <div className="mb-4">
          <label htmlFor="idea" className="block text-sm font-medium mb-2">
            Enter your idea
          </label>
          <textarea
            id="idea"
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            className="w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
            rows={4}
            placeholder="Describe what you want to accomplish..."
            required
          />
        </div>
        <button
          type="submit"
          disabled={isLoading}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
        >
          {isLoading ? 'Processing...' : 'Process Idea'}
        </button>
      </form>

      {streamedResponse && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4">AI is thinking...</h2>
          <div className="p-4 bg-gray-100 rounded-md">
            <p className="whitespace-pre-line">{streamedResponse}</p>
          </div>
        </div>
      )}

      {tasks.length > 0 && (
        <>
          <TaskPreview tasks={tasks} />
          <ActionButtons tasks={tasks} />
        </>
      )}
    </div>
  );
};

export default IdeaProcessor;