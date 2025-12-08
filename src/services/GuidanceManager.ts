/**
 * Guidance Manager Service
 * Manages guidance composition (base + project overlays)
 */

import { ContextLoader } from './ContextLoader';
import { GuidanceResponse, ContextMCPError, ErrorCode } from '../types';
import { getLogger } from '../utils/logger';

export class GuidanceManager {
  private contextLoader: ContextLoader;

  constructor(contextLoader: ContextLoader) {
    this.contextLoader = contextLoader;
    getLogger().info('GuidanceManager initialized');
  }

  /**
   * Get guidance for a context, with optional project overlay
   */
  public async getGuidance(
    contextId: string,
    projectName?: string
  ): Promise<GuidanceResponse> {
    getLogger().info('Getting guidance', { contextId, projectName });

    const sources: string[] = [];
    let finalContent = '';
    let contextName = contextId;
    let contextDescription = '';

    try {
      // Check if project-specific context exists
      if (projectName && this.contextLoader.contextExists(contextId, projectName)) {
        const projectContext = await this.contextLoader.loadContext(contextId, projectName);

        // Check composition flag
        if (projectContext.metadata.compose_with_base === false) {
          // Use only project-specific guidance
          finalContent = projectContext.content;
          sources.push(`contexts/${projectName}/${contextId}.md`);
          contextName = projectContext.metadata.context;
          contextDescription = this.extractDescription(projectContext.content);

          getLogger().debug('Using project-only guidance', { contextId, projectName });
        } else {
          // Compose base + project
          const baseContext = await this.contextLoader.loadContext(contextId);

          finalContent = this.composeGuidance(baseContext.content, projectContext.content);
          sources.push(`contexts/${contextId}.md`, `contexts/${projectName}/${contextId}.md`);
          contextName = baseContext.metadata.context;
          contextDescription = this.extractDescription(baseContext.content);

          getLogger().debug('Composed base + project guidance', { contextId, projectName });
        }
      } else {
        // Use only base guidance
        const baseContext = await this.contextLoader.loadContext(contextId);
        finalContent = baseContext.content;
        sources.push(`contexts/${contextId}.md`);
        contextName = baseContext.metadata.context;
        contextDescription = this.extractDescription(baseContext.content);

        getLogger().debug('Using base guidance only', { contextId });
      }

      return {
        context: {
          id: contextId,
          name: this.formatContextName(contextName),
          description: contextDescription,
        },
        content: finalContent,
        sources,
      };
    } catch (error) {
      if (error instanceof ContextMCPError) {
        throw error;
      }

      throw new ContextMCPError(
        ErrorCode.GUIDANCE_PARSE_ERROR,
        `Failed to get guidance for context: ${contextId}`,
        { error, contextId, projectName }
      );
    }
  }

  /**
   * Compose base and project guidance
   */
  private composeGuidance(baseContent: string, projectContent: string): string {
    // Extract project-specific sections (everything except the header and metadata sections)
    const projectSections = this.extractProjectSections(projectContent);

    // If project has no custom sections, just return base
    if (!projectSections.trim()) {
      return baseContent;
    }

    // Append project-specific sections to base
    return `${baseContent}\n\n---\n\n## Project-Specific Guidance\n\n${projectSections}`;
  }

  /**
   * Extract project-specific sections (skip header and standard sections)
   */
  private extractProjectSections(content: string): string {
    const lines = content.split('\n');
    const skipSections = ['Entry Signals', 'Common Transitions'];
    const sections: string[] = [];
    let currentSection: string[] = [];
    let inStandardSection = false;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      // Skip H1 header
      if (line.startsWith('# ')) {
        continue;
      }

      // Check for H2 sections
      if (line.startsWith('## ')) {
        // Save previous section if not standard
        if (currentSection.length > 0 && !inStandardSection) {
          sections.push(currentSection.join('\n'));
        }

        // Check if this is a standard section
        const sectionTitle = line.substring(3).trim();
        inStandardSection = skipSections.some((s) => sectionTitle.includes(s));

        // Start new section
        currentSection = [line];
      } else {
        currentSection.push(line);
      }
    }

    // Add final section if not standard
    if (currentSection.length > 0 && !inStandardSection) {
      sections.push(currentSection.join('\n'));
    }

    return sections.join('\n\n').trim();
  }

  /**
   * Extract description from content (first paragraph after H1)
   */
  private extractDescription(content: string): string {
    const lines = content.split('\n');
    let foundH1 = false;
    const descLines: string[] = [];

    for (const line of lines) {
      if (line.startsWith('# ')) {
        foundH1 = true;
        continue;
      }

      if (foundH1) {
        // Stop at next section or empty line after content
        if (line.startsWith('#') || (descLines.length > 0 && !line.trim())) {
          break;
        }

        if (line.trim()) {
          descLines.push(line.trim());
        }
      }
    }

    return descLines.join(' ') || 'No description available';
  }

  /**
   * Format context name (capitalize words, handle hyphens)
   */
  private formatContextName(name: string): string {
    return name
      .split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }
}
