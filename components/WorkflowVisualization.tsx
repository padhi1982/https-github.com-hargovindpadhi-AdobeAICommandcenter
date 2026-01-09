import React from 'react';
import { WorkflowStep, WorkflowStepType, WorkflowStepStatus } from '../types';
import { UserIcon, RobotIcon, AutomationIcon, BrainCircuitIcon } from './Icons';

interface WorkflowVisualizationProps {
  workflow: WorkflowStep[];
}

const typeDetails: Record<WorkflowStepType, { icon: React.ReactNode, color: string }> = {
    [WorkflowStepType.Human]: { icon: <UserIcon className="w-5 h-5" />, color: 'text-blue-400' },
    [WorkflowStepType.AI]: { icon: <BrainCircuitIcon className="w-5 h-5" />, color: 'text-purple-400' },
    [WorkflowStepType.Auto]: { icon: <AutomationIcon className="w-5 h-5" />, color: 'text-yellow-400' },
    [WorkflowStepType.Robot]: { icon: <RobotIcon className="w-5 h-5" />, color: 'text-gray-400' },
};

const statusDetails: Record<WorkflowStepStatus, { color: string, labelColor: string }> = {
    [WorkflowStepStatus.Completed]: { color: 'border-status-green', labelColor: 'bg-status-green' },
    [WorkflowStepStatus.InProgress]: { color: 'border-status-yellow', labelColor: 'bg-status-yellow animate-pulse' },
    [WorkflowStepStatus.Pending]: { color: 'border-gray-500', labelColor: 'bg-gray-500' },
};


export const WorkflowVisualization: React.FC<WorkflowVisualizationProps> = ({ workflow }) => {
    return (
        <div className="mt-6">
            <h3 className="font-bold text-md mb-4 text-brand-accent">Resolution Workflow</h3>
            <div className="relative pl-8">
                {/* Vertical line */}
                <div className="absolute left-4 top-2 bottom-2 w-0.5 bg-brand-primary"></div>

                {workflow.map((step) => {
                    const stepType = typeDetails[step.type];
                    const stepStatus = statusDetails[step.status];

                    return (
                        <div key={step.id} className="relative mb-6 last:mb-0">
                            {/* Icon Circle */}
                            <div className={`absolute -left-1 top-1.5 w-10 h-10 rounded-full bg-brand-surface border-2 ${stepStatus.color} flex items-center justify-center ${stepType.color}`}>
                                {stepType.icon}
                            </div>
                            <div className="pl-6">
                                <div className="flex items-center justify-between">
                                    <p className="font-bold text-sm text-brand-text">{step.title}</p>
                                    <span className={`px-2 py-0.5 text-xs font-semibold rounded-full text-white ${stepStatus.labelColor}`}>
                                        {step.status}
                                    </span>
                                </div>
                                <p className="text-xs text-gray-400 mt-1">
                                    Type: {step.type} &bull; Duration: {step.durationMinutes} min
                                </p>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};