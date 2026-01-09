import { Incident, AdobeService, Anomaly, IncidentSeverity, IncidentType, IncidentSource, AdobeSolution, TeamRole, ServiceStatusValue, TicketStatus, Pipeline, PipelineStatus, AjoJourney, ConnectorJob, JobStatus, Audience, SupportTask, TaskStatus, TaskCategory, HeadlessApiMetric } from '../types';

const solutions = Object.values(AdobeSolution);
const severities = Object.values(IncidentSeverity);
const sources = [IncidentSource.JIRA, IncidentSource.ServiceNow, IncidentSource.AdobeIO];
const teams = Object.values(TeamRole);
const serviceStatuses = Object.values(ServiceStatusValue);
const ticketStatuses = Object.values(TicketStatus);

const getRandom = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

const generateIncident = (id: number): Incident => {
  const type = Math.random() > 0.6 ? IncidentType.User : IncidentType.System;
  const isCritical = Math.random() > 0.8;
  const isMajor = Math.random() > 0.5;
  const severity = isCritical ? IncidentSeverity.Critical : (isMajor ? IncidentSeverity.Major : IncidentSeverity.Minor);
  
  const solution = getRandom(solutions.filter(s => s !== AdobeSolution.Workfront));
  const source = getRandom(sources);

  const titleTemplates: Record<string, string[]> = {
    [AdobeSolution.AEM]: [
        "AEM Content delivery slow via CDN",
        "Dispatcher showing 503 errors on Publish nodes",
        "Assets ingestion stuck in 'Processing' queue",
        "Replication agent 'publish2' blocked - Queue overflow",
        "Excessive growth of segmentstore/tar files on Author",
        "OSGi bundle conflict after 2024.7 release",
        "Workflow instance backlog exceeding 50,000",
        "AEM Query Performance Degradation - Missing Oak Indexes"
    ],
    [AdobeSolution.AEM_Headless]: [
        "GraphQL Query timeout on /execute.json/homepage",
        "Content Fragment stale results in Mobile App delivery",
        "High Error Rate (429) on Persisted GraphQL Queries",
        "Headless Content Sync Lag between Author and Preview",
        "GraphQL introspection failed for Dev Sandbox",
        "Missing Content Fragment Model mapping in production environment"
    ],
    [AdobeSolution.AEP]: ["Data ingestion pipeline delayed", "Profile enrichment job failed", "Segmentation query timeout"],
    [AdobeSolution.AJO]: ["Journey execution stalled for campaign", "Email delivery rate dropped", "Push notification API error"],
    [AdobeSolution.RTCDP]: ["Audience export to destination failing", "Real-time profile lookup latency high", "Edge data collection intermittent"],
    [AdobeSolution.DataPipelines]: ["ETL job failure for CRM data", "Hourly data sync lagging", "API connector auth token expired"],
    [AdobeSolution.AdminConsole]: ["User provisioning failed for new hires", "Product profile sync error", "SSO configuration issue"],
    [AdobeSolution.APIs]: ["API Gateway returning 5xx errors", "Authentication service token exchange failing", "High latency on Profile API"],
    [AdobeSolution.Connectors]: ["Marketo connector sync failures", "Salesforce connector reporting auth errors", "S3 connector unable to read bucket"],
    [AdobeSolution.DataCollection]: ["Web SDK not receiving events from site", "Mobile SDK event forwarding stalled", "Analytics data showing discrepancies"],
  };

  const title = `${getRandom(titleTemplates[solution] || ["Generic Issue"])}`;

  return {
    id: `INC-${1000 + id}`,
    title: title,
    type,
    severity,
    source,
    solution: solution,
    team: type === IncidentType.User ? getRandom(teams) : undefined,
    description: `Automated diagnostics detected a critical state in ${solution}. ${title}. System logs indicate patterns matching previous outages. High risk of complete service disruption if not addressed within 30 minutes.`,
    timestamp: new Date(Date.now() - Math.random() * 1000 * 60 * 60 * 3).toISOString(),
    ticketStatus: getRandom(ticketStatuses.filter(s => s !== TicketStatus.Closed)),
    ticketUrl: source === IncidentSource.JIRA ? `https://jira.example.com/browse/SUP-${1000+id}` : `https://servicenow.example.com/task/INC${2000+id}`,
    playbookRun: false,
  };
};

export const generateMockIncidents = (count: number): Incident[] => {
  return Array.from({ length: count }, (_, i) => generateIncident(i));
};

export const generateMockServices = (): AdobeService[] => {
    return solutions.map((solution, i) => {
        const randomStatus = Math.random();
        let status: ServiceStatusValue;
        if (randomStatus > 0.95) status = ServiceStatusValue.Outage;
        else if (randomStatus > 0.85) status = ServiceStatusValue.Degraded;
        else status = ServiceStatusValue.Operational;

        return {
            id: `SRV-${i}`,
            name: solution,
            status,
            metrics: {
                uptime: status === ServiceStatusValue.Outage ? parseFloat((98.0 + Math.random()).toFixed(2)) : parseFloat((99.9 + Math.random() * 0.1).toFixed(2)),
                latency: status === ServiceStatusValue.Degraded ? Math.floor(150 + Math.random() * 100) : Math.floor(40 + Math.random() * 50)
            }
        }
    });
};

export const generateMockHeadlessMetrics = (): HeadlessApiMetric[] => [
    { id: 'h1', endpoint: '/graphql/execute.json/products', status: ServiceStatusValue.Operational, avgLatency: 42, errorRate: 0.01, cacheHitRatio: 0.98 },
    { id: 'h2', endpoint: '/graphql/execute.json/homepage', status: ServiceStatusValue.Degraded, avgLatency: 850, errorRate: 0.05, cacheHitRatio: 0.45 },
    { id: 'h3', endpoint: '/graphql/execute.json/blog-posts', status: ServiceStatusValue.Operational, avgLatency: 120, errorRate: 0.00, cacheHitRatio: 0.88 },
];

const anomalyTemplates = [
  { solution: AdobeSolution.AEP, text: "Unusual spike in profile lookup latency" },
  { solution: AdobeSolution.AEM, text: "Tar storage growth rate 4x normal on Author instance" },
  { solution: AdobeSolution.AEM_Headless, text: "Cache Hit Ratio for /graphql dropped to 12%" },
  { solution: AdobeSolution.AEM_Headless, text: "GraphQL Persisted Query latency exceeded 2s threshold" },
  { solution: AdobeSolution.DataPipelines, text: "Data ingestion volume dropped by 50% unexpectedly" },
  { solution: AdobeSolution.RTCDP, text: "Sudden increase in 5xx errors from Edge Collection API" },
];

export const generateMockAnomaly = (): Anomaly => {
    const template = getRandom(anomalyTemplates);
    return {
        id: `ANOM-${Date.now()}-${Math.random()}`,
        description: template.text,
        solution: template.solution,
        timestamp: new Date().toISOString(),
    }
};

const timeAgo = (minutes: number) => new Date(Date.now() - minutes * 60000).toISOString();

export const generateMockPipelines = (): Pipeline[] => [
    { id: 'p1', name: 'Main Production Pipeline', release: '2024.07.12a', status: PipelineStatus.Running, triggered: timeAgo(15) },
    { id: 'p2', name: 'Hotfix-_Auth-Service', release: '2024.07.11c', status: PipelineStatus.Success, triggered: timeAgo(180) },
    { id: 'p3', name: 'Content-Staging-Sync', release: 'N/A', status: PipelineStatus.Success, triggered: timeAgo(65) },
];

export const generateMockAjoJourneys = (): AjoJourney[] => [
    { id: 'j1', name: 'Onboarding Welcome Series', activeProfiles: 120500, engagementRate: 45.2 },
    { id: 'j2', name: 'Post-Purchase Follow-up', activeProfiles: 78230, engagementRate: 22.8 },
];

export const generateMockConnectorJobs = (): ConnectorJob[] => [
    { id: 'c1', name: 'AEM-Assets-to-Workfront-Sync', status: JobStatus.Completed, lastRun: timeAgo(62) },
    { id: 'c2', name: 'Workfront-Project-Status-to-AEM', status: JobStatus.Running, lastRun: timeAgo(1440) },
];

const audienceNames = [
    "High-Value Customers (Last 90d)", "Recent Website Visitors (Last 7d)", "Abandoned Cart (US)", "Newsletter Subscribers - Active"
];

export const generateMockAudiences = (count: number): Audience[] => {
    const audiences: Audience[] = [];
    const usedNames = new Set<string>();
    
    while(audiences.length < count && usedNames.size < audienceNames.length) {
        const name = getRandom(audienceNames);
        if(!usedNames.has(name)) {
             audiences.push({
                id: `AUD-${100 + audiences.length}`,
                name: name,
                estimatedSize: Math.floor(10000 + Math.random() * 500000),
                createdAt: new Date(Date.now() - Math.random() * 1000 * 60 * 60 * 24 * 5).toISOString(),
            });
            usedNames.add(name);
        }
    }
    return audiences.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

const timeFromNow = (days: number) => new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

export const generateMockTasks = (): SupportTask[] => [
    { id: 't1', title: 'Onboard new data set from CRM', status: TaskStatus.InProgress, category: TaskCategory.Data, assignee: 'Data Team', dueDate: timeFromNow(2) },
    { id: 't2', title: 'Optimize GraphQL Query for Mobile App', status: TaskStatus.ToDo, category: TaskCategory.Infra, assignee: 'AEM Developer', dueDate: timeFromNow(3) },
    { id: 't3', title: 'Weekly system health check report', status: TaskStatus.Done, category: TaskCategory.Admin, assignee: 'SRE Team', dueDate: timeFromNow(-2) },
].sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
