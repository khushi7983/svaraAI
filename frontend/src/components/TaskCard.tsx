import React from 'react';
import { Task } from '@/api/tasks';
import Card from '@/components/Card';
import Button from '@/components/Button';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
}

const getPriorityColor = (priority: 'low' | 'medium' | 'high') => {
  switch (priority) {
    case 'low':
      return 'bg-green-100 text-green-700 border-green-300';
    case 'medium':
      return 'bg-yellow-100 text-yellow-700 border-yellow-300';
    case 'high':
      return 'bg-red-100 text-red-700 border-red-300';
    default:
      return 'bg-gray-100 text-gray-700 border-gray-300';
  }
};

const TaskCard: React.FC<TaskCardProps> = ({ task, onEdit, onDelete }) => {
  const isOverdue = task.deadline && new Date(task.deadline) < new Date() && task.status !== 'done';
  return (
    <Card className="p-4 bg-white rounded-lg shadow-sm border border-gray-100 hover:shadow-md transition-all duration-200">
      <h4 className="font-bold text-lg text-gray-800 mb-2 leading-snug">{task.title}</h4>
      <div className={`inline-block px-3 py-1 text-xs font-semibold rounded-full mt-1 ${getPriorityColor(task.priority)} border`}>
        {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
      </div>
      {task.deadline && (
        <p className={`text-sm mt-3 ${isOverdue ? 'text-red-500 font-semibold' : 'text-gray-500'}`}>
          Deadline: {new Date(task.deadline).toLocaleDateString()}
          {isOverdue && <span className="ml-1">(Overdue)</span>}
        </p>
      )}
      <div className="flex justify-end space-x-2 mt-4">
        <Button
          size="sm"
          variant="secondary"
          className="bg-gray-200 hover:bg-gray-300 text-gray-800 py-1 px-3 rounded-md transition-all duration-200"
          onClick={() => onEdit(task)}
        >
          Edit
        </Button>
        <Button
          size="sm"
          variant="danger"
          className="bg-red-500 hover:bg-red-600 text-white py-1 px-3 rounded-md transition-all duration-200"
          onClick={() => onDelete(task._id)}
        >
          Delete
        </Button>
      </div>
    </Card>
  );
};

export default TaskCard;

