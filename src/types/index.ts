/**
 * Type definitions for Context MCP Server
 */

/**
 * Context metadata from frontmatter
 */
export interface ContextMetadata {
  context: string;
  compose_with_base?: boolean;
  last_updated: string;
}

/**
 * Parsed context guidance
 */
export interface ParsedContext {
  metadata: ContextMetadata;
  content: string;
  entrySignals: string[];
  commonTransitions: string[];
}

/**
 * Context definition for the index resource
 */
export interface ContextDefinition {
  id: string;
  name: string;
  description: string;
  entry_signals: string[];
  common_transitions: string[];
}

/**
 * Guidance response structure
 */
export interface GuidanceResponse {
  context: {
    id: string;
    name: string;
    description: string;
  };
  content: string;
  sources: string[];
}

/**
 * Transition record
 */
export interface Transition {
  id: string;
  from_context: string | null;
  to_context: string;
  reasoning?: string;
  project: string | null;
  timestamp: string;
  discoveries?: string;
}

/**
 * Suggestion record
 */
export interface Suggestion {
  id: string;
  context_id: string;
  type: 'tool' | 'workflow' | 'gotcha' | 'canva_knowledge';
  content: {
    title: string;
    description: string;
    code_example?: string;
    when_to_use?: string;
  };
  reasoning: string;
  source?: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

/**
 * Vote record
 */
export interface Vote {
  id: string;
  context_id: string;
  section: 'tools' | 'workflows' | 'canva_knowledge' | 'gotchas';
  description: string;
  matched_items: string[];
  vote: 'up' | 'down';
  feedback?: string;
  usage_context?: {
    task_description: string;
    outcome: 'success' | 'failure' | 'partial';
  };
  timestamp: string;
}

/**
 * Configuration options
 */
export interface Config {
  basePath: string;
  logLevel: 'debug' | 'info' | 'warn' | 'error';
  cwd: string;
}

/**
 * Error codes
 */
export enum ErrorCode {
  CONTEXT_NOT_FOUND = 'CONTEXT_NOT_FOUND',
  INVALID_CONTEXT_ID = 'INVALID_CONTEXT_ID',
  GUIDANCE_PARSE_ERROR = 'GUIDANCE_PARSE_ERROR',
  SUGGESTION_VALIDATION_FAILED = 'SUGGESTION_VALIDATION_FAILED',
  VOTE_RECORDING_FAILED = 'VOTE_RECORDING_FAILED',
  TRANSITION_LOG_FAILED = 'TRANSITION_LOG_FAILED',
}

/**
 * Custom error class
 */
export class ContextMCPError extends Error {
  constructor(
    public code: ErrorCode,
    message: string,
    public details?: unknown
  ) {
    super(message);
    this.name = 'ContextMCPError';
  }
}
