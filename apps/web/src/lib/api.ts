const API_BASE = '/api/v1';

class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = localStorage.getItem('dreamscope_access_token');

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const message = errorData.message || `Request failed with status ${response.status}`;
    throw new ApiError(response.status, message);
  }

  return response.json();
}

// Auth
export interface AuthResponse {
  accessToken: string;
}

export async function signup(email: string, password: string): Promise<AuthResponse> {
  return apiFetch<AuthResponse>('/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function login(email: string, password: string): Promise<AuthResponse> {
  return apiFetch<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

// Dreams
export interface Dream {
  id: string;
  title: string;
  content: string;
  tags: string[] | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDreamPayload {
  title: string;
  content: string;
  tags?: string[];
}

export async function getDreams(): Promise<Dream[]> {
  return apiFetch<Dream[]>('/dreams');
}

export async function getDream(id: string): Promise<Dream> {
  return apiFetch<Dream>(`/dreams/${id}`);
}

export async function createDream(payload: CreateDreamPayload): Promise<Dream> {
  return apiFetch<Dream>('/dreams', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function deleteDream(id: string): Promise<void> {
  await apiFetch(`/dreams/${id}`, { method: 'DELETE' });
}

// Analysis
export interface AnalyzeResponse {
  jobId: string;
}

export interface JobStatus {
  jobId: string;
  status: 'QUEUED' | 'RUNNING' | 'SUCCEEDED' | 'FAILED';
  createdAt: string;
  startedAt: string | null;
  finishedAt: string | null;
  errorMessage: string | null;
}

export interface EmotionScore {
  label: string;
  score: number;
}

export interface AnalysisResult {
  id: string;
  jobId: string;
  dreamId: string;
  llmModel: string;
  summary: string;
  emotions: EmotionScore[];
  psychologicalInsights: string[];
  recommendations: string[];
  followUpQuestions: string[];
  imageMode: string;
  imagePrompt: string | null;
  imageUrl: string | null;
  createdAt: string;
}

export async function analyzeDream(dreamId: string): Promise<AnalyzeResponse> {
  return apiFetch<AnalyzeResponse>(`/dreams/${dreamId}/analyze`, {
    method: 'POST',
  });
}

export async function getJob(jobId: string): Promise<JobStatus> {
  return apiFetch<JobStatus>(`/analysis/jobs/${jobId}`);
}

export async function getJobResult(jobId: string): Promise<AnalysisResult> {
  return apiFetch<AnalysisResult>(`/analysis/jobs/${jobId}/result`);
}

export { ApiError };
