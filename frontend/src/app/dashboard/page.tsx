"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { getProjects } from '@/api/projects';
import { getTasksByProject, Task } from '@/api/tasks';
import Card from '@/components/Card';
import Layout from '@/components/Layout'; // Import Layout component

interface Project {
  _id: string;
  name: string;
  description: string;
  createdAt: string;
}

interface TaskSummary {
  totalProjects: number;
  tasksByStatus: { name: string; value: number }[];
  overdueTasks: number;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28']; // For todo, in-progress, done

const DashboardPage = () => {
  const [summary, setSummary] = useState<TaskSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/login');
        return;
      }

      const projects: Project[] = await getProjects(token);
      let allTasks: Task[] = [];

      for (const project of projects) {
        const tasksData = await getTasksByProject(project._id, token);
        allTasks = [...allTasks, ...tasksData.tasks];
      }

      const totalProjects = projects.length;
      const tasksByStatus = [
        { name: 'To Do', value: allTasks.filter((task) => task.status === 'todo').length },
        { name: 'In Progress', value: allTasks.filter((task) => task.status === 'in-progress').length },
        { name: 'Done', value: allTasks.filter((task) => task.status === 'done').length },
      ];

      const overdueTasks = allTasks.filter((task) => {
        if (!task.deadline) return false;
        const deadlineDate = new Date(task.deadline);
        const now = new Date();
        return deadlineDate < now && task.status !== 'done';
      }).length;

      setSummary({
        totalProjects,
        tasksByStatus,
        overdueTasks,
      });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch dashboard data');
      if (err.response?.status === 401) {
        router.push('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) return (
    <Layout>
      <div className="flex justify-center items-center min-h-[calc(100vh-64px)]">
        <p className="text-lg text-gray-700">Loading dashboard...</p>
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
  if (!summary) return (
    <Layout>
      <div className="flex justify-center items-center min-h-[calc(100vh-64px)]">
        <p className="text-lg text-gray-600">No data available for dashboard. Create projects and tasks!</p>
      </div>
    </Layout>
  );

  return (
    <Layout>
      <h1 className="text-4xl font-extrabold text-gray-900 mb-8">Dashboard Overview</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 flex flex-col justify-center items-center text-center">
          <h2 className="text-2xl font-semibold text-gray-700 mb-4">Total Projects</h2>
          <p className="text-6xl font-extrabold text-blue-600">{summary.totalProjects}</p>
        </Card>

        <Card className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 flex flex-col justify-center items-center text-center">
          <h2 className="text-2xl font-semibold text-gray-700 mb-4">Overdue Tasks</h2>
          <p className="text-6xl font-extrabold text-red-600">{summary.overdueTasks}</p>
        </Card>

        <Card className="col-span-1 md:col-span-2 lg:col-span-1 bg-white rounded-xl shadow-lg p-6 border border-gray-100">
          <h2 className="text-2xl font-semibold text-gray-700 mb-6 text-center">Tasks by Status</h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={summary.tasksByStatus}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                fill="#8884d8"
                paddingAngle={5}
                dataKey="value"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
              >
                {summary.tasksByStatus.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend align="center" verticalAlign="bottom" layout="horizontal" />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </Layout>
  );
};

export default DashboardPage;

