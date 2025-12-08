import * as fs from 'fs';
import * as path from 'path';
import { Logger, initLogger, getLogger } from '../../src/utils/logger';

describe('Logger', () => {
  const testLogDir = path.join(__dirname, '../test-logs');
  const testLogFile = path.join(testLogDir, 'test.log');

  beforeEach(() => {
    // Clean up test logs before each test
    if (fs.existsSync(testLogDir)) {
      fs.rmSync(testLogDir, { recursive: true, force: true });
    }
  });

  afterEach(() => {
    // Clean up test logs after each test
    if (fs.existsSync(testLogDir)) {
      fs.rmSync(testLogDir, { recursive: true, force: true });
    }
  });

  describe('Logger construction', () => {
    it('should create log directory if it does not exist', () => {
      new Logger(testLogFile);
      expect(fs.existsSync(testLogDir)).toBe(true);
    });

    it('should create log file on first write', () => {
      new Logger(testLogFile);
      expect(fs.existsSync(testLogFile)).toBe(true);
    });

    it('should write initialization log entry', () => {
      new Logger(testLogFile, 'debug');
      const content = fs.readFileSync(testLogFile, 'utf8');
      expect(content).toContain('Logger initialized');
      expect(content).toContain('"level":"INFO"');
    });
  });

  describe('Log levels', () => {
    it('should log info message when level is info', () => {
      const logger = new Logger(testLogFile, 'info');
      logger.info('Test info message');
      const content = fs.readFileSync(testLogFile, 'utf8');
      const lines = content.trim().split('\n');
      expect(lines.length).toBe(2); // init + info
      expect(lines[1]).toContain('Test info message');
    });

    it('should not log debug message when level is info', () => {
      const logger = new Logger(testLogFile, 'info');
      logger.debug('Test debug message');
      const content = fs.readFileSync(testLogFile, 'utf8');
      const lines = content.trim().split('\n');
      expect(lines.length).toBe(1); // only init
    });

    it('should log debug message when level is debug', () => {
      const logger = new Logger(testLogFile, 'debug');
      logger.debug('Test debug message');
      const content = fs.readFileSync(testLogFile, 'utf8');
      expect(content).toContain('Test debug message');
      expect(content).toContain('"level":"DEBUG"');
    });

    it('should log warn message', () => {
      const logger = new Logger(testLogFile, 'warn');
      logger.warn('Test warning');
      const content = fs.readFileSync(testLogFile, 'utf8');
      expect(content).toContain('Test warning');
      expect(content).toContain('"level":"WARN"');
    });

    it('should log error message', () => {
      const logger = new Logger(testLogFile, 'error');
      logger.error('Test error');
      const content = fs.readFileSync(testLogFile, 'utf8');
      expect(content).toContain('Test error');
      expect(content).toContain('"level":"ERROR"');
    });
  });

  describe('Log data', () => {
    it('should include data object in log entry', () => {
      const logger = new Logger(testLogFile, 'info');
      logger.info('Test with data', { key: 'value', number: 42 });
      const content = fs.readFileSync(testLogFile, 'utf8');
      expect(content).toContain('"key":"value"');
      expect(content).toContain('"number":42');
    });

    it('should handle error objects', () => {
      const logger = new Logger(testLogFile, 'error');
      const error = new Error('Test error');
      logger.error('Error occurred', error);
      const content = fs.readFileSync(testLogFile, 'utf8');
      expect(content).toContain('Test error');
      expect(content).toContain('"name":"Error"');
      expect(content).toContain('"message":"Test error"');
    });
  });

  describe('Log level changes', () => {
    it('should change log level and log the change', () => {
      const logger = new Logger(testLogFile, 'info');
      logger.setLogLevel('debug');
      expect(logger.getLogLevel()).toBe('debug');
      const content = fs.readFileSync(testLogFile, 'utf8');
      expect(content).toContain('Log level changed');
      expect(content).toContain('"newLevel":"debug"');
    });

    it('should respect new log level', () => {
      const logger = new Logger(testLogFile, 'info');
      logger.debug('Should not appear');
      logger.setLogLevel('debug');
      logger.debug('Should appear');
      const content = fs.readFileSync(testLogFile, 'utf8');
      expect(content).not.toContain('Should not appear');
      expect(content).toContain('Should appear');
    });
  });

  describe('Global logger', () => {
    // Note: These tests run after other tests, so global logger may already be initialized
    // We test the behavior within the context of a fresh initialization

    it('should initialize global logger', () => {
      const logger = initLogger(path.join(testLogDir, 'global.log'), 'info');
      expect(logger).toBeInstanceOf(Logger);
    });

    it('should return global logger instance', () => {
      initLogger(path.join(testLogDir, 'global2.log'), 'info');
      const logger = getLogger();
      expect(logger).toBeInstanceOf(Logger);
    });

    it('should get existing global logger', () => {
      const logger1 = initLogger(path.join(testLogDir, 'global3.log'), 'info');
      const logger2 = getLogger();
      expect(logger2).toBe(logger1);
    });
  });

  describe('STDIO compliance', () => {
    it('should never write to stdout', () => {
      const stdoutSpy = jest.spyOn(process.stdout, 'write');
      const logger = new Logger(testLogFile, 'info');
      logger.info('Test message');
      logger.error('Test error');
      expect(stdoutSpy).not.toHaveBeenCalled();
      stdoutSpy.mockRestore();
    });

    it('should never write to stderr', () => {
      const stderrSpy = jest.spyOn(process.stderr, 'write');
      const logger = new Logger(testLogFile, 'info');
      logger.info('Test message');
      logger.error('Test error');
      expect(stderrSpy).not.toHaveBeenCalled();
      stderrSpy.mockRestore();
    });
  });
});
