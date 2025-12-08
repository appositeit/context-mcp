/**
 * File-based logging service
 * CRITICAL: Never logs to stdout/stderr to maintain STDIO compliance
 */

import * as fs from 'fs';
import * as path from 'path';

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

export class Logger {
  private logFilePath: string;
  private logLevel: LogLevel;

  constructor(logFilePath: string, logLevel: LogLevel = 'info') {
    this.logFilePath = logFilePath;
    this.logLevel = logLevel;

    // Ensure log directory exists
    const logDir = path.dirname(logFilePath);
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
    }

    // Initialize log file with startup message
    this.writeLog('info', 'Logger initialized', { logFilePath, logLevel });
  }

  /**
   * Write log entry to file
   */
  private writeLog(level: LogLevel, message: string, data?: unknown): void {
    if (LOG_LEVELS[level] < LOG_LEVELS[this.logLevel]) {
      return;
    }

    const timestamp = new Date().toISOString();
    const logEntry: Record<string, unknown> = {
      timestamp,
      level: level.toUpperCase(),
      message,
    };

    if (data !== undefined) {
      logEntry.data = data;
    }

    const logLine = JSON.stringify(logEntry) + '\n';

    try {
      fs.appendFileSync(this.logFilePath, logLine, 'utf8');
    } catch (error) {
      // Cannot log this error as it would violate STDIO compliance
      // In production, could write to alternate error log or ignore
    }
  }

  /**
   * Log debug message
   */
  public debug(message: string, data?: unknown): void {
    this.writeLog('debug', message, data);
  }

  /**
   * Log info message
   */
  public info(message: string, data?: unknown): void {
    this.writeLog('info', message, data);
  }

  /**
   * Log warning message
   */
  public warn(message: string, data?: unknown): void {
    this.writeLog('warn', message, data);
  }

  /**
   * Log error message
   */
  public error(message: string, error?: Error | unknown): void {
    const errorData =
      error instanceof Error
        ? {
            name: error.name,
            message: error.message,
            stack: error.stack,
          }
        : error;

    this.writeLog('error', message, errorData);
  }

  /**
   * Set log level
   */
  public setLogLevel(level: LogLevel): void {
    this.logLevel = level;
    this.info('Log level changed', { newLevel: level });
  }

  /**
   * Get current log level
   */
  public getLogLevel(): LogLevel {
    return this.logLevel;
  }
}

// Global logger instance
let globalLogger: Logger | null = null;

/**
 * Initialize global logger
 */
export function initLogger(logFilePath: string, logLevel: LogLevel = 'info'): Logger {
  globalLogger = new Logger(logFilePath, logLevel);
  return globalLogger;
}

/**
 * Get global logger instance
 */
export function getLogger(): Logger {
  if (!globalLogger) {
    throw new Error('Logger not initialized. Call initLogger() first.');
  }
  return globalLogger;
}
