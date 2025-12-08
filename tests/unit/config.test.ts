import * as path from 'path';
import * as os from 'os';
import {
  parseArgs,
  getEnvConfig,
  getDefaultConfig,
  normalizePath,
  mergeConfig,
  buildConfig,
  getContextPath,
  extractProjectName,
} from '../../src/utils/config';

describe('Config', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe('parseArgs', () => {
    it('should parse base-path argument', () => {
      const config = parseArgs(['--base-path', '/custom/path']);
      expect(config.basePath).toBe('/custom/path');
    });

    it('should parse log-level argument', () => {
      const config = parseArgs(['--log-level', 'debug']);
      expect(config.logLevel).toBe('debug');
    });

    it('should parse multiple arguments', () => {
      const config = parseArgs(['--base-path', '/custom/path', '--log-level', 'warn']);
      expect(config.basePath).toBe('/custom/path');
      expect(config.logLevel).toBe('warn');
    });

    it('should ignore invalid log level', () => {
      const config = parseArgs(['--log-level', 'invalid']);
      expect(config.logLevel).toBeUndefined();
    });

    it('should return empty config for no arguments', () => {
      const config = parseArgs([]);
      expect(config).toEqual({});
    });
  });

  describe('getEnvConfig', () => {
    it('should read CONTEXT_MCP_BASE_PATH from environment', () => {
      process.env.CONTEXT_MCP_BASE_PATH = '/env/path';
      const config = getEnvConfig();
      expect(config.basePath).toBe('/env/path');
    });

    it('should read CONTEXT_MCP_CWD from environment', () => {
      process.env.CONTEXT_MCP_CWD = '/env/cwd';
      const config = getEnvConfig();
      expect(config.cwd).toBe('/env/cwd');
    });

    it('should return empty config when no env vars set', () => {
      delete process.env.CONTEXT_MCP_BASE_PATH;
      delete process.env.CONTEXT_MCP_CWD;
      const config = getEnvConfig();
      expect(config).toEqual({});
    });
  });

  describe('getDefaultConfig', () => {
    it('should return default configuration', () => {
      const config = getDefaultConfig();
      expect(config.basePath).toBe(path.join(os.homedir(), '.context_mcp'));
      expect(config.logLevel).toBe('info');
      expect(config.cwd).toBe(process.cwd());
    });
  });

  describe('normalizePath', () => {
    it('should expand home directory', () => {
      const normalized = normalizePath('~/test/path');
      expect(normalized).toBe(path.join(os.homedir(), 'test/path'));
    });

    it('should make relative path absolute', () => {
      const normalized = normalizePath('relative/path');
      expect(path.isAbsolute(normalized)).toBe(true);
    });

    it('should leave absolute path unchanged', () => {
      const absolutePath = '/absolute/path';
      const normalized = normalizePath(absolutePath);
      expect(normalized).toBe(absolutePath);
    });
  });

  describe('mergeConfig', () => {
    it('should merge configurations with later taking precedence', () => {
      const config1 = { basePath: '/path1', logLevel: 'info' as const };
      const config2 = { basePath: '/path2' };
      const merged = mergeConfig(config1, config2);
      expect(merged.basePath).toContain('path2');
      expect(merged.logLevel).toBe('info');
    });

    it('should normalize paths during merge', () => {
      const config = { basePath: '~/custom' };
      const merged = mergeConfig(config);
      expect(merged.basePath).toBe(path.join(os.homedir(), 'custom'));
    });

    it('should use defaults for missing values', () => {
      const config = { logLevel: 'debug' as const };
      const merged = mergeConfig(config);
      expect(merged.basePath).toBe(path.join(os.homedir(), '.context_mcp'));
      expect(merged.logLevel).toBe('debug');
    });
  });

  describe('buildConfig', () => {
    it('should build config with defaults only', () => {
      const config = buildConfig([]);
      expect(config.basePath).toBe(path.join(os.homedir(), '.context_mcp'));
      expect(config.logLevel).toBe('info');
    });

    it('should build config with CLI args overriding defaults', () => {
      const config = buildConfig(['--base-path', '/cli/path', '--log-level', 'debug']);
      expect(config.basePath).toContain('cli/path');
      expect(config.logLevel).toBe('debug');
    });

    it('should build config with env vars', () => {
      process.env.CONTEXT_MCP_BASE_PATH = '/env/path';
      const config = buildConfig([]);
      expect(config.basePath).toContain('env/path');
    });

    it('should prioritize CLI args over env vars', () => {
      process.env.CONTEXT_MCP_BASE_PATH = '/env/path';
      const config = buildConfig(['--base-path', '/cli/path']);
      expect(config.basePath).toContain('cli/path');
    });
  });

  describe('getContextPath', () => {
    it('should join relative path with base path', () => {
      const config = { basePath: '/base', logLevel: 'info' as const, cwd: '/cwd' };
      const contextPath = getContextPath(config, 'contexts/design.md');
      expect(contextPath).toBe('/base/contexts/design.md');
    });
  });

  describe('extractProjectName', () => {
    it('should extract project name from path', () => {
      const name = extractProjectName('/path/to/my-project');
      expect(name).toBe('my-project');
    });

    it('should handle single directory', () => {
      const name = extractProjectName('/project');
      expect(name).toBe('project');
    });
  });
});
