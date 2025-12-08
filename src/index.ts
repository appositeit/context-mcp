#!/usr/bin/env node

/**
 * Context MCP Server
 * Entry point for the MCP server
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { buildConfig, getContextPath } from './utils/config.js';
import { initLogger, getLogger } from './utils/logger.js';
import { ContextLoader } from './services/ContextLoader.js';
import { GuidanceManager } from './services/GuidanceManager.js';
import { LearningEngine } from './services/LearningEngine.js';
import { TransitionLogger } from './services/TransitionLogger.js';
import { setupResourceHandlers } from './resources/index.js';
import { setupToolHandlers } from './tools/index.js';

async function main(): Promise<void> {
  try {
    // Build configuration from all sources
    const config = buildConfig(process.argv.slice(2));

    // Initialize logger (file-based, NEVER stdout/stderr)
    const logPath = getContextPath(config, 'logs/context-mcp.log');
    initLogger(logPath, config.logLevel);

    getLogger().info('Starting Context MCP Server', {
      version: '1.0.0',
      basePath: config.basePath,
      logLevel: config.logLevel,
      cwd: config.cwd,
    });

    // Initialize services
    const contextLoader = new ContextLoader(config.basePath);
    const guidanceManager = new GuidanceManager(contextLoader);
    const learningEngine = new LearningEngine(config.basePath);
    const transitionLogger = new TransitionLogger(config.basePath);

    // Create MCP server
    const server = new Server(
      {
        name: 'context-mcp',
        version: '1.0.0',
      },
      {
        capabilities: {
          resources: {},
          tools: {},
        },
      }
    );

    // Setup resource handlers
    setupResourceHandlers(server, contextLoader);

    // Setup tool handlers
    setupToolHandlers(
      server,
      guidanceManager,
      learningEngine,
      transitionLogger,
      config
    );

    // Connect via STDIO transport
    const transport = new StdioServerTransport();
    await server.connect(transport);

    getLogger().info('Context MCP Server started successfully');

    // Handle graceful shutdown
    process.on('SIGINT', async () => {
      getLogger().info('Received SIGINT, shutting down');
      await server.close();
      process.exit(0);
    });

    process.on('SIGTERM', async () => {
      getLogger().info('Received SIGTERM, shutting down');
      await server.close();
      process.exit(0);
    });
  } catch (error) {
    // Cannot log to stderr due to STDIO compliance
    // Log to file if logger is initialized
    if (error instanceof Error) {
      try {
        getLogger().error('Fatal error starting server', error);
      } catch {
        // Logger not initialized, exit silently
      }
    }
    process.exit(1);
  }
}

main();
