import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export interface TaskData {
  title: string;
  status: 'todo' | 'in-progress' | 'done';
  priority: 'low' | 'medium' | 'high';
  deadline?: string;
}

export interface Task extends TaskData {
  _id: string;
  project: string;
  user: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedTasks {
  tasks: Task[];
  totalPages: number;
  currentPage: number;
}

export const createTask = async (projectId: string, taskData: TaskData, token: string): Promise<Task> => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
  const response = await axios.post(`${API_URL}/projects/${projectId}/tasks`, taskData, config);
  return response.data;
};

export const getTasksByProject = async (projectId: string, token: string, filters?: any, page: number = 1, limit: number = 10): Promise<PaginatedTasks> => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    params: { ...filters, page, limit },
  };
  const response = await axios.get(`${API_URL}/projects/${projectId}/tasks`, config);
  return response.data;
};

export const updateTask = async (projectId: string, taskId: string, taskData: Partial<TaskData>, token: string): Promise<Task> => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
  const response = await axios.put(`${API_URL}/projects/${projectId}/tasks/${taskId}`, taskData, config);
  return response.data;
};

export const deleteTask = async (projectId: string, taskId: string, token: string): Promise<{ message: string }> => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
  const response = await axios.delete(`${API_URL}/projects/${projectId}/tasks/${taskId}`, config);
  return response.data;
};

