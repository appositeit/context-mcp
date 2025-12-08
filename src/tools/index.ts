/**
 * Tool handlers for MCP server
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { ListToolsRequestSchema, CallToolRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { GuidanceManager } from '../services/GuidanceManager.js';
import { LearningEngine } from '../services/LearningEngine.js';
import { TransitionLogger } from '../services/TransitionLogger.js';
import { Config } from '../types/index.js';
import { extractProjectName } from '../utils/config.js';
import { getLogger } from '../utils/logger.js';

export function setupToolHandlers(
  server: Server,
  guidanceManager: GuidanceManager,
  learningEngine: LearningEngine,
  transitionLogger: TransitionLogger,
  config: Config
): void {
  // List available tools
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    getLogger().debug('Handling list tools request');

    return {
      tools: [
        {
          name: 'declare_context_transition',
          description: 'Declare a context transition and receive guidance for the new context',
          inputSchema: {
            type: 'object',
            properties: {
              context: {
                type: 'string',
                description: 'The context being entered (e.g., "development", "pr-review")',
              },
              reasoning: {
                type: 'string',
                description: 'Optional: Why this transition is happening',
              },
              previous_context: {
                type: 'object',
                properties: {
                  context_id: {
                    type: 'string',
                    description: 'Optional: Explicit previous context',
                  },
                  discoveries: {
                    type: 'string',
                    description: 'Optional: What was learned/discovered in previous context',
                  },
                },
              },
              project: {
                type: 'string',
                description: 'Optional: Override auto-detected project path',
              },
            },
            required: ['context'],
          },
        },
        {
          name: 'get_context_guidance',
          description: 'Fetch guidance for a context (mid-context refresh or preview)',
          inputSchema: {
            type: 'object',
            properties: {
              context: {
                type: 'string',
                description: 'Context ID to get guidance for',
              },
              project: {
                type: 'string',
                description: 'Optional: Override auto-detected project',
              },
            },
            required: ['context'],
          },
        },
        {
          name: 'suggest_guidance',
          description: 'Suggest improvements to guidance based on discoveries',
          inputSchema: {
            type: 'object',
            properties: {
              context_id: {
                type: 'string',
                description: 'Context this suggestion applies to',
              },
              suggestion_type: {
                type: 'string',
                enum: ['tool', 'workflow', 'gotcha', 'canva_knowledge'],
                description: 'Type of suggestion',
              },
              content: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  description: { type: 'string' },
                  code_example: { type: 'string' },
                  when_to_use: { type: 'string' },
                },
                required: ['title', 'description'],
              },
              reasoning: {
                type: 'string',
                description: 'Why this should be added',
              },
              source: {
                type: 'string',
                description: 'Where this was discovered (file path, URL, etc.)',
              },
            },
            required: ['context_id', 'suggestion_type', 'content', 'reasoning'],
          },
        },
        {
          name: 'vote_on_guidance',
          description: 'Vote on guidance usefulness with fuzzy matching',
          inputSchema: {
            type: 'object',
            properties: {
              context_id: {
                type: 'string',
                description: 'Context ID',
              },
              section: {
                type: 'string',
                enum: ['tools', 'workflows', 'canva_knowledge', 'gotchas'],
                description: 'Section to vote within',
              },
              description: {
                type: 'string',
                description: 'Natural language description of the guidance item',
              },
              vote: {
                type: 'string',
                enum: ['up', 'down'],
                description: 'Vote up or down',
              },
              feedback: {
                type: 'string',
                description: 'Optional feedback',
              },
              usage_context: {
                type: 'object',
                properties: {
                  task_description: { type: 'string' },
                  outcome: {
                    type: 'string',
                    enum: ['success', 'failure', 'partial'],
                  },
                },
              },
            },
            required: ['context_id', 'section', 'description', 'vote'],
          },
        },
      ],
    };
  });

  // Handle tool calls
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;

    getLogger().info('Handling tool call', { name, args });

    try {
      switch (name) {
        case 'declare_context_transition':
          return await handleDeclareContextTransition(
            args,
            guidanceManager,
            transitionLogger,
            config
          );

        case 'get_context_guidance':
          return await handleGetContextGuidance(args, guidanceManager, config);

        case 'suggest_guidance':
          return await handleSuggestGuidance(args, learningEngine);

        case 'vote_on_guidance':
          return await handleVoteOnGuidance(args, learningEngine);

        default:
          throw new Error(`Unknown tool: ${name}`);
      }
    } catch (error) {
      getLogger().error('Tool execution error', { name, error });
      throw error;
    }
  });

  getLogger().info('Tool handlers set up');
}

async function handleDeclareContextTransition(
  args: Record<string, unknown> | undefined,
  guidanceManager: GuidanceManager,
  transitionLogger: TransitionLogger,
  config: Config
): Promise<{ content: Array<{ type: string; text: string }> }> {
  if (!args) {
    throw new Error('Arguments required for declare_context_transition');
  }
  const context = args.context as string;
  const reasoning = args.reasoning as string | undefined;
  const previousContext = args.previous_context as
    | { context_id?: string; discoveries?: string }
    | undefined;
  const projectOverride = args.project as string | undefined;

  // Determine project
  const projectName = projectOverride || extractProjectName(config.cwd);

  // Log transition
  const transitionId = transitionLogger.logTransition({
    from_context: previousContext?.context_id || null,
    to_context: context,
    reasoning,
    project: projectName || null,
    discoveries: previousContext?.discoveries,
  });

  // Get guidance
  const guidance = await guidanceManager.getGuidance(context, projectName || undefined);

  const response = {
    transition: {
      id: transitionId,
      timestamp: new Date().toISOString(),
      from_context: previousContext?.context_id || null,
      to_context: context,
      project: projectName || null,
    },
    guidance,
  };

  return {
    content: [{ type: 'text', text: JSON.stringify(response, null, 2) }],
  };
}

async function handleGetContextGuidance(
  args: Record<string, unknown> | undefined,
  guidanceManager: GuidanceManager,
  config: Config
): Promise<{ content: Array<{ type: string; text: string }> }> {
  if (!args) {
    throw new Error('Arguments required for get_context_guidance');
  }
  const context = args.context as string;
  const projectOverride = args.project as string | undefined;

  const projectName = projectOverride || extractProjectName(config.cwd);
  const guidance = await guidanceManager.getGuidance(context, projectName || undefined);

  return {
    content: [{ type: 'text', text: JSON.stringify(guidance, null, 2) }],
  };
}

async function handleSuggestGuidance(
  args: Record<string, unknown> | undefined,
  learningEngine: LearningEngine
): Promise<{ content: Array<{ type: string; text: string }> }> {
  if (!args) {
    throw new Error('Arguments required for suggest_guidance');
  }
  const suggestionId = learningEngine.recordSuggestion({
    context_id: args.context_id as string,
    type: args.suggestion_type as 'tool' | 'workflow' | 'gotcha' | 'canva_knowledge',
    content: args.content as {
      title: string;
      description: string;
      code_example?: string;
      when_to_use?: string;
    },
    reasoning: args.reasoning as string,
    source: args.source as string | undefined,
  });

  const response = {
    suggestion_id: suggestionId,
    status: 'pending_review',
    message: 'Suggestion logged for review. Will be reviewed and applied if accepted.',
  };

  return {
    content: [{ type: 'text', text: JSON.stringify(response, null, 2) }],
  };
}

async function handleVoteOnGuidance(
  args: Record<string, unknown> | undefined,
  learningEngine: LearningEngine
): Promise<{ content: Array<{ type: string; text: string }> }> {
  if (!args) {
    throw new Error('Arguments required for vote_on_guidance');
  }
  const matchedItems = learningEngine.recordVote({
    context_id: args.context_id as string,
    section: args.section as 'tools' | 'workflows' | 'canva_knowledge' | 'gotchas',
    description: args.description as string,
    vote: args.vote as 'up' | 'down',
    feedback: args.feedback as string | undefined,
    usage_context: args.usage_context as
      | {
          task_description: string;
          outcome: 'success' | 'failure' | 'partial';
        }
      | undefined,
  });

  const response = {
    recorded: true,
    matched_items: matchedItems,
    message: `Vote recorded for ${matchedItems.length} matching item(s)`,
  };

  return {
    content: [{ type: 'text', text: JSON.stringify(response, null, 2) }],
  };
}
