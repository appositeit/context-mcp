import * as fs from 'fs';
import * as path from 'path';
import { LearningEngine } from '../../src/services/LearningEngine';
import { initLogger } from '../../src/utils/logger';

describe('LearningEngine', () => {
  const testBasePath = path.join(__dirname, '../test-learning');
  const logPath = path.join(__dirname, '../test-logs/learning.log');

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

  it('should record and retrieve suggestions', () => {
    const engine = new LearningEngine(testBasePath);

    const id = engine.recordSuggestion({
      context_id: 'development',
      type: 'tool',
      content: { title: 'Test Tool', description: 'A test tool' },
      reasoning: 'Useful for testing',
    });

    expect(id).toBeDefined();

    const suggestions = engine.getSuggestions();
    expect(suggestions).toHaveLength(1);
    expect(suggestions[0].id).toBe(id);
    expect(suggestions[0].status).toBe('pending');
  });

  it('should record and retrieve votes', () => {
    const engine = new LearningEngine(testBasePath);

    const matchedItems = engine.recordVote({
      context_id: 'development',
      section: 'tools',
      description: 'the prevalidate script',
      vote: 'up',
    });

    expect(matchedItems).toBeDefined();
    expect(matchedItems.length).toBeGreaterThan(0);

    const votes = engine.getVotes('development');
    expect(votes).toHaveLength(1);
    expect(votes[0].vote).toBe('up');
  });

  it('should update suggestion status', () => {
    const engine = new LearningEngine(testBasePath);

    const id = engine.recordSuggestion({
      context_id: 'development',
      type: 'tool',
      content: { title: 'Tool', description: 'Desc' },
      reasoning: 'Reason',
    });

    const updated = engine.updateSuggestionStatus(id, 'approved');
    expect(updated).toBe(true);

    const suggestions = engine.getSuggestions('approved');
    expect(suggestions).toHaveLength(1);
  });
});
