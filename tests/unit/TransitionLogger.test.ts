import * as fs from 'fs';
import * as path from 'path';
import { TransitionLogger } from '../../src/services/TransitionLogger';
import { initLogger } from '../../src/utils/logger';

describe('TransitionLogger', () => {
  const testBasePath = path.join(__dirname, '../test-transitions');
  const logPath = path.join(__dirname, '../test-logs/transitions.log');

  beforeAll(() => {
    initLogger(logPath, 'debug');
  });

  beforeEach(() => {
    if (fs.existsSync(testBasePath)) {
      fs.rmSync(testBasePath, { recursive: true, force: true });
    }
  });

  afterEach(() => {
    if (fs.existsSync(testBasePath)) {
      fs.rmSync(testBasePath, { recursive: true, force: true });
    }
  });

  it('should log and retrieve transitions', () => {
    const logger = new TransitionLogger(testBasePath);

    const id = logger.logTransition({
      from_context: 'design',
      to_context: 'development',
      reasoning: 'Starting implementation',
      project: 'test-project',
      discoveries: 'Found new tools',
    });

    expect(id).toBeDefined();

    const transitions = logger.getTransitions();
    expect(transitions).toHaveLength(1);
    expect(transitions[0].from_context).toBe('design');
    expect(transitions[0].to_context).toBe('development');
  });

  it('should filter transitions by context', () => {
    const logger = new TransitionLogger(testBasePath);

    logger.logTransition({
      from_context: 'design',
      to_context: 'development',
      reasoning: '',
      project: null,
    });

    logger.logTransition({
      from_context: 'development',
      to_context: 'pr-review',
      reasoning: '',
      project: null,
    });

    const transitions = logger.getTransitions({ contextId: 'development' });
    expect(transitions).toHaveLength(2); // Both transitions involve development
  });

  it('should get last transition', () => {
    const logger = new TransitionLogger(testBasePath);

    logger.logTransition({
      from_context: 'design',
      to_context: 'development',
      reasoning: '',
      project: null,
    });

    logger.logTransition({
      from_context: 'development',
      to_context: 'pr-review',
      reasoning: '',
      project: null,
    });

    const last = logger.getLastTransition();
    expect(last).not.toBeNull();
    expect(last?.to_context).toBe('pr-review');
  });
});
