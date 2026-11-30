export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface RequestHeaders {
  [key: string]: string;
}

export interface KeyValueItem {
  id: string;
  key: string;
  value: string;
  enabled: boolean;
}

export type AuthType = 'none' | 'bearer' | 'basic' | 'apikey';

export interface AuthConfig {
  type: AuthType;
  bearerToken: string;
  username: string;
  password: string;
  apiKeyName: string;
  apiKeyValue: string;
  apiKeyIn: 'header' | 'query';
}

export type AssertionType =
  | 'status_equals'
  | 'response_time_lt'
  | 'json_valid'
  | 'json_has_key'
  | 'json_key_equals';

export interface AssertionRule {
  id: string;
  type: AssertionType;
  expected: string;
  propertyPath?: string;
  enabled: boolean;
}

export interface AssertionResult {
  ruleId: string;
  label: string;
  passed: boolean;
  message: string;
}

export interface RequestConfig {
  method: HttpMethod;
  url: string;
  params: KeyValueItem[];
  headers: KeyValueItem[];
  auth: AuthConfig;
  body: string;
}

export interface RequestTab {
  id: string;
  name: string;
  savedRequestId?: string;
  collectionId?: string;
  isDirty: boolean;
  config: RequestConfig;
  assertions: AssertionRule[];
  response: ResponseData | null;
  error: string | null;
  assertionResults: AssertionResult[];
}

export interface RequestData {
  method: HttpMethod;
  url: string;
  headers: RequestHeaders;
  body: string;
}

export interface ResponseData {
  status: number;
  statusText: string;
  headers: RequestHeaders;
  body: string;
  responseTime: number;
  size: number;
  timestamp: string;
  proxied?: boolean;
}

export interface HistoryEntry {
  id: string;
  timestamp: string;
  request: RequestData;
  config?: RequestConfig;
  response: ResponseData | null;
  error: string | null;
}

export interface Collection {
  id: string;
  name: string;
  createdAt: string;
}

export interface SavedRequest {
  id: string;
  name: string;
  collectionId: string;
  config: RequestConfig;
  assertions: AssertionRule[];
  updatedAt: string;
}

export interface AppSettings {
  useProxyForExternal: boolean;
  timeoutMs: number;
}

export interface LearningTopic {
  id: string;
  title: string;
  summary: string;
  content: string;
  example?: string;
}
