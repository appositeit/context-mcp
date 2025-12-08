/**
 * Learning Engine Service
 * Handles suggestions and voting for guidance improvements
 */

import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { Suggestion, Vote, ContextMCPError, ErrorCode } from '../types';
import { getLogger } from '../utils/logger';

interface SuggestionsData {
  suggestions: Suggestion[];
}

interface VotesData {
  votes: Vote[];
}

export class LearningEngine {
  private suggestionsFile: string;
  private votesFile: string;

  constructor(basePath: string) {
    this.suggestionsFile = path.join(basePath, 'learning', 'suggestions.json');
    this.votesFile = path.join(basePath, 'learning', 'votes.json');

    // Ensure learning directory exists
    const learningDir = path.dirname(this.suggestionsFile);
    if (!fs.existsSync(learningDir)) {
      fs.mkdirSync(learningDir, { recursive: true });
    }

    // Initialize files if they don't exist
    this.initializeFiles();

    getLogger().info('LearningEngine initialized', { basePath });
  }

  /**
   * Record a suggestion
   */
  public recordSuggestion(suggestion: Omit<Suggestion, 'id' | 'created_at' | 'status'>): string {
    try {
      const fullSuggestion: Suggestion = {
        id: uuidv4(),
        ...suggestion,
        status: 'pending',
        created_at: new Date().toISOString(),
      };

      const data = this.loadSuggestions();
      data.suggestions.push(fullSuggestion);
      this.saveSuggestions(data);

      getLogger().info('Suggestion recorded', {
        id: fullSuggestion.id,
        context_id: suggestion.context_id,
      });

      return fullSuggestion.id;
    } catch (error) {
      throw new ContextMCPError(
        ErrorCode.SUGGESTION_VALIDATION_FAILED,
        'Failed to record suggestion',
        { error, suggestion }
      );
    }
  }

  /**
   * Record a vote with fuzzy matching
   */
  public recordVote(vote: Omit<Vote, 'id' | 'timestamp' | 'matched_items'>): string[] {
    try {
      // Fuzzy match guidance items
      const matchedItems = this.fuzzyMatch(vote.description, vote.section);

      const fullVote: Vote = {
        id: uuidv4(),
        ...vote,
        matched_items: matchedItems,
        timestamp: new Date().toISOString(),
      };

      const data = this.loadVotes();
      data.votes.push(fullVote);
      this.saveVotes(data);

      getLogger().info('Vote recorded', {
        id: fullVote.id,
        context_id: vote.context_id,
        matched: matchedItems.length,
      });

      return matchedItems;
    } catch (error) {
      throw new ContextMCPError(ErrorCode.VOTE_RECORDING_FAILED, 'Failed to record vote', {
        error,
        vote,
      });
    }
  }

  /**
   * Get all suggestions
   */
  public getSuggestions(status?: Suggestion['status']): Suggestion[] {
    const data = this.loadSuggestions();

    if (status) {
      return data.suggestions.filter((s) => s.status === status);
    }

    return data.suggestions;
  }

  /**
   * Get all votes
   */
  public getVotes(contextId?: string): Vote[] {
    const data = this.loadVotes();

    if (contextId) {
      return data.votes.filter((v) => v.context_id === contextId);
    }

    return data.votes;
  }

  /**
   * Update suggestion status
   */
  public updateSuggestionStatus(
    suggestionId: string,
    status: Suggestion['status']
  ): boolean {
    const data = this.loadSuggestions();
    const suggestion = data.suggestions.find((s) => s.id === suggestionId);

    if (!suggestion) {
      return false;
    }

    suggestion.status = status;
    this.saveSuggestions(data);

    getLogger().info('Suggestion status updated', { suggestionId, status });
    return true;
  }

  /**
   * Fuzzy match description to guidance items
   * Returns item IDs that match the description
   */
  private fuzzyMatch(description: string, section: string): string[] {
    // Simplified fuzzy matching - in production, use more sophisticated algorithm
    const normalized = description.toLowerCase().trim();

    // For now, return a placeholder match ID based on description
    // In real implementation, this would search actual guidance content
    const matchId = `${section}_${normalized.replace(/\s+/g, '_')}`;

    return [matchId];
  }

  /**
   * Initialize JSON files if they don't exist
   */
  private initializeFiles(): void {
    if (!fs.existsSync(this.suggestionsFile)) {
      this.saveSuggestions({ suggestions: [] });
      getLogger().debug('Initialized suggestions file', { file: this.suggestionsFile });
    }

    if (!fs.existsSync(this.votesFile)) {
      this.saveVotes({ votes: [] });
      getLogger().debug('Initialized votes file', { file: this.votesFile });
    }
  }

  /**
   * Load suggestions from file
   */
  private loadSuggestions(): SuggestionsData {
    try {
      const content = fs.readFileSync(this.suggestionsFile, 'utf8');
      return JSON.parse(content);
    } catch (error) {
      getLogger().error('Failed to load suggestions', error);
      return { suggestions: [] };
    }
  }

  /**
   * Save suggestions to file
   */
  private saveSuggestions(data: SuggestionsData): void {
    fs.writeFileSync(this.suggestionsFile, JSON.stringify(data, null, 2), 'utf8');
  }

  /**
   * Load votes from file
   */
  private loadVotes(): VotesData {
    try {
      const content = fs.readFileSync(this.votesFile, 'utf8');
      return JSON.parse(content);
    } catch (error) {
      getLogger().error('Failed to load votes', error);
      return { votes: [] };
    }
  }

  /**
   * Save votes to file
   */
  private saveVotes(data: VotesData): void {
    fs.writeFileSync(this.votesFile, JSON.stringify(data, null, 2), 'utf8');
  }
}
