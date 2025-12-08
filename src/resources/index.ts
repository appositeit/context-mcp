/**
 * Resource handlers for MCP server
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import {
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { ContextLoader } from '../services/ContextLoader.js';
import { getLogger } from '../utils/logger.js';

export function setupResourceHandlers(
  server: Server,
  contextLoader: ContextLoader
): void {
  // List available resources
  server.setRequestHandler(ListResourcesRequestSchema, async () => {
    getLogger().debug('Handling list resources request');

    return {
      resources: [
        {
          uri: 'context://definitions',
          name: 'Context Definitions',
          description: 'List of all available contexts with entry signals and transitions',
          mimeType: 'application/json',
        },
      ],
    };
  });

  // Read resource content
  server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
    const { uri } = request.params;

    getLogger().debug('Handling read resource request', { uri });

    if (uri === 'context://definitions') {
      try {
        // Load all context definitions
        const contextIds = await contextLoader.listContexts();

        const definitions = await Promise.all(
          contextIds.map(async (id) => {
            try {
              const context = await contextLoader.loadContext(id);
              return {
                id,
                name: formatContextName(id),
                description: extractFirstParagraph(context.content),
                entry_signals: context.entrySignals,
                common_transitions: context.commonTransitions,
              };
            } catch (error) {
              getLogger().warn('Failed to load context for definitions', {
                id,
                error,
              });
              return null;
            }
          })
        );

        // Filter out failed loads
        const validDefinitions = definitions.filter((d) => d !== null);

        const response = {
          version: '1.0.0',
          last_updated: new Date().toISOString(),
          contexts: validDefinitions,
        };

        return {
          contents: [
            {
              uri,
              mimeType: 'application/json',
              text: JSON.stringify(response, null, 2),
            },
          ],
        };
      } catch (error) {
        getLogger().error('Error reading context definitions', error);
        throw new Error('Failed to load context definitions');
      }
    }

    throw new Error(`Unknown resource: ${uri}`);
  });

  getLogger().info('Resource handlers set up');
}

/**
 * Format context name (capitalize words, handle hyphens)
 */
function formatContextName(name: string): string {
  return name
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Extract first paragraph from markdown content
 */
function extractFirstParagraph(content: string): string {
  const lines = content.split('\n');
  let foundH1 = false;
  const paragraphLines: string[] = [];

  for (const line of lines) {
    if (line.startsWith('# ')) {
      foundH1 = true;
      continue;
    }

    if (foundH1) {
      if (line.startsWith('#') || (paragraphLines.length > 0 && !line.trim())) {
        break;
      }
      if (line.trim()) {
        paragraphLines.push(line.trim());
      }
    }
  }

  return paragraphLines.join(' ') || 'No description available';
}
