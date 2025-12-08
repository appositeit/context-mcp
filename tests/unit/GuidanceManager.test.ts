import * as fs from 'fs';
import * as path from 'path';
import { GuidanceManager } from '../../src/services/GuidanceManager';
import { ContextLoader } from '../../src/services/ContextLoader';
import { initLogger } from '../../src/utils/logger';

describe('GuidanceManager', () => {
  const testBasePath = path.join(__dirname, '../test-guidance');
  const logPath = path.join(__dirname, '../test-logs/guidance.log');
  let contextLoader: ContextLoader;
  let guidanceManager: GuidanceManager;

  beforeAll(() => {
    initLogger(logPath, 'debug');
  });

  beforeEach(() => {
    // Create test contexts
    const contextsDir = path.join(testBasePath, 'contexts');
    const projectDir = path.join(contextsDir, 'testproj');
    fs.mkdirSync(projectDir, { recursive: true });

    // Base context
    const baseContext = `---
context: development
last_updated: 2025-12-09T00:00:00Z
---

# Development Context

## Entry Signals
- Coding in IDE

## Essential Tools
### Base Tool
Description of base tool
`;

    // Project context (compose)
    const projectContext = `---
context: development
compose_with_base: true
last_updated: 2025-12-09T00:00:00Z
---

# Development Context

## Project Tools
### Project Tool
Description of project tool
`;

    // Project context (no compose)
    const projectNoCompose = `---
context: deployment
compose_with_base: false
last_updated: 2025-12-09T00:00:00Z
---

# Deployment Context

## Project-Only Tools
### Special Tool
Only for this project
`;

    fs.writeFileSync(path.join(contextsDir, 'development.md'), baseContext);
    fs.writeFileSync(path.join(contextsDir, 'deployment.md'), baseContext);
    fs.writeFileSync(path.join(projectDir, 'development.md'), projectContext);
    fs.writeFileSync(path.join(projectDir, 'deployment.md'), projectNoCompose);

    contextLoader = new ContextLoader(testBasePath);
    guidanceManager = new GuidanceManager(contextLoader);
  });

  afterEach(() => {
    if (fs.existsSync(testBasePath)) {
      fs.rmSync(testBasePath, { recursive: true, force: true });
    }
  });

  it('should get base guidance only', async () => {
    const guidance = await guidanceManager.getGuidance('development');

    expect(guidance.context.id).toBe('development');
    expect(guidance.content).toContain('Base Tool');
    expect(guidance.sources).toEqual(['contexts/development.md']);
  });

  it('should compose base + project guidance', async () => {
    const guidance = await guidanceManager.getGuidance('development', 'testproj');

    expect(guidance.content).toContain('Base Tool');
    expect(guidance.content).toContain('Project Tool');
    expect(guidance.sources).toHaveLength(2);
  });

  it('should use project-only guidance when compose_with_base is false', async () => {
    const guidance = await guidanceManager.getGuidance('deployment', 'testproj');

    expect(guidance.content).toContain('Special Tool');
    expect(guidance.content).not.toContain('Base Tool');
    expect(guidance.sources).toEqual(['contexts/testproj/deployment.md']);
  });

  it('should format context name properly', async () => {
    const guidance = await guidanceManager.getGuidance('development');
    expect(guidance.context.name).toBe('Development');
  });
});
