/**
 * Transition Logger Service
 * Logs and tracks context transitions
 */

import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { Transition, ContextMCPError, ErrorCode } from '../types';
import { getLogger } from '../utils/logger';

interface TransitionsData {
  transitions: Transition[];
}

export class TransitionLogger {
  private transitionsFile: string;

  constructor(basePath: string) {
    this.transitionsFile = path.join(basePath, 'learning', 'transitions.json');

    // Ensure learning directory exists
    const learningDir = path.dirname(this.transitionsFile);
    if (!fs.existsSync(learningDir)) {
      fs.mkdirSync(learningDir, { recursive: true });
    }

    // Initialize file
    this.initializeFile();

    getLogger().info('TransitionLogger initialized', { basePath });
  }

  /**
   * Log a context transition
   */
  public logTransition(
    transition: Omit<Transition, 'id' | 'timestamp'>
  ): string {
    try {
      const fullTransition: Transition = {
        id: uuidv4(),
        ...transition,
        timestamp: new Date().toISOString(),
      };

      const data = this.loadTransitions();
      data.transitions.push(fullTransition);
      this.saveTransitions(data);

      getLogger().info('Transition logged', {
        id: fullTransition.id,
        from: transition.from_context,
        to: transition.to_context,
        project: transition.project,
      });

      return fullTransition.id;
    } catch (error) {
      throw new ContextMCPError(
        ErrorCode.TRANSITION_LOG_FAILED,
        'Failed to log transition',
        { error, transition }
      );
    }
  }

  /**
   * Get all transitions
   */
  public getTransitions(filters?: {
    contextId?: string;
    projectName?: string;
    limit?: number;
  }): Transition[] {
    let transitions = this.loadTransitions().transitions;

    // Filter by context (from or to)
    if (filters?.contextId) {
      transitions = transitions.filter(
        (t) =>
          t.from_context === filters.contextId ||
          t.to_context === filters.contextId
      );
    }

    // Filter by project
    if (filters?.projectName) {
      transitions = transitions.filter((t) => t.project === filters.projectName);
    }

    // Sort by timestamp (newest first)
    transitions.sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    // Limit results
    if (filters?.limit) {
      transitions = transitions.slice(0, filters.limit);
    }

    return transitions;
  }

  /**
   * Get last transition
   */
  public getLastTransition(): Transition | null {
    const transitions = this.getTransitions({ limit: 1 });
    return transitions.length > 0 ? transitions[0] : null;
  }

  /**
   * Initialize JSON file if it doesn't exist
   */
  private initializeFile(): void {
    if (!fs.existsSync(this.transitionsFile)) {
      this.saveTransitions({ transitions: [] });
      getLogger().debug('Initialized transitions file', {
        file: this.transitionsFile,
      });
    }
  }

  /**
   * Load transitions from file
   */
  private loadTransitions(): TransitionsData {
    try {
      const content = fs.readFileSync(this.transitionsFile, 'utf8');
      return JSON.parse(content);
    } catch (error) {
      getLogger().error('Failed to load transitions', error);
      return { transitions: [] };
    }
  }

  /**
   * Save transitions to file
   */
  private saveTransitions(data: TransitionsData): void {
    fs.writeFileSync(
      this.transitionsFile,
      JSON.stringify(data, null, 2),
      'utf8'
    );
  }
}
