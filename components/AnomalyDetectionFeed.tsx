import React from 'react';
import { Anomaly } from '../types';
import { DashboardCard } from './DashboardCard';
import { SignalIcon } from './Icons';

interface AnomalyDetectionFeedProps {
  anomalies: Anomaly[];
  onPromote: (anomaly: Anomaly) => void;
}

const AnomalyItem: React.FC<{ anomaly: Anomaly, onPromote: () => void }> = ({ anomaly, onPromote }) => {
    const timeAgo = Math.round((new Date().getTime() - new Date(anomaly.timestamp).getTime()) / 1000);
    return (
        <div className="p-3 bg-brand-primary rounded-md flex items-center justify-between gap-4 animate-fade-in">
            <div className="flex-1">
                <p className="text-sm text-brand-text">{anomaly.description}</p>
                <p className="text-xs text-gray-400 mt-1">{anomaly.solution} &bull; {timeAgo}s ago</p>
            </div>
            <button
                onClick={onPromote}
                className="bg-brand-accent text-white px-3 py-1 rounded-md text-xs font-semibold hover:bg-opacity-80 transition-colors flex-shrink-0"
            >
                Promote
            </button>
        </div>
    )
}

export const AnomalyDetectionFeed: React.FC<AnomalyDetectionFeedProps> = ({ anomalies, onPromote }) => {
  return (
    <DashboardCard title="Live Anomaly Detection Feed" icon={<SignalIcon className="w-6 h-6 text-brand-accent"/>} className="h-[450px]">
        <div className="space-y-3">
            {anomalies.length > 0 ? (
                anomalies.map(anomaly => <AnomalyItem key={anomaly.id} anomaly={anomaly} onPromote={() => onPromote(anomaly)} />)
            ) : (
                <div className="flex items-center justify-center h-full">
                    <p className="text-gray-500">Monitoring for anomalies...</p>
                </div>
            )}
        </div>
    </DashboardCard>
  );
};
