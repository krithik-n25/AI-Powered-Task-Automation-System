import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { IdeaState, Task } from '../types';
import { RootState } from './store';

// Define the initial state
const initialState: IdeaState = {
  currentIdea: null,
  tasks: [],
  isLoading: false,
  error: null,
};

// Async thunk for submitting an idea
export const submitIdea = createAsyncThunk(
  'idea/submit',
  async (idea: string, { rejectWithValue }) => {
    try {
      const response = await fetch('http://localhost:8000/api/ideas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ content: idea }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        return rejectWithValue(errorData.detail || 'Failed to process idea');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      return rejectWithValue('Network error. Please try again.');
    }
  }
);

// Create the idea slice
const ideaSlice = createSlice({
  name: 'idea',
  initialState,
  reducers: {
    clearTasks: (state) => {
      state.tasks = [];
      state.currentIdea = null;
    },
    updateTaskStatus: (state, action) => {
      const { taskId, status, result } = action.payload;
      const taskIndex = state.tasks.findIndex(task => task.id === taskId);
      if (taskIndex !== -1) {
        state.tasks[taskIndex].status = status;
        if (result) {
          state.tasks[taskIndex].result = result;
        }
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(submitIdea.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(submitIdea.fulfilled, (state, action) => {
        state.isLoading = false;
        state.tasks = action.payload;
        state.currentIdea = action.meta.arg;
      })
      .addCase(submitIdea.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

// Export actions and selectors
export const { clearTasks, updateTaskStatus } = ideaSlice.actions;

export const selectTasks = (state: RootState) => state.idea.tasks;
export const selectIsLoading = (state: RootState) => state.idea.isLoading;
export const selectError = (state: RootState) => state.idea.error;
export const selectCurrentIdea = (state: RootState) => state.idea.currentIdea;

export default ideaSlice.reducer;