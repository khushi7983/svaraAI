"use client";

import React, { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { getTasksByProject, updateTask, deleteTask, createTask, Task, TaskData } from '@/api/tasks';
import Button from '@/components/Button';
import Modal from '@/components/Modal';
import Input from '@/components/Input';
import TaskCard from '@/components/TaskCard';
import Layout from '@/components/Layout';

interface KanbanColumnProps {
  title: string;
  status: 'todo' | 'in-progress' | 'done';
  tasks: Task[];
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
}

const KanbanColumn: React.FC<KanbanColumnProps> = ({ title, status, tasks, onEditTask, onDeleteTask }) => {
  return (
    <Droppable droppableId={status}>
      {(provided) => (
        <div
          {...provided.droppableProps}
          ref={provided.innerRef}
          className="bg-gray-100 p-5 rounded-lg shadow-inner w-80 flex-shrink-0 border border-gray-200"
        >
          <h3 className="text-xl font-bold text-gray-800 mb-5 border-b-2 border-blue-500 pb-2">{title}</h3>
          {
            tasks.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No tasks in this column.</p>
            ) : (
                tasks.map((task, index) => (
                    <Draggable key={task._id} draggableId={task._id} index={index}>
                        {(provided) => (
                            <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                className="mb-4 last:mb-0 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200"
                            >
                                <TaskCard task={task} onEdit={onEditTask} onDelete={onDeleteTask} />
                            </div>
                        )}
                    </Draggable>
                ))
            )
          }
          {provided.placeholder}
        </div>
      )}
    </Droppable>
  );
};

const ProjectKanbanBoardPage = ({ params }: { params: Promise<{ projectId: string }> | { projectId: string } }) => {
  const { projectId } = use(params);
  const router = useRouter();

  const [todoTasks, setTodoTasks] = useState<Task[]>([]);
  const [inProgressTasks, setInProgressTasks] = useState<Task[]>([]);
  const [doneTasks, setDoneTasks] = useState<Task[]>([]);

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskForm, setTaskForm] = useState<TaskData>({
    title: '',
    status: 'todo',
    priority: 'medium',
    deadline: '',
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/login');
        return;
      }
      const data = await getTasksByProject(projectId, token);
      setTodoTasks(data.tasks.filter((task) => task.status === 'todo'));
      setInProgressTasks(data.tasks.filter((task) => task.status === 'in-progress'));
      setDoneTasks(data.tasks.filter((task) => task.status === 'done'));
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch tasks');
      if (err.response?.status === 401) {
        router.push('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (projectId) {
      fetchTasks();
    }
  }, [projectId]);

  const onDragEnd = async (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;

    if (destination.droppableId === source.droppableId && destination.index === source.index) {
      return;
    }

    let sourceTasks = Array.from(getTasksForStatus(source.droppableId as Task['status']));
    let destinationTasks = Array.from(getTasksForStatus(destination.droppableId as Task['status']));
    const draggedTask = sourceTasks.find((task) => task._id === draggableId);

    if (!draggedTask) return;

    // Remove from source
    sourceTasks.splice(source.index, 1);
    // Add to destination
    destinationTasks.splice(destination.index, 0, { ...draggedTask, status: destination.droppableId as Task['status'] });

    updateTasksState(source.droppableId as Task['status'], sourceTasks);
    updateTasksState(destination.droppableId as Task['status'], destinationTasks);

    // Update task status in backend
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/login');
        return;
      }
      console.log('Updating task ID (onDragEnd):', draggableId, 'with new status:', destination.droppableId);
      await updateTask(projectId, draggableId, { status: destination.droppableId as Task['status'] }, token);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update task status');
      // Revert UI changes on error
      fetchTasks();
    }
  };

  const getTasksForStatus = (status: Task['status']) => {
    if (status === 'todo') return todoTasks;
    if (status === 'in-progress') return inProgressTasks;
    return doneTasks;
  };

  const updateTasksState = (status: Task['status'], newTasks: Task[]) => {
    if (status === 'todo') setTodoTasks(newTasks);
    else if (status === 'in-progress') setInProgressTasks(newTasks);
    else setDoneTasks(newTasks);
  };

  const handleAddTaskClick = () => {
    setEditingTask(null);
    setTaskForm({ title: '', status: 'todo', priority: 'medium', deadline: '', });
    setIsTaskModalOpen(true);
  };

  const handleEditTaskClick = (task: Task) => {
    setEditingTask(task);
    setTaskForm({
      title: task.title,
      status: task.status,
      priority: task.priority,
      deadline: task.deadline ? new Date(task.deadline).toISOString().split('T')[0] : '',
    });
    setIsTaskModalOpen(true);
  };

  const handleDeleteTask = async (taskId: string) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          router.push('/login');
          return;
        }
        await deleteTask(projectId, taskId, token);
        fetchTasks();
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to delete task');
      }
    }
  };

  const handleTaskFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/login');
        return;
      }
      if (editingTask) {
        console.log('Updating task ID (form submit):', editingTask._id, 'with data:', taskForm);
        await updateTask(projectId, editingTask._id, taskForm, token);
      } else {
        await createTask(projectId, taskForm, token);
      }
      setIsTaskModalOpen(false);
      fetchTasks();
    } catch (err: any) {
      setError(err.response?.data?.message || `Failed to ${editingTask ? 'update' : 'create'} task`);
    }
  };

  if (loading) return <div className="flex justify-center items-center min-h-screen">Loading tasks...</div>;
  if (error) return <div className="flex justify-center items-center min-h-screen text-red-500">Error: {error}</div>;

  return (
    <Layout>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-extrabold text-gray-900">Kanban Board for Project {projectId}</h1>
        <Button
          onClick={handleAddTaskClick}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 transform hover:scale-105 shadow-md hover:shadow-xl"
        >
          Add New Task
        </Button>
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="flex space-x-6 overflow-x-auto pb-4">
          <KanbanColumn title="To Do" status="todo" tasks={todoTasks} onEditTask={handleEditTaskClick} onDeleteTask={handleDeleteTask} />
          <KanbanColumn title="In Progress" status="in-progress" tasks={inProgressTasks} onEditTask={handleEditTaskClick} onDeleteTask={handleDeleteTask} />
          <KanbanColumn title="Done" status="done" tasks={doneTasks} onEditTask={handleEditTaskClick} onDeleteTask={handleDeleteTask} />
        </div>
      </DragDropContext>

      <Modal isOpen={isTaskModalOpen} onClose={() => setIsTaskModalOpen(false)} title={editingTask ? 'Edit Task' : 'Create New Task'}>
        <form onSubmit={handleTaskFormSubmit} className="space-y-4">
          <Input
            label="Title"
            id="taskTitle"
            type="text"
            placeholder="e.g., Implement user authentication"
            value={taskForm.title}
            onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
            required
          />
          <label htmlFor="taskStatus" className="block text-gray-700 text-sm font-bold mb-2">Status</label>
          <select
            id="taskStatus"
            className="w-full px-3 py-2 border border-gray-300 rounded-md mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
            value={taskForm.status}
            onChange={(e) => setTaskForm({ ...taskForm, status: e.target.value as Task['status'] })}
            required
          >
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="done">Done</option>
          </select>

          <label htmlFor="taskPriority" className="block text-gray-700 text-sm font-bold mb-2">Priority</label>
          <select
            id="taskPriority"
            className="w-full px-3 py-2 border border-gray-300 rounded-md mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
            value={taskForm.priority}
            onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value as Task['priority'] })}
            required
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>

          <Input
            label="Deadline (Optional)"
            id="taskDeadline"
            type="date"
            value={taskForm.deadline}
            onChange={(e) => setTaskForm({ ...taskForm, deadline: e.target.value })}
          />
          <Button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 shadow-md hover:shadow-xl"
          >
            {editingTask ? 'Update Task' : 'Create Task'}
          </Button>
        </form>
      </Modal>
    </Layout>
  );
};

export default ProjectKanbanBoardPage;

