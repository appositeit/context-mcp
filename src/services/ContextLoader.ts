/**
 * Context Loader Service
 * Loads and parses context markdown files with YAML frontmatter
 */

import * as fs from 'fs';
import * as path from 'path';
import matter from 'gray-matter';
import { ParsedContext, ContextMetadata, ContextMCPError, ErrorCode } from '../types';
import { getLogger } from '../utils/logger';

export class ContextLoader {
  private cache: Map<string, ParsedContext> = new Map();
  private basePath: string;

  constructor(basePath: string) {
    this.basePath = basePath;
    getLogger().info('ContextLoader initialized', { basePath });
  }

  /**
   * Load a context by ID
   */
  public async loadContext(contextId: string, projectName?: string): Promise<ParsedContext> {
    const cacheKey = projectName ? `${projectName}/${contextId}` : contextId;

    // Check cache first
    if (this.cache.has(cacheKey)) {
      getLogger().debug('Context loaded from cache', { contextId, projectName });
      return this.cache.get(cacheKey)!;
    }

    // Build file path
    const filePath = this.getContextFilePath(contextId, projectName);

    // Load and parse
    const parsed = await this.loadAndParseFile(filePath, contextId);

    // Cache result
    this.cache.set(cacheKey, parsed);

    getLogger().info('Context loaded', { contextId, projectName, filePath });
    return parsed;
  }

  /**
   * Load all base context IDs (without parsing)
   */
  public async listContexts(): Promise<string[]> {
    const contextsDir = path.join(this.basePath, 'contexts');

    if (!fs.existsSync(contextsDir)) {
      getLogger().warn('Contexts directory does not exist', { contextsDir });
      return [];
    }

    const files = fs.readdirSync(contextsDir);
    const contextIds = files
      .filter((file) => file.endsWith('.md'))
      .map((file) => path.basename(file, '.md'));

    getLogger().debug('Listed contexts', { count: contextIds.length, contextIds });
    return contextIds;
  }

  /**
   * Check if a context exists
   */
  public contextExists(contextId: string, projectName?: string): boolean {
    const filePath = this.getContextFilePath(contextId, projectName);
    return fs.existsSync(filePath);
  }

  /**
   * Clear cache
   */
  public clearCache(): void {
    this.cache.clear();
    getLogger().debug('Context cache cleared');
  }

  /**
   * Get file path for a context
   */
  private getContextFilePath(contextId: string, projectName?: string): string {
    if (projectName) {
      return path.join(this.basePath, 'contexts', projectName, `${contextId}.md`);
    }
    return path.join(this.basePath, 'contexts', `${contextId}.md`);
  }

  /**
   * Load and parse a markdown file
   */
  private async loadAndParseFile(filePath: string, contextId: string): Promise<ParsedContext> {
    // Check file exists
    if (!fs.existsSync(filePath)) {
      throw new ContextMCPError(
        ErrorCode.CONTEXT_NOT_FOUND,
        `Context file not found: ${contextId}`,
        { filePath }
      );
    }

    try {
      // Read file
      const fileContent = fs.readFileSync(filePath, 'utf8');

      // Parse frontmatter
      const { data, content } = matter(fileContent);

      // Validate metadata
      if (!data.context) {
        throw new ContextMCPError(
          ErrorCode.GUIDANCE_PARSE_ERROR,
          `Missing 'context' field in frontmatter: ${contextId}`,
          { filePath }
        );
      }

      // Extract entry signals
      const entrySignals = this.extractSection(content, 'Entry Signals');

      // Extract common transitions
      const commonTransitions = this.extractSection(content, 'Common Transitions');

      return {
        metadata: data as ContextMetadata,
        content,
        entrySignals,
        commonTransitions,
      };
    } catch (error) {
      if (error instanceof ContextMCPError) {
        throw error;
      }

      throw new ContextMCPError(
        ErrorCode.GUIDANCE_PARSE_ERROR,
        `Failed to parse context file: ${contextId}`,
        { filePath, error }
      );
    }
  }

  /**
   * Extract a section from markdown content
   */
  private extractSection(content: string, sectionTitle: string): string[] {
    const lines = content.split('\n');
    const items: string[] = [];
    let inSection = false;

    for (const line of lines) {
      // Check for section header
      if (line.startsWith('## ') && line.includes(sectionTitle)) {
        inSection = true;
        continue;
      }

      // End of section (next ## header)
      if (inSection && line.startsWith('## ')) {
        break;
      }

      // Extract list items
      if (inSection && line.trim().startsWith('-')) {
        const item = line.trim().substring(1).trim();
        if (item) {
          items.push(item);
        }
      }
    }

    return items;
  }
}
