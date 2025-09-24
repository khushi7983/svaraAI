"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createProject, getProjects, deleteProject } from '@/api/projects';
import Button from '@/components/Button';
import Modal from '@/components/Modal';
import Input from '@/components/Input';
import Card from '@/components/Card';
import Layout from '@/components/Layout'; // Import Layout component

interface Project {
  _id: string;
  name: string;
  description: string;
  createdAt: string;
}

const ProjectsPage = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDescription, setNewProjectDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/login');
        return;
      }
      const data = await getProjects(token);
      setProjects(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch projects');
      // Optionally redirect to login if token is invalid
      if (err.response?.status === 401) {
        router.push('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/login');
        return;
      }
      await createProject({ name: newProjectName, description: newProjectDescription }, token);
      setNewProjectName('');
      setNewProjectDescription('');
      setIsModalOpen(false);
      fetchProjects();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create project');
    }
  };

  const handleDeleteProject = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          router.push('/login');
          return;
        }
        await deleteProject(id, token);
        fetchProjects();
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to delete project');
      }
    }
  };

  if (loading) return (
    <Layout>
      <div className="flex justify-center items-center min-h-[calc(100vh-64px)]">
        <p className="text-lg text-gray-700">Loading projects...</p>
      </div>
    </Layout>
  );
  if (error) return (
    <Layout>
      <div className="flex justify-center items-center min-h-[calc(100vh-64px)]">
        <p className="text-lg text-red-500">Error: {error}</p>
      </div>
    </Layout>
  );

  return (
    <Layout>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-extrabold text-gray-900">My Projects</h1>
        <Button
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 transform hover:scale-105 shadow-md hover:shadow-xl"
        >
          Create New Project
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
        {projects.length === 0 ? (
          <p className="text-gray-600 text-lg col-span-full text-center">No projects found. Create one to get started!</p>
        ) : (
          projects.map((project) => (
            <Card
              key={project._id}
              className="flex flex-col justify-between h-48 bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100"
            >
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">{project.name}</h2>
                <p className="text-gray-600 text-sm line-clamp-3">{project.description}</p>
              </div>
              <div className="flex justify-end space-x-3 mt-4">
                <Button
                  size="sm"
                  className="bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-md transition-all duration-200"
                  onClick={() => router.push(`/projects/${project._id}`)}
                >
                  View Board
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  className="bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded-md transition-all duration-200"
                  onClick={() => handleDeleteProject(project._id)}
                >
                  Delete
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create New Project">
        <form onSubmit={handleCreateProject} className="space-y-4">
          <Input
            label="Project Name"
            id="projectName"
            type="text"
            placeholder="e.g., Website Redesign"
            value={newProjectName}
            onChange={(e) => setNewProjectName(e.target.value)}
            required
          />
          <Input
            label="Description"
            id="projectDescription"
            type="textarea"
            placeholder="Brief description of the project"
            value={newProjectDescription}
            onChange={(e) => setNewProjectDescription(e.target.value)}
            required
          />
          <Button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 shadow-md hover:shadow-xl"
          >
            Create Project
          </Button>
        </form>
      </Modal>
    </Layout>
  );
};

export default ProjectsPage;

