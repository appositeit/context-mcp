import * as fs from 'fs';
import * as path from 'path';
import { ContextLoader } from '../../src/services/ContextLoader';
import { initLogger } from '../../src/utils/logger';
import { ContextMCPError, ErrorCode } from '../../src/types';

describe('ContextLoader', () => {
  const testBasePath = path.join(__dirname, '../test-contexts');
  const logPath = path.join(__dirname, '../test-logs/context-loader.log');

  beforeAll(() => {
    // Initialize logger
    initLogger(logPath, 'debug');
  });

  beforeEach(() => {
    // Create test directory structure
    const contextsDir = path.join(testBasePath, 'contexts');
    const projectDir = path.join(contextsDir, 'test-project');

    if (!fs.existsSync(contextsDir)) {
      fs.mkdirSync(contextsDir, { recursive: true });
    }

    if (!fs.existsSync(projectDir)) {
      fs.mkdirSync(projectDir, { recursive: true });
    }

    // Create test context file
    const testContext = `---
context: development
compose_with_base: true
last_updated: 2025-12-09T00:00:00Z
---

# Development Context

## Entry Signals
- Coding in IDE
- Running local builds
- Writing or running tests

## Common Transitions
- pr-review
- debugging

## Essential Tools

### bazel build
**Usage**: \`bazelisk build //target\`
`;

    fs.writeFileSync(path.join(contextsDir, 'development.md'), testContext, 'utf8');
    fs.writeFileSync(path.join(projectDir, 'development.md'), testContext, 'utf8');
  });

  afterEach(() => {
    // Clean up test files
    if (fs.existsSync(testBasePath)) {
      fs.rmSync(testBasePath, { recursive: true, force: true });
    }
  });

  describe('loadContext', () => {
    it('should load and parse a context file', async () => {
      const loader = new ContextLoader(testBasePath);
      const context = await loader.loadContext('development');

      expect(context.metadata.context).toBe('development');
      expect(context.metadata.compose_with_base).toBe(true);
      expect(context.content).toContain('Development Context');
      expect(context.entrySignals).toContain('Coding in IDE');
      expect(context.commonTransitions).toContain('pr-review');
    });

    it('should load project-specific context', async () => {
      const loader = new ContextLoader(testBasePath);
      const context = await loader.loadContext('development', 'test-project');

      expect(context.metadata.context).toBe('development');
    });

    it('should cache loaded contexts', async () => {
      const loader = new ContextLoader(testBasePath);

      const context1 = await loader.loadContext('development');
      const context2 = await loader.loadContext('development');

      expect(context1).toBe(context2); // Same reference
    });

    it('should throw error for non-existent context', async () => {
      const loader = new ContextLoader(testBasePath);

      await expect(loader.loadContext('nonexistent')).rejects.toThrow(ContextMCPError);
      await expect(loader.loadContext('nonexistent')).rejects.toThrow('Context file not found');
    });

    it('should throw error for invalid frontmatter', async () => {
      const contextsDir = path.join(testBasePath, 'contexts');
      const invalidContent = `---
invalid: true
---
# No context field`;

      fs.writeFileSync(path.join(contextsDir, 'invalid.md'), invalidContent, 'utf8');

      const loader = new ContextLoader(testBasePath);
      await expect(loader.loadContext('invalid')).rejects.toThrow(ContextMCPError);
    });
  });

  describe('listContexts', () => {
    it('should list all base contexts', async () => {
      const loader = new ContextLoader(testBasePath);
      const contexts = await loader.listContexts();

      expect(contexts).toContain('development');
      expect(contexts.length).toBeGreaterThan(0);
    });

    it('should return empty array if contexts directory does not exist', async () => {
      const emptyBasePath = path.join(__dirname, '../empty-contexts');
      const loader = new ContextLoader(emptyBasePath);
      const contexts = await loader.listContexts();

      expect(contexts).toEqual([]);
    });

    it('should only list .md files', async () => {
      const contextsDir = path.join(testBasePath, 'contexts');
      fs.writeFileSync(path.join(contextsDir, 'readme.txt'), 'test', 'utf8');

      const loader = new ContextLoader(testBasePath);
      const contexts = await loader.listContexts();

      expect(contexts).not.toContain('readme');
    });
  });

  describe('contextExists', () => {
    it('should return true for existing context', () => {
      const loader = new ContextLoader(testBasePath);
      expect(loader.contextExists('development')).toBe(true);
    });

    it('should return false for non-existent context', () => {
      const loader = new ContextLoader(testBasePath);
      expect(loader.contextExists('nonexistent')).toBe(false);
    });

    it('should check project-specific contexts', () => {
      const loader = new ContextLoader(testBasePath);
      expect(loader.contextExists('development', 'test-project')).toBe(true);
      expect(loader.contextExists('development', 'nonexistent-project')).toBe(false);
    });
  });

  describe('clearCache', () => {
    it('should clear the context cache', async () => {
      const loader = new ContextLoader(testBasePath);

      // Load context to populate cache
      const context1 = await loader.loadContext('development');

      // Clear cache
      loader.clearCache();

      // Load again (should be different instance)
      const context2 = await loader.loadContext('development');

      expect(context1).not.toBe(context2); // Different references
      expect(context1.metadata).toEqual(context2.metadata); // But same data
    });
  });

  describe('extractSection', () => {
    it('should extract entry signals correctly', async () => {
      const loader = new ContextLoader(testBasePath);
      const context = await loader.loadContext('development');

      expect(context.entrySignals).toHaveLength(3);
      expect(context.entrySignals).toContain('Coding in IDE');
      expect(context.entrySignals).toContain('Running local builds');
      expect(context.entrySignals).toContain('Writing or running tests');
    });

    it('should extract common transitions correctly', async () => {
      const loader = new ContextLoader(testBasePath);
      const context = await loader.loadContext('development');

      expect(context.commonTransitions).toHaveLength(2);
      expect(context.commonTransitions).toContain('pr-review');
      expect(context.commonTransitions).toContain('debugging');
    });
  });
});
