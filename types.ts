export enum IncidentSeverity {
  Critical = 'Critical',
  Major = 'Major',
  Minor = 'Minor',
}

export enum IncidentType {
  System = 'System',
  User = 'User',
}

export enum IncidentSource {
  ServiceNow = 'ServiceNow',
  JIRA = 'JIRA',
  AdobeIO = 'Adobe I/O',
  AnomalyDetection = 'AI Anomaly Detection',
}

export enum AdobeSolution {
  AEM = 'AEM as a Cloud Service',
  AEM_Headless = 'AEM Headless APIs',
  AdminConsole = 'Adobe Admin Console',
  AJO = 'AJO',
  CJA = 'CJA',
  AEP = 'AEP',
  RTCDP = 'RT-CDP',
  APIs = 'Related APIs',
  DataPipelines = 'Data Pipelines',
  Connectors = 'Connectors',
  DataCollection = 'Adobe Data Collection',
  Workfront = 'Workfront',
}

export enum TeamRole {
  Marketing = 'Marketing Team',
  Development = 'Development Team',
  IT = 'IT Team',
}

export enum ServiceStatusValue {
    Operational = 'Operational',
    Degraded = 'Degraded',
    Outage = 'Outage',
}

export enum TicketStatus {
    Open = 'Open',
    InProgress = 'In Progress',
    Resolved = 'Resolved',
    Closed = 'Closed',
}

export enum WorkflowStepType {
    Human = 'Human',
    Auto = 'Auto',
    Robot = 'Robot',
    AI = 'AI',
}

export enum WorkflowStepStatus {
    Completed = 'Completed',
    InProgress = 'In Progress',
    Pending = 'Pending',
}

export enum PipelineStatus {
    Running = 'Running',
    Success = 'Success',
    Failed = 'Failed',
}

export enum JobStatus {
    Running = 'Running',
    Completed = 'Completed',
    Error = 'Error',
}

export enum TaskStatus {
    Done = 'Done',
    InProgress = 'In Progress',
    ToDo = 'To Do',
}

export enum TaskCategory {
    Data = 'Data',
    Audience = 'Audience',
    Admin = 'Admin',
    Infra = 'Infra',
    Training = 'Training',
    General = 'General',
}

export interface SupportTask {
    id: string;
    title: string;
    status: TaskStatus;
    category: TaskCategory;
    assignee: string;
    dueDate: string;
}

export interface WorkflowStep {
    id: string;
    title: string;
    type: WorkflowStepType;
    status: WorkflowStepStatus;
    timestamp: string;
    durationMinutes: number;
}


export interface Incident {
  id: string;
  title: string;
  type: IncidentType;
  severity: IncidentSeverity;
  source: IncidentSource;
  solution: AdobeSolution;
  team?: TeamRole;
  description: string;
  timestamp: string;
  ticketStatus: TicketStatus;
  ticketUrl: string;
  playbookRun?: boolean;
  workflow?: WorkflowStep[];
}

export interface AdobeService {
    id: string;
    name: AdobeSolution;
    status: ServiceStatusValue;
    metrics: {
        uptime: number;
        latency: number;
    }
}

export interface HeadlessApiMetric {
    id: string;
    endpoint: string;
    status: ServiceStatusValue;
    avgLatency: number;
    errorRate: number;
    cacheHitRatio: number;
}

export interface SelfHealStep {
    text: string;
    automatable: boolean;
    playbookId?: 'USER_PROVISIONING_FIX' | 'RUN_API_HEALTH_CHECK' | 'CACHE_FLUSH_CDN' | 'AEM_CM_PIPELINE_PATCH' | 'AEM_ENV_VAR_UPDATE' | 'AEM_REPLICATION_FLUSH' | 'AEM_GRAPHQL_INDEX_REBUILD' | 'AEM_PURGE_HEADLESS_CACHE';
    playbookParams?: {
        collection?: string; // e.g., 'Profile API', 'Authentication'
        [key: string]: any;
    };
}

export interface AiAnalysis {
    summary: string;
    rootCauseAnalysis: string;
    predictiveInsight: string;
    confidenceScore: number;
    selfHealPlan: SelfHealStep[];
}

export interface Anomaly {
    id: string;
    description: string;
    solution: AdobeSolution;
    timestamp: string;
}

export interface Pipeline {
    id: string;
    name: string;
    release: string;
    status: PipelineStatus;
    triggered: string;
}

export interface AjoJourney {
    id: string;
    name: string;
    activeProfiles: number;
    engagementRate: number;
}

export interface ConnectorJob {
    id: string;
    name: string;
    status: JobStatus;
    lastRun: string;
}

export interface Audience {
    id: string;
    name: string;
    estimatedSize: number;
    createdAt: string;
}
