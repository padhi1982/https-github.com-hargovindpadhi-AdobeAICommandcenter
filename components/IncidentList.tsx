import React from 'react';
import { Incident, IncidentSeverity, IncidentSource } from '../types';
import { DashboardCard } from './DashboardCard';
import { JiraIcon, ServiceNowIcon, AdobeIoIcon, GearIcon, SignalIcon } from './Icons';

interface IncidentListProps {
  title: string;
  incidents: Incident[];
  onIncidentSelect: (incident: Incident) => void;
  selectedIncidentId?: string;
  className?: string;
}

const severityStyles: Record<IncidentSeverity, string> = {
  [IncidentSeverity.Critical]: 'border-l-4 border-status-red',
  [IncidentSeverity.Major]: 'border-l-4 border-status-yellow',
  [IncidentSeverity.Minor]: 'border-l-4 border-gray-500',
};

const sourceIcons: Record<IncidentSource, React.ReactNode> = {
    [IncidentSource.JIRA]: <JiraIcon className="w-5 h-5 text-blue-400" />,
    [IncidentSource.ServiceNow]: <ServiceNowIcon className="w-5 h-5 text-green-400" />,
    [IncidentSource.AdobeIO]: <AdobeIoIcon className="w-5 h-5 text-red-400" />,
    [IncidentSource.AnomalyDetection]: <SignalIcon className="w-5 h-5 text-purple-400" />,
};

const IncidentItem: React.FC<{ incident: Incident; onSelect: () => void; isSelected: boolean }> = ({ incident, onSelect, isSelected }) => {
  const timeAgo = Math.round((new Date().getTime() - new Date(incident.timestamp).getTime()) / (1000 * 60));

  return (
    <div
      onClick={onSelect}
      className={`
        p-3 cursor-pointer transition-all duration-200 
        ${severityStyles[incident.severity]} 
        ${isSelected ? 'bg-brand-primary' : 'bg-brand-surface hover:bg-opacity-70'}
        rounded-r-md
      `}
    >
      <div className="flex justify-between items-start">
        <h3 className="text-sm font-bold text-brand-text flex-1 pr-2">{incident.title}</h3>
        <div className="flex items-center gap-2">
            {incident.playbookRun && <GearIcon className="w-4 h-4 text-status-green" title="Playbook run" />}
            <div className="flex-shrink-0">{sourceIcons[incident.source]}</div>
        </div>
      </div>
      <div className="flex justify-between items-center mt-2 text-xs text-gray-400">
        <span>{incident.solution}</span>
        <span>{timeAgo > 0 ? `${timeAgo} min ago` : 'Just now'}</span>
      </div>
    </div>
  );
};


export const IncidentList: React.FC<IncidentListProps> = ({ title, incidents, onIncidentSelect, selectedIncidentId, className }) => {
  return (
    <DashboardCard title={title} className={className}>
      <div className="space-y-2">
        {incidents.length > 0 ? (
          incidents.map(incident => (
            <IncidentItem 
              key={incident.id} 
              incident={incident} 
              onSelect={() => onIncidentSelect(incident)} 
              isSelected={incident.id === selectedIncidentId} 
            />
          ))
        ) : (
          <p className="text-gray-500 text-center p-4">No incidents to display.</p>
        )}
      </div>
    </DashboardCard>
  );
};
