import React from 'react';
import { HeadlessApiMetric, ServiceStatusValue } from '../types';
import { DashboardCard } from './DashboardCard';
import { AutomationIcon } from './Icons';

interface HeadlessApiMonitorProps {
    metrics: HeadlessApiMetric[];
}

const statusStyles: Record<ServiceStatusValue, string> = {
    [ServiceStatusValue.Operational]: 'text-status-green',
    [ServiceStatusValue.Degraded]: 'text-status-yellow',
    [ServiceStatusValue.Outage]: 'text-status-red animate-pulse',
};

export const HeadlessApiMonitor: React.FC<HeadlessApiMonitorProps> = ({ metrics }) => {
    return (
        <DashboardCard title="AEM Headless API Delivery" icon={<AutomationIcon className="w-6 h-6 text-brand-accent" />} className="h-[450px]">
            <div className="space-y-4">
                {metrics.map(metric => (
                    <div key={metric.id} className="p-3 bg-brand-primary rounded-lg border border-transparent hover:border-brand-secondary transition-all">
                        <div className="flex justify-between items-start mb-2">
                            <span className="text-xs font-mono text-blue-300 truncate max-w-[70%]" title={metric.endpoint}>
                                {metric.endpoint}
                            </span>
                            <span className={`text-[10px] font-bold uppercase ${statusStyles[metric.status]}`}>
                                {metric.status}
                            </span>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            <div className="bg-brand-surface/50 p-2 rounded text-center">
                                <p className="text-[10px] text-gray-400 uppercase">Latency</p>
                                <p className="text-sm font-bold text-brand-text">{metric.avgLatency}ms</p>
                            </div>
                            <div className="bg-brand-surface/50 p-2 rounded text-center">
                                <p className="text-[10px] text-gray-400 uppercase">Errors</p>
                                <p className="text-sm font-bold text-brand-text">{(metric.errorRate * 100).toFixed(1)}%</p>
                            </div>
                            <div className="bg-brand-surface/50 p-2 rounded text-center">
                                <p className="text-[10px] text-gray-400 uppercase">Cache HIT</p>
                                <p className="text-sm font-bold text-brand-text">{(metric.cacheHitRatio * 100).toFixed(0)}%</p>
                            </div>
                        </div>
                        {metric.cacheHitRatio < 0.6 && (
                            <div className="mt-2 text-[10px] text-status-yellow flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-status-yellow"></span>
                                Caching inefficient. Purge or check TTL.
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </DashboardCard>
    );
};
