import React from 'react';
import { Incident, AiAnalysis, TicketStatus, IncidentSource, SelfHealStep } from '../types';
import { DashboardCard } from './DashboardCard';
import { BrainCircuitIcon, CheckCircleIcon, PlayIcon, SpinnerIcon, CheckmarkIcon, XIcon, JiraIcon, ServiceNowIcon, AdobeIoIcon, SignalIcon, ExternalLinkIcon, ShareIcon } from './Icons';
import { WorkflowVisualization } from './WorkflowVisualization';

export interface PlaybookState {
    isRunning: boolean;
    log: { text: string; status: 'running' | 'success' | 'failure' }[];
    isFinished: boolean;
    wasSuccessful: boolean | null;
}

interface AiAssistantProps {
  incident: Incident | null;
  analysis: AiAnalysis | null;
  isLoading: boolean;
  playbookState: PlaybookState;
  onRunPlaybook: (playbookId: NonNullable<SelfHealStep['playbookId']>, params?: SelfHealStep['playbookParams']) => void;
  onRaiseTicket: () => void;
  onEscalate: (team: 'Data' | 'Application') => void;
}

const LoadingSkeleton: React.FC = () => (
    <div className="space-y-6 animate-pulse">
        <div>
            <div className="h-4 bg-brand-primary rounded w-1/4 mb-2"></div>
            <div className="h-3 bg-brand-primary rounded w-full"></div>
            <div className="h-3 bg-brand-primary rounded w-5/6 mt-1"></div>
        </div>
        <div>
            <div className="h-4 bg-brand-primary rounded w-1/3 mb-2"></div>
            <div className="h-3 bg-brand-primary rounded w-full"></div>
            <div className="h-3 bg-brand-primary rounded w-1/2 mt-1"></div>
        </div>
        <div className="h-10 bg-brand-primary rounded w-full mb-1"></div>
    </div>
);

const AnalysisDisplay: React.FC<{ analysis: AiAnalysis, onRunPlaybook: AiAssistantProps['onRunPlaybook'], isPlaybookRunning: boolean }> = ({ analysis, onRunPlaybook, isPlaybookRunning }) => (
    <div className="space-y-6 text-brand-text">
        <div className="flex justify-between items-start gap-4">
            <div className="flex-1">
                <h3 className="font-bold text-md mb-2 text-brand-accent">Predictive Insight</h3>
                <div className="p-3 bg-brand-secondary/30 border border-brand-secondary rounded-lg">
                    <p className="text-sm font-semibold italic text-white">"{analysis.predictiveInsight}"</p>
                    <div className="mt-2 flex items-center gap-2">
                        <div className="flex-grow bg-gray-700 h-1.5 rounded-full overflow-hidden">
                            <div 
                                className={`h-full ${analysis.confidenceScore > 80 ? 'bg-status-green' : 'bg-status-yellow'}`}
                                style={{ width: `${analysis.confidenceScore}%` }}
                            />
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                            {analysis.confidenceScore}% Confidence
                        </span>
                    </div>
                </div>
            </div>
        </div>

        <div>
            <h3 className="font-bold text-md mb-2 text-brand-accent">Root Cause Analysis</h3>
            <p className="text-sm">{analysis.rootCauseAnalysis}</p>
        </div>

        <div>
            <h3 className="font-bold text-md mb-2 text-brand-accent">Self-Heal Plan</h3>
            <ul className="space-y-3 text-sm">
                {analysis.selfHealPlan.map((step, index) => {
                    const buttonText = step.playbookId === 'RUN_API_HEALTH_CHECK' && step.playbookParams?.collection
                        ? `Run '${step.playbookParams.collection}' Check`
                        : (step.playbookId ? `Execute ${step.playbookId.replace(/_/g, ' ')}` : 'Run Playbook');

                    return (
                        <li key={index} className="flex items-start gap-3 p-2 rounded-lg hover:bg-brand-primary/50 transition-colors">
                            <CheckCircleIcon className="w-5 h-5 text-status-green flex-shrink-0 mt-0.5" />
                            <div className="flex-1">
                              <span className="font-medium">{step.text}</span>
                              {step.automatable && step.playbookId && (
                                <div className="mt-2">
                                    <button
                                        onClick={() => onRunPlaybook(step.playbookId!, step.playbookParams)}
                                        disabled={isPlaybookRunning}
                                        className="inline-flex items-center gap-1.5 bg-brand-secondary text-[10px] font-bold px-2.5 py-1 rounded-md hover:bg-opacity-80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wide"
                                    >
                                        <PlayIcon className="w-3 h-3" />
                                        {buttonText}
                                    </button>
                                </div>
                              )}
                            </div>
                        </li>
                    )
                })}
            </ul>
        </div>
    </div>
);

const sourceIcons: Record<IncidentSource, React.ReactNode> = {
    [IncidentSource.JIRA]: <JiraIcon className="w-5 h-5 text-blue-400" />,
    [IncidentSource.ServiceNow]: <ServiceNowIcon className="w-5 h-5 text-green-400" />,
    [IncidentSource.AdobeIO]: <AdobeIoIcon className="w-5 h-5 text-red-400" />,
    [IncidentSource.AnomalyDetection]: <SignalIcon className="w-5 h-5 text-purple-400" />,
};

const ticketStatusColors: Record<TicketStatus, string> = {
    [TicketStatus.Open]: 'bg-blue-500',
    [TicketStatus.InProgress]: 'bg-yellow-500',
    [TicketStatus.Resolved]: 'bg-green-500',
    [TicketStatus.Closed]: 'bg-gray-500',
};

const TicketDetails: React.FC<{ incident: Incident }> = ({ incident }) => (
    <div className="p-3 bg-brand-primary rounded-md mb-4 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
            {sourceIcons[incident.source]}
            <a href={incident.ticketUrl} target="_blank" rel="noopener noreferrer" className="font-bold text-sm hover:underline">
                Ticket: {incident.id}
            </a>
        </div>
        <div className="flex items-center gap-2">
            <span className={`px-2 py-0.5 text-xs font-semibold rounded-full text-white ${ticketStatusColors[incident.ticketStatus]}`}>
                {incident.ticketStatus}
            </span>
        </div>
    </div>
);

const PlaybookLog: React.FC<{ state: PlaybookState }> = ({ state }) => (
    <div className="mt-4 p-3 bg-brand-primary rounded-md animate-fade-in border border-brand-secondary">
        <h4 className="font-bold text-sm mb-2 text-brand-accent">Automated Playbook Execution</h4>
        <ul className="space-y-1 text-xs">
            {state.log.map((entry, index) => (
                <li key={index} className="flex items-center gap-2">
                    {entry.status === 'running' && <SpinnerIcon className="w-3 h-3 text-yellow-400 animate-spin" />}
                    {entry.status === 'success' && <CheckmarkIcon className="w-3 h-3 text-status-green" />}
                    {entry.status === 'failure' && <XIcon className="w-3 h-3 text-status-red" />}
                    <span className="text-gray-300">{entry.text}</span>
                </li>
            ))}
        </ul>
        {state.isFinished && (
            <p className={`mt-2 text-sm font-bold ${state.wasSuccessful ? 'text-status-green' : 'text-status-red'}`}>
                {state.wasSuccessful ? 'Self-healing action completed successfully.' : 'Automation encountered an error. Human intervention required.'}
            </p>
        )}
    </div>
);

const IncidentActions: React.FC<{ onRaiseTicket: () => void, onEscalate: (team: 'Data' | 'Application') => void }> = ({ onRaiseTicket, onEscalate }) => (
    <div className="mt-6 pt-4 border-t border-brand-primary">
        <h3 className="font-bold text-md mb-3 text-brand-accent">Resolution Actions</h3>
        <div className="flex flex-wrap gap-3">
            <button onClick={onRaiseTicket} className="flex-1 min-w-[150px] inline-flex items-center justify-center gap-2 bg-blue-600 text-white text-xs font-bold px-4 py-2.5 rounded-md hover:bg-blue-700 transition-colors uppercase tracking-wide">
                <ExternalLinkIcon className="w-4 h-4" />
                Raise Adobe Platinum Ticket
            </button>
            <button onClick={() => onEscalate('Data')} className="flex-1 min-w-[150px] inline-flex items-center justify-center gap-2 bg-gray-600 text-white text-xs font-bold px-4 py-2.5 rounded-md hover:bg-gray-700 transition-colors uppercase tracking-wide">
                <ShareIcon className="w-4 h-4" />
                Escalate SRE
            </button>
        </div>
    </div>
);


export const AiAssistant: React.FC<AiAssistantProps> = ({ incident, analysis, isLoading, playbookState, onRunPlaybook, onRaiseTicket, onEscalate }) => {
  return (
    <DashboardCard title="AI Predictive Command Center" icon={<BrainCircuitIcon className="w-6 h-6 text-brand-accent" />} className="lg:col-span-2 min-h-[450px]">
      {!incident ? (
        <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
            <BrainCircuitIcon className="w-16 h-16 text-brand-primary opacity-50" />
            <p className="text-gray-500 max-w-xs">Select an incident to trigger deep-dive AI predictive analysis.</p>
        </div>
      ) : (
        <div>
            <TicketDetails incident={incident} />
            {isLoading ? (
                <LoadingSkeleton />
            ) : analysis ? (
                <div className="animate-fade-in">
                    <AnalysisDisplay analysis={analysis} onRunPlaybook={onRunPlaybook} isPlaybookRunning={playbookState.isRunning} />
                    {incident.workflow && incident.workflow.length > 0 && (
                        <>
                            <hr className="my-6 border-brand-primary" />
                            <WorkflowVisualization workflow={incident.workflow} />
                        </>
                    )}
                     <IncidentActions onRaiseTicket={onRaiseTicket} onEscalate={onEscalate} />
                </div>
            ) : (
                <div className="flex items-center justify-center h-full mt-10">
                    <p className="text-red-400">Failed to retrieve AI analysis. Please try again.</p>
                </div>
            )}
            {(playbookState.isRunning || playbookState.isFinished) && <PlaybookLog state={playbookState} />}
        </div>
      )}
    </DashboardCard>
  );
};
