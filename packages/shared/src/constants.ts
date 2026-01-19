// Hash tags {dreamscope} ensure all keys hash to the same Redis Cluster slot
export const QUEUE_PAID = '{dreamscope}queue_paid';
export const QUEUE_FREE = '{dreamscope}queue_free';

export const CACHE_PREFIX_ANALYSIS_RESULT = '{dreamscope}analysis_result';
export const CACHE_TTL_ANALYSIS_RESULT = 600; // 10 minutes in seconds

export const JOB_NAME_ANALYZE_DREAM = 'analyze-dream';
