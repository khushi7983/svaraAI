import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

interface ProjectData {
  name: string;
  description: string;
}

interface Project extends ProjectData {
  _id: string;
  createdAt: string;
  user: string;
}

export const createProject = async (projectData: ProjectData, token: string): Promise<Project> => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
  const response = await axios.post(`${API_URL}/projects`, projectData, config);
  return response.data;
};

export const getProjects = async (token: string): Promise<Project[]> => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
  const response = await axios.get(`${API_URL}/projects`, config);
  return response.data;
};

export const deleteProject = async (id: string, token: string): Promise<{ message: string }> => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
  const response = await axios.delete(`${API_URL}/projects/${id}`, config);
  return response.data;
};

