import React from 'react';
import { Pipeline, AjoJourney, ConnectorJob, PipelineStatus, JobStatus, Audience } from '../types';
import { DashboardCard } from './DashboardCard';
import { PipelineIcon, JourneyIcon, ConnectorIcon, BookIcon, SpinnerIcon, CheckmarkIcon, XIcon, ExternalLinkIcon, UsersIcon } from './Icons';

// FIX: Removed duplicate `JobStatus.Running` key. `PipelineStatus.Running` and `JobStatus.Running` both resolve to the string 'Running', causing a duplicate property key error in the object literal.
const statusDisplay: Record<PipelineStatus | JobStatus, { icon: React.ReactNode, text: string }> = {
    [PipelineStatus.Running]: { icon: <SpinnerIcon className="w-4 h-4 text-status-yellow animate-spin" />, text: 'text-status-yellow' },
    [PipelineStatus.Success]: { icon: <CheckmarkIcon className="w-4 h-4 text-status-green" />, text: 'text-status-green' },
    [PipelineStatus.Failed]: { icon: <XIcon className="w-4 h-4 text-status-red" />, text: 'text-status-red' },
    [JobStatus.Completed]: { icon: <CheckmarkIcon className="w-4 h-4 text-status-green" />, text: 'text-status-green' },
    [JobStatus.Error]: { icon: <XIcon className="w-4 h-4 text-status-red" />, text: 'text-status-red' },
};

const timeAgo = (isoString: string) => {
    const minutes = Math.round((new Date().getTime() - new Date(isoString).getTime()) / (1000 * 60));
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours/24);
    return `${days}d ago`;
};

export const ReleaseOpsHub: React.FC<{ pipelines: Pipeline[], ajoJourneys: AjoJourney[], connectorJobs: ConnectorJob[], audiences: Audience[] }> = ({ pipelines, ajoJourneys, connectorJobs, audiences }) => {
    return (
        <DashboardCard title="Release & Operations Hub" className="h-[450px]">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-6 h-full">
                {/* Left Column */}
                <div className="space-y-4">
                    {/* AEM Pipelines */}
                    <div>
                        <h4 className="flex items-center gap-2 text-sm font-bold text-brand-accent mb-2">
                            <PipelineIcon className="w-5 h-5" />AEM Cloud Manager Pipelines
                        </h4>
                        <div className="space-y-2 text-xs">
                            {pipelines.map(p => (
                                <div key={p.id} className="p-2 bg-brand-primary rounded-md">
                                    <div className="flex justify-between items-center">
                                        <span className="font-semibold text-brand-text truncate pr-2">{p.name}</span>
                                        <div className={`flex items-center gap-1.5 font-bold ${statusDisplay[p.status].text}`}>
                                            {statusDisplay[p.status].icon} {p.status}
                                        </div>
                                    </div>
                                    <div className="text-gray-400 mt-1 flex justify-between">
                                        <span>Release: {p.release}</span>
                                        <span>{timeAgo(p.triggered)}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                    {/* Workfront Connector */}
                    <div>
                        <h4 className="flex items-center gap-2 text-sm font-bold text-brand-accent mb-2">
                            <ConnectorIcon className="w-5 h-5" />Workfront Connector Status
                        </h4>
                        <div className="space-y-2 text-xs">
                            {connectorJobs.map(job => (
                                <div key={job.id} className="p-2 bg-brand-primary rounded-md">
                                    <div className="flex justify-between items-center">
                                        <span className="font-semibold text-brand-text truncate pr-2">{job.name}</span>
                                        <div className={`flex items-center gap-1.5 font-bold ${statusDisplay[job.status].text}`}>
                                            {statusDisplay[job.status].icon} {job.status}
                                        </div>
                                    </div>
                                     <div className="text-gray-400 mt-1">Last Run: {timeAgo(job.lastRun)}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
                {/* Right Column */}
                <div className="space-y-4">
                     {/* Recent Audiences */}
                    <div>
                        <h4 className="flex items-center gap-2 text-sm font-bold text-brand-accent mb-2">
                            <UsersIcon className="w-5 h-5" />Recent Audiences (AEP)
                        </h4>
                        <div className="space-y-2 text-xs">
                            {audiences.map(a => (
                                <div key={a.id} className="p-2 bg-brand-primary rounded-md">
                                    <p className="font-semibold text-brand-text truncate">{a.name}</p>
                                    <div className="text-gray-400 mt-1 flex justify-between">
                                        <span>~ {a.estimatedSize.toLocaleString()} Profiles</span>
                                        <span>Created: {timeAgo(a.createdAt)}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                    {/* AJO Journeys & Knowledge Bank */}
                    <div className="grid grid-rows-2 gap-y-4">
                        <div>
                            <h4 className="flex items-center gap-2 text-sm font-bold text-brand-accent mb-2">
                                <JourneyIcon className="w-5 h-5" />Top HQ Journeys (AJO)
                            </h4>
                            <div className="space-y-2 text-xs">
                                {ajoJourneys.slice(0,2).map(j => (
                                    <div key={j.id} className="p-2 bg-brand-primary rounded-md">
                                        <p className="font-semibold text-brand-text truncate">{j.name}</p>
                                        <div className="text-gray-400 mt-1 flex justify-between">
                                            <span>Active: {j.activeProfiles.toLocaleString()}</span>
                                            <span>Engage: {j.engagementRate}%</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div>
                            <h4 className="flex items-center gap-2 text-sm font-bold text-brand-accent mb-2">
                                <BookIcon className="w-5 h-5" />Knowledge Bank
                            </h4>
                            <div className="space-y-2 text-xs">
                                <a href="#" className="flex items-center justify-between p-2 bg-brand-primary rounded-md hover:bg-brand-secondary">
                                    <span className="font-semibold text-brand-text">AEM Dispatcher Troubleshooting</span>
                                    <ExternalLinkIcon className="w-4 h-4 text-gray-400" />
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </DashboardCard>
    );
};