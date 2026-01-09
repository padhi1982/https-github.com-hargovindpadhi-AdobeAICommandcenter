
import React from 'react';
import { AdobeService, ServiceStatusValue } from '../types';
import { DashboardCard } from './DashboardCard';

interface SystemStatusProps {
    services: AdobeService[];
}

const statusStyles: Record<ServiceStatusValue, { dot: string, text: string }> = {
    [ServiceStatusValue.Operational]: { dot: 'bg-status-green', text: 'text-status-green' },
    [ServiceStatusValue.Degraded]: { dot: 'bg-status-yellow', text: 'text-status-yellow' },
    [ServiceStatusValue.Outage]: { dot: 'bg-status-red animate-pulse-fast', text: 'text-status-red' },
};

const StatusIndicator: React.FC<{ status: ServiceStatusValue }> = ({ status }) => {
    const styles = statusStyles[status];
    return (
        <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${styles.dot}`}></div>
            <span className={`font-semibold ${styles.text}`}>{status}</span>
        </div>
    );
};

export const SystemStatus: React.FC<SystemStatusProps> = ({ services }) => {
    return (
        <DashboardCard title="Adobe Services Health" className="h-[450px]">
            <div className="space-y-3">
                {services.map(service => (
                    <div key={service.id} className="grid grid-cols-3 items-center text-sm p-2 rounded-md hover:bg-brand-primary transition-colors">
                        <span className="col-span-1 font-medium text-brand-text truncate">{service.name}</span>
                        <div className="col-span-1">
                            <StatusIndicator status={service.status} />
                        </div>
                        <div className="col-span-1 text-right text-gray-400">
                           {service.metrics.latency}ms / {service.metrics.uptime}%
                        </div>
                    </div>
                ))}
            </div>
        </DashboardCard>
    );
};
