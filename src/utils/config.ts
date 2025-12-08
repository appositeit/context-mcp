/**
 * Configuration management
 * Handles CLI arguments, environment variables, and defaults
 */

import * as path from 'path';
import * as os from 'os';
import { Config } from '../types';

/**
 * Parse command-line arguments
 */
export function parseArgs(args: string[]): Partial<Config> {
  const config: Partial<Config> = {};

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];

    if (arg === '--base-path' && i + 1 < args.length) {
      config.basePath = args[i + 1];
      i++;
    } else if (arg === '--log-level' && i + 1 < args.length) {
      const level = args[i + 1];
      if (['debug', 'info', 'warn', 'error'].includes(level)) {
        config.logLevel = level as 'debug' | 'info' | 'warn' | 'error';
      }
      i++;
    }
  }

  return config;
}

/**
 * Get configuration from environment variables
 */
export function getEnvConfig(): Partial<Config> {
  const config: Partial<Config> = {};

  if (process.env.CONTEXT_MCP_BASE_PATH) {
    config.basePath = process.env.CONTEXT_MCP_BASE_PATH;
  }

  if (process.env.CONTEXT_MCP_CWD) {
    config.cwd = process.env.CONTEXT_MCP_CWD;
  }

  return config;
}

/**
 * Get default configuration
 */
export function getDefaultConfig(): Config {
  return {
    basePath: path.join(os.homedir(), '.context_mcp'),
    logLevel: 'info',
    cwd: process.cwd(),
  };
}

/**
 * Normalize and validate paths
 */
export function normalizePath(pathStr: string): string {
  // Expand home directory
  if (pathStr.startsWith('~/')) {
    return path.join(os.homedir(), pathStr.slice(2));
  }

  // Make absolute if relative
  if (!path.isAbsolute(pathStr)) {
    return path.resolve(pathStr);
  }

  return pathStr;
}

/**
 * Merge configurations with priority: CLI args > env vars > defaults
 */
export function mergeConfig(...configs: Partial<Config>[]): Config {
  const merged: Config = getDefaultConfig();

  for (const config of configs) {
    if (config.basePath !== undefined) {
      merged.basePath = normalizePath(config.basePath);
    }
    if (config.logLevel !== undefined) {
      merged.logLevel = config.logLevel;
    }
    if (config.cwd !== undefined) {
      merged.cwd = normalizePath(config.cwd);
    }
  }

  return merged;
}

/**
 * Build full configuration from all sources
 */
export function buildConfig(args: string[]): Config {
  const defaultConfig = getDefaultConfig();
  const envConfig = getEnvConfig();
  const argsConfig = parseArgs(args);

  return mergeConfig(defaultConfig, envConfig, argsConfig);
}

/**
 * Get context-specific path
 */
export function getContextPath(config: Config, relativePath: string): string {
  return path.join(config.basePath, relativePath);
}

/**
 * Extract project name from working directory
 */
export function extractProjectName(cwd: string): string {
  return path.basename(cwd);
}
