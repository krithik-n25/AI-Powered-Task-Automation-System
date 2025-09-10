// Task type definition
export interface Task {
  id: string;
  type: 'email' | 'call' | 'whatsapp';
  priority: number;
  recipient: string;
  content: string;
  scheduled_time?: string;
  status: 'pending' | 'completed' | 'failed';
  result?: any;
}

// Idea type definition
export interface Idea {
  id: string;
  content: string;
  created_at: string;
  tasks: Task[];
}

// User type definition
export interface User {
  id: string;
  email: string;
  full_name?: string;
}

// Authentication types
export interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

// Idea state type
export interface IdeaState {
  currentIdea: string | null;
  tasks: Task[];
  isLoading: boolean;
  error: string | null;
}

// Task state type
export interface TaskState {
  executingTaskId: string | null;
  isExecutingAll: boolean;
  error: string | null;
}