import { GoogleGenAI, Type } from "@google/genai";
import { Incident, AiAnalysis, Anomaly, IncidentSeverity, IncidentType, IncidentSource, TicketStatus } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

export const getIncidentAnalysis = async (incident: Incident): Promise<AiAnalysis | null> => {
  const model = "gemini-3-pro-preview";

  const playbookExamples = `
    - For API Gateway 5xx errors or high latency on a specific API, use "RUN_API_HEALTH_CHECK".
    - For user access issues in Adobe Admin Console, use "USER_PROVISIONING_FIX".
    - For AEM content/stale cache issues, use "CACHE_FLUSH_CDN".
    - For AEM as a Cloud Service (AEMaaCS), direct OSGi bundle restarts are not possible. 
      Use "AEM_CM_PIPELINE_PATCH" to trigger an incremental configuration deployment via Cloud Manager.
      Use "AEM_ENV_VAR_UPDATE" if the fix involves environment variable changes.
    - For AEM Headless (GraphQL) performance issues, use "AEM_GRAPHQL_INDEX_REBUILD" if queries are slow without a cache hit.
    - For stale Headless content, use "AEM_PURGE_HEADLESS_CACHE" to invalidate GraphQL persisted query cache.
    - For AEM replication blocks/queues, use "AEM_REPLICATION_FLUSH" to purge CloudFront/Dispatcher cache.
  `;

  const prompt = `
    You are an AI SRE Agent for the Adobe Experience Cloud. Analyze this incident:
    - Title: ${incident.title}
    - Description: ${incident.description}
    - Affected Solution: ${incident.solution}
    - Severity: ${incident.severity}

    Provide a predictive analysis in JSON format:
    1. "summary": Concise problem summary.
    2. "rootCauseAnalysis": Probable root cause based on Adobe platform expertise.
    3. "predictiveInsight": A forward-looking statement on what will happen if not fixed (e.g., "Predicting total Author outage in 45 mins due to storage exhaustion").
    4. "confidenceScore": A number from 0 to 100 representing AI confidence in this diagnosis.
    5. "selfHealPlan": Array of steps. Each step:
       - "text": Description.
       - "automatable": Boolean.
       - "playbookId": If automatable, one of: 'USER_PROVISIONING_FIX', 'RUN_API_HEALTH_CHECK', 'CACHE_FLUSH_CDN', 'AEM_CM_PIPELINE_PATCH', 'AEM_ENV_VAR_UPDATE', 'AEM_REPLICATION_FLUSH', 'AEM_GRAPHQL_INDEX_REBUILD', 'AEM_PURGE_HEADLESS_CACHE'.
       - "playbookParams": Optional object. If "RUN_API_HEALTH_CHECK", include "collection" string.
    
    ${playbookExamples}
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            rootCauseAnalysis: { type: Type.STRING },
            predictiveInsight: { type: Type.STRING },
            confidenceScore: { type: Type.NUMBER },
            selfHealPlan: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                    text: { type: Type.STRING },
                    automatable: { type: Type.BOOLEAN },
                    playbookId: { type: Type.STRING, nullable: true },
                    playbookParams: {
                        type: Type.OBJECT,
                        properties: {
                            collection: { type: Type.STRING }
                        },
                        nullable: true
                    },
                },
                required: ["text", "automatable"],
              },
            },
          },
          required: ["summary", "rootCauseAnalysis", "predictiveInsight", "confidenceScore", "selfHealPlan"],
        },
      },
    });
    
    const jsonString = response.text.trim();
    const result = JSON.parse(jsonString);
    return result as AiAnalysis;
  } catch (error) {
    console.error("Error calling Gemini API for incident analysis:", error);
    return null;
  }
};


export const promoteAnomalyToIncident = async (anomaly: Anomaly): Promise<Partial<Incident> | null> => {
    const model = "gemini-3-flash-preview";
    const prompt = `
        Triage this Adobe anomaly into an incident:
        - Description: ${anomaly.description}
        - Solution: ${anomaly.solution}
        
        Generate JSON: title, severity (Critical, Major, Minor), description (expanded).
    `;
    
    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        title: { type: Type.STRING },
                        severity: { type: Type.STRING },
                        description: { type: Type.STRING },
                    },
                    required: ["title", "severity", "description"],
                },
            },
        });

        const jsonString = response.text.trim();
        const result = JSON.parse(jsonString) as { title: string; severity: string; description: string };
        
        return {
            ...result,
            severity: result.severity as IncidentSeverity,
            type: IncidentType.System,
            source: IncidentSource.AnomalyDetection,
            solution: anomaly.solution,
            timestamp: new Date().toISOString(),
            ticketStatus: TicketStatus.Open,
            ticketUrl: `#`,
        };
    } catch (error) {
        console.error("Error calling Gemini API for anomaly promotion:", error);
        return null;
    }
}
