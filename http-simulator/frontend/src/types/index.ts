export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

export interface RequestHeaders {
  [key: string]: string;
}

export interface RequestData {
  method: HttpMethod;
  url: string;
  headers: RequestHeaders;
  body: string;
  rawMode?: boolean;
}

export interface ResponseData {
  status: number;
  statusText: string;
  headers: RequestHeaders;
  body: string;
  responseTime: number;
  size: number;
  timestamp: string;
}

export interface HistoryEntry {
  id: string;
  timestamp: string;
  request: RequestData;
  response: ResponseData | null;
  error: string | null;
}

export interface DemoScenario {
  id: string;
  name: string;
  shortLabel: string;
  expectedStatus: number;
  description: string;
  method: HttpMethod;
  url: string;
  headers: RequestHeaders;
  body: string;
  rawMode?: boolean;
}

export interface LearningTopic {
  id: string;
  title: string;
  summary: string;
  content: string;
  example?: string;
}

export type VisualizationPhase =
  | 'idle'
  | 'client-send'
  | 'request-travel'
  | 'server-process'
  | 'response-travel'
  | 'client-receive'
  | 'error';

export interface VisualizationStage {
  id: Exclude<VisualizationPhase, 'idle' | 'error'>;
  name: string;
  shortLabel: string;
  description: string;
  isActive: boolean;
  isCompleted: boolean;
}

export interface VisualizationSummary {
  phase: VisualizationPhase;
  method?: HttpMethod;
  url?: string;
  status?: number;
  statusText?: string;
  responseTime?: number;
  errorMessage?: string;
}

export interface InspectorData {
  request: {
    method: string;
    url: string;
    httpVersion: string;
    headers: RequestHeaders;
    body: string;
  };
  response: ResponseData | null;
  error?: string | null;
}
