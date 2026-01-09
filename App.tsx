import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Incident, AdobeService, AiAnalysis, IncidentSeverity, IncidentType, Anomaly, TicketStatus, WorkflowStep, WorkflowStepType, WorkflowStepStatus, SelfHealStep, Pipeline, AjoJourney, ConnectorJob, Audience, SupportTask, HeadlessApiMetric } from './types';
import { generateMockIncidents, generateMockServices, generateMockAnomaly, generateMockPipelines, generateMockAjoJourneys, generateMockConnectorJobs, generateMockAudiences, generateMockTasks, generateMockHeadlessMetrics } from './services/mockData';
import { getIncidentAnalysis, promoteAnomalyToIncident } from './services/geminiService';
import { IncidentList } from './components/IncidentList';
import { SystemStatus } from './components/SystemStatus';
import { AiAssistant, PlaybookState } from './components/AiAssistant';
import { AnomalyDetectionFeed } from './components/AnomalyDetectionFeed';
import { ReleaseOpsHub } from './components/ReleaseOpsHub';
import { TaskList } from './components/TaskList';
import { HeadlessApiMonitor } from './components/HeadlessApiMonitor';

const initialPlaybookState: PlaybookState = {
    isRunning: false,
    log: [],
    isFinished: false,
    wasSuccessful: null,
};

const generateWorkflow = (incidentTimestamp: string): WorkflowStep[] => {
    const steps: WorkflowStep[] = [];
    let currentTime = new Date(new Date(incidentTimestamp).getTime() + 2 * 60000);

    const stepTemplates = [
        { type: WorkflowStepType.AI, title: "AI Triage & Initial Diagnosis", duration: 2 },
        { type: WorkflowStepType.Auto, title: "Automated Health Check Playbook", duration: 5 },
        { type: WorkflowStepType.Human, title: "SRE Review of Automated Findings", duration: 15 },
        { type: WorkflowStepType.Robot, title: "RPA Bot Deploys Configuration Fix", duration: 8 },
        { type: WorkflowStepType.Human, title: "Final Verification & User Comms", duration: 10 },
    ];
    
    const workflowLength = 3 + Math.floor(Math.random() * 3);
    const chosenTemplates = stepTemplates.sort(() => 0.5 - Math.random()).slice(0, workflowLength);
    
    let inProgressSet = false;
    chosenTemplates.forEach((template, index) => {
        let status = WorkflowStepStatus.Completed;
        if (!inProgressSet && Math.random() > 0.3 && index > 0) {
            status = WorkflowStepStatus.InProgress;
            inProgressSet = true;
        } else if (inProgressSet) {
            status = WorkflowStepStatus.Pending;
        }

        currentTime = new Date(currentTime.getTime() + template.duration * 60000);
        steps.push({
            id: `WF-${currentTime.getTime()}-${index}`,
            title: template.title,
            type: template.type,
            status: status,
            timestamp: currentTime.toISOString(),
            durationMinutes: template.duration,
        });
    });

    if (steps.length > 0 && steps.every(s => s.status !== WorkflowStepStatus.Completed)) {
        steps[0].status = WorkflowStepStatus.Completed;
    }
    const inProgressIndex = steps.findIndex(s => s.status === WorkflowStepStatus.InProgress);
    if (inProgressIndex !== -1) {
        for(let i = 0; i < inProgressIndex; i++) {
             steps[i].status = WorkflowStepStatus.Completed;
        }
        for(let i = inProgressIndex + 1; i < steps.length; i++) {
            steps[i].status = WorkflowStepStatus.Pending;
        }
    }

    return steps;
};

const App: React.FC = () => {
  const [systemIncidents, setSystemIncidents] = useState<Incident[]>([]);
  const [userIncidents, setUserIncidents] = useState<Incident[]>([]);
  const [adobeServices, setAdobeServices] = useState<AdobeService[]>([]);
  const [headlessMetrics, setHeadlessMetrics] = useState<HeadlessApiMetric[]>([]);
  const [anomalies, setAnomalies] = useState<Anomaly[]>([]);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<AiAnalysis | null>(null);
  const [isLoadingAi, setIsLoadingAi] = useState<boolean>(false);
  const [playbookState, setPlaybookState] = useState<PlaybookState>(initialPlaybookState);
  const [pipelines, setPipelines] = useState<Pipeline[]>([]);
  const [ajoJourneys, setAjoJourneys] = useState<AjoJourney[]>([]);
  const [connectorJobs, setConnectorJobs] = useState<ConnectorJob[]>([]);
  const [audiences, setAudiences] = useState<Audience[]>([]);
  const [tasks, setTasks] = useState<SupportTask[]>([]);

  const anomalyIntervalRef = useRef<number | null>(null);
  
  useEffect(() => {
    const allIncidents = generateMockIncidents(25);
    const services = generateMockServices();

    const rawSystemIncidents = allIncidents
        .filter(inc => inc.type === IncidentType.System && (inc.severity === IncidentSeverity.Critical || inc.severity === IncidentSeverity.Major))
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    const systemIncidentsWithWorkflows = rawSystemIncidents.map((incident, index) => {
        if (index < 3) {
            return { ...incident, workflow: generateWorkflow(incident.timestamp) };
        }
        return incident;
    });

    setSystemIncidents(systemIncidentsWithWorkflows);
    setUserIncidents(
      allIncidents
        .filter(inc => inc.type === IncidentType.User)
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    );
    setAdobeServices(services);
    setHeadlessMetrics(generateMockHeadlessMetrics());
    setPipelines(generateMockPipelines());
    setAjoJourneys(generateMockAjoJourneys());
    setConnectorJobs(generateMockConnectorJobs());
    setAudiences(generateMockAudiences(5));
    setTasks(generateMockTasks());
  }, []);

  useEffect(() => {
    anomalyIntervalRef.current = window.setInterval(() => {
        setAnomalies(prev => [generateMockAnomaly(), ...prev.slice(0, 4)]);
    }, 10000);

    return () => {
        if (anomalyIntervalRef.current) clearInterval(anomalyIntervalRef.current);
    }
  }, []);

  const handleIncidentSelect = useCallback(async (incident: Incident) => {
    if (incident.id === selectedIncident?.id) return;

    setSelectedIncident(incident);
    setIsLoadingAi(true);
    setAiAnalysis(null);
    setPlaybookState(initialPlaybookState);

    const analysis = await getIncidentAnalysis(incident);
    setAiAnalysis(analysis);
    setIsLoadingAi(false);
  }, [selectedIncident]);
  
  const handlePromoteAnomaly = useCallback(async (anomaly: Anomaly) => {
    setAnomalies(prev => prev.filter(a => a.id !== anomaly.id));

    const incidentDetails = await promoteAnomalyToIncident(anomaly);
    if (incidentDetails) {
        const newIncident: Incident = {
            id: `INC-${Date.now()}`,
            playbookRun: false,
            ...incidentDetails as Omit<Incident, 'id' | 'playbookRun'>,
        };
        setSystemIncidents(prev => [newIncident, ...prev]);
        handleIncidentSelect(newIncident);
    }
  }, [handleIncidentSelect]);

  const handleRunPlaybook = useCallback(async (playbookId: NonNullable<SelfHealStep['playbookId']>, params?: SelfHealStep['playbookParams']) => {
    setPlaybookState({ isRunning: true, log: [], isFinished: false, wasSuccessful: null });
    
    let success = true;

    const logStep = (text: string, status: 'running' | 'success' | 'failure') => {
        setPlaybookState(prev => ({
            ...prev,
            log: [...prev.log, { text, status }]
        }));
    };

    const runTest = async (testName: string, duration: number, successRate: number = 0.95) => {
        if (!success) return;
        logStep(`${testName}...`, 'running');
        await new Promise(r => setTimeout(r, duration));
        const passed = Math.random() < successRate;
        setPlaybookState(prev => {
            const newLog = [...prev.log];
            newLog[newLog.length - 1] = { text: `${testName} - ${passed ? 'DONE' : 'FAILED'}`, status: passed ? 'success' : 'failure' };
            return { ...prev, log: newLog };
        });
        if (!passed) success = false;
    };

    switch (playbookId) {
        case 'AEM_GRAPHQL_INDEX_REBUILD':
            logStep('Connecting to AEM as a Cloud Service JCR...', 'success');
            await runTest('Check /oak:index for GraphQL Fragment traversal', 1200);
            await runTest('Invoke Oak Index Rebuild via Cloud Manager', 4000);
            await runTest('Verify Query Performance (ms)', 2000);
            break;
        case 'AEM_PURGE_HEADLESS_CACHE':
            logStep('Purging Headless Content API Cache...', 'success');
            await runTest('Connect to Fastly Cache Manager', 1500);
            await runTest('Invalidate Persisted GraphQL Keys', 2000);
            break;
        case 'AEM_CM_PIPELINE_PATCH':
            logStep('Authenticating with Adobe Cloud Manager API...', 'success');
            await runTest('Trigger Configuration Pipeline (Incremental)', 3000);
            await runTest('Smoke Test Post-Deployment', 1000);
            break;
        case 'AEM_ENV_VAR_UPDATE':
            logStep('Connecting to Cloud Manager Environment Config...', 'success');
            await runTest('Update OSGi Environment Variable', 1200);
            await runTest('Trigger AEMaaCS Environment Restart (Rolling)', 4000);
            break;
        case 'AEM_REPLICATION_FLUSH':
            logStep('Checking replication agents & CDNs...', 'success');
            await runTest('Flush Adobe Managed CDN (Fastly)', 2000);
            break;
        case 'RUN_API_HEALTH_CHECK':
            logStep(`Initiating API Health Check...`, 'success');
            await runTest('GET /health', 1500);
            break;
        case 'USER_PROVISIONING_FIX':
            logStep('Initiating Admin Console Fix...', 'success');
            await runTest('Re-sync product profile access', 2000);
            break;
        case 'CACHE_FLUSH_CDN':
            logStep('Initiating Edge Purge...', 'success');
            await runTest('Issue Cloud Manager Purge command', 2500);
            break;
    }

    setPlaybookState(prev => ({ ...prev, isRunning: false, isFinished: true, wasSuccessful: success }));

    if (success && selectedIncident) {
        const updateIncident = (inc: Incident) => 
            inc.id === selectedIncident.id ? { ...inc, playbookRun: true, ticketStatus: TicketStatus.Resolved } : inc;

        setSystemIncidents(prev => prev.map(updateIncident));
        setUserIncidents(prev => prev.map(updateIncident));
        setSelectedIncident(prev => prev ? updateIncident(prev) : null);
    }
  }, [selectedIncident]);
  
  return (
    <div className="min-h-screen bg-brand-bg text-brand-text font-sans p-4 sm:p-6 lg:p-8">
      <header className="mb-8 relative">
        <div className="absolute top-0 right-0 flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-status-green"></span>
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Global Ops: Operational</span>
        </div>
        <h1 className="text-3xl font-black text-center bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-white to-brand-accent italic uppercase tracking-tighter">
          Adobe Platform AI Command Center
        </h1>
        <p className="text-center text-gray-400 mt-1 font-medium tracking-wide">
            AEM Headless Content APIs & Cloud Service SRE
        </p>
      </header>

      <main className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-1 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-1 gap-6">
          <SystemStatus services={adobeServices} />
          <HeadlessApiMonitor metrics={headlessMetrics} />
        </div>
        <div className="xl:col-span-2 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <IncidentList
            title="Active Platform Outages"
            incidents={systemIncidents}
            onIncidentSelect={handleIncidentSelect}
            selectedIncidentId={selectedIncident?.id}
            className="lg:col-span-1 min-h-[450px]"
          />
          <AiAssistant 
            incident={selectedIncident}
            analysis={aiAnalysis}
            isLoading={isLoadingAi}
            playbookState={playbookState}
            onRunPlaybook={handleRunPlaybook}
            onRaiseTicket={() => alert('Ticket raised')}
            onEscalate={() => alert('Escalated')}
          />
        </div>
        <div className="xl:col-span-3 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mt-6">
           <AnomalyDetectionFeed anomalies={anomalies} onPromote={handlePromoteAnomaly} />
           <ReleaseOpsHub pipelines={pipelines} ajoJourneys={ajoJourneys} connectorJobs={connectorJobs} audiences={audiences} />
           <TaskList tasks={tasks} />
        </div>
      </main>
    </div>
  );
};

export default App;
