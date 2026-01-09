import React from 'react';
import { SupportTask, TaskStatus, TaskCategory } from '../types';
import { DashboardCard } from './DashboardCard';
import { ClipboardListIcon, SpinnerIcon, CheckmarkIcon, CircleIcon } from './Icons';

interface TaskListProps {
  tasks: SupportTask[];
}

const statusDisplay: Record<TaskStatus, { icon: React.ReactNode, color: string }> = {
    [TaskStatus.ToDo]: { icon: <CircleIcon className="w-4 h-4" />, color: 'text-gray-400' },
    [TaskStatus.InProgress]: { icon: <SpinnerIcon className="w-4 h-4 animate-spin" />, color: 'text-status-yellow' },
    [TaskStatus.Done]: { icon: <CheckmarkIcon className="w-4 h-4" />, color: 'text-status-green' },
};

const categoryColors: Record<TaskCategory, string> = {
    [TaskCategory.Data]: 'bg-blue-500/20 text-blue-300',
    [TaskCategory.Audience]: 'bg-purple-500/20 text-purple-300',
    [TaskCategory.Admin]: 'bg-green-500/20 text-green-300',
    [TaskCategory.Infra]: 'bg-red-500/20 text-red-300',
    [TaskCategory.Training]: 'bg-yellow-500/20 text-yellow-300',
    [TaskCategory.General]: 'bg-gray-500/20 text-gray-300',
};

const TaskItem: React.FC<{ task: SupportTask }> = ({ task }) => {
    return (
        <div className="p-3 bg-brand-primary rounded-md">
            <div className="flex justify-between items-start">
                <p className="text-sm font-semibold text-brand-text flex-1 pr-2">{task.title}</p>
                <div className={`flex items-center gap-1.5 font-bold text-xs ${statusDisplay[task.status].color}`}>
                    {statusDisplay[task.status].icon}
                    <span>{task.status}</span>
                </div>
            </div>
            <div className="mt-2 flex justify-between items-center text-xs">
                <span className={`px-2 py-0.5 rounded-full font-semibold ${categoryColors[task.category]}`}>
                    {task.category}
                </span>
                <div className="text-gray-400">
                    <span>{task.assignee} &bull; Due: {task.dueDate}</span>
                </div>
            </div>
        </div>
    )
};


export const TaskList: React.FC<TaskListProps> = ({ tasks }) => {
    return (
        <DashboardCard title="Support Team Task List" icon={<ClipboardListIcon className="w-6 h-6 text-brand-accent" />} className="h-[450px]">
            <div className="space-y-3">
                {tasks.length > 0 ? (
                    tasks.map(task => <TaskItem key={task.id} task={task} />)
                ) : (
                    <div className="flex items-center justify-center h-full">
                        <p className="text-gray-500">No tasks assigned.</p>
                    </div>
                )}
            </div>
        </DashboardCard>
    );
};