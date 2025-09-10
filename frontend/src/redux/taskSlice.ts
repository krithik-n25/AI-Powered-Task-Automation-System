import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { TaskState } from '../types';
import { RootState } from './store';
import { updateTaskStatus } from './ideaSlice';

// Define the initial state
const initialState: TaskState = {
  executingTaskId: null,
  isExecutingAll: false,
  error: null,
};

// Async thunk for executing a task
export const executeTask = createAsyncThunk(
  'task/execute',
  async (taskId: string, { dispatch, rejectWithValue }) => {
    try {
      const response = await fetch(`http://localhost:8000/api/tasks/${taskId}/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        return rejectWithValue(errorData.detail || 'Failed to execute task');
      }

      const data = await response.json();
      dispatch(updateTaskStatus({
        taskId,
        status: data.status,
        result: data.result,
      }));
      return data;
    } catch (error) {
      return rejectWithValue('Network error. Please try again.');
    }
  }
);

// Async thunk for executing all tasks for an idea
export const executeAllTasks = createAsyncThunk(
  'task/executeAll',
  async (ideaId: string, { rejectWithValue }) => {
    try {
      const response = await fetch(`http://localhost:8000/api/ideas/${ideaId}/execute-all`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        return rejectWithValue(errorData.detail || 'Failed to execute tasks');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      return rejectWithValue('Network error. Please try again.');
    }
  }
);

// Create the task slice
const taskSlice = createSlice({
  name: 'task',
  initialState,
  reducers: {
    clearTaskExecution: (state) => {
      state.executingTaskId = null;
      state.isExecutingAll = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(executeTask.pending, (state, action) => {
        state.executingTaskId = action.meta.arg;
        state.error = null;
      })
      .addCase(executeTask.fulfilled, (state) => {
        state.executingTaskId = null;
      })
      .addCase(executeTask.rejected, (state, action) => {
        state.executingTaskId = null;
        state.error = action.payload as string;
      })
      .addCase(executeAllTasks.pending, (state) => {
        state.isExecutingAll = true;
        state.error = null;
      })
      .addCase(executeAllTasks.fulfilled, (state) => {
        state.isExecutingAll = false;
      })
      .addCase(executeAllTasks.rejected, (state, action) => {
        state.isExecutingAll = false;
        state.error = action.payload as string;
      });
  },
});

// Export actions and selectors
export const { clearTaskExecution } = taskSlice.actions;

export const selectExecutingTaskId = (state: RootState) => state.task.executingTaskId;
export const selectIsExecutingAll = (state: RootState) => state.task.isExecutingAll;
export const selectTaskError = (state: RootState) => state.task.error;

export default taskSlice.reducer;