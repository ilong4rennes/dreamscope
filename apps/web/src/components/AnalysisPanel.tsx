import { useState, useEffect, useCallback } from 'react';
import { analyzeDream, getJob, getJobResult, type JobStatus, type AnalysisResult, ApiError } from '../lib/api';
import { LoadingSpinner } from './LoadingSpinner';
import { useAuthStore } from '../stores/authStore';
import { useNavigate } from 'react-router-dom';

interface AnalysisPanelProps {
  dreamId: string;
}

type AnalysisState = 'IDLE' | 'QUEUED' | 'RUNNING' | 'SUCCEEDED' | 'FAILED';

export function AnalysisPanel({ dreamId }: AnalysisPanelProps) {
  const [state, setState] = useState<AnalysisState>('IDLE');
  const [jobId, setJobId] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { logout } = useAuthStore();
  const navigate = useNavigate();

  const handleApiError = useCallback((err: unknown) => {
    if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
      logout();
      navigate('/login');
    } else if (err instanceof Error) {
      setError(err.message);
    } else {
      setError('An unexpected error occurred');
    }
  }, [logout, navigate]);

  const pollJob = useCallback(async (id: string) => {
    try {
      const job: JobStatus = await getJob(id);
      setState(job.status);

      if (job.status === 'SUCCEEDED') {
        const analysisResult = await getJobResult(id);
        setResult(analysisResult);
      } else if (job.status === 'FAILED') {
        setError(job.errorMessage || 'Analysis failed');
      }
    } catch (err) {
      handleApiError(err);
    }
  }, [handleApiError]);

  useEffect(() => {
    if (!jobId || state === 'SUCCEEDED' || state === 'FAILED') return;

    const interval = setInterval(() => {
      pollJob(jobId);
    }, 1500);

    return () => clearInterval(interval);
  }, [jobId, state, pollJob]);

  const handleAnalyze = async () => {
    setIsLoading(true);
    setError(null);
    setState('QUEUED');

    try {
      const response = await analyzeDream(dreamId);
      setJobId(response.jobId);
      pollJob(response.jobId);
    } catch (err) {
      setState('IDLE');
      handleApiError(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRetry = () => {
    setResult(null);
    setError(null);
    setJobId(null);
    handleAnalyze();
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-white flex items-center gap-2">
          <svg className="w-6 h-6 text-dream-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
          AI Analysis
        </h2>
        {state === 'IDLE' && (
          <button
            onClick={handleAnalyze}
            disabled={isLoading}
            className="btn-primary flex items-center gap-2"
          >
            {isLoading ? (
              <LoadingSpinner size="sm" />
            ) : (
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            )}
            Analyze Dream
          </button>
        )}
      </div>

      {/* Status Display */}
      {(state === 'QUEUED' || state === 'RUNNING') && (
        <div className="flex flex-col items-center justify-center py-12">
          <div className="relative">
            <div className="w-20 h-20 rounded-full bg-dream-500/20 flex items-center justify-center">
              <LoadingSpinner size="lg" />
            </div>
            <div className="absolute inset-0 w-20 h-20 rounded-full bg-dream-500/10 animate-ping" />
          </div>
          <p className="mt-6 text-white/80 font-medium">
            {state === 'QUEUED' ? 'Waiting in queue...' : 'Analyzing your dream...'}
          </p>
          <p className="mt-2 text-white/40 text-sm">This may take a moment</p>
        </div>
      )}

      {/* Error State */}
      {state === 'FAILED' && error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div className="flex-1">
              <p className="text-red-300 font-medium">Analysis Failed</p>
              <p className="mt-1 text-red-200/70 text-sm">{error}</p>
              <button
                onClick={handleRetry}
                className="mt-3 text-sm text-red-300 hover:text-red-200 font-medium"
              >
                Try Again →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Result */}
      {state === 'SUCCEEDED' && result && (
        <div className="space-y-6">
          {/* Summary */}
          <div>
            <h3 className="text-sm font-medium text-dream-300 uppercase tracking-wider mb-3">Summary</h3>
            <p className="text-white/80 leading-relaxed">{result.summary}</p>
          </div>

          {/* Emotions */}
          {result.emotions.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-dream-300 uppercase tracking-wider mb-3">Emotions Detected</h3>
              <div className="flex flex-wrap gap-2">
                {result.emotions.map((emotion) => (
                  <div
                    key={emotion.label}
                    className="bg-gradient-to-r from-dream-500/20 to-dream-600/20 border border-dream-500/30 rounded-xl px-4 py-2"
                  >
                    <span className="text-white font-medium capitalize">{emotion.label}</span>
                    <div className="mt-1 h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-dream-400 to-dream-500 rounded-full"
                        style={{ width: `${emotion.score * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Psychological Insights */}
          {result.psychologicalInsights.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-dream-300 uppercase tracking-wider mb-3">Insights</h3>
              <ul className="space-y-2">
                {result.psychologicalInsights.map((insight, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-dream-500/20 flex items-center justify-center text-xs text-dream-300">
                      {i + 1}
                    </span>
                    <span className="text-white/70">{insight}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Recommendations */}
          {result.recommendations.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-dream-300 uppercase tracking-wider mb-3">Recommendations</h3>
              <ul className="space-y-2">
                {result.recommendations.map((rec, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="text-white/70">{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Follow-up Questions */}
          {result.followUpQuestions.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-dream-300 uppercase tracking-wider mb-3">Questions to Reflect On</h3>
              <ul className="space-y-2">
                {result.followUpQuestions.map((question, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="text-white/70">{question}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Re-analyze button */}
          <div className="pt-4 border-t border-white/10">
            <button
              onClick={handleRetry}
              className="btn-secondary text-sm"
            >
              Run New Analysis
            </button>
          </div>
        </div>
      )}

      {/* Idle State */}
      {state === 'IDLE' && !isLoading && (
        <div className="text-center py-8">
          <div className="w-16 h-16 mx-auto rounded-full bg-dream-500/10 flex items-center justify-center mb-4">
            <svg className="w-8 h-8 text-dream-400/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>
          <p className="text-white/40">Click "Analyze Dream" to get AI-powered insights</p>
        </div>
      )}
    </div>
  );
}
