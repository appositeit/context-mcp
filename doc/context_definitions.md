# Development Context Definitions

## Purpose

This document defines the six core development contexts, their behavioral signals, and what information AI assistants need when working in each context.

## Context vs Stage

We use **"contexts"** rather than "stages" because:
- **Non-linear**: Developers move between contexts freely, not in a fixed sequence
- **Overlapping**: Multiple contexts can be active simultaneously (debugging during development)
- **Recurring**: Same context can be entered multiple times (development → review → development)
- **Concurrent**: Different files/services might be in different contexts

## The Six Contexts

### 1. Design Context

**What**: Planning, research, architecture, documentation

**Entry Signals:**
- Creating/editing design documents
- Architecture diagrams being discussed
- Research into technologies, patterns, or approaches
- Writing proposals or RFCs
- Stakeholder alignment discussions
- Reading existing documentation extensively

**Exit Signals:**
- Starting to write actual code
- Creating branches for implementation
- Setting up development environment

**Can Overlap With:**
- Development (prototyping during design)
- Debugging (investigating design constraints)

**AI Needs to Know:**
- **Documentation Tools**: Where to find templates, how to structure docs
- **Research Resources**: Internal wikis, external documentation, examples
- **Architecture Patterns**: Common patterns used in the codebase
- **Stakeholder Process**: How to gather requirements, who to consult
- **Design Artifacts**: What documents are expected (HLDD, technical specs)
- **Review Process**: How designs get reviewed and approved

**Success Criteria:**
- Design decision documented with rationale
- Technical approach defined
- Stakeholders aligned
- Ready to start implementation

---

### 2. Development Context

**What**: Inner loop - coding, local testing, iteration

**Entry Signals:**
- High frequency of file saves
- Running build commands (bazel build)
- Executing tests locally
- IDE usage patterns (debugging, navigation)
- Small, incremental commits
- Hot reload / file watching activity
- Console output from running code

**Exit Signals:**
- Running prevalidate scripts
- Creating pull requests
- Preparing for code review
- Multiple test failures requiring investigation

**Can Overlap With:**
- Debugging (fixing issues during development)
- Design (refining approach while coding)

**AI Needs to Know:**
- **Build System**: How to build incrementally (bazel commands)
- **Testing Framework**: How to run unit tests, integration tests
- **Local Environment**: How to run services locally
- **IDE Shortcuts**: Debugging, navigation, refactoring tools
- **Hot Reload**: Which environments support it, how to enable
- **Code Patterns**: Common patterns in the codebase
- **Validation Tools**: Linting, type checking, formatting
- **Performance Tools**: Profiling, benchmarking

**Success Criteria:**
- Feature implemented and working locally
- Unit tests passing
- Code follows local style guidelines
- Ready for code review

---

### 3. PR Review Context

**What**: Code review, CI/CD validation, addressing feedback

**Entry Signals:**
- Pull request created or updated
- Running prevalidate scripts
- Checking CI/CD pipeline status
- Responding to code review comments
- Fixing linting/formatting issues
- Addressing test failures in CI
- Monitoring build status

**Exit Signals:**
- PR approved and merged
- Moving to deployment
- Returning to development for major changes

**Can Overlap With:**
- Development (making changes based on feedback)
- Debugging (investigating CI failures)

**AI Needs to Know:**
- **Prevalidation**: What scripts to run, when to run them
- **CI/CD Pipeline**: How to interpret results, where to find logs
- **Code Review Process**: How to respond to feedback, what's expected
- **Formatting Tools**: Auto-formatters, linting rules
- **Dependency Management**: How to add/update dependencies correctly
- **Test Requirements**: Coverage expectations, test categories
- **Branch Strategy**: Master/green relationship, merge process
- **Common CI Failures**: Patterns and how to fix them

**Success Criteria:**
- All CI checks passing
- Code review approved
- No merge conflicts
- Ready for merge

---

### 4. Deployment Context

**What**: Release preparation, staging, production rollout

**Entry Signals:**
- Release Engine commands
- Checking deployment status
- Environment-specific configuration changes
- Deployment dashboard monitoring
- Feature flag updates
- Health check verification
- Rollback commands

**Exit Signals:**
- Deployment successful and stable
- Moving to operations/monitoring
- Rollback completed (if deployment failed)

**Can Overlap With:**
- Operations (monitoring during deployment)
- Debugging (investigating deployment failures)

**AI Needs to Know:**
- **Release Process**: How releases are created and managed
- **Environment Progression**: nonprod → staging → prod sequence
- **Deployment Tools**: Release Engine commands and dashboards
- **Health Checks**: What to monitor, success criteria
- **Rollback Procedures**: When and how to rollback
- **Feature Flags**: How to enable/disable features gradually
- **Configuration Management**: Environment-specific settings
- **Deployment Validation**: How to verify successful deployment

**Success Criteria:**
- Service deployed to target environment
- Health checks passing
- No errors in logs
- Feature working as expected

---

### 5. Operations Context

**What**: Monitoring, maintenance, incident response

**Entry Signals:**
- Checking monitoring dashboards (Datadog, Sentry)
- Responding to alerts
- Investigating production issues
- Reviewing logs and metrics
- Performance analysis
- Capacity planning
- Security patches
- Maintenance windows

**Exit Signals:**
- Incident resolved
- System stable and healthy
- Moving to debugging for deeper investigation

**Can Overlap With:**
- Debugging (investigating operational issues)
- Deployment (maintenance deployments)

**AI Needs to Know:**
- **Monitoring Tools**: Datadog, Sentry, Elastic - what each provides
- **Alert Interpretation**: What different alerts mean, severity levels
- **Incident Response**: How to triage, who to notify, escalation paths
- **Log Analysis**: Where logs are, how to search effectively
- **Metrics**: Key metrics to watch, what's normal vs abnormal
- **Runbooks**: Standard procedures for common issues
- **On-Call Process**: Rotation, handoff procedures
- **Post-Incident Reviews**: How to document and learn from incidents

**Success Criteria:**
- System healthy and stable
- Alerts resolved
- Incident documented (if applicable)
- Action items identified

---

### 6. Debugging Context

**What**: Investigation, log analysis, issue resolution

**Entry Signals:**
- Test failures
- Error messages in logs
- Unexpected behavior in code
- Stack trace analysis
- Bisecting commits
- Adding debug logging
- Isolating reproduction steps
- Hypothesis testing (changing variables)

**Exit Signals:**
- Root cause identified
- Fix implemented and verified
- Moving to development to implement solution
- Moving to operations (if production issue)

**Can Overlap With:**
- Development (debugging while coding)
- Operations (debugging production issues)
- PR Review (debugging CI failures)

**AI Needs to Know:**
- **Debugging Tools**: Debuggers, profilers, log viewers
- **Log Analysis**: How to search logs effectively, common patterns
- **Error Patterns**: Common error types and their causes
- **Isolation Techniques**: How to narrow down issues
- **Test Reproduction**: Creating minimal reproducible cases
- **Diagnostic Commands**: Commands to gather system state
- **Known Issues**: Common bugs and their solutions
- **Debugging Strategies**: Systematic approaches to investigation

**Success Criteria:**
- Root cause identified
- Reproduction steps documented
- Fix verified
- Tests added to prevent regression

---

## Context Transition Patterns

### Common Transitions

```
Design → Development
    When: Design approved, ready to implement

Development → PR Review
    When: Feature complete, tests passing locally

PR Review → Development
    When: Significant changes requested in review

PR Review → Deployment
    When: PR approved and merged

Deployment → Operations
    When: Deployment complete, monitoring begins

Operations → Debugging
    When: Issue detected requiring investigation

Debugging → Development
    When: Root cause found, fix needed

Debugging → Operations
    When: Temporary mitigation applied, needs monitoring

Any Context → Debugging
    When: Unexpected issue encountered
```

### Rare but Valid Transitions

```
Design → Debugging
    When: Investigating feasibility of design approach

Deployment → Development
    When: Deployment reveals missing features

Operations → Design
    When: Operational issues require architectural changes
```

## Information Hierarchy

For each context, information should be organized by priority:

### Tier 1: Essential (Always Needed)
- Core tools and commands
- Critical workflows
- Common patterns
- Key success criteria

### Tier 2: Contextual (Often Needed)
- Advanced tools
- Edge cases
- Performance considerations
- Troubleshooting guides

### Tier 3: Reference (Occasionally Needed)
- Detailed tool documentation
- Historical context
- Related resources
- Extended examples

Only Tier 1 should be included in `get_context_guidance` by default.
Tier 2 and 3 can be separate resources the AI can query if needed.

## Behavioral Signals Reliability

### High Confidence Signals (>90% accurate)
- PR creation → PR Review context
- Release commands → Deployment context
- Alert response → Operations context
- Test execution patterns → Development context

### Medium Confidence Signals (70-90% accurate)
- File editing patterns (could be development or debugging)
- Log viewing (could be debugging or operations)
- Documentation reading (could be design or learning)

### Low Confidence Signals (<70% accurate)
- Time of day
- Frequency of activity
- Individual file opens

AI should use **multiple signals** together for context detection, not rely on single signals.

## Context Duration Patterns

### Typical Duration
- **Design**: Hours to days
- **Development**: Minutes to hours (inner loop)
- **PR Review**: Hours (with interruptions for CI)
- **Deployment**: Minutes to hours (depending on rollout)
- **Operations**: Continuous (background monitoring)
- **Debugging**: Minutes to hours (depending on complexity)

### Time-Based Context Hints
- Long time in development → Consider asking if design needs revision
- Extended PR review → Likely waiting for CI or reviewers
- Rapid context switching → Likely debugging or addressing multiple issues
- Continuous operations → Normal monitoring, low priority

---

## Next Steps

1. Create detailed markdown guidance for each context
2. Populate with Canva-specific knowledge incrementally
3. Test context detection accuracy with real workflows
4. Refine based on usage patterns and feedback
5. Build learning loop to improve guidance over time

---

*Document Purpose: Define the six development contexts and their characteristics*
*Status: Initial Definition*
*Last Updated: 2025-12-05*
