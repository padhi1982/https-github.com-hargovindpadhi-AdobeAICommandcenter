
import React from 'react';

interface DashboardCardProps {
  title: string;
  children: React.ReactNode;
  className?: string;
  icon?: React.ReactNode;
}

export const DashboardCard: React.FC<DashboardCardProps> = ({ title, children, className = '', icon }) => {
  return (
    <div className={`bg-brand-surface rounded-xl shadow-2xl flex flex-col ${className}`}>
      <div className="p-4 border-b border-brand-primary flex items-center justify-between">
        <div className="flex items-center gap-3">
            {icon}
            <h2 className="text-lg font-bold text-brand-text">{title}</h2>
        </div>
      </div>
      <div className="p-4 overflow-y-auto flex-grow">
        {children}
      </div>
    </div>
  );
};
