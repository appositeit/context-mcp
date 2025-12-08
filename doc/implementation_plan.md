# Context MCP Server - Implementation Plan

## Status Legend
- 🔴 NOT_STARTED
- 🟡 IN_PROGRESS
- 🟢 COMPLETE
- ⏸️ BLOCKED
- ⚠️ NEEDS_REVIEW

## Overview

This plan tracks implementation of the Context MCP Server with emphasis on:
- 90%+ unit test coverage (all passing)
- Comprehensive integration testing
- Clean, modular code architecture
- MCP protocol compliance validation

## Validation Tools

### Primary: Official MCP Inspector
- **Tool**: `@modelcontextprotocol/inspector`
- **Install**: `npm install -g @modelcontextprotocol/inspector`
- **Usage**: `npx @modelcontextprotocol/inspector <server-command>`
- **Status**: 🔴 NOT_STARTED

### Secondary: Janix MCP Validator
- **Tool**: `mcp-validator` (Python-based)
- **Repo**: https://github.com/Janix-ai/mcp-validator
- **Install**: `pip install mcp-validator`
- **Usage**: `python -m mcp_testing.scripts.compliance_report --server-command "npx context-mcp"`
- **Status**: 🔴 NOT_STARTED

---

## Phase 1: Project Foundation (🔴 NOT_STARTED)

### 1.1 Project Setup
**Status**: 🔴 NOT_STARTED

**Tasks**:
- [ ] Initialize TypeScript project with npm
- [ ] Install MCP SDK: `@modelcontextprotocol/sdk`
- [ ] Configure TypeScript (strict mode, ES2022)
- [ ] Set up directory structure (src/, tests/, dist/)
- [ ] Configure package.json with scripts
- [ ] Add .gitignore (node_modules, dist, logs)
- [ ] Create README.md with setup instructions

**Acceptance Criteria**:
- `npm install` works
- `npm run build` compiles TypeScript
- Directory structure matches design doc

---

### 1.2 Testing Infrastructure
**Status**: 🔴 NOT_STARTED

**Tasks**:
- [ ] Install Jest for testing
- [ ] Configure Jest with TypeScript support
- [ ] Set up coverage reporting (90% threshold)
- [ ] Create test helpers and fixtures
- [ ] Add npm scripts: `test`, `test:coverage`, `test:watch`
- [ ] Configure pre-commit hook for tests

**Acceptance Criteria**:
- `npm test` runs successfully
- Coverage report generates
- Tests fail when coverage < 90%

---

### 1.3 Logging Infrastructure
**Status**: 🔴 NOT_STARTED

**Tasks**:
- [ ] Create logging service (file-based, NO stdout/stderr)
- [ ] Configure log levels (debug, info, warn, error)
- [ ] Add timestamp and structured logging
- [ ] Create log rotation (by date/size)
- [ ] Unit test logging service

**Acceptance Criteria**:
- Logs write to `logs/context-mcp.log`
- No output to stdout/stderr
- Log rotation works
- 90%+ test coverage

---

### 1.4 Configuration Management
**Status**: 🔴 NOT_STARTED

**Tasks**:
- [ ] Parse CLI arguments (base-path, log-level)
- [ ] Handle environment variables (CONTEXT_MCP_BASE_PATH, CONTEXT_MCP_CWD)
- [ ] Set defaults (~/.context_mcp/, info level)
- [ ] Validate and normalize paths
- [ ] Unit test configuration parsing

**Acceptance Criteria**:
- CLI args parsed correctly
- Defaults work when no args provided
- Environment variables override defaults
- 90%+ test coverage

---

## Phase 2: Core Data Layer (🔴 NOT_STARTED)

### 2.1 Context Loader Service
**Status**: 🔴 NOT_STARTED

**Tasks**:
- [ ] Implement markdown file loading
- [ ] Parse YAML frontmatter (using gray-matter)
- [ ] Validate context structure
- [ ] Cache parsed contexts in memory
- [ ] Handle file not found errors
- [ ] Unit tests with mock file system
- [ ] Integration tests with real files

**Test Coverage Target**: 95%+

**Acceptance Criteria**:
- Loads base contexts from `contexts/*.md`
- Parses frontmatter correctly
- Returns structured context data
- Caching reduces file reads
- All tests pass with 95%+ coverage

---

### 2.2 Guidance Manager Service
**Status**: 🔴 NOT_STARTED

**Tasks**:
- [ ] Implement guidance composition (base + project)
- [ ] Handle `compose_with_base` flag
- [ ] Format guidance for AI consumption
- [ ] Track guidance sources (which files used)
- [ ] Project-specific overlay merging
- [ ] Unit tests for composition logic
- [ ] Integration tests with layered contexts

**Test Coverage Target**: 95%+

**Acceptance Criteria**:
- Composes base + project guidance correctly
- Respects composition override flag
- Returns formatted markdown with sources
- All tests pass with 95%+ coverage

---

### 2.3 Learning Engine Service
**Status**: 🔴 NOT_STARTED

**Tasks**:
- [ ] Implement suggestion recording (suggestions.json)
- [ ] Implement vote recording (votes.json)
- [ ] Fuzzy matching for vote descriptions
- [ ] Generate unique IDs (UUID)
- [ ] Timestamp generation
- [ ] File-based JSON storage
- [ ] Unit tests for all operations
- [ ] Integration tests with real files

**Test Coverage Target**: 90%+

**Acceptance Criteria**:
- Suggestions stored with metadata
- Votes recorded with fuzzy matching
- Multiple matches handled correctly
- JSON files persist across restarts
- All tests pass with 90%+ coverage

---

### 2.4 Transition Logger Service
**Status**: 🔴 NOT_STARTED

**Tasks**:
- [ ] Log transitions to transitions.json
- [ ] Track from/to contexts
- [ ] Record timestamps (server-side)
- [ ] Store project and reasoning
- [ ] Generate transition IDs
- [ ] Unit tests for logging
- [ ] Integration tests with persistence

**Test Coverage Target**: 95%+

**Acceptance Criteria**:
- Transitions logged correctly
- Timestamps auto-generated
- Context tracking works
- JSON persists across restarts
- All tests pass with 95%+ coverage

---

## Phase 3: MCP Server Implementation (🔴 NOT_STARTED)

### 3.1 MCP Server Bootstrap
**Status**: 🔴 NOT_STARTED

**Tasks**:
- [ ] Initialize MCP Server with SDK
- [ ] Configure STDIO transport
- [ ] Declare server capabilities (resources, tools)
- [ ] Implement error handling
- [ ] Add graceful shutdown
- [ ] Unit tests for initialization
- [ ] Test STDIO compliance (no stdout/stderr)

**Acceptance Criteria**:
- Server starts successfully
- STDIO transport connects
- Capabilities declared correctly
- No logging to stdout/stderr
- All tests pass

---

### 3.2 Resource: context://definitions
**Status**: 🔴 NOT_STARTED

**Tasks**:
- [ ] Implement resource handler
- [ ] Load all context definitions
- [ ] Format as JSON structure
- [ ] Include entry signals and transitions
- [ ] Handle errors gracefully
- [ ] Unit tests for resource handler
- [ ] Integration test with MCP server

**Test Coverage Target**: 95%+

**Acceptance Criteria**:
- Resource returns valid JSON
- All contexts included
- Entry signals listed
- Common transitions listed
- All tests pass with 95%+ coverage

---

### 3.3 Tool: declare_context_transition
**Status**: 🔴 NOT_STARTED

**Tasks**:
- [ ] Implement tool handler
- [ ] Validate input schema
- [ ] Auto-detect project from environment
- [ ] Generate server-side timestamp
- [ ] Log transition via TransitionLogger
- [ ] Retrieve and compose guidance
- [ ] Return structured response
- [ ] Unit tests for tool logic
- [ ] Integration tests with full workflow

**Test Coverage Target**: 95%+

**Acceptance Criteria**:
- Tool accepts valid inputs
- Rejects invalid inputs with clear errors
- Project detection works
- Timestamps auto-generated
- Guidance returned correctly
- All tests pass with 95%+ coverage

---

### 3.4 Tool: get_context_guidance
**Status**: 🔴 NOT_STARTED

**Tasks**:
- [ ] Implement tool handler
- [ ] Validate context ID
- [ ] Retrieve guidance via GuidanceManager
- [ ] Handle project overrides
- [ ] Return formatted guidance
- [ ] Unit tests
- [ ] Integration tests

**Test Coverage Target**: 90%+

**Acceptance Criteria**:
- Tool retrieves guidance correctly
- Project override works
- Error handling for invalid context
- All tests pass with 90%+ coverage

---

### 3.5 Tool: suggest_guidance
**Status**: 🔴 NOT_STARTED

**Tasks**:
- [ ] Implement tool handler
- [ ] Validate suggestion schema
- [ ] Record via LearningEngine
- [ ] Generate suggestion ID
- [ ] Return confirmation
- [ ] Unit tests
- [ ] Integration tests

**Test Coverage Target**: 90%+

**Acceptance Criteria**:
- Suggestions recorded correctly
- Validation rejects invalid input
- IDs generated uniquely
- All tests pass with 90%+ coverage

---

### 3.6 Tool: vote_on_guidance
**Status**: 🔴 NOT_STARTED

**Tasks**:
- [ ] Implement tool handler
- [ ] Validate vote schema
- [ ] Fuzzy match guidance items
- [ ] Record votes via LearningEngine
- [ ] Return matched items
- [ ] Unit tests for matching
- [ ] Integration tests

**Test Coverage Target**: 90%+

**Acceptance Criteria**:
- Votes recorded with fuzzy matching
- Multiple matches handled
- Validation works
- All tests pass with 90%+ coverage

---

## Phase 4: Initial Context Content (🔴 NOT_STARTED)

### 4.1 Create Base Context Files
**Status**: 🔴 NOT_STARTED

**Tasks**:
- [ ] Create `contexts/design.md`
- [ ] Create `contexts/development.md`
- [ ] Create `contexts/pr-review.md`
- [ ] Create `contexts/deployment.md`
- [ ] Create `contexts/operations.md`
- [ ] Create `contexts/debugging.md`
- [ ] Create `contexts/new-conversation.md`
- [ ] Create `contexts/post-compaction.md`

**Content Requirements**:
- YAML frontmatter with metadata
- Entry signals section
- Essential tools section
- Common workflows section
- Success criteria section
- Gotchas section

**Acceptance Criteria**:
- All 8 context files created
- Each has required sections
- Content is accurate and useful
- Files parse correctly

---

### 4.2 Update context://definitions Resource
**Status**: 🔴 NOT_STARTED

**Tasks**:
- [ ] Extract metadata from all context files
- [ ] Build comprehensive index
- [ ] Include all entry signals
- [ ] List common transitions

**Acceptance Criteria**:
- Resource includes all 8 contexts
- Metadata accurate
- Entry signals complete

---

## Phase 5: Validation & Testing (🔴 NOT_STARTED)

### 5.1 MCP Inspector Validation
**Status**: 🔴 NOT_STARTED

**Tasks**:
- [ ] Install MCP Inspector
- [ ] Run against server
- [ ] Fix any compliance issues
- [ ] Document validation results
- [ ] Add validation to CI/CD

**Acceptance Criteria**:
- MCP Inspector passes with no errors
- Protocol compliance verified
- Documentation updated

---

### 5.2 Janix Validator Testing
**Status**: 🔴 NOT_STARTED

**Tasks**:
- [ ] Install mcp-validator
- [ ] Run compliance tests
- [ ] Run tools-only tests
- [ ] Fix any issues
- [ ] Document results

**Acceptance Criteria**:
- All compliance tests pass
- Tools-only tests pass
- Results documented

---

### 5.3 Integration Test Suite
**Status**: 🔴 NOT_STARTED

**Tasks**:
- [ ] End-to-end workflow tests
- [ ] Test context transitions
- [ ] Test guidance composition
- [ ] Test suggestion/voting flow
- [ ] Test project detection
- [ ] Test error handling paths
- [ ] Mock file system for deterministic tests

**Test Coverage Target**: 85%+

**Acceptance Criteria**:
- All workflows tested
- Tests are deterministic
- Coverage meets target
- All tests pass

---

### 5.4 Coverage Analysis
**Status**: 🔴 NOT_STARTED

**Tasks**:
- [ ] Generate coverage report
- [ ] Review uncovered code paths
- [ ] Add tests for uncovered areas
- [ ] Achieve 90%+ overall coverage
- [ ] Document coverage exclusions

**Acceptance Criteria**:
- Overall coverage >= 90%
- No critical paths uncovered
- Coverage report generated
- Exclusions documented

---

## Phase 6: Documentation & Deployment (🔴 NOT_STARTED)

### 6.1 Code Documentation
**Status**: 🔴 NOT_STARTED

**Tasks**:
- [ ] TSDoc comments for public APIs
- [ ] Document service interfaces
- [ ] Document tool schemas
- [ ] Add inline comments for complex logic
- [ ] Generate API documentation

**Acceptance Criteria**:
- All public APIs documented
- Complex logic explained
- API docs generated

---

### 6.2 User Documentation
**Status**: 🔴 NOT_STARTED

**Tasks**:
- [ ] Update README.md with installation
- [ ] Document configuration options
- [ ] Add usage examples
- [ ] Document context file format
- [ ] Create troubleshooting guide
- [ ] Add contributing guidelines

**Acceptance Criteria**:
- Clear installation instructions
- All features documented
- Examples provided
- Troubleshooting guide complete

---

### 6.3 Deployment Preparation
**Status**: 🔴 NOT_STARTED

**Tasks**:
- [ ] Create package.json with bin entry
- [ ] Test npm installation locally
- [ ] Create init script for ~/.context_mcp/
- [ ] Add version command
- [ ] Create startup/stop scripts if needed
- [ ] Document MCP client configuration

**Acceptance Criteria**:
- `npx context-mcp` works
- Local installation successful
- Init creates directory structure
- Version displays correctly

---

## Code Quality Standards

### Modularity Requirements
- [ ] Single responsibility per module
- [ ] Clear separation of concerns
- [ ] No circular dependencies
- [ ] Maximum file size: 300 lines
- [ ] Maximum function complexity: 10 (cyclomatic)

### Code Style
- [ ] ESLint configured and passing
- [ ] Prettier for consistent formatting
- [ ] TypeScript strict mode enabled
- [ ] No `any` types (use `unknown` if needed)
- [ ] Explicit return types on functions

### Testing Standards
- [ ] Arrange-Act-Assert pattern
- [ ] Descriptive test names
- [ ] One assertion focus per test
- [ ] Mock external dependencies
- [ ] Clean test setup/teardown

---

## Progress Tracking

### Phase Completion
- Phase 1: 🔴 0/4 tasks complete (0%)
- Phase 2: 🔴 0/4 tasks complete (0%)
- Phase 3: 🔴 0/6 tasks complete (0%)
- Phase 4: 🔴 0/2 tasks complete (0%)
- Phase 5: 🔴 0/4 tasks complete (0%)
- Phase 6: 🔴 0/3 tasks complete (0%)

**Overall Progress**: 🔴 0/23 tasks complete (0%)

---

## Risk Management

### High-Risk Areas
1. **STDIO Compliance**: Logging must never use stdout/stderr
2. **Fuzzy Matching**: Vote matching algorithm needs careful testing
3. **File Locking**: Concurrent access to JSON files
4. **Project Detection**: Environment variable handling across platforms

### Mitigation Strategies
1. Comprehensive logging tests with stdout/stderr monitoring
2. Multiple fuzzy match test cases with edge cases
3. File locking mechanism or atomic writes
4. Platform-specific tests for path handling

---

## Next Steps

1. Begin Phase 1.1: Project Setup
2. Install dependencies
3. Configure TypeScript and testing
4. Create initial directory structure

---

*Document Status*: Plan Complete
*Last Updated*: 2025-12-09
*Total Estimated Tasks*: 150+
*Target Completion*: Phase-by-phase (no timeline estimates)
